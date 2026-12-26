#!/usr/bin/env python3
"""Gắn slide mở đầu / kết vào một video thân. Cách dùng: README.md.
Chạy: python3 attach.py video1-soan-de.json [--body F] [--subtitle S] [--points "a|b|c"] [--narration F] [--out F]"""
import argparse, json, math, re, shutil, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "work/lego/demo/tools"))
import narrate  # TTS: cùng giọng, cùng cache, cùng tts_chars.log, cùng cách đọc khoá với phần thân

FPS, LEAD, GAP, TAIL, TARGET_DB = 25, 0.4, 0.25, 0.7, -20.0
ORDER = ["open", "bamboo", "product", "toc", "end"]
MIN = {"open": 6.0, "bamboo": 10.0, "product": 15.0, "toc": 7.0, "end": 7.0}
MAX_NEW_CHARS = 1500  # trần ký tự của một bộ lời đọc slide


def mean_db(f, ss=None, t=None):
    cut = (["-ss", f"{ss}", "-t", f"{t}"] if ss is not None else [])
    r = subprocess.run(["ffmpeg", *cut, "-i", str(f), "-vn", "-af", "volumedetect", "-f", "null", "-"],
                       capture_output=True, text=True, check=True)
    return float(re.search(r"mean_volume: (-?[\d.]+) dB", r.stderr).group(1))


def probe(f):
    return json.loads(narrate.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(f)]))


def srt_time(s):
    h, m, x = s.strip().split(":")
    return int(h) * 3600 + int(m) * 60 + float(x.replace(",", "."))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("config")
    for o in ("body", "subtitle", "points", "narration", "out"):
        ap.add_argument(f"--{o}")
    a = ap.parse_args()
    cfg_path = Path(a.config).resolve() if Path(a.config).exists() else HERE / a.config
    cfg = json.loads(cfg_path.read_text())
    brand = json.loads((HERE / "brand.json").read_text())

    def path(key):  # tham số dòng lệnh tính theo thư mục đang đứng, giá trị trong JSON theo thư mục của JSON
        cli = getattr(a, key, None)
        return Path(cli).resolve() if cli else (cfg_path.parent / cfg[key]).resolve()

    body, out, lines = path("body"), path("out"), json.loads(path("narration").read_text())
    thumb = out.with_name(out.stem + "-thumbnail.png") if a.out else path("thumb")
    check = out.with_name(out.stem + "-check") if a.out else path("check")
    cfg["subtitle"] = a.subtitle or cfg["subtitle"]
    cfg["points"] = a.points.split("|") if a.points else cfg["points"]
    chars = sum(len(x["text"]) for s in ORDER for x in lines[s])
    if chars > MAX_NEW_CHARS:
        sys.exit(f"Lời đọc slide {chars} ký tự > {MAX_NEW_CHARS}")

    info = probe(body)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    has_audio = any(s["codec_type"] == "audio" for s in info["streams"])
    W, H, body_len = v["width"], v["height"], float(info["format"]["duration"])

    # mỗi câu = một khung hình (phụ đề + ô đang nói); khung cuối của slide kéo dài tới độ dài tối thiểu
    frames = []
    for slide in ORDER:
        group = []
        for i, line in enumerate(lines[slide]):
            mp3 = narrate.tts(line["text"], brand["voice"])
            lead = LEAD if i == 0 else 0.0
            group.append({"slide": slide, "name": f"{slide}-{i}", "caption": line["text"], "hl": line.get("hl"),
                          "mp3": mp3, "lead": lead, "speech": narrate.duration(mp3),
                          "dur": lead + narrate.duration(mp3) + GAP})
        total = sum(f["dur"] for f in group) + TAIL - GAP
        group[-1]["dur"] += TAIL - GAP + max(0.0, MIN[slide] - total)
        group[0]["first"] = group[-1]["last"] = True
        for f in group:
            f["dur"] = math.ceil(f["dur"] * FPS) / FPS
        frames += group

    tmp = Path(tempfile.mkdtemp(prefix="geo-brand-"))
    spec = [{k: f[k] for k in ("slide", "name", "caption", "hl")} for f in frames] + [{"slide": "thumb", "name": "thumb"}]
    (tmp / "spec.json").write_text(json.dumps({"width": W, "height": H, "brand": brand, "video": cfg, "frames": spec}))
    narrate.run(["node", str(HERE / "slides.mjs"), str(tmp / "spec.json"), str(tmp)])

    inputs, graph, pads = [], [], []
    n = 0
    vf = f"scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:-1:-1,setsar=1,format=yuv420p"
    af = "aformat=sample_rates=48000:channel_layouts=mono"

    def still(f, k):
        nonlocal n
        d = f["dur"]
        inputs.extend(["-loop", "1", "-framerate", str(FPS), "-t", f"{d:.3f}", "-i", str(tmp / f"{f['name']}.png"),
                       "-i", str(f["mp3"])])
        fade = (",fade=t=in:d=0.3" if f.get("first") else "") + (f",fade=t=out:st={d - 0.3:.3f}:d=0.3" if f.get("last") else "")
        graph.append(f"[{n}:v]{vf}{fade}[v{k}]")
        gain = TARGET_DB - mean_db(f["mp3"])
        graph.append(f"[{n + 1}:a]{af},volume={gain:.2f}dB,alimiter=limit=0.95:level=false,"
                     f"adelay={int(f['lead'] * 1000)}:all=1,apad,atrim=end={d:.3f}[a{k}]")
        pads.append(f"[v{k}][a{k}]")
        n += 2

    intro = [f for f in frames if f["slide"] != "end"]
    outro = [f for f in frames if f["slide"] == "end"]
    for k, f in enumerate(intro):
        still(f, k)
    k = len(intro)
    inputs.extend(["-i", str(body)])
    graph.append(f"[{n}:v]fps={FPS},{vf},trim=end={body_len:.3f}[v{k}]")
    src = f"[{n}:a]" if has_audio else "anullsrc=r=48000:cl=mono,"
    graph.append(f"{src}{af},apad,atrim=end={body_len:.3f}[a{k}]")
    pads.append(f"[v{k}][a{k}]")
    n += 1
    for j, f in enumerate(outro, k + 1):
        still(f, j)
    graph.append("".join(pads) + f"concat=n={len(pads)}:v=1:a=1[v][a]")
    out.parent.mkdir(parents=True, exist_ok=True)
    narrate.run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(graph), "-map", "[v]", "-map", "[a]",
                 "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS),
                 "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(out)])

    # phụ đề: mở đầu + thân (dời mốc) + kết
    cues, t, starts = [], 0.0, {}
    def add(f, at):
        cues.append((at + f["lead"], at + f["lead"] + f["speech"] + GAP / 2, f["caption"]))
        s = starts.setdefault(f["slide"], [at, 0.0])
        s[1] += f["dur"]
    for f in intro:
        add(f, t)
        t += f["dur"]
    intro_len = t
    srt = body.with_suffix(".srt")
    if srt.exists():
        for block in re.split(r"\n\s*\n", srt.read_text().strip()):
            _, times, *text = block.splitlines()
            s, e = times.split("-->")
            cues.append((srt_time(s) + intro_len, srt_time(e) + intro_len, "\n".join(text)))
    t = intro_len + body_len
    for f in outro:
        add(f, t)
        t += f["dur"]
    out.with_suffix(".srt").write_text("\n".join(
        f"{i}\n{narrate.stamp(s)} --> {narrate.stamp(e)}\n{x}\n" for i, (s, e, x) in enumerate(cues, 1)))

    thumb.write_bytes((tmp / "thumb.png").read_bytes())

    # cổng kiểm: cỡ + codec + thời lượng + âm lượng từng slide + một khung mỗi slide
    check.mkdir(parents=True, exist_ok=True)
    o = probe(out)
    print(" · ".join(f"{s['codec_name']} {s.get('width', '')}x{s.get('height', '')}".strip(" x") for s in o["streams"]))
    got = float(o["format"]["duration"])
    print(f"thời lượng {got:.2f}s = mở đầu {intro_len:.2f} + thân {body_len:.2f} + kết {t - intro_len - body_len:.2f} ({t:.2f})")
    bad = abs(got - t) > 0.5
    for i, slide in enumerate(ORDER, 1):
        at, dur = starts[slide]
        db = mean_db(out, at, dur)
        bad |= not -26 <= db <= -14
        print(f"{slide:8} {at:7.2f}s  {dur:5.2f}s  {db} dB")
        narrate.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{at + dur - 0.8:.3f}", "-i", str(out),
                     "-frames:v", "1", str(check / f"{i}-{slide}.png")])
    print(f"{out}\nslide: {chars} ký tự lời đọc · khung kiểm: {check}")
    shutil.rmtree(tmp)  # thư mục tạm của chính lần chạy này
    if bad:
        sys.exit("KHÔNG ĐẠT: thời lượng hoặc âm lượng ngoài ngưỡng")


if __name__ == "__main__":
    main()
