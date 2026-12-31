#!/usr/bin/env python3
"""K-GEOEX57: lời đọc bằng Google TTS (giọng như v5, tốc độ 0.9). Khoá đọc từ GEO_TTS_KEY_FILE, chỉ gửi qua header.
    GEO_TTS_KEY_FILE=<tệp khoá> python3 v6-3d.tts.py <thư mục ra>   -> <mã>.mp3, dur.json, sub.json
Câu đã có (chữ không đổi) thì dùng lại. Mã lỗi HTTP thì dừng, thoát 1."""
import base64, json, os, pathlib, re, subprocess, sys, urllib.error, urllib.request

out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
key = pathlib.Path(os.environ["GEO_TTS_KEY_FILE"]).read_text().strip()
done = json.loads((out / "text.json").read_text()) if (out / "text.json").exists() else {}
dur, sub = {}, {}
for row in (pathlib.Path(__file__).parent / "v6-3d.lines.tsv").read_text().splitlines():
    if not row.strip() or row.startswith("#"):
        continue
    code, voice = row.split("\t")
    mp3 = out / f"{code}.mp3"
    if done.get(code) != voice or not mp3.exists():
        body = {"input": {"text": voice}, "voice": {"languageCode": "vi-VN", "name": "vi-VN-Chirp3-HD-Achernar"},
                "audioConfig": {"audioEncoding": "MP3", "speakingRate": 0.9}}
        req = urllib.request.Request("https://texttospeech.googleapis.com/v1/text:synthesize", json.dumps(body).encode(),
                                     {"Content-Type": "application/json", "X-Goog-Api-Key": key})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                mp3.write_bytes(base64.b64decode(json.load(r)["audioContent"]))
        except urllib.error.HTTPError as e:
            sys.exit(f"Google TTS lỗi HTTP {e.code} ở câu {code}")
        done[code] = voice
        (out / "text.json").write_text(json.dumps(done, ensure_ascii=False))
    dur[code] = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)]))
    sub[code] = re.sub(r"\b[A-Z](?: [A-Z]\b)+", lambda m: m.group(0).replace(" ", ""), voice)
(out / "dur.json").write_text(json.dumps(dur))
(out / "sub.json").write_text(json.dumps(sub, ensure_ascii=False))
print(len(dur), "câu, tổng", round(sum(dur.values())), "s")
