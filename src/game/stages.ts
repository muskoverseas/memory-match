import { Country, LOOK_ALIKE_FLAGS, REGIONS, Region, RegionId } from './countries';
import { Card } from './types';

/**
 * How a stage is played:
 * - classic: match two identical flags.
 * - peek:    every card is shown for a few seconds first, then hidden.
 * - names:   match each flag to the card with its country's name.
 * - moves:   classic, but only a limited number of turns.
 * - timed:   classic, against the clock.
 */
export type StageKind = 'classic' | 'peek' | 'names' | 'moves' | 'timed';

export interface Stage {
  /** 1-based position in the whole trip; also the key progress is saved under. */
  number: number;
  region: Region;
  /** 0-based position inside its region. */
  indexInRegion: number;
  kind: StageKind;
  columns: number;
  pairCount: number;
  /** The country this stage introduces; clearing the stage earns its passport stamp. */
  featured: Country;
  /** The last stage of a region. */
  isFinale: boolean;
  /** Seconds every card stays face up before play starts (peek stages only). */
  peekSec: number;
  /** Turns allowed (moves stages only); 0 means unlimited. */
  moveLimit: number;
  /** Seconds allowed (timed stages only); 0 means unlimited. */
  timeLimitSec: number;
}

export const STAGES_PER_REGION = 12;

// The same ladder repeats in every region: boards grow from 3 pairs to 12 and
// the special stage kinds are spread out so no two sit next to each other.
const LADDER: { kind: StageKind; columns: number; pairCount: number }[] = [
  { kind: 'classic', columns: 3, pairCount: 3 },
  { kind: 'classic', columns: 4, pairCount: 4 },
  { kind: 'peek', columns: 4, pairCount: 6 },
  { kind: 'classic', columns: 4, pairCount: 6 },
  { kind: 'names', columns: 4, pairCount: 6 },
  { kind: 'classic', columns: 4, pairCount: 8 },
  { kind: 'moves', columns: 4, pairCount: 8 },
  { kind: 'peek', columns: 4, pairCount: 8 },
  { kind: 'names', columns: 4, pairCount: 8 },
  { kind: 'classic', columns: 4, pairCount: 10 },
  { kind: 'timed', columns: 4, pairCount: 10 },
  { kind: 'classic', columns: 4, pairCount: 12 },
];

const PEEK_SECONDS_PER_PAIR = 0.6;
const MOVES_PER_PAIR = 3;
const SECONDS_PER_PAIR = 9;

export const STAGES: Stage[] = REGIONS.flatMap((region, regionIndex) =>
  LADDER.map((step, indexInRegion) => ({
    number: regionIndex * STAGES_PER_REGION + indexInRegion + 1,
    region,
    indexInRegion,
    kind: step.kind,
    columns: step.columns,
    pairCount: step.pairCount,
    featured: region.countries[indexInRegion],
    isFinale: indexInRegion === STAGES_PER_REGION - 1,
    peekSec: step.kind === 'peek' ? Math.round(step.pairCount * PEEK_SECONDS_PER_PAIR) : 0,
    moveLimit: step.kind === 'moves' ? step.pairCount * MOVES_PER_PAIR : 0,
    timeLimitSec: step.kind === 'timed' ? step.pairCount * SECONDS_PER_PAIR : 0,
  }))
);

export const TOTAL_STAGES = STAGES.length;

export function getStage(number: number): Stage | undefined {
  return STAGES[number - 1];
}

export function stagesInRegion(id: RegionId): Stage[] {
  return STAGES.filter((stage) => stage.region.id === id);
}

export const STAGE_KIND_LABEL: Record<StageKind, string> = {
  classic: 'Match the flags',
  peek: 'Look first, then match',
  names: 'Match flag to name',
  moves: 'Limited turns',
  timed: 'Beat the clock',
};

export function describeStage(stage: Stage): string {
  switch (stage.kind) {
    case 'classic':
      return 'Find every pair of matching flags.';
    case 'peek':
      return `All cards show for ${stage.peekSec} seconds. Remember where they are!`;
    case 'names':
      return 'Match each flag to the card with its country’s name.';
    case 'moves':
      return `Find every pair in ${stage.moveLimit} turns or fewer.`;
    case 'timed':
      return `Find every pair in ${stage.timeLimitSec} seconds.`;
  }
}

/** 3 stars for a sharp memory, 2 for a good one, 1 for finishing. */
export function starsFor(stage: Stage, moves: number): number {
  if (moves <= stage.pairCount * 2) return 3;
  if (moves <= stage.pairCount * 3) return 2;
  return 1;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function looksLike(a: string, b: string): boolean {
  return LOOK_ALIKE_FLAGS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

/**
 * Picks the countries for a stage's board. Only countries the player has met
 * so far in this region are used (plus the next ones along if the board needs
 * more), the featured country is always included, and look-alike flags are
 * kept off the same board whenever there is another country to use instead.
 */
export function pickStageCountries(stage: Stage, random: () => number = Math.random): Country[] {
  const poolSize = Math.max(stage.indexInRegion + 1, stage.pairCount);
  const pool = stage.region.countries.slice(0, poolSize).filter((c) => c.code !== stage.featured.code);

  const chosen: Country[] = [stage.featured];
  const skipped: Country[] = [];
  for (const candidate of shuffle(pool, random)) {
    if (chosen.length === stage.pairCount) break;
    if (chosen.some((c) => looksLike(c.code, candidate.code))) {
      skipped.push(candidate);
    } else {
      chosen.push(candidate);
    }
  }
  // Not enough clearly different flags: fill up with the look-alikes after all.
  while (chosen.length < stage.pairCount && skipped.length > 0) {
    chosen.push(skipped.shift()!);
  }
  return chosen;
}

/**
 * Builds the shuffled cards for a stage. Both cards of a pair share the
 * country code as their `symbol`, which is all the matching rules compare.
 * In a names stage the second card of each pair shows the name, not the flag.
 */
export function buildStageDeck(stage: Stage, random: () => number = Math.random): Card[] {
  const cards: Card[] = pickStageCountries(stage, random).flatMap((country, index) => [
    { id: index * 2, symbol: country.code, state: 'hidden' as const, face: 'flag' as const },
    {
      id: index * 2 + 1,
      symbol: country.code,
      state: 'hidden' as const,
      face: stage.kind === 'names' ? ('name' as const) : ('flag' as const),
    },
  ]);
  return shuffle(cards, random);
}
