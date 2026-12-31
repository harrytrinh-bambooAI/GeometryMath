#!/usr/bin/env python3
"""K-GEOEX56: ghép clip của v5-xoay-3d.demo.ts với giọng đọc + dải phụ đề dưới đáy (PNG, không cần libass) + SRT.
    python3 v5-xoay-3d.mux.py <thư mục giọng, có dur.json + sub-<mã>.png> <thư mục ra> <tên tệp không đuôi>"""
import json, pathlib, subprocess, sys

here = pathlib.Path(__file__).parent
voice, outdir, name = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3]
raw = here.parent / "test-results/demo-vi-raw"
meta = json.loads((raw / "v5-xoay-3d.json").read_text())
dur = json.loads((voice / "dur.json").read_text())
probe = lambda f: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]))
offset = meta["firstNav"]  # video bắt đầu từ lần vẽ đầu; "end" không dùng được vì máy tải nặng đóng trang rất lâu
marks = [(m["code"], m["t"] - offset) for m in meta["marks"]]
cut = max(0.0, marks[0][1] - 0.4)  # bỏ phần đăng nhập, tải trang
subs = {r.split("\t")[0]: r.split("\t")[2] for r in (here / "v5-xoay-3d.lines.tsv").read_text().splitlines() if r and r[0] != "#"}
inputs, fc, srt, v = ["-ss", f"{cut:.3f}", "-i", str(raw / "v5-xoay-3d.webm")], ["[0:v]fps=30,scale=1440:900,pad=1440:1012:0:0:color=0x14241f[v0]"], [], "v0"
ts = lambda t: "%02d:%02d:%02d,%03d" % (t // 3600, t % 3600 // 60, t % 60, round(t * 1000) % 1000)
audio = []
for i, (code, t) in enumerate(marks):
    a = t - cut + 0.3
    b = a + dur[code]
    inputs += ["-i", str(voice / f"{code}.mp3"), "-i", str(voice / f"sub-{code}.png")]
    na, ni = 1 + 2 * i, 2 + 2 * i
    fc.append(f"[{v}][{ni}:v]overlay=0:900:enable='between(t,{a:.2f},{b + 0.5:.2f})'[v{i + 1}]")
    v = f"v{i + 1}"
    fc.append(f"[{na}:a]adelay={int(a * 1000)}:all=1[a{i}]")
    audio.append(f"[a{i}]")
    srt.append(f"{i + 1}\n{ts(a)} --> {ts(b)}\n{subs[code]}\n")
total = probe(raw / "v5-xoay-3d.webm") - cut
fc.append("".join(audio) + f"amix=inputs={len(audio)}:normalize=0,apad,atrim=0:{total:.2f},aformat=channel_layouts=stereo[a]")
outdir.mkdir(parents=True, exist_ok=True)
(outdir / f"{name}.srt").write_text("\n".join(srt))
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fc), "-map", f"[{v}]", "-map", "[a]", "-t", f"{total:.2f}",
                "-c:v", "libx264", "-crf", "22", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
                "-movflags", "+faststart", str(outdir / f"{name}.mp4")], check=True)
print(f"cắt đầu {cut:.2f} s, dài {total:.1f} s")
for m in meta["failures"]:
    print("LỖI BƯỚC:", m)
