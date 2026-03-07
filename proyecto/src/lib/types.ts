export type DieValue = 1 | 2 | 3 | 4 | 5 | 6;

export type CategoryId =
  | 'ones'
  | 'twos'
  | 'threes'
  | 'fours'
  | 'fives'
  | 'sixes'
  | 'straight'
  | 'full'
  | 'poker'
  | 'generala'
  | 'double_generala';

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  ones: 'Ases (1s)',
  twos: 'Doses (2s)',
  threes: 'Treses (3s)',
  fours: 'Cuatros (4s)',
  fives: 'Cincos (5s)',
  sixes: 'Seises (6s)',
  straight: 'Escalera',
  full: 'Full',
  poker: 'Póker',
  generala: 'Generala',
  double_generala: 'D. Generala',
};

export const ALL_CATEGORIES: CategoryId[] = [
  'ones', 'twos', 'threes', 'fours', 'fives', 'sixes',
  'straight', 'full', 'poker', 'generala', 'double_generala',
];

export interface Die {
  value: DieValue;
  locked: boolean;
}

export interface ScoreEntry {
  scored: boolean;       // true = ya se anotó (incluyendo tachado)
  value: number | null;  // null = no anotada aún
}

export type ScoreCard = Record<CategoryId, ScoreEntry>;

export interface PlayerState {
  scores: ScoreCard;
  total: number;
}

export type Phase = 'rolling' | 'scoring' | 'ai_turn' | 'game_over';

export interface GameState {
  phase: Phase;
  currentPlayer: 'human' | 'ai';
  rollCount: number;   // 0 = sin tirar, 1-3 = tiros realizados
  dice: Die[];
  human: PlayerState;
  ai: PlayerState;
  winner: 'human' | 'ai' | 'tie' | null;
  aiMessage: string;
}
