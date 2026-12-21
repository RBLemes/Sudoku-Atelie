import {
  Difficulty,
  DifficultyStats,
  GameSettings,
  PlayerStats,
  SavedGameState,
} from '../types/sudoku';

const SETTINGS_KEY = 'sudoku_atelier_settings_v1';
const STATS_KEY = 'sudoku_atelier_stats_v1';
const CURRENT_GAME_KEY = 'sudoku_atelier_current_game_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  theme: 'editorial',
  soundEnabled: true,
  autoCheckErrors: true,
  mistakeLimitEnabled: true,
  highlightSameDigits: true,
  highlightPeers: true,
  autoRemoveNotes: true,
  showRemainingCount: true,
  inputMode: 'CELL_FIRST',
};

function createEmptyDifficultyStats(): DifficultyStats {
  return {
    started: 0,
    won: 0,
    bestTimeSeconds: null,
    bestTimeHintsUsed: 0,
    bestTimeAutoNotesUsed: false,
    totalTimeSeconds: 0,
    bestScore: 0,
    perfectWins: 0,
  };
}

export function createDefaultStats(): PlayerStats {
  const difficulties: Difficulty[] = [
    'facil',
    'medio',
    'dificil',
    'especialista',
    'mestre',
    'extremo',
  ];
  const byDifficulty = {} as Record<Difficulty, DifficultyStats>;
  for (const d of difficulties) {
    byDifficulty[d] = createEmptyDifficultyStats();
  }
  return {
    byDifficulty,
    currentStreak: 0,
    bestStreak: 0,
    dailyCompletedDates: [],
    dailyBestTimes: {},
    dailyBestMeta: {},
  };
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

export function loadStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return createDefaultStats();
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    const defaults = createDefaultStats();
    return {
      ...defaults,
      ...parsed,
      byDifficulty: {
        ...defaults.byDifficulty,
        ...(parsed.byDifficulty || {}),
      },
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates)
        ? parsed.dailyCompletedDates
        : [],
      dailyBestTimes: parsed.dailyBestTimes || {},
      dailyBestMeta: parsed.dailyBestMeta || {},
    };
  } catch {
    return createDefaultStats();
  }
}

export function saveStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function loadCurrentGame(): SavedGameState | null {
  try {
    const raw = localStorage.getItem(CURRENT_GAME_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedGameState;
    if (
      !parsed ||
      !Array.isArray(parsed.board) ||
      parsed.board.length !== 81 ||
      !Array.isArray(parsed.solution) ||
      parsed.solution.length !== 81
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveCurrentGame(game: SavedGameState): void {
  try {
    // Trim history to last 40 entries so localStorage stays compact
    const compact: SavedGameState = {
      ...game,
      history: game.history.slice(-40),
    };
    localStorage.setItem(CURRENT_GAME_KEY, JSON.stringify(compact));
  } catch {
    // ignore
  }
}

export function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
