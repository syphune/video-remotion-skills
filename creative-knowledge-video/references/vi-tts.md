# Vietnamese narration: converting text a voice can read
Applies whenever the narration is Vietnamese and a TTS voice (e.g. edge-tts `vi-VN-NamMinhNeural` / `HoaiMyNeural`) reads it. Vietnamese voices read unknown Latin words with Vietnamese letter rules: they spell them out, drop them, or mangle them (`queue`, `index`, `idempotency`, `ACK`, `request(n)`). Fixing this one term at a time per project gives inconsistent results, so conversion is a pipeline step with a shared lexicon, not something each author improvises.

## Pipeline
1. Write the display text (`caption`) for the eye, as usual.
2. Run `node scripts/vi-tts-prep.mjs <script.json> [--lexicon project-lexicon.json] [--write]`. It derives the spoken text (`tts`) from the caption: numbers, units, symbols, `O(n)`, `500k`, ranges and lone capital letters (`worker A`) are read out in Vietnamese words; every term found in `assets/lexicon.vi.json` is replaced by its Vietnamese-readable form. A sentence that already has a hand-written `tts` is kept as an override but still checked.
3. The script exits non-zero and lists every token it could not convert (new English term, code, brackets, formulas). Resolve each one: add the term to a project lexicon file (`{"terms": {"sentinel": "xen ti nồ"}}`) if it will recur, or hand-write `tts` for that sentence. Never ship with unconverted tokens.
4. Verify by ear-proxy: `asr_check.py script <script.json>` synthesizes every `tts`, transcribes it back with faster-whisper and flags sentences whose transcript drifts from the text (see "Verification"). Rewrite flagged spoken forms, compare alternatives with `asr_check.py try "form A|form B|form C"`, rerun.
5. Report what the machine check could not decide. A low or high ASR score is evidence about intelligibility, not about naturalness; say a human has not listened unless one did.

## How to choose a spoken form (decision ladder)
Work down; stop at the first rung that sounds natural to a Vietnamese engineer.
1. **A plain Vietnamese word, if people really say it**: `queue` in prose → "hàng đợi" only when the video teaches the concept to beginners; if the audience says "queue" at work, use rung 3. Keep one choice per term across the whole video and the batch.
2. **Acronyms: say the letters the way engineers say them**, English letter names: `API` → "ây pi ai", `TTL` → "ti ti eo", `ID` → "ai đi", `DNS` → "đi en ét". Pronounceable acronyms are read as a word: `ACK` → "ắc", `NAT` → "nát", `RAM` → "ram". Complexity: `O(n)` → "ô en", `O(1)` → "ô một".
3. **English words engineers say aloud: respell with Vietnamese syllables**, separated by spaces, with tone marks that give the intended vowel and tone: `server` → "sơ vơ", `request` → "ri két", `index` → "in đếch". No hyphens (the voice pauses on them), no capital letters inside, no mixed Latin letters. Prefer common syllables the voice reads confidently; avoid syllables ending in unusual clusters.
4. **Keep the Latin word only if verified**: the voice reads it correctly in the check, and it is a proper noun with no Vietnamese rendering. Otherwise respell.
Identifiers and code: never read punctuation or camelCase; read the meaning (`gift_codes` → "gift codes" → lexicon). Code on screen stays code on screen; narrate what it does.
Numbers read as quantities: "một trăm hai mươi", "hai nghìn không trăm hai mươi mốt", 1.5 → "một phẩy năm". Units are words: GB → "ga bai", ms → "mi li giây", % → "phần trăm". Ranges: 60–120 → "sáu mươi đến một trăm hai mươi". Symbols: ÷ "chia", = "bằng", → "thành".
Names of people and products: use the common Vietnamese reading of the sound ("Kleppmann" → "clép man"); do not invent a reading you cannot defend.

## Lexicon
`assets/lexicon.vi.json` holds ~300 backend/infra/data terms (acronyms, products, everyday engineering words). Keys are lowercase; multi-word keys win over single words (`dead letter`, `read committed`); a trailing `s`/`es` on a key matches too. Add new terms to a project file, and promote a term to the shared lexicon once it has been verified and used twice. Lexicon entries must stay consistent: never give one term two spoken forms in the same video.
A form that sounds right in isolation can still fail between Vietnamese words: respell, rerun the check in sentence context (`script` mode), keep the winner.

## Verification
Setup once: `python3.12 -m venv .venv-asr && .venv-asr/bin/pip install faster-whisper edge-tts` (needs ffmpeg and network; downloads a Whisper model on first use; use Python 3.12 for wheel availability).
- `asr_check.py lexicon [--only a,b]`: each term inside a carrier phrase, scored against the intended form. Transcribing the original English word also counts as understood.
- `asr_check.py script <script.json>`: every sentence's `tts`.
- `asr_check.py try "A|B|C"`: pick between spoken forms.
Limits, stated plainly: Whisper mishears short isolated words and mixed-language audio, so a low score can be the recognizer's fault and a high score does not prove the voice sounds pleasant. Treat scores as a ranking among candidates and a smoke test for obviously mangled terms. The edge-tts service throttles bursts and sometimes returns transient errors; the script paces and retries. Cache synthesized clips; do not synthesize the same text twice.
Report in QA.md: which sentences were machine-checked, the lowest scores and what was changed, and that no human listened unless one did.

## Do not
- Do not leave an English term for the Vietnamese voice to guess.
- Do not rely on a quoted bad example in a prompt to a writer model: show only the good spoken form.
- Do not make spoken text add, drop or soften a claim, number or caveat relative to the caption.
