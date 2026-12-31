#!/usr/bin/env python3
"""K-GEOEX57: ghép hậu kỳ từ cảnh câm (shots/scene-NN.mp4 + log.json), không quay lại: lời TTS từng câu, phụ đề,
khung/mũi tên/chữ đỏ (SVG trong log), câu dài hơn cảnh thì giữ khung cuối (tpad). Xuất mp4 1920x1080 (app 1440x1080 bên trái,
cột phụ đề 480 bên phải), srt, <work>/cau.tsv. Mỗi câu trong log nhận thêm: lead (tiếng chậm lại), hold (giữ khung cuối thêm),
zoom (phóng to một vùng: [x, y, w, h, tỉ lệ, lúc bắt đầu, chỗ đặt x, y]).
    python3 v6-3d.post.py <shots>                (giữ hình, dời lời, phóng to kết quả)
    node v6-3d.subs.mjs <giọng> <shots>      (PNG phụ đề và chú thích)
    python3 v6-3d.assemble.py <giọng> <shots> <work> <tệp ra.mp4>"""
import json, pathlib, subprocess, sys

voice, shots, work, out = (pathlib.Path(a) for a in sys.argv[1:5])
work.mkdir(parents=True, exist_ok=True)
out.parent.mkdir(parents=True, exist_ok=True)
dur = json.loads((voice / "dur.json").read_text())
sub = json.loads((voice / "sub.json").read_text())
log = json.loads((shots / "log.json").read_text())
probe = lambda f: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]))
ts = lambda t: "%02d:%02d:%02d,%03d" % (round(t * 1000) // 3600000, round(t * 1000) % 3600000 // 60000, round(t * 1000) % 60000 // 1000, round(t * 1000) % 1000)
frame = lambda t: round(t * 25) / 25
LEAD = 0.25  # hình đi trước tiếng
srt, table, parts, total = [], [], [], 0.0
for sc, info in sorted(log.items()):
    cues = info["cues"]
    inputs = ["-i", str(shots / f"{sc}.mp4")]
    n = 1
    fc = [f"[0:v]split={len(cues)}" + "".join(f"[s{i}]" for i in range(len(cues)))]
    pairs, here = [], 0.0
    for i, c in enumerate(cues):
        code, a = c["code"], frame(c["start"])
        b = frame(max(c["end"], c["start"] + 0.5))
        lead = c.get("lead", LEAD)
        hold = c.get("hold", 0.0)
        need = frame(lead + dur[code] + 0.6)
        seg = frame(max(b - a, need) + hold)
        fc.append(f"[s{i}]trim={a:.2f}:{b:.2f},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={max(0.0, seg - (b - a)):.2f},trim=0:{seg:.2f}[t{i}]")
        v = f"t{i}"
        overlays = []
        for k, note in enumerate(c.get("notes", [])):
            overlays.append((shots / "notes" / f"{sc}-{i}-{k}.png", max(0.0, note["on"] - a), note["off"] - a, "0:0"))
        for k, (png, on, off, at) in enumerate(overlays):
            inputs += ["-i", str(png)]
            fc.append(f"[{v}][{n}:v]overlay={at}:enable='between(t,{on:.2f},{off:.2f})'[o{i}_{k}]")
            v = f"o{i}_{k}"
            n += 1
        # thu cảnh về khung app 1440x1080, thêm cột phụ đề; phụ đề tắt khi lời đọc hết
        fc.append(f"[{v}]scale=1440:1080:force_original_aspect_ratio=decrease,pad=1440:1080:(ow-iw)/2:0:color=0x14241f,pad=1920:1080:0:0:color=0x14241f[p{i}]")
        v = f"p{i}"
        inputs += ["-i", str(voice / f"sub-{code}.png")]
        fc.append(f"[{v}][{n}:v]overlay=1440:0:enable='between(t,{lead - LEAD:.2f},{lead + dur[code] + 0.6:.2f})'[q{i}]")
        v = f"q{i}"
        n += 1
        for k, (x, y, w, h, scale, on, ox, oy) in enumerate(c.get("zoom", [])):
            fc.append(f"[{v}]split[za{i}_{k}][zb{i}_{k}]")
            fc.append(f"[zb{i}_{k}]crop={w}:{h}:{x}:{y},scale={int(w * scale) // 2 * 2}:-2,pad=iw+8:ih+8:4:4:color=0xd40000[zc{i}_{k}]")
            fc.append(f"[za{i}_{k}][zc{i}_{k}]overlay={ox}:{oy}:enable='gte(t,{on:.2f})'[z{i}_{k}]")
            v = f"z{i}_{k}"
        if info.get("last") == i:
            fc.append(f"[{v}]fade=t=out:st={seg - 1.2:.2f}:d=1.2[f{i}]")
            v = f"f{i}"
        inputs += ["-i", str(voice / f"{code}.mp3")]
        fc.append(f"[{n}:a]adelay={int(lead * 1000)}:all=1,aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:{seg:.2f}[a{i}]")
        n += 1
        pairs.append(f"[{v}][a{i}]")
        srt.append(f"{len(srt) + 1}\n{ts(total + here + lead)} --> {ts(total + here + lead + dur[code])}\n{sub[code]}\n")
        table.append((sc, code, dur[code], seg, seg + 0.001 >= lead + dur[code]))
        here += seg
    fc.append("".join(pairs) + f"concat=n={len(cues)}:v=1:a=1[v][a]")
    part = work / f"{sc}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]", "-r", "25",
                    "-c:v", "libx264", "-crf", "23", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", str(part)], check=True)
    total += probe(part)
    parts.append(part)
    print(sc, f"{probe(part):.1f} s", flush=True)
(work / "list.txt").write_text("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(work / "list.txt"), "-c", "copy", "-movflags", "+faststart", str(out)], check=True)
out.with_suffix(".srt").write_text("\n".join(srt))
(work / "cau.tsv").write_text("cảnh\tcâu\tlời (s)\tcảnh (s)\tkết quả\n" + "".join(f"{c}\t{k}\t{d:.2f}\t{s:.2f}\t{'đạt' if ok else 'CẮT'}\n" for c, k, d, s, ok in table))
print(f"cảnh {len(parts)}, câu {len(table)}, câu nằm trọn trong cảnh {sum(t[4] for t in table)}/{len(table)}, dài {probe(out):.1f} s")
