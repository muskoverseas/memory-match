import { createContext, ReactNode, useCallback, useContext, useMemo } from 'react';
import { STAGES, Stage, TOTAL_STAGES } from '../game/stages';
import { usePersistentState } from '../services/storage';

/** Longest nickname the welcome screen accepts. */
export const MAX_NAME_LENGTH = 12;

/**
 * Everything World Trip remembers. It is kept only on this device (see
 * services/storage.ts) and is never sent anywhere.
 */
export interface TripProgress {
  /** The player's nickname; empty until they have been through the welcome screen. */
  name: string;
  /** Best star count (1-3) for each cleared stage, keyed by stage number. */
  stars: Record<string, number>;
}

const EMPTY_PROGRESS: TripProgress = { name: '', stars: {} };

function isTripProgress(value: unknown): value is TripProgress {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<TripProgress>;
  if (typeof candidate.name !== 'string') return false;
  if (typeof candidate.stars !== 'object' || candidate.stars === null) return false;
  return Object.values(candidate.stars).every((stars) => stars === 1 || stars === 2 || stars === 3);
}

interface TripProgressValue {
  name: string;
  setName: (name: string) => void;
  /** Best stars for a stage, or 0 if it has not been cleared. */
  starsOf: (stageNumber: number) => number;
  /** A stage can be played once the one before it is cleared. */
  isUnlocked: (stageNumber: number) => boolean;
  /** The first stage not cleared yet, or undefined once the whole trip is finished. */
  currentStage: Stage | undefined;
  clearedCount: number;
  totalStars: number;
  /** True once the stage that introduces this country has been cleared. */
  hasStamp: (countryCode: string) => boolean;
  /** Saves a cleared stage, keeping the best star count. Returns true if this was the first clear. */
  recordClear: (stageNumber: number, stars: number) => boolean;
  /** Forgets every cleared stage, star and stamp. The nickname is kept. */
  resetTrip: () => void;
  /** True once saved progress has been read from the device. */
  ready: boolean;
}

const TripProgressContext = createContext<TripProgressValue | null>(null);

export function TripProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress, ready] = usePersistentState<TripProgress>('memoryMatch.trip', EMPTY_PROGRESS, isTripProgress);

  const setName = useCallback(
    (name: string) => setProgress((current) => ({ ...current, name: name.trim().slice(0, MAX_NAME_LENGTH) })),
    [setProgress]
  );

  const recordClear = useCallback(
    (stageNumber: number, stars: number) => {
      const key = String(stageNumber);
      const firstClear = !(progress.stars[key] > 0);
      setProgress((current) => ({
        ...current,
        stars: { ...current.stars, [key]: Math.max(current.stars[key] ?? 0, stars) },
      }));
      return firstClear;
    },
    [progress.stars, setProgress]
  );

  const resetTrip = useCallback(() => setProgress((current) => ({ ...current, stars: {} })), [setProgress]);

  const value = useMemo<TripProgressValue>(() => {
    const starsOf = (stageNumber: number) => progress.stars[String(stageNumber)] ?? 0;
    const cleared = STAGES.filter((stage) => starsOf(stage.number) > 0);
    return {
      name: progress.name,
      setName,
      starsOf,
      isUnlocked: (stageNumber) =>
        stageNumber >= 1 && stageNumber <= TOTAL_STAGES && (stageNumber === 1 || starsOf(stageNumber - 1) > 0),
      currentStage: STAGES.find((stage) => starsOf(stage.number) === 0),
      clearedCount: cleared.length,
      totalStars: cleared.reduce((sum, stage) => sum + starsOf(stage.number), 0),
      hasStamp: (countryCode) => cleared.some((stage) => stage.featured.code === countryCode),
      recordClear,
      resetTrip,
      ready,
    };
  }, [progress, setName, recordClear, resetTrip, ready]);

  return <TripProgressContext.Provider value={value}>{children}</TripProgressContext.Provider>;
}

export function useTripProgress(): TripProgressValue {
  const context = useContext(TripProgressContext);
  if (!context) {
    throw new Error('useTripProgress must be used within a TripProgressProvider');
  }
  return context;
}
