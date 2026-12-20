import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { MusicEngine } from './MusicEngine';
import type {
  AudioContextInput,
  AudioControlMode,
  MusicalMode,
  MusicSnapshot,
} from './types';

export interface MusicActions {
  enable: () => Promise<void>;
  disable: () => void;
  togglePlayPause: () => Promise<void>;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setControlMode: (mode: AudioControlMode) => Promise<void>;
  selectMode: (mode: MusicalMode) => Promise<void>;
  syncContext: (ctx: AudioContextInput) => void;
}

const MusicSnapshotContext = createContext<MusicSnapshot | null>(null);
const MusicActionsContext = createContext<MusicActions | null>(null);

export const MusicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const engineRef = useRef<MusicEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new MusicEngine();
  }

  const [snapshot, setSnapshot] = useState<MusicSnapshot>(() =>
    engineRef.current!.getSnapshot(),
  );

  useEffect(() => {
    const engine = engineRef.current!;
    const unsubscribe = engine.subscribe(setSnapshot);

    const onVisibilityChange = () => {
      engine.handleVisibilityChange(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      unsubscribe();
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const enable = useCallback(() => engineRef.current!.enable(), []);
  const disable = useCallback(() => engineRef.current!.disable(), []);
  const togglePlayPause = useCallback(() => engineRef.current!.togglePlayPause(), []);
  const setVolume = useCallback((v: number) => engineRef.current!.setVolume(v), []);
  const toggleMute = useCallback(() => engineRef.current!.toggleMute(), []);
  const setControlMode = useCallback(
    (m: AudioControlMode) => engineRef.current!.setControlMode(m),
    [],
  );
  const selectMode = useCallback((m: MusicalMode) => engineRef.current!.selectMode(m, true), []);
  const syncContext = useCallback((ctx: AudioContextInput) => {
    void engineRef.current!.syncContext(ctx);
  }, []);

  const actions = useMemo<MusicActions>(
    () => ({
      enable,
      disable,
      togglePlayPause,
      setVolume,
      toggleMute,
      setControlMode,
      selectMode,
      syncContext,
    }),
    [enable, disable, togglePlayPause, setVolume, toggleMute, setControlMode, selectMode, syncContext],
  );

  return (
    <MusicActionsContext.Provider value={actions}>
      <MusicSnapshotContext.Provider value={snapshot}>
        {children}
      </MusicSnapshotContext.Provider>
    </MusicActionsContext.Provider>
  );
};

export function useMusicActions(): MusicActions {
  const ctx = useContext(MusicActionsContext);
  if (!ctx) {
    throw new Error('useMusicActions must be used within a MusicProvider');
  }
  return ctx;
}

export function useMusic(): MusicActions & { snapshot: MusicSnapshot } {
  const snapshot = useContext(MusicSnapshotContext);
  const actions = useMusicActions();
  if (!snapshot) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return { ...actions, snapshot };
}
