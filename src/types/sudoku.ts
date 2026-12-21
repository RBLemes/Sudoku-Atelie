export type Difficulty =
  | 'facil'
  | 'medio'
  | 'dificil'
  | 'especialista'
  | 'mestre'
  | 'extremo';

export type ThemeId = 'editorial' | 'studio' | 'midnight' | 'sepia';

export type AppView = 'GAME' | 'DAILY' | 'SOLVER' | 'STATS';

export type GameStatus = 'PLAYING' | 'PAUSED' | 'VICTORY' | 'GAME_OVER';

export type InputMode = 'CELL_FIRST' | 'DIGIT_FIRST';

export type HintTechnique =
  | 'CORRECTION'
  | 'NAKED_SINGLE'
  | 'HIDDEN_SINGLE'
  | 'POINTING_PAIR'
  | 'NAKED_PAIR'
  | 'STRATEGIC';

export interface SmartHint {
  technique: HintTechnique;
  title: string;
  explanation: string;
  targetIndex: number;
  value: number;
  relatedIndices: number[];
  unitLabel?: string;
}

export interface HistoryEntry {
  board: number[];
  notes: number[][];
  mistakes: number;
  score: number;
}

export interface GameSettings {
  theme: ThemeId;
  soundEnabled: boolean;
  autoCheckErrors: boolean;
  mistakeLimitEnabled: boolean;
  highlightSameDigits: boolean;
  highlightPeers: boolean;
  autoRemoveNotes: boolean;
  showRemainingCount: boolean;
  inputMode: InputMode;
}

export interface DifficultyStats {
  started: number;
  won: number;
  bestTimeSeconds: number | null;
  bestTimeHintsUsed?: number;
  bestTimeAutoNotesUsed?: boolean;
  totalTimeSeconds: number;
  bestScore: number;
  perfectWins: number; // zero mistakes
}

export interface PlayerStats {
  byDifficulty: Record<Difficulty, DifficultyStats>;
  currentStreak: number;
  bestStreak: number;
  dailyCompletedDates: string[]; // YYYY-MM-DD
  dailyBestTimes: Record<string, number>;
  dailyBestMeta?: Record<string, { hintsUsed: number; autoNotesUsed: boolean }>;
}

export interface SavedGameState {
  id: string;
  difficulty: Difficulty;
  isDaily: boolean;
  dailyDate?: string;
  initialBoard: number[];
  solution: number[];
  board: number[];
  notes: number[][];
  mistakes: number;
  hintsUsed: number;
  autoNotesUsed?: boolean;
  elapsedSeconds: number;
  score: number;
  status: GameStatus;
  history: HistoryEntry[];
}

export const DIFFICULTY_META: Record<
  Difficulty,
  {
    label: string;
    cluesTarget: number;
    scoreMultiplier: number;
    description: string;
  }
> = {
  facil: {
    label: 'Fácil',
    cluesTarget: 40,
    scoreMultiplier: 1,
    description: 'Ideal para aquecer e praticar varredura básica.',
  },
  medio: {
    label: 'Médio',
    cluesTarget: 34,
    scoreMultiplier: 1.4,
    description: 'Equilíbrio entre ritmo fluido e deduções de pares.',
  },
  dificil: {
    label: 'Difícil',
    cluesTarget: 29,
    scoreMultiplier: 1.9,
    description: 'Exige anotações e leitura cuidadosa de blocos.',
  },
  especialista: {
    label: 'Especialista',
    cluesTarget: 26,
    scoreMultiplier: 2.5,
    description: 'Poucas pistas iniciais e eliminações encadeadas.',
  },
  mestre: {
    label: 'Mestre',
    cluesTarget: 23,
    scoreMultiplier: 3.2,
    description: 'Desafios densos para quem domina técnicas avançadas.',
  },
  extremo: {
    label: 'Extremo',
    cluesTarget: 20,
    scoreMultiplier: 4,
    description: 'Tabuleiros mínimos com solução única rigorosa.',
  },
};
