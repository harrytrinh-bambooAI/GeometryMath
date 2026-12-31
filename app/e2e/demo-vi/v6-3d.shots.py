#!/usr/bin/env python3
"""K-GEOEX57: cắt clip thô thành cảnh KHÔNG TIẾNG <shots>/scene-NN.mp4 (1440x1080) và ghi <shots>/log.json
(mỗi câu: mã, đầu, cuối theo giờ clip; chú thích: SVG + lúc hiện/tắt). Chỉ ghi đè cảnh được nêu.
    python3 v6-3d.shots.py <shots> scene-01 scene-06 ...      (từ test-results/demo-vi-raw)
Đầu mỗi cảnh trang nháy tím (mốc 'sync'); khung tím đầu tiên cho độ lệch giữa mốc và video."""
import json, pathlib, subprocess, sys

raw = pathlib.Path(__file__).parent.parent / "test-results/demo-vi-raw"
shots = pathlib.Path(sys.argv[1]); shots.mkdir(parents=True, exist_ok=True)
logf = shots / "log.json"
log = json.loads(logf.read_text()) if logf.exists() else {}
probe = lambda f: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]))


def magenta_at(f):
    px = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(f), "-t", "90", "-vf", "fps=25,scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    for i in range(len(px) // 3):
        r, g, b = px[3 * i:3 * i + 3]
        if r > 220 and g < 40 and b > 220:
            return i / 25
    sys.exit(f"không thấy khung đồng bộ trong {f.name}")


for sc in sys.argv[2:]:
    meta = json.loads((raw / f"{sc}.json").read_text())
    nf = raw / f"{sc}.notes.json"
    svgs = json.loads(nf.read_text()) if nf.exists() else []
    video = raw / f"{sc}.webm"
    marks = meta["marks"]
    shift = magenta_at(video) - next(m["t"] for m in marks if m["code"] == "sync")
    cues, notes = [], []
    for m in marks:
        code, t = m["code"], m["t"] + shift
        if code == "sync":
            continue
        if code == "_":
            cues[-1]["end"] = t
        elif code == "n-":
            for n in notes:
                n.setdefault("off", t)
        elif code.startswith("n") and code[1:].isdigit():
            notes.append({"svg": svgs[int(code[1:])], "on": t})
        else:
            cues.append({"code": code, "start": t})
    cut = cues[0]["start"] + 0.05
    length = min(probe(video), cues[-1]["end"] + 0.3) - cut
    for c in cues:
        c["start"], c["end"] = max(0.0, c["start"] - cut), min(length, c["end"] - cut)
        c["notes"] = [{"svg": n["svg"], "on": n["on"] - cut, "off": n["off"] - cut} for n in notes if c["start"] <= n["on"] - cut < c["end"]]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{cut:.3f}", "-t", f"{length:.3f}", "-i", str(video), "-an", "-vf", "fps=25",
                    "-c:v", "libx264", "-crf", "18", "-preset", "fast", "-pix_fmt", "yuv420p", str(shots / f"{sc}.mp4")], check=True)
    size = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(video)]).decode().strip().split(",")
    log[sc] = {"size": [int(x) for x in size], "length": probe(shots / f"{sc}.mp4"), "cues": cues, "failures": meta["failures"]}
    print(sc, f"{log[sc]['length']:.1f} s, {len(cues)} câu, lỗi bước {len(meta['failures'])}")
    logf.write_text(json.dumps(dict(sorted(log.items())), ensure_ascii=False, indent=1))
