#!/usr/bin/env python3
"""Lời đọc (Google Cloud TTS) và phụ đề .srt của video demo. narration.json là nguồn chữ DUY NHẤT: kịch bản quay
(app/e2e/demo/lego.demo.ts) in đúng câu đó lên hình và giữ đủ lâu theo độ dài tiếng.
Chạy: python3 tools/narrate.py tts   (trước khi quay: sinh tiếng)
      python3 tools/narrate.py mux   (sau khi quay: ghép tiếng theo mốc trong lego-cues.json)
Khoá: tệp .claude/secrets/gcloud_tts_key.local (tìm ngược lên cây thư mục) hoặc biến GEO_TTS_KEY_FILE."""
import base64, datetime, hashlib, json, os, subprocess, sys, urllib.request
from pathlib import Path

DEMO = Path(__file__).resolve().parent.parent
CACHE, LOG = DEMO / "tts_cache", DEMO / "tts_chars.log"
LEAD, FPS = 0.15, 25
MAX_SCRIPT, MAX_NEW = 3500, 8000        # trần ký tự: một kịch bản / cộng dồn gọi mới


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


def card_offset(video):
    """Giây trong video lúc màn tiêu đề (nền xanh đen) hiện: mốc chung giữa video và nhật ký phụ đề."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-t", "30", "-i", str(video), "-vf", f"fps={FPS},crop=4:4:8:8,scale=1:1",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    for i in range(len(raw) // 3):
        r, g, b = raw[3 * i:3 * i + 3]
        if r < 60 and g < 70 and 20 < b < 110:
            return i / FPS
    sys.exit("Không thấy màn tiêu đề trong 30 giây đầu")


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    spec = json.loads((DEMO / "narration.json").read_text())
    text = {s["id"]: s["text"] for s in spec["segments"]}
    chars = sum(map(len, text.values()))
    if chars > MAX_SCRIPT:
        sys.exit(f"Lời đọc {chars} ký tự > {MAX_SCRIPT}")
    if cmd == "tts":
        total = sum(duration(tts(t, spec["voice"])) for t in text.values())
        print(f"{len(text)} câu · {chars} ký tự · {total:.1f}s tiếng")
        return
    if cmd != "mux":
        sys.exit("dùng: narrate.py tts | mux")
    raw = DEMO.parents[4] / "app/e2e/test-results/demo-raw"
    video, out = raw / "10-lego-soan-de.webm", DEMO / spec["out"]
    log = json.loads((raw / "lego-cues.json").read_text())
    offset = card_offset(video)
    cues = [((c["t"] - log["card"]) / 1000, c["id"]) for c in log["cues"]]
    mp3s = [tts(text[i], spec["voice"]) for _, i in cues]
    length = duration(video) - offset
    end = max(length, cues[-1][0] + duration(mp3s[-1]) + 1.0)
    inputs, graph, srt = ["-ss", f"{offset:.3f}", "-i", str(video)], [], []
    for n, ((t, key_), mp3) in enumerate(zip(cues, mp3s), 1):
        speech = duration(mp3)
        nxt = cues[n][0] if n < len(cues) else end
        if t + LEAD + speech > nxt + 0.05:
            sys.exit(f"Lời '{key_}' chồng lên câu sau")
        inputs += ["-i", str(mp3)]
        graph.append(f"[{n}:a]aresample=48000,adelay={int((t + LEAD) * 1000)}:all=1[a{n}]")
        srt.append(f"{n}\n{stamp(t)} --> {stamp(min(nxt - 0.05, t + speech + 1.0))}\n{text[key_]}\n")
        print(f"{key_:9} {t:7.2f}s  lời {speech:5.2f}")
    graph.append("".join(f"[a{n}]" for n in range(1, len(cues) + 1))
                 + f"amix=inputs={len(cues)}:normalize=0:dropout_transition=0,apad,atrim=end={end:.3f}[a]")
    graph.append(f"[0:v]fps={FPS},tpad=stop_mode=clone:stop_duration={end - length + 0.1:.3f},trim=end={end:.3f}[v]")
    run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(graph), "-map", "[v]", "-map", "[a]",
         "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
         "-movflags", "+faststart", str(out)])
    out.with_suffix(".srt").write_text("\n".join(srt))
    print(f"{out} · {duration(out):.2f}s · {chars} ký tự lời đọc · lệch đầu {offset:.2f}s")


if __name__ == "__main__":
    main()
