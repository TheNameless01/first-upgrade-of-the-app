#!/usr/bin/env npx tsx
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { equalPowerGains, MusicEngine } from '../src/audio/MusicEngine';
import { resolveMusicalModeForContext } from '../src/audio/contextMapping';
import {
  getTrackForMode,
  getTransitionDurationMs,
  MUSIC_TRACK_REGISTRY,
} from '../src/audio/trackRegistry';
import type { AudioDeckAdapter, AudioPreferences } from '../src/audio/types';

class MockAudioDeck implements AudioDeckAdapter {
  readonly id: string;
  src = '';
  loop = false;
  volume = 0;
  muted = false;
  currentTime = 0;
  paused = true;
  disposed = false;
  playCount = 0;
  loadUrls: string[] = [];

  private failUrls: Set<string>;
  private blockAutoplay: boolean;

  constructor(id: string, opts: { failUrls?: Set<string>; blockAutoplay?: boolean } = {}) {
    this.id = id;
    this.failUrls = opts.failUrls ?? new Set();
    this.blockAutoplay = opts.blockAutoplay ?? false;
  }

  async load(url: string): Promise<void> {
    this.loadUrls.push(url);
    if (this.failUrls.has(url)) {
      throw new Error(`404 Missing: ${url}`);
    }
    this.src = url;
  }

  async play(): Promise<void> {
    if (this.blockAutoplay) {
      throw new Error('NotAllowedError: play() interrupted by autoplay policy');
    }
    this.paused = false;
    this.playCount++;
  }

  pause(): void {
    this.paused = true;
  }

  dispose(): void {
    this.disposed = true;
    this.paused = true;
    this.src = '';
  }
}

function createHarness(opts: {
  initialPrefs?: Partial<AudioPreferences>;
  failAllUrls?: boolean;
  blockAutoplay?: boolean;
} = {}) {
  let fakeNow = 0;
  let nextHandle = 1;
  const scheduled = new Map<number, () => void>();
  const decks: MockAudioDeck[] = [];
  let savedPrefs: AudioPreferences = {
    enabled: false,
    volume: 0.55,
    muted: false,
    controlMode: 'auto',
    preferredMode: 'discovery',
    ...opts.initialPrefs,
  };

  const failUrls = new Set<string>();
  if (opts.failAllUrls) {
    for (const mode of Object.keys(MUSIC_TRACK_REGISTRY) as Array<keyof typeof MUSIC_TRACK_REGISTRY>) {
      for (const u of MUSIC_TRACK_REGISTRY[mode].candidateUrls) failUrls.add(u);
    }
  }

  const engine = new MusicEngine({
    createDeck: (id) => {
      const d = new MockAudioDeck(id, { failUrls, blockAutoplay: opts.blockAutoplay });
      decks.push(d);
      return d;
    },
    now: () => fakeNow,
    scheduleFrame: (cb) => {
      const h = nextHandle++;
      scheduled.set(h, cb);
      return h;
    },
    cancelFrame: (h) => {
      scheduled.delete(h);
    },
    loadPrefs: () => ({ ...savedPrefs }),
    savePrefs: (p) => {
      savedPrefs = { ...p };
    },
  });

  const advanceMs = (ms: number, stepMs = 250) => {
    const steps = Math.ceil(ms / stepMs);
    for (let i = 0; i < steps; i++) {
      fakeNow += stepMs;
      const pending = [...scheduled.entries()];
      scheduled.clear();
      for (const [, cb] of pending) cb();
    }
  };

  return {
    engine,
    decks,
    advanceMs,
    getSavedPrefs: () => savedPrefs,
    activeDecks: () => decks.filter((d) => !d.disposed),
  };
}

async function runTests() {
  // 1. Track Registry & Transition Duration Rules
  assert.equal(getTransitionDurationMs('discovery', 'learning'), 8000);
  assert.equal(getTransitionDurationMs('learning', 'discovery'), 8000);
  assert.equal(getTransitionDurationMs('learning', 'quiet-focus'), 5500);
  assert.equal(getTransitionDurationMs('quiet-focus', 'discovery'), 7500);
  assert.equal(getTransitionDurationMs('discovery', 'discovery'), 0);

  // Equal-power law: out^2 + in^2 === 1 across entire crossfade curve (zero loudness dip/spike)
  for (let p = 0; p <= 1; p += 0.1) {
    const { outGain, inGain } = equalPowerGains(p);
    assert.ok(Math.abs(outGain * outGain + inGain * inGain - 1) < 1e-9);
  }

  // 2. Context-to-Music Explicit Mapping (route metadata only, Settings preserves)
  assert.equal(resolveMusicalModeForContext({ section: 'home' }), 'discovery');
  assert.equal(resolveMusicalModeForContext({ section: 'library' }), 'discovery');
  assert.equal(resolveMusicalModeForContext({ section: 'detail' }), 'discovery');
  assert.equal(resolveMusicalModeForContext({ section: 'explorer' }), 'discovery');
  assert.equal(resolveMusicalModeForContext({ section: 'learn' }), 'learning');
  assert.equal(resolveMusicalModeForContext({ section: 'quizzes' }), 'quiet-focus');
  assert.equal(resolveMusicalModeForContext({ section: 'progress' }), 'learning');
  assert.equal(resolveMusicalModeForContext({ section: 'learn', isJourneyOpen: true }), 'discovery');
  assert.equal(resolveMusicalModeForContext({ section: 'settings' }), null);

  // 3. First-visit autoplay guard & lazy loading
  {
    const h = createHarness();
    assert.equal(h.engine.getSnapshot().enabled, false);
    assert.equal(h.decks.length, 0, 'No audio decks created before user enables music');

    await h.engine.syncContext({ section: 'learn' });
    assert.equal(h.decks.length, 0, 'Context changes must not lazy-load audio while disabled');
    assert.equal(h.engine.getSnapshot().activeMode, 'learning');

    // Enable from user gesture -> lazy loads only active mode and fades in smoothly over 1400ms
    await h.engine.enable();
    assert.equal(h.decks.length, 1);
    assert.equal(h.engine.getSnapshot().status, 'playing');
    assert.equal(h.activeDecks().length, 1);
    assert.equal(h.activeDecks()[0].src, getTrackForMode('learning').candidateUrls[0]);
    assert.equal(h.activeDecks()[0].volume, 0, 'Initial fade-in starts smoothly from 0');
    h.advanceMs(1500);
    assert.ok(h.activeDecks()[0].volume > 0.45, 'Fade-in ramps cleanly to target volume');
    h.engine.destroy();
  }

  // 4. Same-mode navigation does NOT restart track; Discovery -> Learning -> Quiet Focus crossfades smoothly
  {
    const h = createHarness();
    await h.engine.syncContext({ section: 'home' });
    await h.engine.enable();
    const initialDeck = h.activeDecks()[0];
    assert.equal(initialDeck.playCount, 1);

    // Home -> Library -> Detail -> Explorer -> all stay in Discovery without restart!
    await h.engine.syncContext({ section: 'library' });
    await h.engine.syncContext({ section: 'detail' });
    await h.engine.syncContext({ section: 'explorer' });
    assert.equal(h.decks.length, 1, 'Same musical mode must reuse single playing deck');
    assert.equal(initialDeck.playCount, 1);

    // Explorer -> Settings -> preserves Discovery without interrupting!
    await h.engine.syncContext({ section: 'settings' });
    assert.equal(h.engine.getSnapshot().activeMode, 'discovery');
    assert.equal(h.decks.length, 1);

    // Settings -> Learning Center -> crossfades Discovery (The Unknown) -> Learning (The Study)
    await h.engine.syncContext({ section: 'learn' });
    assert.equal(h.engine.getSnapshot().status, 'crossfading');
    assert.equal(h.activeDecks().length, 2);

    // Mid-crossfade (~4000ms of 8000ms): outgoing fades down, incoming rises, neither clipped
    h.advanceMs(4000);
    assert.equal(h.engine.getSnapshot().status, 'crossfading');
    assert.ok(h.activeDecks()[0].volume < 0.5 && h.activeDecks()[0].volume > 0.1);
    assert.ok(h.activeDecks()[1].volume < 0.5 && h.activeDecks()[1].volume > 0.1);

    // Complete 8000ms crossfade: outgoing deck disposed cleanly!
    h.advanceMs(4500);
    assert.equal(h.engine.getSnapshot().status, 'playing');
    assert.equal(h.engine.getSnapshot().activeMode, 'learning');
    assert.equal(h.activeDecks().length, 1);
    assert.equal(initialDeck.disposed, true);
    h.engine.destroy();
  }

  // 5. Rapid route changes cancel previous crossfade cleanly without overlapping decks
  {
    const h = createHarness();
    await h.engine.syncContext({ section: 'home' });
    await h.engine.enable();
    await h.engine.syncContext({ section: 'learn' });
    assert.equal(h.engine.getSnapshot().status, 'crossfading');
    h.advanceMs(1000);

    // Immediately interrupt with Quizzes (Quiet Focus) mid-crossfade!
    await h.engine.syncContext({ section: 'quizzes' });
    h.advanceMs(6500);
    assert.equal(h.engine.getSnapshot().status, 'playing');
    assert.equal(h.engine.getSnapshot().activeMode, 'quiet-focus');
    assert.equal(h.activeDecks().length, 1, 'Only 1 deck remains active after rapid interruption');

    // Rapid bounce to Learning then immediately back to Quiet Focus mid-crossfade cancels cleanly
    await h.engine.syncContext({ section: 'learn' });
    assert.equal(h.engine.getSnapshot().status, 'crossfading');
    await h.engine.syncContext({ section: 'quizzes' });
    h.advanceMs(6000);
    assert.equal(h.engine.getSnapshot().status, 'playing');
    assert.equal(h.engine.getSnapshot().activeMode, 'quiet-focus');
    assert.equal(h.activeDecks().length, 1);
    h.engine.destroy();
  }

  // 6. Pause and Mute state preservation across automatic route switches
  {
    const h = createHarness();
    await h.engine.syncContext({ section: 'home' });
    await h.engine.enable();

    h.engine.setMuted(true);
    assert.equal(h.activeDecks()[0].muted, true);
    await h.engine.syncContext({ section: 'learn' });
    h.advanceMs(9000);
    assert.equal(h.engine.getSnapshot().muted, true, 'Context transition must NEVER unmute user mute');
    assert.equal(h.activeDecks()[0].muted, true);

    h.engine.pause();
    assert.equal(h.engine.getSnapshot().userPaused, true);
    await h.engine.syncContext({ section: 'explorer' });
    assert.equal(h.engine.getSnapshot().userPaused, true, 'Navigation must NEVER auto-resume paused music');
    assert.equal(h.engine.getSnapshot().status, 'paused');

    await h.engine.resume();
    h.advanceMs(2000);
    assert.equal(h.engine.getSnapshot().userPaused, false);
    assert.equal(h.engine.getSnapshot().status, 'playing');
    h.engine.destroy();
  }

  // 7. Manual mode locks mood; Disable disposes everything
  {
    const h = createHarness();
    await h.engine.enable();
    await h.engine.selectMode('quiet-focus', true);
    h.advanceMs(8500);
    assert.equal(h.engine.getSnapshot().controlMode, 'manual');
    assert.equal(h.engine.getSnapshot().activeMode, 'quiet-focus');

    await h.engine.syncContext({ section: 'explorer' });
    assert.equal(h.engine.getSnapshot().activeMode, 'quiet-focus', 'Manual selection persists across navigation');

    await h.engine.setControlMode('auto');
    h.advanceMs(8500);
    assert.equal(h.engine.getSnapshot().activeMode, 'discovery', 'Switching back to auto aligns to context');

    h.engine.disable();
    assert.equal(h.activeDecks().length, 0);
    assert.equal(h.getSavedPrefs().enabled, false);
    h.engine.destroy();
  }

  // 8. Missing audio assets graceful fallback across candidate URLs (.ogg -> .mp3)
  {
    const h = createHarness({ failAllUrls: true });
    await h.engine.enable();
    const snap = h.engine.getSnapshot();
    assert.equal(snap.status, 'unavailable');
    assert.equal(snap.lastErrorReason, 'asset-unavailable');
    assert.equal(h.activeDecks().length, 0, 'Failed decks cleaned up without leaks');
    assert.equal(h.decks.length, 2, 'Tried all 2 format candidates (.ogg, .mp3) cleanly');

    // Context updates still track active atmospheric mode truthfully when assets are unavailable
    await h.engine.syncContext({ section: 'learn' });
    assert.equal(h.engine.getSnapshot().activeMode, 'learning');
    await h.engine.syncContext({ section: 'quizzes' });
    assert.equal(h.engine.getSnapshot().activeMode, 'quiet-focus');
    await h.engine.syncContext({ section: 'settings' });
    assert.equal(h.engine.getSnapshot().activeMode, 'quiet-focus');
    h.engine.destroy();
  }

  // 9. Verify real generated MIDI scores, specs & rendered OGG/MP3 files exist cleanly on disk
  const expectedDirs = [
    ['discovery-mysterious-piano', 'the-unknown.mid', 'the-unknown.spec.json', 'the-unknown.ogg', 'the-unknown.mp3'],
    ['learning-cozy-piano', 'the-study.mid', 'the-study.spec.json', 'the-study.ogg', 'the-study.mp3'],
    ['quiet-focus-piano', 'quiet-focus.mid', 'quiet-focus.spec.json', 'quiet-focus.ogg', 'quiet-focus.mp3'],
  ];
  for (const [dir, mid, spec, ogg, mp3] of expectedDirs) {
    const midBuf = fs.readFileSync(path.join(process.cwd(), 'public', 'audio', dir, mid));
    assert.equal(midBuf.subarray(0, 4).toString('ascii'), 'MThd', `Valid MIDI header in ${dir}/${mid}`);
    const specJson = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', 'audio', dir, spec), 'utf8'));
    assert.ok(specJson.id && specJson.bpm > 0);
    const oggBuf = fs.readFileSync(path.join(process.cwd(), 'public', 'audio', dir, ogg));
    assert.equal(oggBuf.subarray(0, 4).toString('ascii'), 'OggS', `Valid OGG container in ${dir}/${ogg}`);
    assert.ok(oggBuf.byteLength > 500_000, `Substantial rendered OGG size in ${dir}/${ogg}`);
    const mp3Buf = fs.readFileSync(path.join(process.cwd(), 'public', 'audio', dir, mp3));
    const hasId3OrSync = mp3Buf.subarray(0, 3).toString('ascii') === 'ID3' || (mp3Buf[0] === 0xff && (mp3Buf[1] & 0xe0) === 0xe0);
    assert.ok(hasId3OrSync, `Valid MP3 header in ${dir}/${mp3}`);
  }
  const transMid = fs.readFileSync(path.join(process.cwd(), 'public', 'audio', 'transition-arrangements', 'discovery-to-learning.mid'));
  assert.equal(transMid.subarray(0, 4).toString('ascii'), 'MThd');

  console.log('ALL AUDIO ENGINE & RENDERED TRACK TESTS PASSED (9 test suites, 0 failures).');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
