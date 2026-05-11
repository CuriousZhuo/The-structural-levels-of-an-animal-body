#!/usr/bin/env python3
"""Synthesize all audio segments using MiMo-V2.5-TTS-VoiceDesign API.
Reads audio-segments.json, calls MiMo TTS for each segment, saves mp3 files.

Usage:
  python scripts/synthesize-mimo.py              # incremental (skip existing)
  python scripts/synthesize-mimo.py --force      # re-synthesize all
"""
import json, base64, os, sys, time, requests

API_KEY = "tp-ckwwezrbwtc9oj4x1e374iup94sxd9p0kctkie2i1iex2baz"
BASE_URL = "https://token-plan-cn.xiaomimimo.com/v1/chat/completions"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEGMENTS_FILE = os.path.join(ROOT, "audio-segments.json")
OUT_DIR = os.path.join(ROOT, "public", "audio")

VOICE_DESC = (
    "一位30岁男生物老师，声音清晰温暖，语速适中，有耐心和亲和力，"
    "适合初中课堂教学，像在给学生们讲解知识。请用自然的语气朗读下面的文本。"
)

FORCE = "--force" in sys.argv


def synthesize(text: str, out_path: str) -> bool:
    """Call MiMo TTS API. Returns True on success."""
    payload = {
        "model": "mimo-v2.5-tts-voicedesign",
        "messages": [
            {"role": "user", "content": VOICE_DESC},
            {"role": "assistant", "content": text},
        ],
        "audio": {"format": "mp3"},
        "max_tokens": 4096,
    }
    headers = {
        "Content-Type": "application/json",
        "api-key": API_KEY,
    }
    try:
        resp = requests.post(BASE_URL, json=payload, headers=headers, timeout=60)
        if resp.status_code != 200:
            print(f"  X HTTP {resp.status_code}: {resp.text[:200]}")
            return False
        data = resp.json()
        audio_data = (
            data.get("choices", [{}])[0]
            .get("message", {})
            .get("audio", {})
            .get("data")
        )
        if not audio_data:
            print(f"  X No audio data in response")
            return False
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        with open(out_path, "wb") as f:
            f.write(base64.b64decode(audio_data))
        return True
    except Exception as e:
        print(f"  X Exception: {e}")
        return False


def main():
    with open(SEGMENTS_FILE, "r", encoding="utf-8") as f:
        segments = json.load(f)

    total = len(segments)
    synthesized = skipped = failed = 0

    for i, seg in enumerate(segments):
        chapter = seg["chapter"]
        step = seg["step"]
        text = seg["text"]
        out_path = os.path.join(OUT_DIR, seg["audio"])

        label = f"{chapter}/{step}.mp3"

        if os.path.exists(out_path) and not FORCE:
            skipped += 1
            print(f"[{i+1:3d}/{total}] {label:30s} skip (exists)")
            continue

        start = time.time()
        print(f"[{i+1:3d}/{total}] {label:30s} ", end="", flush=True)
        ok = synthesize(text, out_path)
        elapsed = time.time() - start

        if ok:
            synthesized += 1
            size_kb = os.path.getsize(out_path) / 1024
            print(f"OK {elapsed:.0f}s {size_kb:.0f}KB")
        else:
            failed += 1
            print(f"FAILED")

        # Brief pause between requests to avoid rate limiting
        if i < total - 1:
            time.sleep(0.3)

    print()
    print(f"Done — synthesized {synthesized}, skipped {skipped}, failed {failed}")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
