#!/usr/bin/env node
/**
 * Generates original Standard MIDI Format 1 (.mid) composition scores and
 * arrangement specification sheets (.spec.json) for Anatomia Atlas under public/audio/.
 *
 * Full-length multi-section compositions (2m55s Discovery, 3m26s Learning, 4m00s Quiet Focus)
 * with expressive sustain pedal (CC64), velocity phrasing, stereo imaging (CC10),
 * and seamless harmonic loop boundaries rendered via FluidSynth + MuseScore_General_Full.sf3.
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
  const sorted = [...events].sort((a, b) => a.tick - b.tick || a.order - b.order);
  const raw = [];
  let prevTick = 0;
  for (const ev of sorted) {
    const delta = Math.max(0, Math.round(ev.tick - prevTick));
    prevTick = ev.tick;
    raw.push(...writeVarLen(delta), ...ev.bytes);
  }
  raw.push(0x00, 0xff, 0x2f, 0x00);

  const len = raw.length;
  const header = [
    0x4d, 0x54, 0x72, 0x6b,
    (len >>> 24) & 0xff,
    (len >>> 16) & 0xff,
    (len >>> 8) & 0xff,
    len & 0xff,
  ];
  return Buffer.from([...header, ...raw]);
}

function buildMidiFile({ bpm, numerator = 4, denominatorPow2 = 2, tracks }) {
  const usPerQuarter = Math.round(60_000_000 / bpm);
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
    // Bank Select MSB (CC0) & LSB (CC32) before Program Change
    if (typeof t.bank === 'number') {
      evs.push({ tick: 0, order: 0, bytes: [0xb0 | ch, 0, t.bank] });
      evs.push({ tick: 0, order: 0, bytes: [0xb0 | ch, 32, 0] });
    }
    evs.push({ tick: 0, order: 0, bytes: [0xc0 | ch, t.program ?? 0] });
    // Channel volume (CC7), stereo pan (CC10), reverb send (CC91)
    evs.push({ tick: 0, order: 1, bytes: [0xb0 | ch, 7, t.channelVolume ?? 110] });
    evs.push({ tick: 0, order: 1, bytes: [0xb0 | ch, 10, t.pan ?? 64] });
    evs.push({ tick: 0, order: 1, bytes: [0xb0 | ch, 91, t.reverb ?? 64] });

    for (const n of t.notes) {
      const start = Math.max(0, Math.round(n.beat * PPQ));
      const end = Math.max(start + 30, Math.round((n.beat + n.duration) * PPQ));
      const vel = Math.max(12, Math.min(115, Math.round(n.velocity)));
      evs.push({ tick: start, order: 2, bytes: [0x90 | ch, n.pitch, vel] });
      evs.push({ tick: end, order: 1, bytes: [0x80 | ch, n.pitch, 0] });
    }
    for (const p of t.pedals ?? []) {
      evs.push({
        tick: Math.max(0, Math.round(p.beat * PPQ)),
        order: 1,
        bytes: [0xb0 | ch, 64, p.down ? 127 : 0],
      });
    }
    encodedTracks.push(encodeTrack(evs));
  }

  const numTracks = encodedTracks.length;
  const header = Buffer.from([
    0x4d, 0x54, 0x68, 0x64,
    0x00, 0x00, 0x00, 0x06,
    0x00, 0x01,
    (numTracks >>> 8) & 0xff,
    numTracks & 0xff,
    (PPQ >>> 8) & 0xff,
    PPQ & 0xff,
  ]);
  return Buffer.concat([header, ...encodedTracks]);
}

function addRolledChord(notes, beat, pitches, duration, velocity = 50, rollStep = 0.045) {
  pitches.forEach((pitch, idx) => {
    notes.push({
      beat: beat + idx * rollStep,
      pitch,
      duration: Math.max(0.4, duration - idx * rollStep),
      velocity: Math.max(20, velocity - idx * 2),
    });
  });
}

// ---------------------------------------------------------------------------
// Composition A: "The Unknown" (D Dorian, 66 BPM, 4/4, 48 bars = 174.55s)
// Section I (0-15): Mysterious Awakening (sparse rolled harmonies)
// Section II (16-31): Rising Curiosity (flowing 8th-note inner ripple + pad halo)
// Section III (32-47): Vast Observatory (high crystalline motifs -> peaceful loop)
// ---------------------------------------------------------------------------
function composeTheUnknown() {
  const rh = [];
  const lh = [];
  const pad = [];
  const pedals = [];

  // Section I: Bars 0-15 (Original motif)
  const sec1 = [
    { bar: 0, bass: [38, 45, 52], mel: [[69, 1.5, 54], [72, 2.5, 58], [76, 3.25, 50]] },
    { bar: 1, bass: [38, 45, 53], mel: [[74, 0.5, 56], [79, 2.5, 52], [81, 3.5, 48]] },
    { bar: 2, bass: [34, 41, 50], mel: [[76, 0.5, 54], [74, 2.0, 50], [72, 3.25, 46]] },
    { bar: 3, bass: [33, 40, 48], mel: [[71, 0.5, 48], [69, 2.25, 44]] },
    { bar: 4, bass: [43, 50, 57], mel: [[70, 0.75, 55], [74, 2.0, 59], [77, 3.25, 52]] },
    { bar: 5, bass: [41, 48, 55], mel: [[76, 0.5, 56], [72, 2.5, 50], [84, 3.5, 45]] },
    { bar: 6, bass: [40, 47, 55], mel: [[74, 0.5, 52], [72, 2.0, 48], [69, 3.25, 46]] },
    { bar: 7, bass: [45, 52, 57], mel: [[72, 0.5, 46], [71, 2.5, 42]] },
    { bar: 8, bass: [38, 45, 52], mel: [[81, 0.5, 52], [79, 2.0, 48], [76, 3.0, 54]] },
    { bar: 9, bass: [36, 43, 52], mel: [[74, 0.75, 54], [76, 2.25, 56], [81, 3.5, 48]] },
    { bar: 10, bass: [34, 41, 50], mel: [[77, 0.5, 58], [76, 2.0, 52], [74, 3.25, 48]] },
    { bar: 11, bass: [33, 40, 50], mel: [[72, 0.5, 50], [74, 2.5, 46]] },
    { bar: 12, bass: [43, 50, 58], mel: [[74, 0.75, 50], [77, 2.25, 52], [76, 3.25, 48]] },
    { bar: 13, bass: [41, 48, 57], mel: [[72, 0.5, 48], [76, 2.0, 46], [79, 3.5, 43]] },
    { bar: 14, bass: [40, 45, 52], mel: [[74, 0.75, 46], [69, 2.5, 44]] },
    { bar: 15, bass: [38, 45, 52], mel: [[69, 1.0, 42], [76, 2.75, 40]] },
  ];

  for (const item of sec1) {
    const start = item.bar * 4;
    pedals.push({ beat: start + 0.04, down: true });
    pedals.push({ beat: start + 3.88, down: false });
    addRolledChord(lh, start, item.bass, 3.7, 48);
    for (const [pitch, offset, vel] of item.mel) {
      rh.push({ beat: start + offset, pitch, duration: 1.5, velocity: vel });
    }
  }

  // Section II: Bars 16-31 (Flowing arpeggio ostinato & warm wonder counter-theme)
  const sec2 = [
    { bar: 16, arp: [38, 45, 52, 53, 57, 53], mel: [[74, 0.0, 58], [76, 1.5, 62], [81, 2.5, 60]] }, // Dm9
    { bar: 17, arp: [36, 43, 50, 52, 55, 52], mel: [[79, 0.5, 56], [76, 2.0, 54], [74, 3.0, 50]] }, // Csus2
    { bar: 18, arp: [34, 41, 48, 50, 53, 50], mel: [[77, 0.0, 60], [76, 1.5, 56], [74, 2.5, 52]] }, // Bbmaj9
    { bar: 19, arp: [33, 40, 48, 50, 52, 50], mel: [[72, 0.5, 52], [69, 2.25, 48]] },                // Am11
    { bar: 20, arp: [43, 50, 55, 57, 62, 57], mel: [[74, 0.0, 58], [77, 1.5, 62], [81, 2.5, 64]] }, // Gm9
    { bar: 21, arp: [41, 48, 55, 57, 60, 57], mel: [[84, 0.5, 60], [81, 2.0, 56], [79, 3.25, 52]] }, // Fmaj9
    { bar: 22, arp: [40, 47, 52, 55, 59, 55], mel: [[76, 0.0, 55], [74, 1.5, 52], [72, 2.75, 48]] }, // Em11
    { bar: 23, arp: [45, 52, 57, 59, 60, 59], mel: [[71, 0.5, 50], [72, 2.0, 52], [76, 3.25, 54]] }, // Asus4->Am
    { bar: 24, arp: [38, 45, 52, 53, 57, 53], mel: [[81, 0.0, 62], [79, 1.0, 56], [76, 2.0, 58], [74, 3.0, 54]] },
    { bar: 25, arp: [36, 43, 50, 52, 57, 52], mel: [[76, 0.5, 58], [79, 2.0, 60], [81, 3.25, 55]] },
    { bar: 26, arp: [34, 41, 50, 53, 57, 53], mel: [[86, 0.0, 60], [84, 1.5, 56], [81, 2.75, 54]] }, // Peak D6-C6-A5 gently
    { bar: 27, arp: [33, 40, 48, 52, 55, 52], mel: [[79, 0.5, 52], [76, 2.0, 50], [74, 3.25, 48]] },
    { bar: 28, arp: [43, 50, 57, 58, 62, 58], mel: [[77, 0.0, 56], [76, 1.5, 54], [74, 2.5, 50]] },
    { bar: 29, arp: [41, 48, 55, 57, 60, 57], mel: [[72, 0.5, 52], [74, 2.0, 50], [76, 3.25, 48]] },
    { bar: 30, arp: [40, 45, 52, 55, 57, 55], mel: [[74, 0.5, 48], [72, 2.0, 46], [69, 3.25, 44]] },
    { bar: 31, arp: [38, 45, 52, 53, 57, 53], mel: [[69, 0.5, 44], [72, 2.25, 42]] },
  ];

  const arpOffsets = [0, 0.5, 1.0, 1.5, 2.0, 3.0];
  for (const item of sec2) {
    const start = item.bar * 4;
    pedals.push({ beat: start + 0.04, down: true });
    pedals.push({ beat: start + 3.88, down: false });
    item.arp.forEach((p, idx) => {
      lh.push({
        beat: start + arpOffsets[idx],
        pitch: p,
        duration: idx === 0 ? 3.6 : 1.3,
        velocity: idx === 0 ? 48 : 36 + (idx % 2) * 4,
      });
    });
    for (const [pitch, offset, vel] of item.mel) {
      rh.push({ beat: start + offset, pitch, duration: 1.85, velocity: vel });
    }
    // Warm subtle ambient pad halo underneath on even bars
    if (item.bar % 2 === 0) {
      pad.push({ beat: start, pitch: item.arp[0] + 12, duration: 7.8, velocity: 22 });
      pad.push({ beat: start, pitch: item.arp[1] + 12, duration: 7.8, velocity: 20 });
    }
  }

  // Section III: Bars 32-47 (Crystalline spacious contemplation returning calmly to loop)
  const sec3 = [
    { bar: 32, bass: [38, 52, 57], mel: [[81, 0.5, 50], [88, 2.5, 46]] }, // Dm9 high E6 bell
    { bar: 33, bass: [38, 53, 60], mel: [[86, 1.0, 48], [84, 2.75, 44]] },
    { bar: 34, bass: [34, 50, 57], mel: [[81, 0.75, 48], [77, 2.5, 45]] },
    { bar: 35, bass: [33, 48, 55], mel: [[76, 1.0, 44], [72, 2.75, 42]] },
    { bar: 36, bass: [43, 50, 58], mel: [[74, 0.5, 49], [79, 2.0, 52], [81, 3.25, 46]] },
    { bar: 37, bass: [41, 48, 57], mel: [[76, 0.5, 48], [72, 2.5, 44]] },
    { bar: 38, bass: [36, 48, 55], mel: [[74, 0.75, 48], [76, 2.25, 46], [79, 3.5, 42]] },
    { bar: 39, bass: [40, 47, 55], mel: [[74, 0.75, 44], [71, 2.5, 40]] },
    { bar: 40, bass: [38, 45, 52], mel: [[69, 0.5, 48], [72, 2.0, 50], [76, 3.25, 46]] },
    { bar: 41, bass: [34, 41, 50], mel: [[74, 0.5, 48], [77, 2.25, 46]] },
    { bar: 42, bass: [41, 48, 57], mel: [[76, 0.75, 46], [72, 2.5, 43]] },
    { bar: 43, bass: [36, 43, 52], mel: [[74, 0.75, 44], [72, 2.5, 40]] },
    { bar: 44, bass: [43, 50, 57], mel: [[74, 0.5, 45], [72, 2.5, 42]] },
    { bar: 45, bass: [41, 48, 55], mel: [[69, 0.75, 42], [72, 2.5, 40]] },
    { bar: 46, bass: [40, 45, 52], mel: [[69, 1.0, 39], [64, 2.75, 36]] }, // E2-A2-E3 resolving calm
    { bar: 47, bass: [38, 45, 52], mel: [[69, 1.25, 36]] },               // Open Dsus2 into loop start!
  ];

  for (const item of sec3) {
    const start = item.bar * 4;
    pedals.push({ beat: start + 0.04, down: true });
    pedals.push({ beat: start + 3.88, down: false });
    addRolledChord(lh, start, item.bass, 3.7, 43);
    for (const [pitch, offset, vel] of item.mel) {
      rh.push({ beat: start + offset, pitch, duration: 2.1, velocity: vel });
    }
    if (item.bar >= 32 && item.bar <= 42 && item.bar % 2 === 0) {
      pad.push({ beat: start, pitch: item.bass[0] + 12, duration: 7.8, velocity: 16 });
    }
  }

  return buildMidiFile({
    bpm: 66,
    numerator: 4,
    denominatorPow2: 2,
    tracks: [
      { channel: 0, bank: 0, program: 0, pan: 58, channelVolume: 112, reverb: 86, notes: rh, pedals },
      { channel: 1, bank: 8, program: 0, pan: 70, channelVolume: 104, reverb: 82, notes: lh, pedals },
      { channel: 2, bank: 17, program: 89, pan: 64, channelVolume: 56, reverb: 96, notes: pad, pedals: [] },
    ],
  });
}

// ---------------------------------------------------------------------------
// Composition B: "The Study" (F Major, 56 BPM, 3/4 cozy sway, 64 bars = 205.71s)
// Uses Bank 8 Program 0 (Mellow Grand Piano) for warm, intimate felt-like tone
// ---------------------------------------------------------------------------
function composeTheStudy() {
  const rh = [];
  const lh = [];
  const pedals = [];

  // Section I (0-15): Original warm hearth 3/4 motif
  const sec1 = [
    { bar: 0, bass: [41, 48, 55], mel: [[69, 0.5, 52], [72, 1.5, 55], [74, 2.25, 50]] },
    { bar: 1, bass: [38, 45, 52], mel: [[72, 0.0, 54], [69, 1.5, 48]] },
    { bar: 2, bass: [46, 53, 60], mel: [[74, 0.5, 52], [72, 1.5, 49], [69, 2.25, 46]] },
    { bar: 3, bass: [48, 55, 62], mel: [[67, 0.0, 48], [69, 1.5, 46]] },
    { bar: 4, bass: [41, 48, 57], mel: [[72, 0.5, 54], [74, 1.5, 56], [77, 2.25, 52]] },
    { bar: 5, bass: [40, 48, 55], mel: [[76, 0.0, 53], [72, 1.5, 48]] },
    { bar: 6, bass: [38, 45, 53], mel: [[74, 0.5, 50], [72, 1.5, 48], [70, 2.25, 46]] },
    { bar: 7, bass: [43, 50, 57], mel: [[69, 0.0, 46], [67, 1.5, 44]] },
    { bar: 8, bass: [46, 53, 62], mel: [[74, 0.5, 52], [77, 1.5, 54], [76, 2.25, 50]] },
    { bar: 9, bass: [41, 48, 57], mel: [[72, 0.0, 50], [69, 1.75, 46]] },
    { bar: 10, bass: [43, 50, 58], mel: [[70, 0.5, 48], [72, 1.5, 50], [74, 2.25, 47]] },
    { bar: 11, bass: [48, 55, 60], mel: [[72, 0.0, 48], [67, 1.5, 45]] },
    { bar: 12, bass: [41, 48, 55], mel: [[69, 0.5, 49], [72, 1.75, 51]] },
    { bar: 13, bass: [38, 45, 52], mel: [[74, 0.5, 48], [72, 1.75, 46]] },
    { bar: 14, bass: [46, 53, 60], mel: [[70, 0.5, 46], [69, 1.75, 44]] },
    { bar: 15, bass: [48, 55, 60], mel: [[67, 0.5, 44], [65, 1.75, 42]] },
  ];

  for (const item of sec1) {
    const start = item.bar * 3;
    pedals.push({ beat: start + 0.04, down: true });
    pedals.push({ beat: start + 2.86, down: false });
    addRolledChord(lh, start, item.bass, 2.75, 46);
    for (const [pitch, offset, vel] of item.mel) {
      rh.push({ beat: start + offset, pitch, duration: 1.35, velocity: vel });
    }
  }

  // Section II (16-31): Rolling 3/4 companion accompaniment & singing middle-register line
  const sec2 = [
    { bar: 16, arp: [41, 48, 55, 57], mel: [[69, 0.0, 50], [70, 1.0, 52], [72, 2.0, 54]] }, // Fmaj9
    { bar: 17, arp: [40, 48, 55, 57], mel: [[77, 0.0, 55], [76, 1.5, 51], [72, 2.25, 48]] }, // C6/E
    { bar: 18, arp: [38, 45, 53, 57], mel: [[74, 0.0, 52], [72, 1.5, 49]] },                // Dm9
    { bar: 19, arp: [43, 50, 57, 58], mel: [[70, 0.5, 48], [69, 1.5, 46], [67, 2.25, 44]] }, // Gm9
    { bar: 20, arp: [46, 53, 58, 62], mel: [[74, 0.0, 52], [77, 1.5, 55]] },                // Bbmaj7
    { bar: 21, arp: [45, 52, 57, 60], mel: [[76, 0.0, 52], [72, 1.5, 48], [69, 2.25, 46]] }, // Am7
    { bar: 22, arp: [43, 50, 57, 58], mel: [[74, 0.0, 50], [72, 1.5, 48]] },                // Gm9
    { bar: 23, arp: [48, 55, 60, 62], mel: [[72, 0.0, 48], [67, 1.5, 45]] },                // C9sus4
    { bar: 24, arp: [41, 48, 55, 60], mel: [[81, 0.0, 54], [79, 1.0, 51], [77, 2.0, 49]] }, // High warmth
    { bar: 25, arp: [40, 48, 55, 60], mel: [[76, 0.0, 50], [74, 1.5, 48]] },
    { bar: 26, arp: [38, 45, 52, 57], mel: [[74, 0.5, 50], [76, 1.5, 52], [77, 2.25, 50]] },
    { bar: 27, arp: [43, 50, 57, 62], mel: [[72, 0.0, 48], [69, 1.5, 45]] },
    { bar: 28, arp: [46, 53, 60, 62], mel: [[74, 0.5, 49], [72, 1.5, 47], [70, 2.25, 45]] },
    { bar: 29, arp: [41, 48, 57, 60], mel: [[69, 0.0, 48], [72, 1.5, 46]] },
    { bar: 30, arp: [43, 50, 58, 62], mel: [[70, 0.5, 46], [69, 1.75, 44]] },
    { bar: 31, arp: [48, 55, 60, 62], mel: [[67, 0.0, 45], [69, 1.5, 44]] },
  ];

  const waltzBeats = [0, 0.75, 1.5, 2.25];
  for (const item of sec2) {
    const start = item.bar * 3;
    pedals.push({ beat: start + 0.04, down: true });
    pedals.push({ beat: start + 2.86, down: false });
    item.arp.forEach((p, idx) => {
      lh.push({
        beat: start + waltzBeats[idx],
        pitch: p,
        duration: idx === 0 ? 2.7 : 1.15,
        velocity: idx === 0 ? 46 : 36 + idx * 2,
      });
    });
    for (const [pitch, offset, vel] of item.mel) {
      rh.push({ beat: start + offset, pitch, duration: 1.4, velocity: vel });
    }
  }

  // Section III (32-47): Golden Afternoon (gentle upper voice duet & inner warmth)
  const sec3 = [
    { bar: 32, bass: [41, 53, 60], mel: [[77, 0.0, 50], [81, 1.0, 52], [79, 2.0, 48]] },
    { bar: 33, bass: [45, 52, 60], mel: [[76, 0.0, 49], [72, 1.5, 46]] },
    { bar: 34, bass: [46, 53, 62], mel: [[74, 0.5, 48], [77, 1.5, 50], [76, 2.25, 47]] },
    { bar: 35, bass: [48, 55, 62], mel: [[74, 0.0, 47], [72, 1.5, 44]] },
    { bar: 36, bass: [38, 50, 57], mel: [[74, 0.5, 48], [76, 1.5, 50], [77, 2.25, 48]] },
    { bar: 37, bass: [43, 50, 58], mel: [[74, 0.0, 46], [70, 1.5, 44]] },
    { bar: 38, bass: [41, 48, 57], mel: [[72, 0.5, 48], [69, 1.75, 45]] },
    { bar: 39, bass: [48, 55, 60], mel: [[67, 0.0, 44], [69, 1.5, 43]] },
    { bar: 40, bass: [46, 53, 60], mel: [[74, 0.5, 49], [72, 1.5, 47], [69, 2.25, 45]] },
    { bar: 41, bass: [45, 52, 60], mel: [[72, 0.0, 48], [69, 1.5, 44]] },
    { bar: 42, bass: [43, 50, 58], mel: [[70, 0.5, 46], [74, 1.5, 48], [72, 2.25, 45]] },
    { bar: 43, bass: [48, 55, 62], mel: [[69, 0.0, 45], [67, 1.5, 43]] },
    { bar: 44, bass: [38, 45, 52], mel: [[69, 0.5, 46], [72, 1.75, 48]] },
    { bar: 45, bass: [46, 53, 60], mel: [[74, 0.5, 47], [72, 1.75, 45]] },
    { bar: 46, bass: [43, 50, 57], mel: [[69, 0.5, 44], [67, 1.75, 42]] },
    { bar: 47, bass: [48, 55, 60], mel: [[67, 0.5, 42], [65, 2.0, 40]] },
  ];

  for (const item of sec3) {
    const start = item.bar * 3;
    pedals.push({ beat: start + 0.04, down: true });
    pedals.push({ beat: start + 2.86, down: false });
    addRolledChord(lh, start, item.bass, 2.75, 44);
    for (const [pitch, offset, vel] of item.mel) {
      rh.push({ beat: start + offset, pitch, duration: 1.4, velocity: vel });
    }
  }

  // Section IV (48-63): Settling breath returning seamlessly into Bar 0
  const sec4 = [
    { bar: 48, bass: [41, 48, 55], mel: [[69, 0.5, 48], [72, 1.5, 50]] },
    { bar: 49, bass: [38, 45, 52], mel: [[74, 0.0, 48], [72, 1.5, 45]] },
    { bar: 50, bass: [46, 53, 60], mel: [[70, 0.5, 46], [69, 1.75, 44]] },
    { bar: 51, bass: [48, 55, 60], mel: [[67, 0.0, 44], [69, 1.5, 42]] },
    { bar: 52, bass: [41, 48, 57], mel: [[72, 0.5, 46], [74, 1.75, 48]] },
    { bar: 53, bass: [40, 48, 55], mel: [[72, 0.0, 45], [69, 1.5, 42]] },
    { bar: 54, bass: [38, 45, 53], mel: [[70, 0.5, 44], [69, 1.75, 42]] },
    { bar: 55, bass: [43, 50, 57], mel: [[67, 0.0, 42], [69, 1.5, 41]] },
    { bar: 56, bass: [46, 53, 62], mel: [[72, 0.5, 45], [74, 1.75, 46]] },
    { bar: 57, bass: [41, 48, 57], mel: [[72, 0.0, 44], [69, 1.75, 42]] },
    { bar: 58, bass: [43, 50, 58], mel: [[70, 0.5, 43], [69, 1.75, 41]] },
    { bar: 59, bass: [48, 55, 60], mel: [[67, 0.0, 42], [65, 1.75, 40]] },
    { bar: 60, bass: [41, 48, 55], mel: [[69, 0.5, 43], [72, 1.75, 44]] },
    { bar: 61, bass: [38, 45, 52], mel: [[69, 0.75, 41]] },
    { bar: 62, bass: [46, 53, 60], mel: [[69, 0.75, 39], [67, 2.0, 38]] },
    { bar: 63, bass: [48, 55, 60], mel: [[65, 0.75, 37]] },
  ];

  for (const item of sec4) {
    const start = item.bar * 3;
    pedals.push({ beat: start + 0.04, down: true });
    pedals.push({ beat: start + 2.86, down: false });
    addRolledChord(lh, start, item.bass, 2.75, 42);
    for (const [pitch, offset, vel] of item.mel) {
      rh.push({ beat: start + offset, pitch, duration: 1.5, velocity: vel });
    }
  }

  return buildMidiFile({
    bpm: 56,
    numerator: 3,
    denominatorPow2: 2,
    tracks: [
      { channel: 0, bank: 8, program: 0, pan: 59, channelVolume: 112, reverb: 72, notes: rh, pedals },
      { channel: 1, bank: 8, program: 0, pan: 69, channelVolume: 102, reverb: 68, notes: lh, pedals },
    ],
  });
}

// ---------------------------------------------------------------------------
// Composition C: "Quiet Focus" (F Major Open Fifths, 48 BPM, 4/4, 48 bars = 240.00s)
// Minimal, spacious solo piano with soft pp-mp touch for deep quiz concentration
// ---------------------------------------------------------------------------
function composeQuietFocus() {
  const rh = [];
  const lh = [];
  const pedals = [];

  const frames = [
    // Cycle 1: Original quiet sanctuary (bars 0-11)
    { bar: 0, bass: [41, 53], top: [[69, 1.5, 40]] },
    { bar: 2, bass: [38, 50], top: [[72, 2.0, 38]] },
    { bar: 4, bass: [46, 58], top: [[69, 1.0, 39], [74, 3.0, 36]] },
    { bar: 6, bass: [48, 60], top: [[67, 1.5, 38]] },
    { bar: 8, bass: [41, 57], top: [[72, 1.25, 40], [76, 3.25, 35]] },
    { bar: 10, bass: [38, 52], top: [[69, 2.0, 37]] },
    // Cycle 2: Gentle upper-harmony expansion (bars 12-23)
    { bar: 12, bass: [43, 55], top: [[74, 1.5, 39], [77, 4.25, 36]] },
    { bar: 14, bass: [45, 57], top: [[72, 1.75, 38]] },
    { bar: 16, bass: [46, 58], top: [[74, 1.25, 40], [81, 4.5, 35]] },
    { bar: 18, bass: [41, 53], top: [[76, 2.0, 38]] },
    { bar: 20, bass: [43, 57], top: [[74, 1.5, 37], [72, 4.5, 35]] },
    { bar: 22, bass: [48, 60], top: [[69, 2.0, 36]] },
    // Cycle 3: Delicate bell resonance (bars 24-35)
    { bar: 24, bass: [41, 55], top: [[81, 1.5, 39], [79, 4.5, 35]] },
    { bar: 26, bass: [38, 52], top: [[77, 2.0, 37]] },
    { bar: 28, bass: [46, 60], top: [[74, 1.5, 38], [76, 4.75, 34]] },
    { bar: 30, bass: [41, 53], top: [[72, 2.25, 36]] },
    { bar: 32, bass: [43, 55], top: [[70, 1.5, 37], [74, 4.5, 34]] },
    { bar: 34, bass: [48, 60], top: [[67, 2.0, 35]] },
    // Cycle 4: Soft return & seamless resolve (bars 36-47)
    { bar: 36, bass: [41, 57], top: [[69, 1.5, 38], [72, 4.25, 36]] },
    { bar: 38, bass: [38, 50], top: [[74, 2.0, 37]] },
    { bar: 40, bass: [46, 58], top: [[72, 1.5, 36], [69, 4.5, 34]] },
    { bar: 42, bass: [43, 55], top: [[72, 2.0, 35]] },
    { bar: 44, bass: [48, 60], top: [[67, 1.75, 34], [69, 5.0, 32]] },
    { bar: 46, bass: [41, 53], top: [[69, 2.5, 32]] },
  ];

  for (const f of frames) {
    const start = f.bar * 4;
    pedals.push({ beat: start + 0.05, down: true });
    pedals.push({ beat: start + 7.75, down: false });
    addRolledChord(lh, start, f.bass, 7.2, 40, 0.06);
    for (const [pitch, offset, vel] of f.top) {
      rh.push({ beat: start + offset, pitch, duration: 3.8, velocity: vel });
    }
  }

  return buildMidiFile({
    bpm: 48,
    numerator: 4,
    denominatorPow2: 2,
    tracks: [
      { channel: 0, bank: 8, program: 0, pan: 60, channelVolume: 110, reverb: 84, notes: rh, pedals },
      { channel: 1, bank: 8, program: 0, pan: 68, channelVolume: 100, reverb: 80, notes: lh, pedals },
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
    { bar: 0, bass: [38, 45, 52], mel: [[74, 0.5, 48], [72, 2.25, 46]] },
    { bar: 1, bass: [36, 48, 57], mel: [[69, 0.5, 46], [72, 2.25, 48]] },
    { bar: 2, bass: [34, 46, 57], mel: [[74, 0.5, 48], [72, 2.25, 46]] },
    { bar: 3, bass: [36, 48, 55], mel: [[69, 0.5, 46], [67, 2.25, 44]] },
  ];
  for (const b of bridge) {
    const start = b.bar * 4;
    pedals.push({ beat: start + 0.05, down: true });
    pedals.push({ beat: start + 3.85, down: false });
    addRolledChord(lh, start, b.bass, 3.6, 46);
    for (const [pitch, offset, vel] of b.mel) {
      rh.push({ beat: start + offset, pitch, duration: 1.5, velocity: vel });
    }
  }
  return buildMidiFile({
    bpm: 60,
    numerator: 4,
    denominatorPow2: 2,
    tracks: [
      { channel: 0, bank: 8, program: 0, pan: 60, channelVolume: 110, reverb: 78, notes: rh, pedals },
      { channel: 1, bank: 8, program: 0, pan: 68, channelVolume: 102, reverb: 76, notes: lh, pedals },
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
      bars: 48,
      loopDurationSec: 174.55,
      instrumentation: [
        'Splendid Grand Piano & Mellow Grand Piano (MuseScore_General_Full.sf3, Bank 0/8 Prog 0)',
        'Subtle Warm Pad Expr. harmonic halo (Bank 17 Prog 89)',
      ],
      targetLoudnessLufs: -18,
      targetAudioCandidates: ['the-unknown.ogg', 'the-unknown.mp3'],
      license: 'Original Anatomia Atlas Composition + MuseScore_General_HQ SoundFont (MIT / PD Grand Piano)',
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
      bars: 64,
      loopDurationSec: 205.71,
      instrumentation: ['Mellow Grand Piano solo (MuseScore_General_Full.sf3, Bank 8 Prog 0)'],
      targetLoudnessLufs: -18,
      targetAudioCandidates: ['the-study.ogg', 'the-study.mp3'],
      license: 'Original Anatomia Atlas Composition + MuseScore_General_HQ SoundFont (MIT / PD Grand Piano)',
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
      bars: 48,
      loopDurationSec: 240.0,
      instrumentation: ['Minimal Mellow Grand Piano (MuseScore_General_Full.sf3, Bank 8 Prog 0, pp-mp)'],
      targetLoudnessLufs: -21,
      targetAudioCandidates: ['quiet-focus.ogg', 'quiet-focus.mp3'],
      license: 'Original Anatomia Atlas Composition + MuseScore_General_HQ SoundFont (MIT / PD Grand Piano)',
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
  console.log(`Generated ${item.dir}/${item.mid} (${midiBuf.byteLength} bytes, ${item.meta.bars} bars, ${item.meta.loopDurationSec}s)`);
}
