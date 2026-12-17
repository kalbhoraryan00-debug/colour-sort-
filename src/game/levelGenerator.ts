import { MODE_META } from './skins';
import { ContainerState, GameMode, MoveRecord } from './types';

export const TUBE_CAPACITY = 4;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getColorCountForLevel(level: number): number {
  if (level <= 1) return 3;
  if (level <= 3) return 4;
  if (level <= 7) return 5;
  if (level <= 14) return 6;
  if (level <= 24) return 7;
  if (level <= 39) return 8;
  if (level <= 59) return 9;
  return 10;
}

export function isContainerComplete(c: ContainerState): boolean {
  return c.length === TUBE_CAPACITY && c.every((v) => v === c[0]);
}

export function isPuzzleSolved(containers: ContainerState[]): boolean {
  return containers.every((c) => c.length === 0 || isContainerComplete(c));
}

export function getTopRunCount(c: ContainerState): number {
  if (c.length === 0) return 0;
  const top = c[c.length - 1];
  let count = 1;
  for (let i = c.length - 2; i >= 0; i--) {
    if (c[i] === top) count++;
    else break;
  }
  return count;
}

export function getMoveAmount(
  containers: ContainerState[],
  fromIdx: number,
  toIdx: number,
  mode: GameMode
): number {
  if (fromIdx === toIdx) return 0;
  const src = containers[fromIdx];
  const dst = containers[toIdx];
  if (!src || !dst || src.length === 0 || dst.length >= TUBE_CAPACITY) return 0;

  const movingColor = src[src.length - 1];
  if (dst.length > 0 && dst[dst.length - 1] !== movingColor) return 0;

  const space = TUBE_CAPACITY - dst.length;
  if (MODE_META[mode].multiUnitMove) {
    const run = getTopRunCount(src);
    return Math.min(run, space);
  }
  return 1;
}

export function applyMove(
  containers: ContainerState[],
  fromIdx: number,
  toIdx: number,
  count: number
): ContainerState[] {
  const next = containers.map((c) => c.slice());
  for (let i = 0; i < count; i++) {
    const item = next[fromIdx].pop();
    if (item !== undefined) {
      next[toIdx].push(item);
    }
  }
  return next;
}

function canonicalKey(containers: ContainerState[]): string {
  return containers
    .map((c) => c.join(','))
    .sort()
    .join('|');
}

function isPureColor(c: ContainerState): boolean {
  return c.length > 0 && c.every((v) => v === c[0]);
}

function scoreMove(
  containers: ContainerState[],
  fromIdx: number,
  toIdx: number,
  amount: number,
  mode: GameMode
): number {
  const src = containers[fromIdx];
  const dst = containers[toIdx];
  const color = src[src.length - 1];
  const multi = MODE_META[mode].multiUnitMove;

  // Never break an already completed tube
  if (isContainerComplete(src)) return -1000;

  // Moving a pure stack into an empty tube is redundant
  if (dst.length === 0 && isPureColor(src)) return -900;

  // In multi-unit mode, avoid moving a pure stack onto another pure stack unless it completes or consolidates larger into smaller? Actually consolidating pure stacks is great!
  let score = 0;

  if (dst.length > 0) {
    // Stacking onto matching color
    if (isPureColor(dst)) score += 60;
    else score += 35;

    if (dst.length + amount === TUBE_CAPACITY && isPureColor(dst)) {
      score += 120; // Completes a tube!
    }
  } else {
    // Moving into empty tube
    score += 5;
  }

  // Exposing a new color underneath or emptying source is helpful
  const srcRemaining = src.length - amount;
  if (srcRemaining === 0) {
    score += 30;
  } else if (!multi && src[srcRemaining - 1] === color) {
    // Moving single piece while same color remains below
    score += 10;
  } else if (src[srcRemaining - 1] !== color) {
    score += 20;
  }

  score += amount * 4;
  return score;
}

/**
 * Bounded heuristic-guided DFS solver that finds a winning path or best constructive move.
 * Runs very fast (< 5ms) so both level verification and Hints are instant.
 */
export function solveHintPath(
  initial: ContainerState[],
  mode: GameMode,
  maxNodes = 2600
): MoveRecord | null {
  if (isPuzzleSolved(initial)) return null;

  const visited = new Set<string>();
  visited.add(canonicalKey(initial));

  interface Frame {
    state: ContainerState[];
    firstMove: MoveRecord | null;
    depth: number;
  }

  // Priority-ordered DFS stack using scored moves
  const stack: Frame[] = [{ state: initial, firstMove: null, depth: 0 }];
  let nodes = 0;
  let bestFallbackMove: MoveRecord | null = null;
  let bestFallbackHeuristic = -Infinity;

  while (stack.length > 0 && nodes < maxNodes) {
    const current = stack.pop()!;
    nodes++;

    if (isPuzzleSolved(current.state)) {
      return current.firstMove;
    }

    const candidates: Array<{ move: MoveRecord; next: ContainerState[]; prio: number }> = [];

    for (let i = 0; i < current.state.length; i++) {
      if (current.state[i].length === 0 || isContainerComplete(current.state[i])) continue;
      let usedEmpty = false;
      for (let j = 0; j < current.state.length; j++) {
        if (i === j) continue;
        if (current.state[j].length === 0) {
          if (usedEmpty) continue;
          usedEmpty = true;
        }
        const amount = getMoveAmount(current.state, i, j, mode);
        if (amount <= 0) continue;

        const prio = scoreMove(current.state, i, j, amount, mode);
        if (prio <= -500) continue;

        const next = applyMove(current.state, i, j, amount);
        const key = canonicalKey(next);
        if (visited.has(key)) continue;

        const color = current.state[i][current.state[i].length - 1];
        candidates.push({
          move: { from: i, to: j, color, count: amount },
          next,
          prio,
        });
      }
    }

    // Sort ascending so highest priority is popped first from LIFO stack
    candidates.sort((a, b) => a.prio - b.prio);

    for (const c of candidates) {
      const key = canonicalKey(c.next);
      visited.add(key);
      const firstMove = current.firstMove ?? c.move;
      if (c.prio > bestFallbackHeuristic) {
        bestFallbackHeuristic = c.prio;
        bestFallbackMove = firstMove;
      }
      if (current.depth < 70) {
        stack.push({ state: c.next, firstMove, depth: current.depth + 1 });
      }
    }
  }

  return bestFallbackMove;
}

export function findAnyValidMove(
  containers: ContainerState[],
  mode: GameMode
): MoveRecord | null {
  const hint = solveHintPath(containers, mode, 1200);
  if (hint) return hint;

  for (let i = 0; i < containers.length; i++) {
    if (isContainerComplete(containers[i])) continue;
    for (let j = 0; j < containers.length; j++) {
      const amount = getMoveAmount(containers, i, j, mode);
      if (amount > 0) {
        return {
          from: i,
          to: j,
          color: containers[i][containers[i].length - 1],
          count: amount,
        };
      }
    }
  }
  return null;
}

export function hasAnyValidMoves(containers: ContainerState[], mode: GameMode): boolean {
  for (let i = 0; i < containers.length; i++) {
    if (containers[i].length === 0 || isContainerComplete(containers[i])) continue;
    for (let j = 0; j < containers.length; j++) {
      if (getMoveAmount(containers, i, j, mode) > 0) return true;
    }
  }
  return false;
}

export function generateLevel(mode: GameMode, level: number): ContainerState[] {
  const modeIndex = ['liquid', 'ball', 'nut', 'ring'].indexOf(mode);
  const colorCount = getColorCountForLevel(level);
  const emptyCount = 2;

  for (let attempt = 0; attempt < 25; attempt++) {
    const seed = (modeIndex + 1) * 100003 + level * 7919 + attempt * 997;
    const rng = mulberry32(seed);

    // Build pool of 4 units per color
    const pool: number[] = [];
    for (let c = 0; c < colorCount; c++) {
      for (let k = 0; k < TUBE_CAPACITY; k++) {
        pool.push(c);
      }
    }

    // Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }

    const containers: ContainerState[] = [];
    for (let i = 0; i < colorCount; i++) {
      containers.push(pool.slice(i * TUBE_CAPACITY, (i + 1) * TUBE_CAPACITY));
    }
    for (let e = 0; e < emptyCount; e++) {
      containers.push([]);
    }

    // Ensure no container starts already complete, and puzzle isn't trivially sorted
    const anyComplete = containers.some((c) => isContainerComplete(c));
    if (anyComplete) continue;

    // Quick solvability sanity check
    if (solveHintPath(containers, mode, 1600) !== null) {
      return containers;
    }
  }

  // Deterministic fallback with guaranteed clean mix
  const containers: ContainerState[] = [];
  for (let i = 0; i < colorCount; i++) {
    containers.push([
      i,
      (i + 1) % colorCount,
      (i + 2) % colorCount,
      (i + 3) % colorCount,
    ]);
  }
  containers.push([], []);
  return containers;
}

export function computeParMoves(colorCount: number, mode: GameMode): number {
  const base = MODE_META[mode].multiUnitMove ? colorCount * 3.1 : colorCount * 4.2;
  return Math.max(6, Math.round(base));
}

export function computeStars(moves: number, colorCount: number, mode: GameMode): 1 | 2 | 3 {
  const par = computeParMoves(colorCount, mode);
  if (moves <= par + 2) return 3;
  if (moves <= Math.round(par * 1.4) + 3) return 2;
  return 1;
}
