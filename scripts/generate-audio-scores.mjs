#!/usr/bin/env node
/**
 * Generates original Standard MIDI Format 1 (.mid) composition scores and
 * arrangement specification sheets (.spec.json) for Anatomia Atlas under public/audio/.
 *
 * Zero external dependencies. Produces valid SMF Type-1 files with tempo, time
 * signature, expressive sustain pedal (CC64), velocity shaping, and seamless
 * harmonic loop boundaries ready for realistic piano rendering (DAW / Lyria / SoundFont).
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const audioRoot = path.join(root, 'public', 'audio');

const PPQ = 480; // Ticks per quarter note

function writeVarLen(value) {
  let buffer = value & 0x7f;
  const bytes = [];
  while ((value >>= 7) > 0) {
    buffer <<= 8;
    buffer |= (value & 0x7f) | 0x80;
  }
  while (true) {
    bytes.push(buffer & 0xff);
    if (buffer & 0x80) buffer >>= 8;
    else break;
  }
  return bytes;
}

function encodeTrack(events) {
  // events: [{ tick, bytes }]
  const sorted = [...events].sort((a, b) => a.tick - b.tick || a.order - b.order);
  const raw = [];
  let prevTick = 0;
  for (const ev of sorted) {
    const delta = Math.max(0, Math.round(ev.tick - prevTick));
    prevTick = ev.tick;
    raw.push(...writeVarLen(delta), ...ev.bytes);
  }
  // End of track meta event
  raw.push(0x00, 0xff, 0x2f, 0x00);

  const len = raw.length;
  const header = [
    0x4d, 0x54, 0x72, 0x6b, // MTrk
    (len >>> 24) & 0xff,
    (len >>> 16) & 0xff,
    (len >>> 8) & 0xff,
    len & 0xff,
  ];
  return Buffer.from([...header, ...raw]);
}

function buildMidiFile({ bpm, numerator = 4, denominatorPow2 = 2, tracks }) {
  const usPerQuarter = Math.round(60_000_000 / bpm);
  // Track 0: tempo & time signature meta track
  const metaEvents = [
    {
      tick: 0,
      order: 0,
      bytes: [
        0xff,
        0x51,
        0x03,
        (usPerQuarter >>> 16) & 0xff,
        (usPerQuarter >>> 8) & 0xff,
        usPerQuarter & 0xff,
      ],
    },
    {
      tick: 0,
      order: 1,
      bytes: [0xff, 0x58, 0x04, numerator, denominatorPow2, 24, 8],
    },
  ];

  const encodedTracks = [encodeTrack(metaEvents)];

  for (const t of tracks) {
    const evs = [];
    const ch = t.channel ?? 0;
    // Program change (0 = Acoustic Grand Piano)
    evs.push({ tick: 0, order: 0, bytes: [0xc0 | ch, t.program ?? 0] });
    // Expression & soft reverb defaults
    evs.push({ tick: 0, order: 1, bytes: [0xb0 | ch, 91, t.reverb ?? 64] });
    for (const n of t.notes) {
      const start = Math.round(n.beat * PPQ);
      const end = Math.round((n.beat + n.duration) * PPQ);
      evs.push({ tick: start, order: 2, bytes: [0x90 | ch, n.pitch, n.velocity] });
      evs.push({ tick: end, order: 1, bytes: [0x80 | ch, n.pitch, 0] });
    }
    for (const p of t.pedals ?? []) {
      evs.push({
        tick: Math.round(p.beat * PPQ),
        order: 1,
        bytes: [0xb0 | ch, 64, p.down ? 127 : 0],
      });
    }
    encodedTracks.push(encodeTrack(evs));
  }

  const numTracks = encodedTracks.length;
  const header = Buffer.from([
    0x4d, 0x54, 0x68, 0x64, // MThd
    0x00, 0x00, 0x00, 0x06, // header length
    0x00, 0x01, // format 1
    (numTracks >>> 8) & 0xff,
    numTracks & 0xff,
    (PPQ >>> 8) & 0xff,
    PPQ & 0xff,
  ]);
  return Buffer.concat([header, ...encodedTracks]);
}

function addChord(notes, beat, pitches, duration, velocity = 58) {
  pitches.forEach((pitch, idx) => {
    notes.push({
      beat: beat + idx * 0.04, // gentle natural arpeggiation
      pitch,
      duration: Math.max(0.25, duration - idx * 0.04),
      velocity: Math.max(25, Math.min(100, velocity - idx * 2)),
    });
  });
}

// ---------------------------------------------------------------------------
// Composition A: "The Unknown" (D Dorian / D minor suspended, 66 BPM, 16 bars)
// ---------------------------------------------------------------------------
function composeTheUnknown() {
  const lh = [];
  const rh = [];
  const pedals = [];
  // 4-bar phrase harmonic cycle x 4 variations (16 bars = 64 beats ~ 58.2s)
  const prog = [
    // Dm9(no3) -> Dm(sus2) -> Bbmaj7#11 -> Am11 -> Gm9 -> Asus4
    { bar: 0, bass: [38, 45, 52], mel: [[69, 1.5, 54], [72, 2.5, 58], [76, 3.25, 50]] }, // D2-A2-E3 | A4 C5 E5
    { bar: 1, bass: [38, 45, 53], mel: [[74, 0.5, 56], [79, 2.5, 52], [81, 3.5, 48]] }, // D2-A2-F3 | D5 G5 A5
    { bar: 2, bass: [34, 41, 50], mel: [[76, 0.5, 54], [74, 2.0, 50], [72, 3.25, 46]] }, // Bb1-F2-D3 | E5 D5 C5
    { bar: 3, bass: [33, 40, 48], mel: [[71, 0.5, 48], [69, 2.25, 44]] },                  // A1-E2-C3 | B4 A4
    { bar: 4, bass: [43, 50, 57], mel: [[70, 0.75, 55], [74, 2.0, 59], [77, 3.25, 52]] }, // G2-D3-A3 | Bb4 D5 F5
    { bar: 5, bass: [41, 48, 55], mel: [[76, 0.5, 56], [72, 2.5, 50], [84, 3.5, 45]] },  // F2-C3-G3 | E5 C5 C6 (high bell)
    { bar: 6, bass: [40, 47, 55], mel: [[74, 0.5, 52], [72, 2.0, 48], [69, 3.25, 46]] }, // E2-B2-G3 | D5 C5 A4
    { bar: 7, bass: [45, 52, 57], mel: [[72, 0.5, 46], [71, 2.5, 42]] },                  // A2-E3-A3 | C5 B4
    { bar: 8, bass: [38, 45, 52], mel: [[81, 0.5, 52], [79, 2.0, 48], [76, 3.0, 54]] }, // D2-A2-E3 | A5 G5 E5
    { bar: 9, bass: [36, 43, 52], mel: [[74, 0.75, 54], [76, 2.25, 56], [81, 3.5, 48]] }, // C2-G2-E3 | D5 E5 A5
    { bar: 10, bass: [34, 41, 50], mel: [[77, 0.5, 58], [76, 2.0, 52], [74, 3.25, 48]] }, // Bb1-F2-D3 | F5 E5 D5
    { bar: 11, bass: [33, 40, 50], mel: [[72, 0.5, 50], [74, 2.5, 46]] },                  // A1-E2-D3 | C5 D5
    { bar: 12, bass: [43, 50, 58], mel: [[74, 0.75, 50], [77, 2.25, 52], [76, 3.25, 48]] }, // Gm9
    { bar: 13, bass: [41, 48, 57], mel: [[72, 0.5, 48], [76, 2.0, 46], [79, 3.5, 43]] },   // Fmaj9
    { bar: 14, bass: [40, 45, 52], mel: [[74, 0.75, 46], [69, 2.5, 44]] },                  // Asus4/E
    { bar: 15, bass: [38, 45, 52], mel: [[69, 1.0, 42], [76, 2.75, 40]] },                  // Resolve open Dsus2 for seamless loop
  ];

  for (const item of prog) {
    const start = item.bar * 4;
    pedals.push({ beat: start + 0.05, down: true });
    pedals.push({ beat: start + 3.88, down: false });
    addChord(lh, start, item.bass, 3.7, 50);
    for (const [pitch, offset, vel] of item.mel) {
      rh.push({ beat: start + offset, pitch, duration: 1.4, velocity: vel });
    }
  }

  return buildMidiFile({
    bpm: 66,
    numerator: 4,
    denominatorPow2: 2,
    tracks: [
      { channel: 0, program: 0, reverb: 88, notes: rh, pedals },
      { channel: 1, program: 0, reverb: 84, notes: lh, pedals },
    ],
  });
}

// ---------------------------------------------------------------------------
// Composition B: "The Study" (F Major, 56 BPM, 3/4 cozy sway, 16 bars ~ 51.4s)
// ---------------------------------------------------------------------------
function composeTheStudy() {
  const lh = [];
  const rh = [];
  const pedals = [];
  const prog = [
    // Warm Fmaj9 -> Dm9 -> Bbmaj7 -> C6sus4 cycle
    { bar: 0, bass: [41, 48, 55], mel: [[69, 0.5, 52], [72, 1.5, 55], [74, 2.25, 50]] }, // F2-C3-G3 | A4 C5 D5
    { bar: 1, bass: [38, 45, 52], mel: [[72, 0.0, 54], [69, 1.5, 48]] },                  // D2-A2-E3 | C5 A4
    { bar: 2, bass: [46, 53, 60], mel: [[74, 0.5, 52], [72, 1.5, 49], [69, 2.25, 46]] }, // Bb2-F3-C4 | D5 C5 A4
    { bar: 3, bass: [48, 55, 62], mel: [[67, 0.0, 48], [69, 1.5, 46]] },                  // C3-G3-D4 | G4 A4
    { bar: 4, bass: [41, 48, 57], mel: [[72, 0.5, 54], [74, 1.5, 56], [77, 2.25, 52]] }, // Fmaj7
    { bar: 5, bass: [40, 48, 55], mel: [[76, 0.0, 53], [72, 1.5, 48]] },                  // C/E
    { bar: 6, bass: [38, 45, 53], mel: [[74, 0.5, 50], [72, 1.5, 48], [70, 2.25, 46]] }, // Dm7
    { bar: 7, bass: [43, 50, 57], mel: [[69, 0.0, 46], [67, 1.5, 44]] },                  // Gm9
    { bar: 8, bass: [46, 53, 62], mel: [[74, 0.5, 52], [77, 1.5, 54], [76, 2.25, 50]] }, // Bbmaj7
    { bar: 9, bass: [41, 48, 57], mel: [[72, 0.0, 50], [69, 1.75, 46]] },                 // Fmaj7
    { bar: 10, bass: [43, 50, 58], mel: [[70, 0.5, 48], [72, 1.5, 50], [74, 2.25, 47]] }, // Gm7
    { bar: 11, bass: [48, 55, 60], mel: [[72, 0.0, 48], [67, 1.5, 45]] },                  // C7sus4
    { bar: 12, bass: [41, 48, 55], mel: [[69, 0.5, 49], [72, 1.75, 51]] },                 // Fmaj9
    { bar: 13, bass: [38, 45, 52], mel: [[74, 0.5, 48], [72, 1.75, 46]] },                 // Dm9
    { bar: 14, bass: [46, 53, 60], mel: [[70, 0.5, 46], [69, 1.75, 44]] },                 // Bbmaj9
    { bar: 15, bass: [48, 55, 60], mel: [[67, 0.5, 44], [65, 1.75, 42]] },                 // Csus4 -> F
  ];

  for (const item of prog) {
    const start = item.bar * 3;
    pedals.push({ beat: start + 0.04, down: true });
    pedals.push({ beat: start + 2.88, down: false });
    addChord(lh, start, item.bass, 2.75, 48);
    for (const [pitch, offset, vel] of item.mel) {
      rh.push({ beat: start + offset, pitch, duration: 1.25, velocity: vel });
    }
  }

  return buildMidiFile({
    bpm: 56,
    numerator: 3,
    denominatorPow2: 2,
    tracks: [
      { channel: 0, program: 0, reverb: 68, notes: rh, pedals },
      { channel: 1, program: 0, reverb: 64, notes: lh, pedals },
    ],
  });
}

// ---------------------------------------------------------------------------
// Composition C: "Quiet Focus" (Sparse F Major / D minor, 48 BPM, 12 bars ~ 60s)
// ---------------------------------------------------------------------------
function composeQuietFocus() {
  const lh = [];
  const rh = [];
  const pedals = [];
  const frames = [
    { bar: 0, bass: [41, 53], top: [[69, 1.5, 40]] },
    { bar: 2, bass: [38, 50], top: [[72, 2.0, 38]] },
    { bar: 4, bass: [46, 58], top: [[69, 1.0, 39], [74, 3.0, 36]] },
    { bar: 6, bass: [48, 60], top: [[67, 1.5, 38]] },
    { bar: 8, bass: [41, 57], top: [[72, 1.25, 40], [76, 3.25, 35]] },
    { bar: 10, bass: [38, 52], top: [[69, 2.0, 37]] },
  ];
  for (const f of frames) {
    const start = f.bar * 4;
    pedals.push({ beat: start + 0.05, down: true });
    pedals.push({ beat: start + 7.75, down: false });
    addChord(lh, start, f.bass, 7.2, 42);
    for (const [pitch, offset, vel] of f.top) {
      rh.push({ beat: start + offset, pitch, duration: 3.5, velocity: vel });
    }
  }
  return buildMidiFile({
    bpm: 48,
    numerator: 4,
    denominatorPow2: 2,
    tracks: [
      { channel: 0, program: 0, reverb: 72, notes: rh, pedals },
      { channel: 1, program: 0, reverb: 70, notes: lh, pedals },
    ],
  });
}

// ---------------------------------------------------------------------------
// Composition D: "Discovery to Learning Bridge" (D minor -> F Major, 60 BPM, 4 bars)
// ---------------------------------------------------------------------------
function composeTransitionBridge() {
  const lh = [];
  const rh = [];
  const pedals = [];
  const bridge = [
    { bar: 0, bass: [38, 45, 52], mel: [[74, 0.5, 48], [72, 2.25, 46]] }, // Dm9
    { bar: 1, bass: [36, 48, 57], mel: [[69, 0.5, 46], [72, 2.25, 48]] }, // Fmaj7/C
    { bar: 2, bass: [34, 46, 57], mel: [[74, 0.5, 48], [72, 2.25, 46]] }, // Bbmaj7
    { bar: 3, bass: [36, 48, 55], mel: [[69, 0.5, 46], [67, 2.25, 44]] }, // C6/9sus4 -> F
  ];
  for (const b of bridge) {
    const start = b.bar * 4;
    pedals.push({ beat: start + 0.05, down: true });
    pedals.push({ beat: start + 3.85, down: false });
    addChord(lh, start, b.bass, 3.6, 46);
    for (const [pitch, offset, vel] of b.mel) {
      rh.push({ beat: start + offset, pitch, duration: 1.5, velocity: vel });
    }
  }
  return buildMidiFile({
    bpm: 60,
    numerator: 4,
    denominatorPow2: 2,
    tracks: [
      { channel: 0, program: 0, reverb: 78, notes: rh, pedals },
      { channel: 1, program: 0, reverb: 76, notes: lh, pedals },
    ],
  });
}

const specs = [
  {
    dir: 'discovery-mysterious-piano',
    mid: 'the-unknown.mid',
    spec: 'the-unknown.spec.json',
    build: composeTheUnknown,
    meta: {
      id: 'the-unknown',
      mode: 'discovery',
      title: 'The Unknown',
      key: 'D Dorian / D minor suspended',
      bpm: 66,
      timeSignature: '4/4',
      bars: 16,
      loopDurationSec: 58.18,
      instrumentation: ['Felt Grand Piano (close + hall 3.6s)', 'Subtle warm low-pass string pad'],
      targetLoudnessLufs: -18,
      targetAudioCandidates: ['the-unknown.ogg', 'the-unknown.m4a', 'the-unknown.mp3'],
      license: 'Original Anatomia Atlas Composition (CC BY 4.0 / Project Native)',
    },
  },
  {
    dir: 'learning-cozy-piano',
    mid: 'the-study.mid',
    spec: 'the-study.spec.json',
    build: composeTheStudy,
    meta: {
      id: 'the-study',
      mode: 'learning',
      title: 'The Study',
      key: 'F Major (relative major pivot from D minor)',
      bpm: 56,
      timeSignature: '3/4',
      bars: 16,
      loopDurationSec: 51.43,
      instrumentation: ['Intimate Felt Piano (soft hammer damper)', 'Minimal warm air support'],
      targetLoudnessLufs: -18,
      targetAudioCandidates: ['the-study.ogg', 'the-study.m4a', 'the-study.mp3'],
      license: 'Original Anatomia Atlas Composition (CC BY 4.0 / Project Native)',
    },
  },
  {
    dir: 'quiet-focus-piano',
    mid: 'quiet-focus.mid',
    spec: 'quiet-focus.spec.json',
    build: composeQuietFocus,
    meta: {
      id: 'quiet-focus',
      mode: 'quiet-focus',
      title: 'Quiet Focus',
      key: 'F Major / Open fifths',
      bpm: 48,
      timeSignature: '4/4',
      bars: 12,
      loopDurationSec: 60.0,
      instrumentation: ['Minimal Felt Solo Piano (pp-mp dynamic floor)'],
      targetLoudnessLufs: -21,
      targetAudioCandidates: ['quiet-focus.ogg', 'quiet-focus.m4a', 'quiet-focus.mp3'],
      license: 'Original Anatomia Atlas Composition (CC BY 4.0 / Project Native)',
    },
  },
  {
    dir: 'transition-arrangements',
    mid: 'discovery-to-learning.mid',
    spec: 'discovery-to-learning.spec.json',
    build: composeTransitionBridge,
    meta: {
      id: 'discovery-to-learning',
      mode: 'transition',
      title: 'Discovery to Learning Pivot',
      key: 'D minor -> F Major (Dm9 -> Fmaj7/C -> Bbmaj7 -> C6/9sus4)',
      bpm: 60,
      timeSignature: '4/4',
      bars: 4,
      loopDurationSec: 16.0,
      crossfadeCurve: 'equal-power cosine/sine',
      recommendedDurationsMs: {
        discoveryToLearning: 8000,
        learningToDiscovery: 8000,
        learningToQuietFocus: 5500,
        quietFocusToDiscovery: 7500,
      },
      license: 'Original Anatomia Atlas Composition (CC BY 4.0 / Project Native)',
    },
  },
];

for (const item of specs) {
  const dirPath = path.join(audioRoot, item.dir);
  fs.mkdirSync(dirPath, { recursive: true });
  const midiBuf = item.build();
  fs.writeFileSync(path.join(dirPath, item.mid), midiBuf);
  fs.writeFileSync(path.join(dirPath, item.spec), JSON.stringify(item.meta, null, 2) + '\n');
  console.log(`Generated ${item.dir}/${item.mid} (${midiBuf.byteLength} bytes) & ${item.spec}`);
}
