# Anatomia Atlas — Original Musical Compositions & Audio Provenance

All musical works in `public/audio/` are **original compositions created specifically for Anatomia Atlas** (`D Dorian / F Major` unified harmonic palette for seamless emotional transitions).

## Rendered Soundtrack Inventory (`48 kHz` Stereo, Seamless Reverb-Wrapped Loops)

| Directory | Composition | Tempo / Key | Duration | OGG Vorbis (`-q:a 5`) | MP3 (`192 kbps`) | Loudness / Peak |
|---|---|---|---|---|---|---|
| `discovery-mysterious-piano/` | **The Unknown** (Discovery) | `66 BPM`, `4/4`, D Dorian | `174.55s` (`2m 55s`) | `the-unknown.ogg` (`1.87 MB`) | `the-unknown.mp3` (`4.19 MB`) | `-18 LUFS` / `-2.6 dBTP` |
| `learning-cozy-piano/` | **The Study** (Learning) | `56 BPM`, `3/4`, F Major | `205.71s` (`3m 26s`) | `the-study.ogg` (`2.02 MB`) | `the-study.mp3` (`4.94 MB`) | `-18 LUFS` / `-2.9 dBTP` |
| `quiet-focus-piano/` | **Quiet Focus** (Quizzes) | `48 BPM`, `4/4`, F Major Open 5ths | `240.00s` (`4m 00s`) | `quiet-focus.ogg` (`2.12 MB`) | `quiet-focus.mp3` (`5.76 MB`) | `-21 LUFS` / `-5.5 dBTP` |
| `transition-arrangements/` | **Discovery to Learning Pivot** | `60 BPM`, `4/4`, Dm9 → Fmaj9 | `16.00s` | Bridge score preserved (`discovery-to-learning.mid`) | — | Crossfade handled dynamically by `MusicEngine` |

## Software Rendering & SoundFont Provenance

- **Synthesis Method**: Software-rendered MIDI synthesis (not live acoustic microphone recording) using **FluidSynth 2.3.1** (`LGPL`, 48 kHz stereo 32-bit float intermediate) followed by Node reverb-tail loop wrapping and **FFmpeg** two-pass EBU R128 mastering.
- **SoundFont**: **MuseScore_General_HQ SoundFont (`MuseScore_General_Full.sf3`, Debian package `0.2.1-1`)**, **MIT License**, incorporating:
  - *Splendid Grand* acoustic piano samples from AKAI S5000 (verified Public Domain) — used for `Grand Piano` (`Bank 0, Prog 0`) and `Mellow Grand Piano` (`Bank 8, Prog 0`).
  - *Warm Pad Expr.* (`Bank 17, Prog 89`) used subtly in `The Unknown` Sections II–III for soft ambient bloom beneath the piano.
  - SoundFont adaptation © 2018–2021 S. Christian Collins (`MIT`), *Fluid (R3) GM SoundFont* © 2000–2008 Frank Wen (`MIT`).
- **Source Scores & Reproduction**: Original SMF Type-1 MIDI files (`*.mid`) and specs (`*.spec.json`) remain preserved alongside the rendered tracks and are reproducible via `node scripts/generate-audio-scores.mjs && node scripts/render-audio-tracks.mjs`.
