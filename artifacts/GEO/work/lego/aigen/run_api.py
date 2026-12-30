#!/usr/bin/env python3
"""Chạy một run đo (runs/<run_id>/in/*.json) qua Messages API của Claude, có trần tiền.

Phiên bản: v1.01 · 2026-12-30 · (Dev BE) Justin
Chạy thật (cần biến môi trường GEO_AI_API_KEY và SDK trong venv):
  .venv/bin/python run_api.py --run <run_id> --model claude-sonnet-5-6 [--effort medium] [--max-tokens 16000]
                              [--dong-thoi 4] [--limit N] [--ma B001,B002] [--max-usd X]
  python3 run_api.py --run <run_id> --model <id> --dry     không mạng, không cần khoá, đầu ra giả từ kho, 0 USD
  python3 run_api.py --selftest
Thoát: 0 xong · 1 có bài lỗi gọi API · 2 thiếu khoá / sai cấu hình · 3 chạm trần tiền.
Một bài tối đa 2 lượt gọi tính cả những lần chạy trước; bài bị từ chối không gọi lại. Không fallback, không temperature.
Ảnh: in/<mã>.json có thể thêm "anh": [đường dẫn tuyệt đối JPEG/PNG] -> khối image base64 đứng TRƯỚC phần chữ. Gửi nguyên byte;
ảnh có cạnh quá 2576 px hoặc quá 5 MB bị từ chối (chuẩn bị như app bằng anh.py chuan-bi). Không có "anh": như cũ.
Lịch sử: v1.02 · 2026-12-30 · trần sổ 116,18 cho B12 · Jarvis ‖ v1.01 · 2026-12-30 · gửi ảnh; trần sổ 76,49 · Justin
  v1.00 · 2026-12-29 · bản đầu · Justin
"""
import argparse, base64, json, os, struct, subprocess, sys, tempfile, threading, time, zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True

KEY_ENV = 'GEO_AI_API_KEY'
TRAN_TONG = 116.18  # USD cộng dồn cả sổ API-LEDGER.jsonl. Đợt B12: Harry duyệt tối đa 100 (30/12/2026); trần làm việc 40 trên sổ 76,18 (PLAN v1.22)
# USD / 1 triệu token (bảng giá 10/12/2026): vào, ra, đọc đệm. Ghi đệm 5 phút = 1,25 x giá vào;
# đọc đệm Haiku = 0,1 x giá vào; Haiku có prompt trên 100K token tính giá x5.
GIA = {'claude-sonnet-5-6': (2.00, 10.00, 0.10), 'claude-haiku-5-5': (0.10, 0.50, 0.01), 'claude-opus-5-6': (4.00, 20.00, 0.20)}
HE_SO_GHI_DEM = 1.25
GOI_LAI = ('schema_enforcement_failed', 'max_tokens')
TOKENS = ('input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens', 'output_tokens')


def usd(model, u):
    vao, ra, doc = GIA[model]
    i, w, r, o = (u.get(k) or 0 for k in TOKENS)
    he = 5 if 'haiku' in model and i + w + r > 100_000 else 1
    return he * (i * vao + w * vao * HE_SO_GHI_DEM + r * doc + o * ra) / 1e6


def jsonl(path):
    return [json.loads(l) for l in path.read_text(encoding='utf-8').splitlines() if l.strip()] if path.exists() else []


def append(path, row):
    with path.open('a', encoding='utf-8') as f:
        f.write(json.dumps(row, ensure_ascii=False) + '\n')


CANH_MAX, BYTE_MAX = 2576, 5 * 1024 * 1024  # như app (prepareImage.ts)


def khoi_anh(duong_dan):
    """Tệp JPEG / PNG -> khối image base64. Sai đường dẫn, loại hay cỡ thì báo lỗi, không gửi."""
    p = Path(duong_dan)
    if not p.is_absolute():
        raise ValueError(f'ảnh phải là đường dẫn tuyệt đối: {duong_dan}')
    b = p.read_bytes()
    loai, co = None, None
    if b[:8] == b'\x89PNG\r\n\x1a\n':
        loai, co = 'image/png', struct.unpack('>II', b[16:24])
    elif b[:2] == b'\xff\xd8':
        loai, i = 'image/jpeg', 2
        while i + 9 < len(b) and b[i] == 0xff:
            m = b[i + 1]
            if m == 0xff:
                i += 1
                continue
            if 0xc0 <= m <= 0xcf and m not in (0xc4, 0xc8, 0xcc):
                co = struct.unpack('>HH', b[i + 5:i + 9])
                break
            i += 2 + struct.unpack('>H', b[i + 2:i + 4])[0]
    if not co:
        raise ValueError(f'không phải JPEG / PNG đọc được: {p}')
    if max(co) > CANH_MAX or len(b) > BYTE_MAX:
        raise ValueError(f'{p.name}: {max(co)} px, {len(b)} byte quá giới hạn app ({CANH_MAX} px, 5 MB)')
    return {'type': 'image', 'source': {'type': 'base64', 'media_type': loai, 'data': base64.b64encode(b).decode()}}


def noi_dung(vao):
    """in/<mã>.json -> content của lượt user. Không có "anh" thì là chuỗi như cũ."""
    if not vao.get('anh'):
        return vao['user']
    return [*(khoi_anh(x) for x in vao['anh']), {'type': 'text', 'text': vao['user']}]


def params(model, effort, max_tokens, system, user, schema):
    return {'model': model, 'max_tokens': max_tokens,
            'system': [{'type': 'text', 'text': system, 'cache_control': {'type': 'ephemeral'}}],
            'messages': [{'role': 'user', 'content': user}],
            'output_config': {'effort': effort, 'format': {'type': 'json_schema', 'schema': schema}}}


def api_caller(client):
    """-> call(ma, params) -> (chữ trả về, stop_reason, usage dict)."""
    def call(ma, p):
        with client.messages.stream(**p) as stream:
            msg = stream.get_final_message()
        text = ''.join(b.text for b in msg.content if b.type == 'text')
        return text, msg.stop_reason, {k: getattr(msg.usage, k, 0) or 0 for k in TOKENS}
    return call


def dry_caller(runs, meta):
    import check_cau, score
    B = score.bench()
    items = {m: it for m, (_, it) in zip(B, check_cau.bench_items())}

    def call(ma, p):
        o = check_cau.from_kho(items[ma]) if meta['phep_do'] == 'do2' else score.cham_from_bench(B[ma])
        return json.dumps(o, ensure_ascii=False), 'end_turn', dict.fromkeys(TOKENS, 0)
    return call


def parse(text):
    try:
        o = json.loads(text)
    except ValueError:
        return None
    return o if isinstance(o, dict) else None


def run(runs, run_id, model, call, *, effort='medium', max_tokens=16000, dong_thoi=4, limit=None, chon=None, max_usd=None,
        dry=False, secret=None):
    d = runs / run_id
    if not (d / 'meta.json').exists():
        print(f'không có {d}/meta.json')
        return 2
    meta = json.loads((d / 'meta.json').read_text(encoding='utf-8'))
    system = (HERE / meta['system_file']).read_text(encoding='utf-8')
    schema = json.loads((HERE / meta['schema_file']).read_text(encoding='utf-8'))
    for k in ('$schema', '$id', 'title'):  # chỉ là siêu dữ liệu, không ràng buộc đầu ra
        schema.pop(k, None)
    mas = sorted(f.stem for f in (d / 'in').glob('*.json'))
    if chon:
        la = sorted(set(chon) - set(mas))
        if la:
            print('mã không có trong in/: ' + ', '.join(la))
            return 2
        mas = [m for m in mas if m in chon]
    if not mas:
        print(f'{d}/in không có bài nào')
        return 2
    usage_file, ledger = d / 'usage.jsonl', runs / 'API-LEDGER.jsonl'
    cu = jsonl(usage_file)
    if cu and any(bool(r.get('dry')) != dry for r in cu):
        print(f'{run_id} đã có lượt {"thật" if dry else "chạy khô"}: xoá out/ và usage.jsonl hoặc tạo run mới, không trộn')
        return 2
    (d / 'out').mkdir(exist_ok=True)
    da_goi = {m: [r['stop_reason'] for r in cu if r['ma'] == m] for m in mas}
    todo = [m for m in mas if not (d / 'out' / f'{m}.json').exists() and len(da_goi[m]) < 2 and 'refusal' not in da_goi[m]]
    todo = todo[:limit] if limit is not None else todo

    lock, stop = threading.Lock(), threading.Event()
    spent = {'run': sum(r['usd'] for r in cu), 'so': sum(r['usd'] for r in jsonl(ledger))}
    dem = {'goi_lai': 0, 'tu_choi': 0, 'loi': 0, 'tran': False, 'usd_luot': 0.0, **dict.fromkeys(TOKENS, 0)}

    def clean(s):
        return s.replace(secret, '***') if secret else s

    def one(ma):
        try:
            user = noi_dung(json.loads((d / 'in' / f'{ma}.json').read_text(encoding='utf-8')))
        except (OSError, ValueError) as e:
            with lock:
                dem['loi'] += 1
                print(f'{ma}: lỗi đầu vào: {e}'[:400])
            return
        p = params(model, effort, max_tokens, system, user, schema)
        for lan in range(len(da_goi[ma]) + 1, 3):
            with lock:
                if stop.is_set():
                    return
                if not dry and (spent['so'] >= TRAN_TONG or max_usd is not None and spent['run'] >= max_usd):
                    dem['tran'] = True
                    stop.set()
                    return
                dem['goi_lai'] += lan > 1
            t0 = time.time()
            try:
                text, why, u = call(ma, p)
            except Exception as e:  # SDK đã tự thử lại lỗi mạng / 429 / 5xx
                status = getattr(e, 'status_code', None)
                with lock:
                    dem['loi'] += 1
                    print(clean(f'{ma}: lỗi {type(e).__name__} {status or ""}: {e}')[:400])
                    if status in (400, 401, 403, 404):  # sai cấu hình: bài nào cũng sẽ lỗi
                        stop.set()
                return
            cost = 0.0 if dry else usd(model, u)
            with lock:
                append(usage_file, {'ma': ma, 'model': model, 'lan_goi': lan, 'stop_reason': why, **u, 'usd': round(cost, 6),
                                    'giay': round(time.time() - t0, 1), **({'dry': True} if dry else {})})
                if not dry:
                    append(ledger, {'run_id': run_id, 'model': model, 'usd': round(cost, 6), 'gio': time.strftime('%Y-%m-%d %H:%M:%S')})
                    spent['run'] += cost
                    spent['so'] += cost
                dem['usd_luot'] += cost
                for k in TOKENS:
                    dem[k] += u.get(k) or 0
            if why == 'refusal':
                with lock:
                    dem['tu_choi'] += 1
                return
            o = None if why in GOI_LAI else parse(text)
            if o is not None:
                tmp = d / 'out' / f'{ma}.tmp'
                tmp.write_text(json.dumps(o, ensure_ascii=False) + '\n', encoding='utf-8')
                tmp.replace(d / 'out' / f'{ma}.json')
                return

    if todo:
        one(todo[0])  # một bài trước để ghi đệm lệnh hệ thống, các bài sau đọc đệm
        with ThreadPoolExecutor(max_workers=max(1, dong_thoi)) as pool:
            list(pool.map(one, todo[1:]))
    xong = sum((d / 'out' / f'{m}.json').exists() for m in mas)
    print(f'{run_id} · {model}{" · CHẠY KHÔ" if dry else ""}: xong {xong}/{len(mas)} · gọi lại {dem["goi_lai"]} · từ chối {dem["tu_choi"]} · lỗi gọi {dem["loi"]}')
    print(f'token: vào {dem["input_tokens"]}, ghi đệm {dem["cache_creation_input_tokens"]}, đọc đệm {dem["cache_read_input_tokens"]}, ra {dem["output_tokens"]}')
    print(f'USD lượt này {dem["usd_luot"]:.4f} · của run {spent["run"]:.4f} · của sổ chung {spent["so"]:.4f} / trần {TRAN_TONG}')
    if dem['tran']:
        print(f'DỪNG vì chạm trần: run đã tiêu {spent["run"]:.4f} USD, sổ chung {spent["so"]:.4f} USD')
        return 3
    return 1 if dem['loi'] else 0


# ---------- tự thử ----------
def selftest():
    global TRAN_TONG
    TRAN_TONG = 8.0  # ca kiểm dùng trần riêng, không phụ thuộc trần đang mở
    import contextlib, io, types
    import score
    B = score.bench()
    mas = list(B)[:6]
    fake_key = 'sk-ant-KHOA-GIA-TU-THU-0123456789'
    n = 0

    def mk(runs, run_id, phep):
        d = runs / run_id
        (d / 'in').mkdir(parents=True)
        # selftest không cần tệp của Tech Lead: lệnh giả, khuôn cau.v1 sẵn có
        (runs / 'sys.txt').write_text('lệnh giả', encoding='utf-8')
        (d / 'meta.json').write_text(json.dumps({'run_id': run_id, 'phep_do': phep, 'system_file': str(runs / 'sys.txt'),
                                                 'schema_file': 'cau.v1.schema.json'}))
        for m in mas:
            (d / 'in' / f'{m}.json').write_text(json.dumps({'ma': m, 'user': f'bài {m}'}, ensure_ascii=False))
        return d

    with tempfile.TemporaryDirectory() as tmp:
        runs = Path(tmp)
        env = {**os.environ, KEY_ENV: fake_key, 'PYTHONDONTWRITEBYTECODE': '1'}
        cli = lambda *a, e=env: subprocess.run([sys.executable, __file__, '--runs-dir', tmp, *a], capture_output=True, text=True, env=e)
        texts = []
        for run_id, phep in (('k2', 'do2'), ('k1', 'do1'), ('kc', 'cham')):
            d = mk(runs, run_id, phep)
            p = cli('--run', run_id, '--model', 'claude-haiku-5-5', '--dry')
            texts += [p.stdout, p.stderr]
            assert p.returncode == 0 and sorted(f.stem for f in (d / 'out').glob('*.json')) == mas, p.stdout + p.stderr
            before = (d / 'usage.jsonl').read_text()
            p = cli('--run', run_id, '--model', 'claude-haiku-5-5', '--dry')
            assert p.returncode == 0 and (d / 'usage.jsonl').read_text() == before and len(before.splitlines()) == len(mas), 'chạy lại đã gọi trùng'
            n += 2
        assert not (runs / 'API-LEDGER.jsonl').exists()
        with contextlib.redirect_stdout(io.StringIO()):
            assert score.score_do1(runs, 'k1')['tong']['dap_an']['dat'] == len(mas)
        p = cli('--run', 'k2', '--model', 'claude-haiku-5-5')  # run khô không được chạy thật đè lên
        texts += [p.stdout, p.stderr]
        assert p.returncode == 2, p.stdout + p.stderr
        mk(runs, 'kk', 'do2')
        p = cli('--run', 'kk', '--model', 'claude-sonnet-5-6', e={k: v for k, v in env.items() if k != KEY_ENV})
        assert p.returncode == 2 and f'thiếu {KEY_ENV}' in p.stdout, p.stdout + p.stderr
        n += 3

        u = {'input_tokens': 100_000, 'cache_creation_input_tokens': 0, 'cache_read_input_tokens': 0, 'output_tokens': 80_000}
        assert abs(usd('claude-sonnet-5-6', u) - 1.0) < 1e-9
        assert abs(usd('claude-opus-5-6', dict.fromkeys(TOKENS, 1_000_000)) - (4 + 5 + 0.2 + 20)) < 1e-9
        assert abs(usd('claude-haiku-5-5', {'input_tokens': 200_000}) - 0.1) < 1e-9
        calls = []

        def fake(script):
            def call(ma, p):
                calls.append((ma, p))
                text, why = script(ma)
                return text, why, u  # 1 USD mỗi lượt với Sonnet
            return call

        def go(run_id, script, **kw):
            calls.clear()
            out = io.StringIO()
            with contextlib.redirect_stdout(out):
                code = run(runs, run_id, 'claude-sonnet-5-6', fake(script), dong_thoi=1, secret=fake_key, **kw)
            texts.append(out.getvalue())
            return code

        ok = lambda ma: ('{"a": 1}', 'end_turn')
        d = mk(runs, 't1', 'do2')
        assert go('t1', ok, max_usd=2.5) == 3 and len(calls) == 3, calls            # trần riêng của run
        assert go('t1', ok, max_usd=2.5) == 3 and not calls                         # chạy lại: đã hết trần
        mk(runs, 't2', 'do2')
        assert go('t2', ok) == 3 and len(calls) == 5, calls                        # sổ 3 USD: chạm 8 sau 5 lượt
        mk(runs, 't3', 'do2')
        assert go('t3', ok) == 3 and len(calls) == 0, calls                         # sổ chung đã 8 USD
        (runs / 'API-LEDGER.jsonl').unlink()
        n += 4
        d = mk(runs, 't4', 'do2')
        script = {mas[0]: ('', 'refusal'), mas[1]: ('{"a"', 'end_turn'), mas[2]: ('{}', 'max_tokens'), mas[3]: ('{}', 'schema_enforcement_failed')}
        assert go('t4', lambda m: script.get(m, ok(m)), chon=mas[:5]) == 0
        assert [m for m, _ in calls] == [mas[0], mas[1], mas[1], mas[2], mas[2], mas[3], mas[3], mas[4]], [m for m, _ in calls]
        assert sorted(f.stem for f in (d / 'out').glob('*.json')) == [mas[4]]
        p = calls[0][1]
        assert not {'temperature', 'top_p', 'top_k', 'fallbacks', 'thinking', 'betas'} & set(p)
        assert p['system'][0]['cache_control'] == {'type': 'ephemeral'} and p['output_config']['format']['type'] == 'json_schema'
        assert not {'$schema', '$id', 'title'} & set(p['output_config']['format']['schema'])
        assert go('t4', ok, chon=mas[:5]) == 0 and not calls                        # refusal / đã 2 lượt: không gọi nữa
        (runs / 'API-LEDGER.jsonl').unlink()
        n += 4

        def boom(ma):
            e = RuntimeError(f'khoá {fake_key} bị từ chối')
            e.status_code = 401
            raise e

        mk(runs, 't5', 'do2')
        assert go('t5', boom) == 1 and len(calls) == 1
        n += 1

        class Fake:  # client giả: kiểm đường gọi SDK (stream + get_final_message)
            messages = types.SimpleNamespace(stream=lambda **kw: contextlib.nullcontext(types.SimpleNamespace(
                get_final_message=lambda: types.SimpleNamespace(
                    content=[types.SimpleNamespace(type='thinking'), types.SimpleNamespace(type='text', text='{}')],
                    stop_reason='end_turn', usage=types.SimpleNamespace(input_tokens=1, output_tokens=2,
                                                                        cache_creation_input_tokens=None, cache_read_input_tokens=3)))))
        assert api_caller(Fake())('x', {}) == ('{}', 'end_turn', dict(zip(TOKENS, (1, 0, 3, 2))))
        n += 1
        # ảnh: khối image đứng trước chữ, đúng byte; không có "anh" thì content vẫn là chuỗi
        (runs / 'API-LEDGER.jsonl').unlink(missing_ok=True)
        khuc = lambda t, b: struct.pack('>I', len(b)) + t + b + struct.pack('>I', zlib.crc32(t + b))
        png = lambda w, h: b'\x89PNG\r\n\x1a\n' + khuc(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 0, 0, 0, 0)) + khuc(b'IDAT', zlib.compress((b'\0' * (w + 1)) * h)) + khuc(b'IEND', b'')
        jpg = b'\xff\xd8\xff\xc0\x00\x0b\x08' + struct.pack('>HH', 7, 9) + b'\x01\x01\x11\x00\xff\xd9'
        (runs / 'a.png').write_bytes(png(4, 3))
        (runs / 'b.jpg').write_bytes(jpg)
        (runs / 'to.png').write_bytes(png(2577, 1))
        d = mk(runs, 't6', 'do2')
        anh = {mas[0]: [str(runs / 'a.png'), str(runs / 'b.jpg')], mas[1]: [str(runs / 'to.png')], mas[2]: ['a.png'], mas[3]: [str(runs / 'khong.png')]}
        for m, a in anh.items():
            (d / 'in' / f'{m}.json').write_text(json.dumps({'ma': m, 'user': f'bài {m}', 'anh': a}, ensure_ascii=False))

        class Gia:  # máy khách giả: giữ lại đúng tham số SDK nhận
            seen = []
            messages = types.SimpleNamespace(stream=lambda **kw: Gia.seen.append(kw) or Fake.messages.stream(**kw))
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = run(runs, 't6', 'claude-sonnet-5-6', api_caller(Gia()), dong_thoi=1, chon=mas[:5], secret=fake_key)
        texts.append(out.getvalue())
        assert code == 1 and len(Gia.seen) == 2 and out.getvalue().count('lỗi đầu vào') == 3, out.getvalue()
        c = Gia.seen[0]['messages'][0]['content']
        assert [x['type'] for x in c] == ['image', 'image', 'text'] and c[2]['text'] == f'bài {mas[0]}'
        assert [x['source']['media_type'] for x in c[:2]] == ['image/png', 'image/jpeg']
        assert base64.b64decode(c[0]['source']['data']) == (runs / 'a.png').read_bytes()
        assert Gia.seen[1]['messages'][0]['content'] == f'bài {mas[4]}'
        n += 3
        files = [f for f in runs.rglob('*') if f.is_file() and f.suffix not in ('.png', '.jpg')]
        assert all(fake_key not in s for s in texts) and all(fake_key not in f.read_text(encoding='utf-8') for f in files), 'lộ khoá'
        n += 1
    print(f'run_api selftest: {n} ca đạt (chạy khô, không gọi trùng, trần tiền, gọi lại, từ chối, giá, ảnh, không lộ khoá trong {len(files)} tệp)')


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter, allow_abbrev=False)
    ap.add_argument('--run')
    ap.add_argument('--model', choices=sorted(GIA))
    ap.add_argument('--effort', default='medium', choices=['low', 'medium', 'high', 'xhigh', 'max'])
    ap.add_argument('--max-tokens', type=int, default=16000)
    ap.add_argument('--dong-thoi', type=int, default=4)
    ap.add_argument('--limit', type=int)
    ap.add_argument('--ma', type=lambda s: [x.strip() for x in s.split(',') if x.strip()])
    ap.add_argument('--max-usd', type=float)
    ap.add_argument('--dry', action='store_true')
    ap.add_argument('--selftest', action='store_true')
    ap.add_argument('--runs-dir', type=Path, default=HERE / 'runs', help=argparse.SUPPRESS)
    a = ap.parse_args(argv)
    if a.selftest:
        return selftest()
    if not a.run or not a.model:
        ap.error('cần --run và --model')
    key = None
    if a.dry:
        meta_file = a.runs_dir / a.run / 'meta.json'
        if not meta_file.exists():
            print(f'không có {meta_file}')
            sys.exit(2)
        call = dry_caller(a.runs_dir, json.loads(meta_file.read_text(encoding='utf-8')))
    else:
        key = os.environ.get(KEY_ENV)
        if not key:
            print(f'thiếu {KEY_ENV}')
            sys.exit(2)
        try:
            import anthropic
        except ImportError:
            print(f'thiếu SDK anthropic: chạy bằng {HERE}/.venv/bin/python (tạo: python3 -m venv .venv && .venv/bin/pip install anthropic)')
            sys.exit(2)
        call = api_caller(anthropic.Anthropic(api_key=key, max_retries=4))
    sys.exit(run(a.runs_dir, a.run, a.model, call, effort=a.effort, max_tokens=a.max_tokens, dong_thoi=a.dong_thoi,
                 limit=a.limit, chon=a.ma, max_usd=a.max_usd, dry=a.dry, secret=key))


if __name__ == '__main__':
    main()
