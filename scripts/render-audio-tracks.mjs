#!/usr/bin/env node
/**
 * Renders Anatomia Atlas's original MIDI scores into mastered 48kHz stereo
 * OGG Vorbis and MP3 piano soundtrack files using FluidSynth + MuseScore_General_Full.sf3
 * and FFmpeg two-pass EBU R128 mastering.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const AUDIO_ROOT = path.join(ROOT, 'public', 'audio');
const DEFAULT_SF = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3';

const TRACKS = [
  {
    dir: 'discovery-mysterious-piano',
    mid: 'the-unknown.mid',
    base: 'the-unknown',
    exactLoopSec: (48 * 4 * 60) / 66, // 48 bars @ 66 BPM in 4/4 = 174.54545s
    targetLufs: -18,
    eqFilter: 'highpass=f=28,equalizer=f=220:t=q:w=1.2:g=1.2,equalizer=f=6500:t=q:w=1.4:g=-1.5',
    reverb: { room: 0.72, damp: 0.42, width: 0.92, level: 0.52 },
  },
  {
    dir: 'learning-cozy-piano',
    mid: 'the-study.mid',
    base: 'the-study',
    exactLoopSec: (64 * 3 * 60) / 56, // 64 bars @ 56 BPM in 3/4 = 205.71429s
    targetLufs: -18,
    eqFilter: 'highpass=f=30,equalizer=f=240:t=q:w=1.2:g=1.6,equalizer=f=5400:t=q:w=1.3:g=-2.2',
    reverb: { room: 0.62, damp: 0.52, width: 0.85, level: 0.44 },
  },
  {
    dir: 'quiet-focus-piano',
    mid: 'quiet-focus.mid',
    base: 'quiet-focus',
    exactLoopSec: (48 * 4 * 60) / 48, // 48 bars @ 48 BPM in 4/4 = 240.00000s
    targetLufs: -21,
    eqFilter: 'highpass=f=32,equalizer=f=240:t=q:w=1.2:g=1.4,equalizer=f=4800:t=q:w=1.3:g=-2.8',
    reverb: { room: 0.68, damp: 0.50, width: 0.88, level: 0.48 },
  },
];

function findSoundFont() {
  const candidates = [
    process.env.SOUNDFONT_PATH,
    DEFAULT_SF,
    '/usr/share/sounds/sf3/MuseScore_General.sf3',
    '/usr/share/sounds/sf2/FluidR3_GM.sf2',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No acoustic piano SoundFont (.sf3/.sf2) found on system.');
}

function parseFloatWav(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.subarray(0, 4).toString('ascii') !== 'RIFF' || buf.subarray(8, 12).toString('ascii') !== 'WAVE') {
    throw new Error(`Invalid WAV container: ${filePath}`);
  }
  let offset = 12;
  let audioFormat = 0;
  let channels = 0;
  let sampleRate = 0;
  let bitsPerSample = 0;
  let dataStart = -1;
  let dataSize = 0;

  while (offset + 8 <= buf.length) {
    const id = buf.subarray(offset, offset + 4).toString('ascii');
    const size = buf.readUInt32LE(offset + 4);
    const body = offset + 8;
    if (id === 'fmt ') {
      audioFormat = buf.readUInt16LE(body);
      channels = buf.readUInt16LE(body + 2);
      sampleRate = buf.readUInt32LE(body + 4);
      bitsPerSample = buf.readUInt16LE(body + 14);
    } else if (id === 'data') {
      dataStart = body;
      dataSize = size;
      break;
    }
    offset = body + size + (size % 2);
  }

  if (dataStart < 0 || channels !== 2 || audioFormat !== 3 || bitsPerSample !== 32) {
    throw new Error(
      `Expected stereo 32-bit float WAV; got fmt=${audioFormat}, ch=${channels}, bits=${bitsPerSample}`,
    );
  }

  const totalFrames = Math.floor(dataSize / 8); // 2 channels * 4 bytes float32
  const samples = new Float32Array(totalFrames * 2);
  for (let i = 0; i < totalFrames * 2; i++) {
    samples[i] = buf.readFloatLE(dataStart + i * 4);
  }
  return { sampleRate, channels, totalFrames, samples };
}

function writeFloatWav(filePath, sampleRate, samples, totalFrames) {
  const dataSize = totalFrames * 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(3, 20); // IEEE float
  header.writeUInt16LE(2, 22); // stereo
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 8, 28); // byte rate
  header.writeUInt16LE(8, 32); // block align
  header.writeUInt16LE(32, 34); // bits per sample
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(dataSize, 40);

  const payload = Buffer.allocUnsafe(dataSize);
  for (let i = 0; i < totalFrames * 2; i++) {
    payload.writeFloatLE(samples[i], i * 4);
  }
  fs.writeFileSync(filePath, Buffer.concat([header, payload]));
}

/**
 * Wraps FluidSynth's post-loop reverb tail back into the opening bar frames
 * so playback loops seamlessly with unbroken resonance and zero boundary clicks.
 */
function wrapLoopTail(inWavPath, outWavPath, exactLoopSec) {
  const { sampleRate, totalFrames, samples } = parseFloatWav(inWavPath);
  const loopFrames = Math.min(totalFrames, Math.round(exactLoopSec * sampleRate));
  const tailFrames = Math.max(0, totalFrames - loopFrames);
  const out = new Float32Array(loopFrames * 2);

  for (let i = 0; i < loopFrames * 2; i++) {
    out[i] = samples[i];
  }

  // Add residual reverb/sustain tail past loopFrames smoothly onto start of loop
  const maxWrap = Math.min(tailFrames, Math.round(3.5 * sampleRate), loopFrames);
  for (let f = 0; f < maxWrap; f++) {
    // Cosine fade-out over the wrapped tail + tiny 10ms ramp-in at frame 0 to prevent discontinuity
    const tailAtten = Math.cos((f / maxWrap) * (Math.PI / 2));
    const startRamp = Math.min(1, f / Math.round(0.01 * sampleRate));
    const weight = tailAtten * startRamp;
    const srcIdx = (loopFrames + f) * 2;
    const dstIdx = f * 2;
    out[dstIdx] += samples[srcIdx] * weight;
    out[dstIdx + 1] += samples[srcIdx + 1] * weight;
  }

  // Tiny 8ms safety envelope right at start/end edges so first play is click-free
  const edgeFrames = Math.round(0.008 * sampleRate);
  for (let f = 0; f < edgeFrames; f++) {
    const g = f / edgeFrames;
    out[f * 2] *= g;
    out[f * 2 + 1] *= g;
    const endIdx = (loopFrames - 1 - f) * 2;
    out[endIdx] *= g;
    out[endIdx + 1] *= g;
  }

  writeFloatWav(outWavPath, sampleRate, out, loopFrames);
}

function measureLoudnormPass1(wavPath, filterChain, targetLufs) {
  const af = `${filterChain},loudnorm=I=${targetLufs}:TP=-2.0:LRA=11:print_format=json`;
  const out = execFileSync(
    'ffmpeg',
    ['-hide_banner', '-i', wavPath, '-af', af, '-f', 'null', '-'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
  // ffmpeg writes filter stats to stderr, captured only when throwing unless redirected cleanly;
  return out;
}

function runFfmpegCaptureStderr(args) {
  try {
    const res = execFileSync('ffmpeg', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return res;
  } catch (err) {
    throw new Error(`ffmpeg failed: ${err.stderr || err.message}`);
  }
}

function parseLoudnormStats(rawStderr) {
  const match = rawStderr.match(/\{[\s\S]*"input_i"[\s\S]*\}/);
  if (!match) {
    throw new Error(`Could not parse loudnorm stats:\n${rawStderr.slice(-600)}`);
  }
  return JSON.parse(match[0]);
}

function probeFile(filePath) {
  const probeRaw = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', filePath],
    { encoding: 'utf8' },
  );
  const probe = JSON.parse(probeRaw);
  const stream = probe.streams?.[0] ?? {};
  const volOut = execFileSync(
    'bash',
    ['-lc', `ffmpeg -hide_banner -i "${filePath}" -af "volumedetect" -f null - 2>&1`],
    { encoding: 'utf8' },
  );
  const maxDb = volOut.match(/max_volume:\s*([-\d.]+)\s*dB/)?.[1] ?? 'unknown';
  const meanDb = volOut.match(/mean_volume:\s*([-\d.]+)\s*dB/)?.[1] ?? 'unknown';
  const stat = fs.statSync(filePath);
  return {
    file: path.relative(ROOT, filePath),
    codec: stream.codec_name,
    sampleRate: Number(stream.sample_rate),
    channels: Number(stream.channels),
    durationSec: Number(Number(probe.format?.duration ?? 0).toFixed(2)),
    sizeBytes: stat.size,
    maxVolumeDb: maxDb,
    meanVolumeDb: meanDb,
  };
}

function main() {
  const soundfont = findSoundFont();
  console.log(`Using SoundFont: ${soundfont}`);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'anatomia-audio-'));
  const results = [];

  try {
    for (const track of TRACKS) {
      const dirPath = path.join(AUDIO_ROOT, track.dir);
      const midPath = path.join(dirPath, track.mid);
      const rawWav = path.join(tmpDir, `${track.base}-raw.wav`);
      const loopWav = path.join(tmpDir, `${track.base}-loop.wav`);
      const masterWav = path.join(tmpDir, `${track.base}-master.wav`);
      const outOgg = path.join(dirPath, `${track.base}.ogg`);
      const outMp3 = path.join(dirPath, `${track.base}.mp3`);

      console.log(`\n[1/4] Rendering MIDI -> FluidSynth float WAV: ${track.dir}/${track.mid}`);
      execFileSync(
        'fluidsynth',
        [
          '-ni',
          '-q',
          '-a',
          'file',
          '-F',
          rawWav,
          '-T',
          'wav',
          '-O',
          'float',
          '-r',
          '48000',
          '-g',
          '0.85',
          '-R',
          '1',
          '-C',
          '0',
          '-o',
          `synth.reverb.room-size=${track.reverb.room}`,
          '-o',
          `synth.reverb.damp=${track.reverb.damp}`,
          '-o',
          `synth.reverb.width=${track.reverb.width}`,
          '-o',
          `synth.reverb.level=${track.reverb.level}`,
          soundfont,
          midPath,
        ],
        { stdio: 'inherit' },
      );

      console.log(`[2/4] Wrapping loop reverb tail at ${track.exactLoopSec.toFixed(3)}s`);
      wrapLoopTail(rawWav, loopWav, track.exactLoopSec);

      console.log(`[3/4] Two-pass FFmpeg EBU R128 mastering (${track.targetLufs} LUFS, -2.0 dBTP)`);
      const pass1Log = execFileSync(
        'bash',
        [
          '-lc',
          `ffmpeg -hide_banner -i "${loopWav}" -af "${track.eqFilter},loudnorm=I=${track.targetLufs}:TP=-2.0:LRA=11:print_format=json" -f null - 2>&1`,
        ],
        { encoding: 'utf8' },
      );
      const stats = parseLoudnormStats(pass1Log);
      const pass2Af = [
        track.eqFilter,
        `loudnorm=I=${track.targetLufs}:TP=-2.0:LRA=11:linear=true:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}`,
      ].join(',');

      runFfmpegCaptureStderr([
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        loopWav,
        '-af',
        pass2Af,
        '-ar',
        '48000',
        '-ac',
        '2',
        '-c:a',
        'pcm_f32le',
        masterWav,
      ]);

      console.log(`[4/4] Encoding ${track.base}.ogg & ${track.base}.mp3`);
      runFfmpegCaptureStderr([
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        masterWav,
        '-vn',
        '-ar',
        '48000',
        '-ac',
        '2',
        '-c:a',
        'libvorbis',
        '-q:a',
        '5',
        outOgg,
      ]);
      runFfmpegCaptureStderr([
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        masterWav,
        '-vn',
        '-ar',
        '48000',
        '-ac',
        '2',
        '-c:a',
        'libmp3lame',
        '-b:a',
        '192k',
        outMp3,
      ]);

      results.push(probeFile(outOgg), probeFile(outMp3));
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log('\n=== RENDERED AUDIO METRICS ===');
  console.table(results);
}

main();
