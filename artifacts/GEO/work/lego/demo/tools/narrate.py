#!/usr/bin/env python3
"""Lời đọc (Google Cloud TTS), phụ đề và ghép video demo. Tệp narration là nguồn chữ DUY NHẤT: mỗi CÂU một mục (id riêng,
một tệp tiếng riêng; sửa câu nào chỉ sinh lại câu đó). Chữ trên phụ đề giữ nguyên; chữ gửi đi đọc đổi theo bảng phát âm
artifacts/GEO/demo/pronunciation.json.
  python3 tools/narrate.py check                 # mọi từ không phải tiếng Việt đều phải có cách đọc
  python3 tools/narrate.py tts [narration.json]  # trước khi quay: sinh tiếng + tệp mốc độ dài <narration>.audio.json
  python3 tools/narrate.py mux [narration.json]  # sau khi quay: ghép tiếng + dải phụ đề DƯỚI khung app, ghi .srt
Khoá: tệp .claude/secrets/gcloud_tts_key.local (tìm ngược lên cây thư mục) hoặc biến GEO_TTS_KEY_FILE."""
import base64, datetime, hashlib, json, os, re, shutil, subprocess, sys, tempfile, unicodedata, urllib.request
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
DEMO = TOOLS.parent
SERIES = DEMO.parents[2] / "demo"                 # artifacts/GEO/demo
CACHE, LOG = DEMO / "tts_cache", DEMO / "tts_chars.log"
LEAD, FPS, BAND = 0.15, 25, 112
MAX_NEW = 20000                                   # trần ký tự gọi mới, cộng dồn
BADGE = "Bản demo · dữ liệu mẫu · AI thật (Claude Sonnet)"


def run(args):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"{args[0]} lỗi:\n{r.stderr[-1500:]}{r.stdout[-500:]}")
    return r.stdout


def duration(f):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]))


def key():
    env = os.environ.get("GEO_TTS_KEY_FILE")
    files = [Path(env)] if env else [p / ".claude/secrets/gcloud_tts_key.local" for p in DEMO.parents]
    for f in files:
        if f.is_file():
            return f.read_text().strip()
    sys.exit("Không thấy tệp khoá TTS")


def table():
    return json.loads((SERIES / "pronunciation.json").read_text())


def spoken(text):
    t = table()
    pat = "|".join(re.escape(k) for k in sorted(t, key=len, reverse=True))
    return re.sub(rf"(?<!\w)(?:{pat})(?!\w)", lambda m: t[m.group(0)], text)


ONSET = "ngh|ng|nh|ch|gh|gi|kh|ph|th|tr|qu|b|c|d|đ|g|h|k|l|m|n|p|r|s|t|v|x"
NUCLEUS = ("oong|uyê|uya|uyu|oeo|iêu|yêu|oai|oay|uây|uôi|ươi|ươu|iê|yê|uô|ươ|ia|ua|ưa|ai|ay|ây|ao|au|âu|eo|êu|iu|oa|oă|oe|oi|ôi|ơi|"
           "ui|ưi|uy|ưu|uê|uâ|uơ|a|ă|â|e|ê|i|o|ô|ơ|u|ư|y")
TONES = {"\u0300", "\u0301", "\u0303", "\u0309", "\u0323"}


def vietnamese(word):
    """Đúng khuôn một âm tiết tiếng Việt (âm cuối tắc c, ch, p, t buộc mang thanh sắc hoặc nặng: 'chat' không phải)."""
    d = unicodedata.normalize("NFD", word.lower())
    tone = [c for c in d if c in TONES]
    base = unicodedata.normalize("NFC", "".join(c for c in d if c not in TONES))
    if base == "gi":
        return True
    m = re.fullmatch(rf"(?:{ONSET})?(?:{NUCLEUS})(ch|ng|nh|c|m|n|p|t)?", base) or re.fullmatch(r"gi(ch|ng|nh|c|m|n|p|t)", base)
    if not m or len(tone) > 1:
        return False
    return m.group(1) not in ("c", "ch", "p", "t") or tone[:1] in (["\u0301"], ["\u0323"])


def odd_tokens(text):
    """Từ không phải tiếng Việt, chữ viết tắt, số, ký hiệu."""
    out = []
    for tok in re.findall(r"[^\W_]+(?:[.,]\d+)*|[^\w\s.,:;?!\"“”()…\-]", text):
        if (any(c.isdigit() for c in tok) or not tok[0].isalnum() or sum(c.isupper() for c in tok) >= 2
                or re.fullmatch("[A-Z]", tok) or not vietnamese(tok)):
            out.append(tok)
    return out


def sentences():
    for f in [DEMO / "narration.json", SERIES / "narration-v2.json", SERIES / "narration-v3.json"]:
        for s in json.loads(f.read_text())["segments"]:
            yield s["id"], s["text"]
    for f in sorted((SERIES / "brand").glob("video*-loi-doc.json")):
        for group in json.loads(f.read_text()).values():
            if isinstance(group, list):
                for s in group:
                    yield s["id"], s["text"]


def check():
    found, missing = {}, []
    for sid, text in sentences():
        for tok in odd_tokens(text):
            found.setdefault(tok, spoken(tok))
        missing += [(sid, tok) for tok in odd_tokens(spoken(text))]
    for tok, how in sorted(found.items()):
        print(f"{tok:10} -> {how}")
    for sid, tok in missing:
        print(f"THIẾU {sid}: {tok}")
    print(f"từ cần cách đọc: {len(found)} · chưa có cách đọc: {len(missing)}")
    return not missing


def tts(text, voice, sid):
    say = spoken(text)
    mp3 = CACHE / f"{sid}.{hashlib.sha1(f'{voice}|{say}'.encode()).hexdigest()[:8]}.mp3"
    if mp3.exists():
        return mp3
    used = sum(int(x.split("\t")[1]) for x in LOG.read_text().splitlines()) if LOG.exists() else 0
    if used + len(say) > MAX_NEW:
        sys.exit(f"Vượt trần {MAX_NEW} ký tự gọi mới (đã {used})")
    body = {"input": {"text": say}, "voice": {"languageCode": "vi-VN", "name": voice},
            "audioConfig": {"audioEncoding": "MP3"}}
    req = urllib.request.Request("https://texttospeech.googleapis.com/v1/text:synthesize",
                                 data=json.dumps(body).encode(),
                                 headers={"x-goog-api-key": key(), "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as res:
        audio = base64.b64decode(json.load(res)["audioContent"])
    CACHE.mkdir(exist_ok=True)
    mp3.write_bytes(audio)
    with LOG.open("a") as log:
        log.write(f"{datetime.datetime.now():%Y-%m-%d %H:%M:%S}\t{len(say)}\t{mp3.stem}\n")
    return mp3


def stamp(t):
    ms = round(t * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"


def marker_span(video):
    """(giây đầu, giây hết) của màn tím mốc: mốc chung giữa video và nhật ký phụ đề."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-t", "90", "-i", str(video), "-vf", f"fps={FPS},crop=4:4:8:8,scale=1:1",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    first = None
    for i in range(len(raw) // 3):
        r, g, b = raw[3 * i:3 * i + 3]
        magenta = r > 180 and g < 80 and b > 180
        if magenta and first is None:
            first = i
        elif not magenta and first is not None:
            return first / FPS, i / FPS
    sys.exit("Không thấy màn mốc trong 90 giây đầu")


def mux(path, spec):
    raw = DEMO.parents[4] / "app/e2e/test-results/demo-raw"
    video, out = raw / f"{spec['raw']}.webm", (path.parent / spec["out"]).resolve()
    log = json.loads((raw / spec["cues"]).read_text())
    text = {s["id"]: s["text"] for s in spec["segments"]}
    begin, offset = marker_span(video)
    cues = [((c["t"] - log["card"]) / 1000 + begin - offset, c["id"]) for c in log["cues"]]
    mp3s = [tts(text[i], spec["voice"], i) for _, i in cues]
    length = duration(video) - offset
    end = max(length, cues[-1][0] + duration(mp3s[-1]) + 1.0)
    end = round(end * FPS) / FPS
    spans, srt = [], []
    for n, ((t, sid), mp3) in enumerate(zip(cues, mp3s), 1):
        speech = duration(mp3)
        nxt = cues[n][0] if n < len(cues) else end
        if t + LEAD + speech > nxt + 0.05:
            sys.exit(f"Lời '{sid}' chồng lên câu sau")
        stop = min(nxt, t + LEAD + speech + 0.7)
        spans.append((t, stop, sid))
        srt.append(f"{n}\n{stamp(t)} --> {stamp(stop - 0.02)}\n{text[sid]}\n")
        print(f"{sid:12} {t:7.2f}s  lời {speech:5.2f}")
    tmp = Path(tempfile.mkdtemp(prefix="geo-caption-"))
    frames = [{"text": "", "file": str(tmp / "empty.png")}] + [{"text": text[s], "file": str(tmp / f"{s}.png")} for _, _, s in spans]
    (tmp / "spec.json").write_text(json.dumps({"badge": BADGE, "frames": frames}))
    run(["node", str(TOOLS / "caption.mjs"), str(tmp / "spec.json")])
    # dải phụ đề là một luồng hình riêng, ghép DƯỚI khung app: khung app giữ nguyên cỡ và vị trí
    items, pos = [], 0
    for t, stop, sid in spans:
        a, b = round(t * FPS), round(stop * FPS)
        if a > pos:
            items.append(("empty", a - pos))
        items.append((sid, b - max(a, pos)))
        pos = b
    if round(end * FPS) > pos:
        items.append(("empty", round(end * FPS) - pos))
    lines = [f"file '{tmp / (name + '.png')}'\nduration {count / FPS:.3f}" for name, count in items]
    (tmp / "band.txt").write_text("\n".join(lines) + f"\nfile '{tmp / (items[-1][0] + '.png')}'\n")
    inputs = ["-ss", f"{offset:.3f}", "-i", str(video), "-f", "concat", "-safe", "0", "-i", str(tmp / "band.txt")]
    graph = [f"[0:v]fps={FPS},scale=1440:900,setsar=1,format=yuv420p,tpad=stop_mode=clone:stop_duration={max(0, end - length) + 0.2:.3f},trim=end={end:.3f}[app]",
             f"[1:v]fps={FPS},setsar=1,format=yuv420p,tpad=stop_mode=clone:stop_duration=1,trim=end={end:.3f}[band]",
             "[app][band]vstack[v]"]
    for n, ((t, _), mp3) in enumerate(zip(cues, mp3s), 1):
        inputs += ["-i", str(mp3)]
        graph.append(f"[{n + 1}:a]aresample=48000,adelay={int((t + LEAD) * 1000)}:all=1[a{n}]")
    graph.append("".join(f"[a{n}]" for n in range(1, len(cues) + 1))
                 + f"amix=inputs={len(cues)}:normalize=0:dropout_transition=0,apad,atrim=end={end:.3f}[a]")
    run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(graph), "-map", "[v]", "-map", "[a]",
         "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
         "-movflags", "+faststart", str(out)])
    out.with_suffix(".srt").write_text("\n".join(srt))
    shutil.rmtree(tmp)  # thư mục tạm của chính lần chạy này
    print(f"{out} · {duration(out):.2f}s · {len(cues)} câu · lệch đầu {offset:.2f}s")


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "check":
        sys.exit(0 if check() else 1)
    path = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else DEMO / "narration.json"
    spec = json.loads(path.read_text())
    if cmd == "tts":
        manifest, total = {}, 0.0
        for s in spec["segments"]:
            mp3 = tts(s["text"], spec["voice"], s["id"])
            manifest[s["id"]] = {"file": mp3.name, "seconds": duration(mp3)}
            total += manifest[s["id"]]["seconds"]
        (CACHE / f"{path.stem}.audio.json").write_text(json.dumps(manifest, indent=1))
        print(f"{path.name}: {len(manifest)} câu · {len({m['file'] for m in manifest.values()})} tệp tiếng · {total:.1f}s")
        return
    if cmd != "mux":
        sys.exit("dùng: narrate.py check | tts | mux")
    mux(path, spec)


if __name__ == "__main__":
    main()
