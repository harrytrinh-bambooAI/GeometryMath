#!/usr/bin/env python3
"""K-GEOEX56: lời đọc bằng Google TTS. Khoá đọc từ GEO_TTS_KEY_FILE vào biến, chỉ gửi qua header, không in, không ghi.
    GEO_TTS_KEY_FILE=<tệp khoá> python3 v5-xoay-3d.tts.py <thư mục ra>
Mã lỗi HTTP (401/403/429...) thì dừng, thoát 1."""
import base64, json, os, pathlib, sys, urllib.error, urllib.request

out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
key = pathlib.Path(os.environ["GEO_TTS_KEY_FILE"]).read_text().strip()
for row in (pathlib.Path(__file__).parent / "v5-xoay-3d.lines.tsv").read_text().splitlines():
    if not row.strip() or row.startswith("#"):
        continue
    code, voice, _ = row.split("\t")
    body = {"input": {"text": voice}, "voice": {"languageCode": "vi-VN", "name": "vi-VN-Chirp3-HD-Achernar"},
            "audioConfig": {"audioEncoding": "MP3"}}
    req = urllib.request.Request("https://texttospeech.googleapis.com/v1/text:synthesize", json.dumps(body).encode(),
                                 {"Content-Type": "application/json", "X-Goog-Api-Key": key})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            (out / f"{code}.mp3").write_bytes(base64.b64decode(json.load(r)["audioContent"]))
    except urllib.error.HTTPError as e:
        sys.exit(f"Google TTS lỗi HTTP {e.code} ở câu {code}")
    print("giọng", code)
