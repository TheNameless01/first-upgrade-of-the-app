# Anatomia Atlas — Original Musical Compositions & Audio Provenance

All four musical works in `public/audio/` are **original compositions created specifically for Anatomia Atlas** (`D Dorian / F Major` unified harmonic palette for seamless emotional transitions).

## Directory Layout

| Directory | Composition | Tempo / Key | Score & Arrangement Spec | Expected Master Audio Files |
|---|---|---|---|---|
| `discovery-mysterious-piano/` | **The Unknown** (Discovery) | `66 BPM`, `4/4`, D Dorian / Dm suspended | `the-unknown.mid`, `the-unknown.spec.json` | `the-unknown.ogg` (`.m4a` / `.mp3` fallback) |
| `learning-cozy-piano/` | **The Study** (Learning) | `56 BPM`, `3/4`, F Major | `the-study.mid`, `the-study.spec.json` | `the-study.ogg` (`.m4a` / `.mp3` fallback) |
| `quiet-focus-piano/` | **Quiet Focus** (Extended Study / Quizzes) | `48 BPM`, `4/4`, F Major open fifths | `quiet-focus.mid`, `quiet-focus.spec.json` | `quiet-focus.ogg` (`.m4a` / `.mp3` fallback) |
| `transition-arrangements/` | **Discovery to Learning Bridge** | `60 BPM`, `4/4`, Dm9 → Fmaj9 pivot | `discovery-to-learning.mid`, `discovery-to-learning.spec.json` | Optional bridge / equal-power gain curves |

## Rendering Status (Important Notice)

In the current build container, neither a Lyria API credential (`GEMINI_API_KEY`) nor a local acoustic piano soundfont/renderer (`fluidsynth`, `timidity`, `.sf2` libraries) is present. Per project engineering honesty rules, synthesized sine waves or basic oscillators are **not** bundled or misrepresented as realistic piano recordings.

- **Included now:** Valid Standard MIDI Format 1 scores (`.mid`) + JSON mastering specs (`*.spec.json`) + the complete runtime crossfade audio engine configured to load `/audio/<dir>/<track>.{ogg,m4a,mp3}` lazily on user activation.
- **Next mastering step:** Render `the-unknown.mid`, `the-study.mid`, and `quiet-focus.mid` through a licensed felt-piano sample instrument (or generate original masters via Lyria 4 aligned to these specs at `-18 LUFS` / `-21 LUFS` quiet focus, `≤ -2 dBTP`, zero-crossing loop points) and drop the `.ogg`/`.m4a`/`.mp3` files into each corresponding folder. The engine detects and plays them immediately with zero code changes.
