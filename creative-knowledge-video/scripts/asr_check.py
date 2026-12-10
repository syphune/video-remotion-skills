#!/usr/bin/env python3
"""Round-trip check for Vietnamese narration: synthesize text with edge-tts, transcribe it back with
faster-whisper, and score how close the transcript is to what was meant. A proxy for listening:
a low score means the voice mangles that text (or Whisper cannot follow it), so rewrite the spoken form.

  asr_check.py lexicon [--only kiu,index] [--lexicon extra.json]     test lexicon entries in a carrier phrase
  asr_check.py try "ri két|rì két|ri kết"                              compare alternative spoken forms of one term
  asr_check.py script path/to/script.json                              test every sentence's `tts`
Options: --voice vi-VN-NamMinhNeural  --rate +15%  --model small  --threshold 0.75  --cache DIR
Needs ffmpeg on PATH. Setup (once): python3.12 -m venv .venv-asr && .venv-asr/bin/pip install faster-whisper edge-tts
Needs network for edge-tts and for the first model download. Not a substitute for a human listening to the final video.
"""
import time, argparse, difflib, hashlib, json, os, re, subprocess, sys, unicodedata
from pathlib import Path

def fold(s):
    s = s.replace("đ", "d").replace("Đ", "D")
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9 ]+", " ", s).split()

def score(intended, heard, originals):
    """Similarity of folded word sequences; words that Whisper wrote as the original English term count as heard."""
    a, b = fold(intended), fold(heard)
    for orig in originals:
        o = fold(orig)
        if o and " ".join(o) in " ".join(b):
            return 1.0
    if not a and not b: return 1.0
    return difflib.SequenceMatcher(None, " ".join(a), " ".join(b)).ratio()

def term_score(spoken, heard, originals):
    """Best fuzzy match of the spoken form anywhere in the transcript (the carrier phrase is ignored)."""
    a, b = fold(spoken), fold(heard)
    for orig in originals:
        o = fold(orig)
        if o and " ".join(o) in " ".join(b): return 1.0
    if not a: return 1.0
    n, best = len(a), 0.0
    for size in {max(1, n - 1), n, n + 1}:
        for i in range(0, max(1, len(b) - size + 1)):
            best = max(best, difflib.SequenceMatcher(None, " ".join(a), " ".join(b[i:i + size])).ratio())
    return best

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=["lexicon", "script", "try"])
    ap.add_argument("path", nargs="?")
    ap.add_argument("--only"); ap.add_argument("--lexicon")
    ap.add_argument("--voice", default="vi-VN-NamMinhNeural"); ap.add_argument("--rate", default="+15%")
    ap.add_argument("--model", default="small"); ap.add_argument("--threshold", type=float, default=0.75)
    ap.add_argument("--cache", default=str(Path.home() / ".cache" / "vi-tts-asr"))
    a = ap.parse_args()
    import numpy as np
    from faster_whisper import WhisperModel
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    Path(a.cache).mkdir(parents=True, exist_ok=True)
    edge = os.environ.get("EDGE_TTS") or str(Path(sys.executable).parent / "edge-tts")

    def synth(text):
        key = hashlib.sha256(f"{a.voice}|{a.rate}|{text}".encode()).hexdigest()[:20]
        out = Path(a.cache) / f"{key}.mp3"
        if not out.exists():
            time.sleep(1.0)                                   # pace requests: the service throttles bursts
            for attempt in range(8):
                r = subprocess.run([edge, "--voice", a.voice, f"--rate={a.rate}", "--text", text, "--write-media", str(out) + ".part"], capture_output=True)
                if r.returncode == 0: os.replace(str(out) + ".part", out); break
                err = r.stderr.decode(errors="replace")[-300:]
                time.sleep(min(20, 2 * 2 ** attempt))
            else: raise RuntimeError(f"edge-tts failed 8 times for: {text}\n{err}")
        return str(out)

    def hear(text):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", synth(text), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
        audio = np.frombuffer(raw, dtype=np.float32)      # decode with ffmpeg: avoids PyAV version mismatches
        segs, _ = model.transcribe(audio, language="vi", beam_size=5, vad_filter=False, condition_on_previous_text=False)
        return " ".join(s.text.strip() for s in segs)

    items = []   # (label, spoken text sent to the voice, intended text for scoring, acceptable original spellings)
    if a.mode == "lexicon":
        base = json.load(open(Path(__file__).parent.parent / "assets" / "lexicon.vi.json"))["terms"]
        extra = json.load(open(a.lexicon))["terms"] if a.lexicon else {}
        terms = {**base, **{k.lower(): v for k, v in extra.items()}}
        only = set(a.only.lower().split(",")) if a.only else None
        for k, v in terms.items():
            if only and k not in only: continue
            items.append((k, f"Thuật ngữ {v}, thuật ngữ {v}.", f"thuật ngữ {v} thuật ngữ {v}", [k]))
    elif a.mode == "try":
        for v in a.path.split("|"):
            items.append((v, f"Thuật ngữ {v}, thuật ngữ {v}.", v, []))
    else:
        script = json.load(open(a.path))
        for sc in script["scenes"]:
            for i, s in enumerate(sc["sentences"]):
                t = s.get("tts") or s["caption"]
                items.append((f'{sc.get("id","?")}#{i}', t, t, []))

    bad = 0
    for label, say, intended, originals in items:
        try: heard = hear(say)
        except RuntimeError as e:
            bad += 1; print(f"ERR  ----  {label}  (voice service unavailable, rerun later)"); continue
        sc = term_score(intended, heard, originals) if a.mode != "script" else score(intended, heard, originals)
        flag = "OK  " if sc >= a.threshold else "LOW "
        if sc < a.threshold: bad += 1
        print(f"{flag}{sc:.2f}  {label}\n       said : {say}\n       heard: {heard}" if sc < a.threshold else f"{flag}{sc:.2f}  {label}")
    print(f"\n{len(items)} checked, {bad} below {a.threshold}")
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
