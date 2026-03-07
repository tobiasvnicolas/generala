import type { GameState, ScoreCard, CategoryId, PlayerState } from './types';
import { ALL_CATEGORIES } from './types';
import { createInitialDice, unlockAllDice, rollDice } from './dice';
import { calculateScore, calcTotal, getScoringOptions } from './scoring';

const STORAGE_KEY = 'generala_state';

function createEmptyScoreCard(): ScoreCard {
  return Object.fromEntries(
    ALL_CATEGORIES.map((cat) => [cat, { scored: false, value: null }])
  ) as ScoreCard;
}

function createEmptyPlayer(): PlayerState {
  return { scores: createEmptyScoreCard(), total: 0 };
}

export function createInitialState(): GameState {
  return {
    phase: 'rolling',
    currentPlayer: 'human',
    rollCount: 0,
    dice: createInitialDice(),
    human: createEmptyPlayer(),
    ai: createEmptyPlayer(),
    winner: null,
    aiMessage: '',
  };
}

export function saveState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

export function loadState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GameState;
  } catch (_) {
    return null;
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (_) {}
}

/** Verifica si ambos jugadores completaron todas las categorías. */
export function isGameOver(state: GameState): boolean {
  const humanDone = ALL_CATEGORIES.every((c) => state.human.scores[c].scored);
  const aiDone    = ALL_CATEGORIES.every((c) => state.ai.scores[c].scored);
  return humanDone && aiDone;
}

/** Retorna el ganador en función de totales. */
export function determineWinner(state: GameState): 'human' | 'ai' | 'tie' {
  if (state.human.total > state.ai.total) return 'human';
  if (state.ai.total > state.human.total)  return 'ai';
  return 'tie';
}

/** Anota una categoría para el jugador humano.
 *  score = null → tachar (0 puntos). */
export function scoreHuman(
  state: GameState,
  category: CategoryId,
  isServida: boolean
): GameState {
  const scores = { ...state.human.scores };
  const score = calculateScore(state.dice, category, isServida, scores);
  scores[category] = { scored: true, value: score };
  const total = calcTotal(scores);
  const newState: GameState = {
    ...state,
    human: { scores, total },
    phase: 'ai_turn',
    currentPlayer: 'ai',
    rollCount: 0,
    dice: unlockAllDice(state.dice),
  };

  if (isGameOver(newState)) {
    return { ...newState, phase: 'game_over', winner: determineWinner(newState) };
  }
  return newState;
}

/** Anota una categoría tachada (0 pts) para el humano. */
export function tachHuman(state: GameState, category: CategoryId): GameState {
  const scores = { ...state.human.scores };
  scores[category] = { scored: true, value: 0 };
  const total = calcTotal(scores);
  const newState: GameState = {
    ...state,
    human: { scores, total },
    phase: 'ai_turn',
    currentPlayer: 'ai',
    rollCount: 0,
    dice: unlockAllDice(state.dice),
  };

  if (isGameOver(newState)) {
    return { ...newState, phase: 'game_over', winner: determineWinner(newState) };
  }
  return newState;
}

/** Anota una categoría para la IA. */
export function scoreAi(
  state: GameState,
  category: CategoryId,
  dice: typeof state.dice,
  isServida: boolean
): GameState {
  const scores = { ...state.ai.scores };
  const score = calculateScore(dice, category, isServida, scores);
  scores[category] = { scored: true, value: score };
  const total = calcTotal(scores);
  const newState: GameState = {
    ...state,
    ai: { scores, total },
    phase: 'rolling',
    currentPlayer: 'human',
    rollCount: 0,
    dice: unlockAllDice(state.dice),
    aiMessage: `IA anotó "${category}": ${score} pts`,
  };

  if (isGameOver(newState)) {
    return { ...newState, phase: 'game_over', winner: determineWinner(newState) };
  }
  return newState;
}
