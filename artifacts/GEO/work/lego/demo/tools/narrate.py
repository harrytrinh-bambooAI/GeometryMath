#!/usr/bin/env python3
"""Ghép lời đọc (Google Cloud TTS) và phụ đề .srt vào video demo, theo narration.json.
Chạy: python3 tools/narrate.py [narration.json]
Mỗi segment = một đoạn hình từ `start` tới `start` kế; lời dài hơn đoạn thì giữ khung cuối, không tua lời.
Khoá: tệp .claude/secrets/gcloud_tts_key.local (tìm ngược lên cây thư mục) hoặc biến GEO_TTS_KEY_FILE."""
import base64, datetime, hashlib, json, math, os, re, subprocess, sys, urllib.request
from pathlib import Path

DEMO = Path(__file__).resolve().parent.parent
CACHE, LOG = DEMO / "tts_cache", DEMO / "tts_chars.log"
LEAD, TAIL, FPS = 0.3, 0.2, 25          # giây lặng trước/sau lời; khung/giây của video
MAX_SCRIPT, MAX_NEW = 2500, 8000        # trần ký tự: một kịch bản / cộng dồn gọi mới


def run(args):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"{args[0]} lỗi:\n{r.stderr[-1500:]}")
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


def tts(text, voice):
    mp3 = CACHE / (hashlib.sha1(f"{voice}|{text}".encode()).hexdigest()[:16] + ".mp3")
    if mp3.exists():
        return mp3
    used = sum(int(x.split("\t")[1]) for x in LOG.read_text().splitlines()) if LOG.exists() else 0
    if used + len(text) > MAX_NEW:
        sys.exit(f"Vượt trần {MAX_NEW} ký tự gọi mới (đã {used})")
    body = {"input": {"text": text}, "voice": {"languageCode": "vi-VN", "name": voice},
            "audioConfig": {"audioEncoding": "MP3"}}
    req = urllib.request.Request("https://texttospeech.googleapis.com/v1/text:synthesize",
                                 data=json.dumps(body).encode(),
                                 headers={"x-goog-api-key": key(), "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as res:
        audio = base64.b64decode(json.load(res)["audioContent"])
    CACHE.mkdir(exist_ok=True)
    mp3.write_bytes(audio)
    with LOG.open("a") as log:
        log.write(f"{datetime.datetime.now():%Y-%m-%d %H:%M:%S}\t{len(text)}\t{mp3.stem}\n")
    return mp3


def stamp(t):
    ms = round(t * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"


def main():
    spec = json.loads((DEMO / (sys.argv[1] if len(sys.argv) > 1 else "narration.json")).read_text())
    video, out = DEMO / spec["video"], DEMO / spec["out"]
    if out.resolve() == video.resolve():
        sys.exit("`out` trùng `video`: không ghi đè bản gốc")
    segs, total = spec["segments"], duration(video)
    chars = sum(len(s["text"]) for s in segs)
    if chars > MAX_SCRIPT:
        sys.exit(f"Lời đọc {chars} ký tự > {MAX_SCRIPT}")
    starts = [float(s["start"]) for s in segs] + [total]
    if starts[0] != 0 or any(b <= a for a, b in zip(starts, starts[1:])):
        sys.exit("`start` phải bắt đầu từ 0, tăng dần và nhỏ hơn độ dài video")

    inputs, graph, srt, pads, now, n = ["-i", str(video)], [], [], "", 0.0, 0
    for i, seg in enumerate(segs):
        mp3 = tts(seg["text"], spec["voice"])
        speech = duration(mp3)
        length = starts[i + 1] - starts[i]
        frames = max(round(length * FPS), math.ceil((LEAD + speech + TAIL) * FPS))
        slot, hold = frames / FPS, max(0.0, frames / FPS - length)
        inputs += ["-i", str(mp3)]
        graph.append(f"[0:v]trim=start={starts[i]}:end={starts[i + 1]},setpts=PTS-STARTPTS,"
                     f"tpad=stop_mode=clone:stop_duration={hold + 0.1:.3f},trim=end_frame={frames}[v{i}]")
        graph.append(f"[{i + 1}:a]aresample=48000,adelay={int(LEAD * 1000)}:all=1,apad,"
                     f"atrim=end={slot:.3f},asetpts=PTS-STARTPTS[a{i}]")
        pads += f"[v{i}][a{i}]"
        # phụ đề: mỗi câu một dòng, chia thời gian theo số ký tự
        lines = [x for x in re.split(r"(?<=[.!?])\s+", seg["text"].strip()) if x]
        t = now + LEAD
        for line in lines:
            d = speech * len(line) / sum(map(len, lines))
            n += 1
            srt.append(f"{n}\n{stamp(t)} --> {stamp(t + d)}\n{line}\n")
            t += d
        print(f"{seg['scene']:7} {now:7.2f}s  hình {length:5.2f}  lời {speech:5.2f}  giữ khung {hold:4.2f}")
        now += slot
    graph.append(f"{pads}concat=n={len(segs)}:v=1:a=1[v][a]")
    run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(graph), "-map", "[v]", "-map", "[a]",
         "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
         "-movflags", "+faststart", str(out)])
    out.with_suffix(".srt").write_text("\n".join(srt))
    print(f"{out} · {duration(out):.2f}s · {chars} ký tự lời đọc")


if __name__ == "__main__":
    main()
