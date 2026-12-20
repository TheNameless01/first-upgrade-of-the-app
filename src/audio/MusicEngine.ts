import {
  loadAudioPreferences,
  saveAudioPreferences,
} from './audioPreferences';
import { resolveMusicalModeForContext } from './contextMapping';
import { getTrackForMode, getTransitionDurationMs } from './trackRegistry';
import type {
  AudioContextInput,
  AudioControlMode,
  AudioDeckAdapter,
  AudioErrorReason,
  AudioPreferences,
  MusicalMode,
  MusicSnapshot,
  PlaybackStatus,
} from './types';

class HtmlAudioDeck implements AudioDeckAdapter {
  readonly id: string;
  private el: HTMLAudioElement;
  private disposed = false;

  constructor(id: string) {
    this.id = id;
    this.el = new Audio();
    this.el.preload = 'auto';
  }

  get src(): string {
    return this.el.src;
  }
  set src(val: string) {
    this.el.src = val;
  }

  get loop(): boolean {
    return this.el.loop;
  }
  set loop(val: boolean) {
    this.el.loop = val;
  }

  get volume(): number {
    return this.el.volume;
  }
  set volume(val: number) {
    this.el.volume = Math.max(0, Math.min(1, val));
  }

  get muted(): boolean {
    return this.el.muted;
  }
  set muted(val: boolean) {
    this.el.muted = val;
  }

  get currentTime(): number {
    return this.el.currentTime;
  }
  set currentTime(val: number) {
    try {
      this.el.currentTime = val;
    } catch {
      // Ignore seek before metadata ready
    }
  }

  get paused(): boolean {
    return this.el.paused;
  }

  load(url: string): Promise<void> {
    if (this.disposed) {
      return Promise.reject(new Error('Deck disposed'));
    }
    return new Promise((resolve, reject) => {
      const cleanup = () => {
        this.el.removeEventListener('canplaythrough', onReady);
        this.el.removeEventListener('loadeddata', onReady);
        this.el.removeEventListener('error', onError);
      };
      const onReady = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(new Error(`Audio failed to load: ${url}`));
      };
      this.el.addEventListener('canplaythrough', onReady, { once: true });
      this.el.addEventListener('loadeddata', onReady, { once: true });
      this.el.addEventListener('error', onError, { once: true });
      this.el.src = url;
      this.el.load();
    });
  }

  async play(): Promise<void> {
    if (this.disposed) return;
    await this.el.play();
  }

  pause(): void {
    try {
      this.el.pause();
    } catch {
      // ignore
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.pause();
    try {
      this.el.removeAttribute('src');
      this.el.load();
    } catch {
      // ignore
    }
  }
}

export interface MusicEngineDeps {
  createDeck?: (id: string) => AudioDeckAdapter;
  now?: () => number;
  scheduleFrame?: (cb: () => void) => number;
  cancelFrame?: (handle: number) => void;
  loadPrefs?: () => AudioPreferences;
  savePrefs?: (prefs: AudioPreferences) => void;
}

type Listener = (snapshot: MusicSnapshot) => void;

/**
 * Equal-power crossfade curve: avoids perceived loudness dip mid-transition
 * while guaranteeing combined power never exceeds 1.0 (no clipping).
 */
export function equalPowerGains(t: number): { outGain: number; inGain: number } {
  const clamped = Math.max(0, Math.min(1, t));
  const angle = clamped * (Math.PI / 2);
  return {
    outGain: Math.cos(angle),
    inGain: Math.sin(angle),
  };
}

export class MusicEngine {
  private prefs: AudioPreferences;
  private status: PlaybackStatus = 'idle';
  private activeMode: MusicalMode;
  private targetMode: MusicalMode;
  private contextSuggestedMode: MusicalMode = 'discovery';
  private userPaused = false;
  private crossfadeProgress = 0;
  private lastErrorReason: AudioErrorReason | null = null;

  private activeDeck: AudioDeckAdapter | null = null;
  private outgoingDeck: AudioDeckAdapter | null = null;
  private deckCounter = 0;
  private transitionToken = 0;
  private fadeHandle: number | null = null;
  private destroyed = false;

  private listeners = new Set<Listener>();
  private deps: Required<MusicEngineDeps>;

  constructor(deps: MusicEngineDeps = {}) {
    this.deps = {
      createDeck: deps.createDeck ?? ((id) => new HtmlAudioDeck(id)),
      now: deps.now ?? (() => (typeof performance !== 'undefined' ? performance.now() : Date.now())),
      scheduleFrame:
        deps.scheduleFrame ??
        ((cb) =>
          typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
            ? window.requestAnimationFrame(cb)
            : (setTimeout(cb, 32) as unknown as number)),
      cancelFrame:
        deps.cancelFrame ??
        ((handle) => {
          if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
            window.cancelAnimationFrame(handle);
          } else {
            clearTimeout(handle);
          }
        }),
      loadPrefs: deps.loadPrefs ?? loadAudioPreferences,
      savePrefs: deps.savePrefs ?? saveAudioPreferences,
    };

    this.prefs = this.deps.loadPrefs();
    this.activeMode = this.prefs.preferredMode;
    this.targetMode = this.prefs.preferredMode;
    // Respect autoplay on fresh session startup: if enabled was persisted, keep user
    // ready state paused until an explicit interaction or allow clean resume call.
    if (this.prefs.enabled) {
      this.status = 'paused';
      this.userPaused = true;
    }
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): MusicSnapshot {
    return {
      enabled: this.prefs.enabled,
      status: this.status,
      activeMode: this.activeMode,
      targetMode: this.targetMode,
      controlMode: this.prefs.controlMode,
      preferredMode: this.prefs.preferredMode,
      volume: this.prefs.volume,
      muted: this.prefs.muted,
      userPaused: this.userPaused,
      crossfadeProgress: this.crossfadeProgress,
      lastErrorReason: this.lastErrorReason,
    };
  }

  private emit(): void {
    if (this.destroyed) return;
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  private persistPrefs(): void {
    this.deps.savePrefs(this.prefs);
  }

  private effectiveVolumeForMode(mode: MusicalMode, envelope = 1): number {
    if (this.prefs.muted || !this.prefs.enabled) return 0;
    const trim = getTrackForMode(mode).gainTrim;
    return Math.max(0, Math.min(1, this.prefs.volume * trim * envelope));
  }

  private cancelActiveFade(): void {
    if (this.fadeHandle !== null) {
      this.deps.cancelFrame(this.fadeHandle);
      this.fadeHandle = null;
    }
    this.crossfadeProgress = 0;
  }

  private releaseDeck(deck: AudioDeckAdapter | null): void {
    if (!deck) return;
    deck.dispose();
  }

  private async loadDeckWithFallback(mode: MusicalMode, token: number): Promise<AudioDeckAdapter> {
    const spec = getTrackForMode(mode);
    let lastErr: unknown = null;

    for (const url of spec.candidateUrls) {
      if (this.destroyed || token !== this.transitionToken) {
        throw new Error('Cancelled');
      }
      const deck = this.deps.createDeck(`deck-${++this.deckCounter}-${mode}`);
      deck.loop = spec.loop;
      deck.muted = this.prefs.muted;
      deck.volume = 0;
      try {
        await deck.load(url);
        if (this.destroyed || token !== this.transitionToken) {
          deck.dispose();
          throw new Error('Cancelled');
        }
        return deck;
      } catch (err) {
        deck.dispose();
        lastErr = err;
      }
    }

    throw lastErr ?? new Error(`No playable audio sources found for ${mode}`);
  }

  /**
   * Explicitly enable soundtrack playback from a user gesture.
   * Lazy-loads audio only after user opt-in.
   */
  async enable(): Promise<void> {
    if (this.destroyed) return;
    this.prefs = { ...this.prefs, enabled: true };
    this.userPaused = false;
    this.lastErrorReason = null;
    this.persistPrefs();

    const mode =
      this.prefs.controlMode === 'manual'
        ? this.prefs.preferredMode
        : this.contextSuggestedMode;
    this.targetMode = mode;
    await this.startOrCrossfadeTo(mode, 1400);
  }

  disable(): void {
    if (this.destroyed) return;
    this.transitionToken++;
    this.cancelActiveFade();
    this.releaseDeck(this.outgoingDeck);
    this.outgoingDeck = null;
    this.releaseDeck(this.activeDeck);
    this.activeDeck = null;

    this.prefs = { ...this.prefs, enabled: false };
    this.userPaused = false;
    this.status = 'idle';
    this.lastErrorReason = null;
    this.persistPrefs();
    this.emit();
  }

  async togglePlayPause(): Promise<void> {
    if (this.destroyed) return;
    if (!this.prefs.enabled) {
      await this.enable();
      return;
    }
    if (this.userPaused || this.status === 'paused' || this.status === 'unavailable' || this.status === 'error') {
      await this.resume();
    } else {
      this.pause();
    }
  }

  pause(): void {
    if (!this.prefs.enabled || this.destroyed) return;
    this.transitionToken++;
    this.cancelActiveFade();
    if (this.outgoingDeck) {
      this.releaseDeck(this.outgoingDeck);
      this.outgoingDeck = null;
    }
    if (this.activeDeck) {
      this.activeDeck.pause();
      this.activeDeck.volume = this.effectiveVolumeForMode(this.activeMode, 1);
    }
    this.userPaused = true;
    this.status = 'paused';
    this.emit();
  }

  async resume(): Promise<void> {
    if (this.destroyed) return;
    if (!this.prefs.enabled) {
      await this.enable();
      return;
    }
    this.userPaused = false;
    this.lastErrorReason = null;

    const desiredMode =
      this.prefs.controlMode === 'manual'
        ? this.prefs.preferredMode
        : this.contextSuggestedMode;

    if (this.activeDeck && this.activeMode === desiredMode && this.status === 'paused') {
      try {
        this.activeDeck.muted = this.prefs.muted;
        this.activeDeck.volume = this.effectiveVolumeForMode(this.activeMode, 1);
        await this.activeDeck.play();
        this.status = 'playing';
        this.emit();
        return;
      } catch (err) {
        this.handlePlaybackFailure(err);
        return;
      }
    }

    await this.startOrCrossfadeTo(desiredMode, 1400);
  }

  setVolume(nextVolume: number): void {
    if (this.destroyed) return;
    const clamped = Math.max(0, Math.min(1, Number.isFinite(nextVolume) ? nextVolume : 0.55));
    this.prefs = { ...this.prefs, volume: clamped };
    this.persistPrefs();
    this.applySteadyVolumes();
    this.emit();
  }

  setMuted(muted: boolean): void {
    if (this.destroyed) return;
    this.prefs = { ...this.prefs, muted };
    this.persistPrefs();
    if (this.activeDeck) this.activeDeck.muted = muted;
    if (this.outgoingDeck) this.outgoingDeck.muted = muted;
    this.applySteadyVolumes();
    this.emit();
  }

  toggleMute(): void {
    this.setMuted(!this.prefs.muted);
  }

  async setControlMode(controlMode: AudioControlMode): Promise<void> {
    if (this.destroyed || this.prefs.controlMode === controlMode) return;
    const nextPreferred = controlMode === 'manual' ? this.activeMode : this.prefs.preferredMode;
    this.prefs = { ...this.prefs, controlMode, preferredMode: nextPreferred };
    this.persistPrefs();

    const target =
      controlMode === 'auto' ? this.contextSuggestedMode : nextPreferred;
    this.targetMode = target;

    if (!this.prefs.enabled || this.userPaused) {
      this.activeMode = target;
      this.emit();
      return;
    }

    if (target !== this.activeMode) {
      const durationMs = getTransitionDurationMs(this.activeMode, target);
      await this.startOrCrossfadeTo(target, durationMs);
    } else {
      this.emit();
    }
  }

  /**
   * Explicit manual track selection by user (activates manual control and preserves
   * play/pause/mute state without surprising autoplay).
   */
  async selectMode(mode: MusicalMode, switchToManual = true): Promise<void> {
    if (this.destroyed) return;
    this.prefs = {
      ...this.prefs,
      preferredMode: mode,
      controlMode: switchToManual ? 'manual' : this.prefs.controlMode,
    };
    this.targetMode = mode;
    this.persistPrefs();

    if (!this.prefs.enabled) {
      this.activeMode = mode;
      this.emit();
      return;
    }

    if (this.userPaused) {
      // Wait for user resume before fetching or starting audio
      if (this.activeMode !== mode) {
        this.releaseDeck(this.activeDeck);
        this.activeDeck = null;
        this.activeMode = mode;
      }
      this.emit();
      return;
    }

    const durationMs = getTransitionDurationMs(this.activeMode, mode);
    await this.startOrCrossfadeTo(mode, durationMs);
  }

  /**
   * Called centrally when app route or overlay context changes.
   * Preserves previous musical mode when resolved mode is `null` (Settings).
   */
  async syncContext(ctx: AudioContextInput): Promise<void> {
    if (this.destroyed) return;
    const resolved = resolveMusicalModeForContext(ctx);
    if (resolved === null) {
      // Explicitly preserve current mode when entering Settings
      return;
    }

    this.contextSuggestedMode = resolved;

    if (this.prefs.controlMode !== 'auto') {
      return;
    }

    const prevTarget = this.targetMode;
    this.targetMode = resolved;

    if (!this.prefs.enabled) {
      this.activeMode = resolved;
      this.emit();
      return;
    }

    if (this.userPaused) {
      // Do not auto-resume or restart music while user explicitly paused
      this.emit();
      return;
    }

    if (
      resolved === prevTarget &&
      (this.status === 'playing' || this.status === 'crossfading' || this.status === 'loading')
    ) {
      return;
    }

    const durationMs = getTransitionDurationMs(this.activeMode, resolved);
    await this.startOrCrossfadeTo(resolved, durationMs);
  }

  handleVisibilityChange(hidden: boolean): void {
    if (this.destroyed || !this.prefs.enabled || this.userPaused) return;
    if (hidden && this.activeDeck && this.status === 'crossfading') {
      // Settle active transition cleanly when tab moves to background
      this.cancelActiveFade();
      this.releaseDeck(this.outgoingDeck);
      this.outgoingDeck = null;
      this.activeDeck.volume = this.effectiveVolumeForMode(this.activeMode, 1);
      this.status = 'playing';
      this.emit();
    }
  }

  private applySteadyVolumes(): void {
    if (this.status === 'crossfading') return;
    if (this.activeDeck) {
      this.activeDeck.muted = this.prefs.muted;
      this.activeDeck.volume = this.effectiveVolumeForMode(this.activeMode, 1);
    }
  }

  private handlePlaybackFailure(err: unknown): void {
    const message = err instanceof Error ? err.message : String(err);
    const blocked = /NotAllowedError|autoplay/i.test(message);
    this.cancelActiveFade();
    this.releaseDeck(this.outgoingDeck);
    this.outgoingDeck = null;
    this.releaseDeck(this.activeDeck);
    this.activeDeck = null;

    this.activeMode = this.targetMode;

    if (blocked) {
      this.lastErrorReason = 'autoplay-blocked';
      this.status = 'paused';
      this.userPaused = true;
    } else {
      this.lastErrorReason = 'asset-unavailable';
      this.status = 'unavailable';
    }
    this.emit();
  }

  private async startOrCrossfadeTo(nextMode: MusicalMode, durationMs: number): Promise<void> {
    if (this.destroyed) return;
    const token = ++this.transitionToken;
    const prevMode = this.activeMode;

    // Cancel any previous incomplete outgoing fade cleanly before launching new load
    this.cancelActiveFade();
    if (this.outgoingDeck) {
      this.releaseDeck(this.outgoingDeck);
      this.outgoingDeck = null;
    }

    // If the currently playing deck already matches target mode, ensure steady playback
    if (this.activeDeck && prevMode === nextMode && !this.activeDeck.paused) {
      this.status = 'playing';
      this.emit();
      return;
    }

    this.targetMode = nextMode;
    this.status = 'loading';
    this.lastErrorReason = null;
    this.emit();

    let incomingDeck: AudioDeckAdapter;
    try {
      incomingDeck = await this.loadDeckWithFallback(nextMode, token);
    } catch (err) {
      if (token !== this.transitionToken || this.destroyed) return;
      this.handlePlaybackFailure(err);
      return;
    }

    if (token !== this.transitionToken || this.destroyed || !this.prefs.enabled || this.userPaused) {
      incomingDeck.dispose();
      return;
    }

    const previousDeck = this.activeDeck;
    const shouldCrossfade = Boolean(previousDeck && !previousDeck.paused && durationMs > 0);
    const shouldFadeIn = !shouldCrossfade && durationMs > 0;

    try {
      incomingDeck.muted = this.prefs.muted;
      incomingDeck.volume =
        shouldCrossfade || shouldFadeIn ? 0 : this.effectiveVolumeForMode(nextMode, 1);
      await incomingDeck.play();
    } catch (err) {
      incomingDeck.dispose();
      if (token !== this.transitionToken || this.destroyed) return;
      this.handlePlaybackFailure(err);
      return;
    }

    if (token !== this.transitionToken || this.destroyed) {
      incomingDeck.dispose();
      return;
    }

    this.activeDeck = incomingDeck;
    this.activeMode = nextMode;

    if (!shouldCrossfade && !shouldFadeIn) {
      if (previousDeck) this.releaseDeck(previousDeck);
      this.status = 'playing';
      this.crossfadeProgress = 0;
      this.emit();
      return;
    }

    if (shouldFadeIn) {
      if (previousDeck) this.releaseDeck(previousDeck);
      this.outgoingDeck = null;
      this.status = 'playing';
      this.crossfadeProgress = 0;
      this.emit();

      const startedAt = this.deps.now();
      const fadeStep = () => {
        if (this.destroyed || token !== this.transitionToken || !this.activeDeck) return;
        const elapsed = Math.max(0, this.deps.now() - startedAt);
        const t = Math.min(1, elapsed / durationMs);
        const { inGain } = equalPowerGains(t);
        this.activeDeck.muted = this.prefs.muted;
        this.activeDeck.volume = this.effectiveVolumeForMode(nextMode, inGain);
        if (t >= 1) {
          this.fadeHandle = null;
          return;
        }
        this.fadeHandle = this.deps.scheduleFrame(fadeStep);
      };
      this.fadeHandle = this.deps.scheduleFrame(fadeStep);
      return;
    }

    // Begin equal-power dual-deck crossfade automation
    this.outgoingDeck = previousDeck;
    this.status = 'crossfading';
    this.crossfadeProgress = 0;
    this.emit();

    const startedAt = this.deps.now();
    const step = () => {
      if (this.destroyed || token !== this.transitionToken) return;
      const elapsed = Math.max(0, this.deps.now() - startedAt);
      const t = Math.min(1, elapsed / durationMs);
      const { outGain, inGain } = equalPowerGains(t);

      if (this.outgoingDeck) {
        this.outgoingDeck.muted = this.prefs.muted;
        this.outgoingDeck.volume = this.effectiveVolumeForMode(prevMode, outGain);
      }
      if (this.activeDeck) {
        this.activeDeck.muted = this.prefs.muted;
        this.activeDeck.volume = this.effectiveVolumeForMode(nextMode, inGain);
      }

      this.crossfadeProgress = t;
      if (t >= 1) {
        this.fadeHandle = null;
        this.crossfadeProgress = 0;
        this.releaseDeck(this.outgoingDeck);
        this.outgoingDeck = null;
        this.status = 'playing';
        this.emit();
        return;
      }

      this.fadeHandle = this.deps.scheduleFrame(step);
    };

    this.fadeHandle = this.deps.scheduleFrame(step);
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.transitionToken++;
    this.cancelActiveFade();
    this.releaseDeck(this.outgoingDeck);
    this.outgoingDeck = null;
    this.releaseDeck(this.activeDeck);
    this.activeDeck = null;
    this.listeners.clear();
  }
}
