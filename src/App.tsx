import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pause,
  Play,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AdBannerSlot } from './components/AdBannerSlot';
import { DailyChallengeView } from './components/DailyChallengeView';
import { EndGameModal } from './components/EndGameModal';
import { GameControls } from './components/GameControls';
import { HeaderBar } from './components/HeaderBar';
import { NewGameModal } from './components/NewGameModal';
import { RewardedAdModal } from './components/RewardedAdModal';
import { SettingsModal } from './components/SettingsModal';
import { SolverView } from './components/SolverView';
import { SplashScreen } from './components/SplashScreen';
import { StatsView } from './components/StatsView';
import { SudokuBoard } from './components/SudokuBoard';
import {
  colOf,
  computeAllCandidates,
  findSmartHint,
  generateDailyPuzzle,
  generatePuzzle,
  getBoxIndices,
  getColIndices,
  getCompletedUnits,
  getDigitCounts,
  getPeerIndices,
  getRowIndices,
  rowOf,
} from './engine/sudokuEngine';
import {
  AppView,
  DIFFICULTY_META,
  Difficulty,
  GameSettings,
  GameStatus,
  InputMode,
  PlayerStats,
  SavedGameState,
  SmartHint,
} from './types/sudoku';
import {
  RewardActionType,
  tryNativeRewardedAd,
} from './services/admobService';
import { soundEngine } from './utils/sound';
import {
  createDefaultStats,
  formatTime,
  getTodayDateString,
  loadCurrentGame,
  loadSettings,
  loadStats,
  saveCurrentGame,
  saveSettings,
  saveStats,
} from './utils/storage';
import { THEMES } from './utils/themes';

function createEmptyNotes(): number[][] {
  return Array.from({ length: 81 }, () => []);
}

function createNewGameState(
  difficulty: Difficulty,
  initialBoard: number[],
  solution: number[],
  options?: { isDaily?: boolean; dailyDate?: string }
): SavedGameState {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    difficulty,
    isDaily: Boolean(options?.isDaily),
    dailyDate: options?.dailyDate,
    initialBoard: [...initialBoard],
    solution: [...solution],
    board: [...initialBoard],
    notes: createEmptyNotes(),
    mistakes: 0,
    hintsUsed: 0,
    autoNotesUsed: false,
    elapsedSeconds: 0,
    score: 0,
    status: 'PLAYING',
    history: [],
  };
}

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [activeView, setActiveView] = useState<AppView>('GAME');

  const [game, setGame] = useState<SavedGameState>(() => {
    const existing = loadCurrentGame();
    if (existing) return existing;
    const { initialBoard, solution } = generatePuzzle('medio');
    return createNewGameState('medio', initialBoard, solution);
  });

  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [activeDigitFilter, setActiveDigitFilter] = useState<number | null>(1);
  const [notesMode, setNotesMode] = useState(false);
  const [activeHint, setActiveHint] = useState<SmartHint | null>(null);
  const [lastPlacedCell, setLastPlacedCell] = useState<number | null>(null);
  const [errorCell, setErrorCell] = useState<number | null>(null);
  const [flashingCells, setFlashingCells] = useState<Set<number>>(new Set());
  const [isNewBestTime, setIsNewBestTime] = useState(false);

  const [newGameOpen, setNewGameOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pendingRewardAction, setPendingRewardAction] =
    useState<RewardActionType | null>(null);
  const [showSplash, setShowSplash] = useState(true);

  const countedStartIdsRef = useRef<Set<string>>(new Set());

  const theme = THEMES[settings.theme] || THEMES.editorial;

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme.isDark);
  }, [theme.isDark]);

  // Sync sound engine
  useEffect(() => {
    soundEngine.enabled = settings.soundEnabled;
  }, [settings.soundEnabled]);

  // Persist settings
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Persist stats
  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  // Persist current game
  useEffect(() => {
    saveCurrentGame(game);
  }, [game]);

  // Track game started count once per game id
  useEffect(() => {
    if (!countedStartIdsRef.current.has(game.id)) {
      countedStartIdsRef.current.add(game.id);
      const isFresh = game.board.every(
        (v, idx) => v === game.initialBoard[idx]
      );
      if (isFresh && game.elapsedSeconds === 0) {
        setStats((prev) => ({
          ...prev,
          byDifficulty: {
            ...prev.byDifficulty,
            [game.difficulty]: {
              ...prev.byDifficulty[game.difficulty],
              started: prev.byDifficulty[game.difficulty].started + 1,
            },
          },
        }));
      }
    }
  }, [game.id, game.difficulty, game.board, game.initialBoard, game.elapsedSeconds]);

  // Timer tick when actively playing in GAME view without open modals
  useEffect(() => {
    if (
      showSplash ||
      activeView !== 'GAME' ||
      game.status !== 'PLAYING' ||
      newGameOpen ||
      settingsOpen ||
      pendingRewardAction !== null
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setGame((prev) =>
        prev.status === 'PLAYING'
          ? { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 }
          : prev
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [
    showSplash,
    activeView,
    game.status,
    newGameOpen,
    settingsOpen,
    pendingRewardAction,
  ]);

  const digitCounts = useMemo(() => getDigitCounts(game.board), [game.board]);

  const { completedDigits, singleRemainingAutoComplete } = useMemo(() => {
    const correctCounts: Record<number, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
      6: 0,
      7: 0,
      8: 0,
      9: 0,
    };
    let hasAnyWrongCell = false;
    let emptyCount = 0;

    for (let i = 0; i < 81; i++) {
      const val = game.board[i];
      if (val === 0) {
        emptyCount++;
      } else if (val === game.solution[i]) {
        correctCounts[val]++;
      } else {
        hasAnyWrongCell = true;
      }
    }

    const completed: Record<number, boolean> = {};
    for (let d = 1; d <= 9; d++) {
      completed[d] = settings.autoCheckErrors
        ? correctCounts[d] >= 9
        : digitCounts[d] >= 9;
    }

    const incompleteDigits = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(
      (d) => correctCounts[d] < 9
    );
    const autoComplete =
      game.status === 'PLAYING' &&
      !hasAnyWrongCell &&
      emptyCount > 0 &&
      incompleteDigits.length === 1
        ? { digit: incompleteDigits[0], count: emptyCount }
        : null;

    return {
      completedDigits: completed,
      singleRemainingAutoComplete: autoComplete,
    };
  }, [
    game.board,
    game.solution,
    game.status,
    settings.autoCheckErrors,
    digitCounts,
  ]);

  // If the active digit in DIGIT_FIRST mode becomes complete, advance to next incomplete digit
  useEffect(() => {
    if (
      settings.inputMode === 'DIGIT_FIRST' &&
      activeDigitFilter !== null &&
      completedDigits[activeDigitFilter]
    ) {
      const nextAvailable = [1, 2, 3, 4, 5, 6, 7, 8, 9].find(
        (d) => !completedDigits[d]
      );
      setActiveDigitFilter(nextAvailable ?? null);
    }
  }, [settings.inputMode, activeDigitFilter, completedDigits]);

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const startFreshDifficulty = useCallback((difficulty: Difficulty) => {
    const { initialBoard, solution } = generatePuzzle(difficulty);
    setGame(createNewGameState(difficulty, initialBoard, solution));
    setSelectedCell(null);
    setActiveHint(null);
    setNotesMode(false);
    setIsNewBestTime(false);
    setNewGameOpen(false);
    setActiveView('GAME');
  }, []);

  const startDailyChallenge = useCallback((dateStr?: string) => {
    const targetDate = dateStr || getTodayDateString();
    const { initialBoard, solution, difficulty } =
      generateDailyPuzzle(targetDate);
    setGame(
      createNewGameState(difficulty, initialBoard, solution, {
        isDaily: true,
        dailyDate: targetDate,
      })
    );
    setSelectedCell(null);
    setActiveHint(null);
    setNotesMode(false);
    setIsNewBestTime(false);
    setNewGameOpen(false);
    setActiveView('GAME');
  }, []);

  const startCustomBoard = useCallback(
    (initialBoard: number[], solution: number[]) => {
      setGame(createNewGameState('dificil', initialBoard, solution));
      setSelectedCell(null);
      setActiveHint(null);
      setNotesMode(false);
      setIsNewBestTime(false);
      setActiveView('GAME');
    },
    []
  );

  const triggerUnitFlash = useCallback(
    (prevBoard: number[], nextBoard: number[]) => {
      const before = getCompletedUnits(prevBoard);
      const after = getCompletedUnits(nextBoard);
      const newRows = after.rows.filter((r) => !before.rows.includes(r));
      const newCols = after.cols.filter((c) => !before.cols.includes(c));
      const newBoxes = after.boxes.filter((b) => !before.boxes.includes(b));

      if (newRows.length + newCols.length + newBoxes.length > 0) {
        const cells = new Set<number>();
        newRows.forEach((r) => getRowIndices(r).forEach((i) => cells.add(i)));
        newCols.forEach((c) => getColIndices(c).forEach((i) => cells.add(i)));
        newBoxes.forEach((b) => getBoxIndices(b).forEach((i) => cells.add(i)));
        setFlashingCells(cells);
        soundEngine.playUnitComplete();
        window.setTimeout(() => setFlashingCells(new Set()), 420);
        return true;
      }
      return false;
    },
    []
  );

  const recordVictory = useCallback(
    (finalGame: SavedGameState) => {
      soundEngine.playVictory();
      setStats((prev) => {
        const diffStats = prev.byDifficulty[finalGame.difficulty];
        const prevBest = diffStats.bestTimeSeconds;
        const beatBest =
          prevBest === null || finalGame.elapsedSeconds < prevBest;
        setIsNewBestTime(beatBest);

        const nextStreak = prev.currentStreak + 1;
        const nextBestStreak = Math.max(prev.bestStreak, nextStreak);

        const nextDailyDates =
          finalGame.isDaily && finalGame.dailyDate
            ? Array.from(
                new Set([...prev.dailyCompletedDates, finalGame.dailyDate])
              )
            : prev.dailyCompletedDates;

        const nextDailyTimes = { ...prev.dailyBestTimes };
        const nextDailyMeta = { ...(prev.dailyBestMeta || {}) };
        if (finalGame.isDaily && finalGame.dailyDate) {
          const curBest = nextDailyTimes[finalGame.dailyDate];
          if (curBest === undefined || finalGame.elapsedSeconds < curBest) {
            nextDailyTimes[finalGame.dailyDate] = finalGame.elapsedSeconds;
            nextDailyMeta[finalGame.dailyDate] = {
              hintsUsed: finalGame.hintsUsed,
              autoNotesUsed: Boolean(finalGame.autoNotesUsed),
            };
          }
        }

        return {
          ...prev,
          currentStreak: nextStreak,
          bestStreak: nextBestStreak,
          dailyCompletedDates: nextDailyDates,
          dailyBestTimes: nextDailyTimes,
          dailyBestMeta: nextDailyMeta,
          byDifficulty: {
            ...prev.byDifficulty,
            [finalGame.difficulty]: {
              ...diffStats,
              won: diffStats.won + 1,
              bestTimeSeconds: beatBest
                ? finalGame.elapsedSeconds
                : diffStats.bestTimeSeconds,
              bestTimeHintsUsed: beatBest
                ? finalGame.hintsUsed
                : diffStats.bestTimeHintsUsed,
              bestTimeAutoNotesUsed: beatBest
                ? Boolean(finalGame.autoNotesUsed)
                : diffStats.bestTimeAutoNotesUsed,
              totalTimeSeconds:
                diffStats.totalTimeSeconds + finalGame.elapsedSeconds,
              bestScore: Math.max(diffStats.bestScore, finalGame.score),
              perfectWins:
                finalGame.mistakes === 0
                  ? diffStats.perfectWins + 1
                  : diffStats.perfectWins,
            },
          },
        };
      });
    },
    []
  );

  const applyDigitToCell = useCallback(
    (cellIdx: number, digit: number, forceNotes?: boolean) => {
      if (game.status !== 'PLAYING') return;
      if (game.initialBoard[cellIdx] !== 0) return;

      const useNotes = forceNotes ?? notesMode;
      if (completedDigits[digit]) return;
      setActiveHint(null);

      if (useNotes) {
        if (game.board[cellIdx] !== 0) return;
        soundEngine.playNote();
        setGame((prev) => {
          const nextNotes = prev.notes.map((arr) => [...arr]);
          const existing = nextNotes[cellIdx];
          if (existing.includes(digit)) {
            nextNotes[cellIdx] = existing.filter((n) => n !== digit);
          } else {
            nextNotes[cellIdx] = [...existing, digit].sort((a, b) => a - b);
          }
          return {
            ...prev,
            notes: nextNotes,
            history: [
              ...prev.history,
              {
                board: [...prev.board],
                notes: prev.notes.map((a) => [...a]),
                mistakes: prev.mistakes,
                score: prev.score,
              },
            ],
          };
        });
        return;
      }

      // Placing a digit
      if (game.board[cellIdx] === digit) return;

      const isCorrect = digit === game.solution[cellIdx];
      const nextBoard = [...game.board];
      nextBoard[cellIdx] = digit;

      const nextNotes = game.notes.map((arr) => [...arr]);
      nextNotes[cellIdx] = [];

      if (isCorrect && settings.autoRemoveNotes) {
        const peers = getPeerIndices(cellIdx);
        for (const p of peers) {
          if (nextNotes[p].length > 0) {
            nextNotes[p] = nextNotes[p].filter((n) => n !== digit);
          }
        }
      }

      const mult = DIFFICULTY_META[game.difficulty].scoreMultiplier;
      let nextMistakes = game.mistakes;
      let nextScore = game.score;
      let nextStatus: GameStatus = game.status;

      if (settings.autoCheckErrors && !isCorrect) {
        nextMistakes += 1;
        nextScore = Math.max(0, nextScore - 50);
        setErrorCell(cellIdx);
        window.setTimeout(() => setErrorCell(null), 320);
        soundEngine.playError();

        if (settings.mistakeLimitEnabled && nextMistakes >= 3) {
          nextStatus = 'GAME_OVER';
          setStats((prev) => ({ ...prev, currentStreak: 0 }));
        }
      } else {
        setLastPlacedCell(cellIdx);
        window.setTimeout(() => setLastPlacedCell(null), 220);
        const gained = Math.round(100 * mult);
        nextScore += gained;
        const unitCompleted = triggerUnitFlash(game.board, nextBoard);
        if (!unitCompleted) {
          soundEngine.playPlace();
        }
      }

      const isBoardSolved = nextBoard.every(
        (val, i) => val !== 0 && val === game.solution[i]
      );

      if (isBoardSolved) {
        const timeBonus = Math.max(0, Math.round((600 - game.elapsedSeconds) * mult));
        nextScore += 500 + timeBonus;
        nextStatus = 'VICTORY';
      }

      const updatedGame: SavedGameState = {
        ...game,
        board: nextBoard,
        notes: nextNotes,
        mistakes: nextMistakes,
        score: nextScore,
        status: nextStatus,
        history: [
          ...game.history,
          {
            board: [...game.board],
            notes: game.notes.map((a) => [...a]),
            mistakes: game.mistakes,
            score: game.score,
          },
        ],
      };

      setGame(updatedGame);

      if (nextStatus === 'VICTORY') {
        recordVictory(updatedGame);
      }
    },
    [
      game,
      notesMode,
      completedDigits,
      settings.autoCheckErrors,
      settings.autoRemoveNotes,
      settings.mistakeLimitEnabled,
      triggerUnitFlash,
      recordVictory,
    ]
  );

  const handleSelectCell = useCallback(
    (idx: number) => {
      setSelectedCell(idx);
      if (
        settings.inputMode === 'DIGIT_FIRST' &&
        activeDigitFilter !== null &&
        !completedDigits[activeDigitFilter] &&
        game.status === 'PLAYING'
      ) {
        if (game.initialBoard[idx] === 0 && game.board[idx] === 0) {
          applyDigitToCell(idx, activeDigitFilter);
        } else if (
          game.board[idx] !== 0 &&
          !completedDigits[game.board[idx]]
        ) {
          setActiveDigitFilter(game.board[idx]);
        }
      }
    },
    [
      settings.inputMode,
      activeDigitFilter,
      completedDigits,
      game.status,
      game.initialBoard,
      game.board,
      applyDigitToCell,
    ]
  );

  const handleDigitPress = useCallback(
    (digit: number) => {
      if (completedDigits[digit]) return;
      if (settings.inputMode === 'DIGIT_FIRST') {
        setActiveDigitFilter(digit);
        if (
          selectedCell !== null &&
          game.initialBoard[selectedCell] === 0 &&
          game.board[selectedCell] === 0
        ) {
          applyDigitToCell(selectedCell, digit);
        }
      } else if (selectedCell !== null) {
        applyDigitToCell(selectedCell, digit);
      }
    },
    [
      completedDigits,
      settings.inputMode,
      selectedCell,
      game.initialBoard,
      game.board,
      applyDigitToCell,
    ]
  );

  const handleErase = useCallback(() => {
    if (game.status !== 'PLAYING' || selectedCell === null) return;
    if (game.initialBoard[selectedCell] !== 0) return;
    if (
      game.board[selectedCell] === 0 &&
      game.notes[selectedCell].length === 0
    ) {
      return;
    }

    soundEngine.playErase();
    setActiveHint(null);
    setGame((prev) => {
      const nextBoard = [...prev.board];
      nextBoard[selectedCell] = 0;
      const nextNotes = prev.notes.map((a) => [...a]);
      nextNotes[selectedCell] = [];
      return {
        ...prev,
        board: nextBoard,
        notes: nextNotes,
        history: [
          ...prev.history,
          {
            board: [...prev.board],
            notes: prev.notes.map((a) => [...a]),
            mistakes: prev.mistakes,
            score: prev.score,
          },
        ],
      };
    });
  }, [game.status, game.initialBoard, game.board, game.notes, selectedCell]);

  const handleUndo = useCallback(() => {
    if (game.status !== 'PLAYING' || game.history.length === 0) return;
    soundEngine.playErase();
    setActiveHint(null);
    setGame((prev) => {
      const last = prev.history[prev.history.length - 1];
      return {
        ...prev,
        board: last.board,
        notes: last.notes,
        score: last.score,
        history: prev.history.slice(0, -1),
      };
    });
  }, [game.status, game.history.length]);

  const executeAutoNotes = useCallback(() => {
    if (game.status !== 'PLAYING') return;
    soundEngine.playNote();
    const candidates = computeAllCandidates(game.board);
    setGame((prev) => ({
      ...prev,
      notes: candidates,
      autoNotesUsed: true,
      history: [
        ...prev.history,
        {
          board: [...prev.board],
          notes: prev.notes.map((a) => [...a]),
          mistakes: prev.mistakes,
          score: prev.score,
        },
      ],
    }));
  }, [game.status, game.board]);

  const executeRequestHint = useCallback(() => {
    if (game.status !== 'PLAYING') return;
    const hint = findSmartHint(game.board, game.solution, selectedCell);
    if (!hint) return;
    setSelectedCell(hint.targetIndex);
    setActiveHint(hint);
    setGame((prev) => ({
      ...prev,
      hintsUsed: prev.hintsUsed + 1,
    }));
    soundEngine.playNote();
  }, [game.status, game.board, game.solution, selectedCell]);

  const executeZenMode = useCallback(() => {
    updateSettings({ mistakeLimitEnabled: false });
    setGame((prev) =>
      prev.status === 'GAME_OVER' ? { ...prev, status: 'PLAYING' } : prev
    );
  }, [updateSettings]);

  const executeResetStats = useCallback(() => {
    setStats(createDefaultStats());
  }, []);

  const triggerRewardGate = useCallback(
    async (action: RewardActionType, onGranted: () => void) => {
      const nativeResult = await tryNativeRewardedAd();
      if (nativeResult === 'REWARDED') {
        onGranted();
        return;
      }
      if (nativeResult === 'UNAVAILABLE') {
        setPendingRewardAction(action);
      }
    },
    []
  );

  const handleAutoNotes = useCallback(() => {
    if (game.status !== 'PLAYING') return;
    void triggerRewardGate('AUTO_NOTES', executeAutoNotes);
  }, [game.status, triggerRewardGate, executeAutoNotes]);

  const handleRequestHint = useCallback(() => {
    if (game.status !== 'PLAYING') return;
    const hint = findSmartHint(game.board, game.solution, selectedCell);
    if (!hint) return;
    void triggerRewardGate('HINT', executeRequestHint);
  }, [
    game.status,
    game.board,
    game.solution,
    selectedCell,
    triggerRewardGate,
    executeRequestHint,
  ]);

  const handleApplyHint = useCallback(() => {
    if (!activeHint || game.status !== 'PLAYING') return;
    const { targetIndex, value } = activeHint;
    const nextBoard = [...game.board];
    nextBoard[targetIndex] = value;
    const nextNotes = game.notes.map((a) => [...a]);
    nextNotes[targetIndex] = [];

    if (settings.autoRemoveNotes) {
      for (const p of getPeerIndices(targetIndex)) {
        nextNotes[p] = nextNotes[p].filter((n) => n !== value);
      }
    }

    setLastPlacedCell(targetIndex);
    window.setTimeout(() => setLastPlacedCell(null), 220);

    const unitCompleted = triggerUnitFlash(game.board, nextBoard);
    if (!unitCompleted) soundEngine.playPlace();

    const isSolved = nextBoard.every(
      (v, idx) => v !== 0 && v === game.solution[idx]
    );
    const nextStatus: GameStatus = isSolved ? 'VICTORY' : game.status;

    const updated: SavedGameState = {
      ...game,
      board: nextBoard,
      notes: nextNotes,
      status: nextStatus,
      history: [
        ...game.history,
        {
          board: [...game.board],
          notes: game.notes.map((a) => [...a]),
          mistakes: game.mistakes,
          score: game.score,
        },
      ],
    };

    setActiveHint(null);
    setGame(updated);
    if (nextStatus === 'VICTORY') {
      recordVictory(updated);
    }
  }, [
    activeHint,
    game,
    settings.autoRemoveNotes,
    triggerUnitFlash,
    recordVictory,
  ]);

  const handleAutoCompleteLastDigit = useCallback(() => {
    if (!singleRemainingAutoComplete || game.status !== 'PLAYING') return;
    const { digit, count } = singleRemainingAutoComplete;
    const nextBoard = game.board.map((val) => (val === 0 ? digit : val));
    const nextNotes = createEmptyNotes();

    const mult = DIFFICULTY_META[game.difficulty].scoreMultiplier;
    const cellsScore = Math.round(100 * mult) * count;
    const timeBonus = Math.max(0, Math.round((600 - game.elapsedSeconds) * mult));
    const nextScore = game.score + cellsScore + 500 + timeBonus;

    triggerUnitFlash(game.board, nextBoard);

    const updatedGame: SavedGameState = {
      ...game,
      board: nextBoard,
      notes: nextNotes,
      score: nextScore,
      status: 'VICTORY',
      history: [
        ...game.history,
        {
          board: [...game.board],
          notes: game.notes.map((a) => [...a]),
          mistakes: game.mistakes,
          score: game.score,
        },
      ],
    };

    setActiveHint(null);
    setGame(updatedGame);
    recordVictory(updatedGame);
  }, [
    singleRemainingAutoComplete,
    game,
    triggerUnitFlash,
    recordVictory,
  ]);

  const handleRetrySameBoard = useCallback(() => {
    setGame((prev) =>
      createNewGameState(prev.difficulty, prev.initialBoard, prev.solution, {
        isDaily: prev.isDaily,
        dailyDate: prev.dailyDate,
      })
    );
    setSelectedCell(null);
    setActiveHint(null);
    setNotesMode(false);
    setIsNewBestTime(false);
  }, []);

  const handleContinueZen = useCallback(() => {
    void triggerRewardGate('ZEN_MODE', executeZenMode);
  }, [triggerRewardGate, executeZenMode]);

  const handleRequestResetStats = useCallback(() => {
    void triggerRewardGate('RESET_STATS', executeResetStats);
  }, [triggerRewardGate, executeResetStats]);

  const handleRewardCompleted = useCallback(
    (action: RewardActionType) => {
      setPendingRewardAction(null);
      if (action === 'HINT') {
        executeRequestHint();
      } else if (action === 'AUTO_NOTES') {
        executeAutoNotes();
      } else if (action === 'ZEN_MODE') {
        executeZenMode();
      } else if (action === 'RESET_STATS') {
        executeResetStats();
      }
    },
    [executeRequestHint, executeAutoNotes, executeZenMode, executeResetStats]
  );

  const handleTogglePause = useCallback(() => {
    setGame((prev) => {
      if (prev.status === 'PLAYING') return { ...prev, status: 'PAUSED' };
      if (prev.status === 'PAUSED') return { ...prev, status: 'PLAYING' };
      return prev;
    });
  }, []);

  // Keyboard shortcuts for desktop play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        showSplash ||
        activeView !== 'GAME' ||
        newGameOpen ||
        settingsOpen ||
        pendingRewardAction !== null
      ) {
        return;
      }
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)
      ) {
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        handleTogglePause();
        return;
      }

      if (game.status !== 'PLAYING') return;

      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        const digit = Number(e.key);
        if (completedDigits[digit]) return;
        if (selectedCell !== null) {
          applyDigitToCell(selectedCell, digit, e.shiftKey ? true : undefined);
        } else if (settings.inputMode === 'DIGIT_FIRST') {
          setActiveDigitFilter(digit);
        }
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        handleErase();
        return;
      }

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setNotesMode((v) => !v);
        return;
      }

      if (e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        handleRequestHint();
        return;
      }

      // Arrow / WASD Navigation
      const moves: Record<string, [number, number]> = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      };
      if (moves[e.key]) {
        e.preventDefault();
        const [dr, dc] = moves[e.key];
        setSelectedCell((prev) => {
          const cur = prev ?? 40;
          const r = (rowOf(cur) + dr + 9) % 9;
          const c = (colOf(cur) + dc + 9) % 9;
          return r * 9 + c;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showSplash,
    activeView,
    newGameOpen,
    settingsOpen,
    pendingRewardAction,
    game.status,
    selectedCell,
    settings.inputMode,
    completedDigits,
    applyDigitToCell,
    handleErase,
    handleUndo,
    handleRequestHint,
    handleTogglePause,
  ]);

  const handleInputModeChange = useCallback(
    (mode: InputMode) => {
      updateSettings({ inputMode: mode });
      if (mode === 'DIGIT_FIRST' && activeDigitFilter === null) {
        setActiveDigitFilter(1);
      }
    },
    [updateSettings, activeDigitFilter]
  );

  return (
    <div
      className={`min-h-screen flex flex-col ${theme.pageBg} ${theme.textPrimary} transition-colors duration-200`}
    >
      <HeaderBar
        activeView={activeView}
        onNavigate={setActiveView}
        onOpenNewGame={() => setNewGameOpen(true)}
        theme={theme}
      />

      <main className="flex-1">
        {activeView === 'GAME' && (
          <section className="mx-auto max-w-6xl px-4 md:px-8 py-5 md:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
              {/* Left Column: HUD + 9x9 Board */}
              <div className="lg:col-span-7 flex flex-col gap-3.5">
                {/* Clean Unboxed HUD */}
                <div className="w-full max-w-[540px] mx-auto flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm">
                    <button
                      type="button"
                      onClick={() => setNewGameOpen(true)}
                      className={`font-bold hover:underline ${theme.textPrimary}`}
                    >
                      {DIFFICULTY_META[game.difficulty].label}
                    </button>
                    {game.isDaily && (
                      <>
                        <span aria-hidden="true" className={theme.textMuted}>
                          ·
                        </span>
                        <span className={`font-semibold ${theme.accentText}`}>
                          Desafio Diário
                        </span>
                      </>
                    )}
                    <span aria-hidden="true" className={theme.textMuted}>
                      ·
                    </span>
                    <span className={`font-mono-tabular ${theme.textSecondary}`}>
                      {settings.mistakeLimitEnabled
                        ? `Erros ${game.mistakes}/3`
                        : `Erros ${game.mistakes} (Zen)`}
                    </span>
                    <span aria-hidden="true" className={theme.textMuted}>
                      ·
                    </span>
                    <span className={`font-mono-tabular ${theme.textSecondary}`}>
                      {game.score.toLocaleString('pt-BR')} pts
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-mono-tabular text-sm font-semibold mr-1 ${theme.textPrimary}`}
                    >
                      {formatTime(game.elapsedSeconds)}
                    </span>

                    <button
                      type="button"
                      onClick={handleTogglePause}
                      aria-label={
                        game.status === 'PAUSED'
                          ? 'Retomar partida'
                          : 'Pausar partida'
                      }
                      className={`p-2 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textSecondary} hover:${theme.textPrimary} transition-colors`}
                    >
                      {game.status === 'PAUSED' ? (
                        <Play className="w-4 h-4" />
                      ) : (
                        <Pause className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateSettings({ soundEnabled: !settings.soundEnabled })
                      }
                      aria-label={
                        settings.soundEnabled ? 'Silenciar som' : 'Ativar som'
                      }
                      className={`p-2 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textSecondary} hover:${theme.textPrimary} transition-colors`}
                    >
                      {settings.soundEnabled ? (
                        <Volume2 className="w-4 h-4" />
                      ) : (
                        <VolumeX className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSettingsOpen(true)}
                      aria-label="Abrir preferências e temas"
                      className={`p-2 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textSecondary} hover:${theme.textPrimary} transition-colors`}
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 9x9 Interactive Sudoku Grid */}
                <SudokuBoard
                  board={game.board}
                  initialBoard={game.initialBoard}
                  solution={game.solution}
                  notes={game.notes}
                  selectedCell={selectedCell}
                  activeDigitFilter={
                    settings.inputMode === 'DIGIT_FIRST'
                      ? activeDigitFilter
                      : null
                  }
                  lastPlacedCell={lastPlacedCell}
                  errorCell={errorCell}
                  flashingCells={flashingCells}
                  activeHint={activeHint}
                  status={game.status}
                  settings={settings}
                  theme={theme}
                  onSelectCell={handleSelectCell}
                  onResume={handleTogglePause}
                />
              </div>

              {/* Right Column: Tactile Keypad, Actions & Smart Hint */}
              <div className="lg:col-span-5 w-full max-w-[540px] mx-auto lg:pt-10">
                <GameControls
                  notesMode={notesMode}
                  canUndo={game.history.length > 0}
                  digitCounts={digitCounts}
                  completedDigits={completedDigits}
                  autoCompleteInfo={singleRemainingAutoComplete}
                  activeDigitFilter={activeDigitFilter}
                  activeHint={activeHint}
                  settings={settings}
                  theme={theme}
                  disabled={game.status !== 'PLAYING'}
                  onUndo={handleUndo}
                  onErase={handleErase}
                  onToggleNotes={() => setNotesMode((v) => !v)}
                  onAutoNotes={handleAutoNotes}
                  onRequestHint={handleRequestHint}
                  onApplyHint={handleApplyHint}
                  onDismissHint={() => setActiveHint(null)}
                  onAutoComplete={handleAutoCompleteLastDigit}
                  onDigitPress={handleDigitPress}
                  onInputModeChange={handleInputModeChange}
                />
              </div>
            </div>
          </section>
        )}

        {activeView === 'DAILY' && (
          <DailyChallengeView
            stats={stats}
            theme={theme}
            onPlayDaily={(dateStr) => startDailyChallenge(dateStr)}
          />
        )}

        {activeView === 'SOLVER' && (
          <SolverView theme={theme} onPlayCustomBoard={startCustomBoard} />
        )}

        {activeView === 'STATS' && (
          <StatsView
            stats={stats}
            theme={theme}
            onResetStats={handleRequestResetStats}
          />
        )}
      </main>

      <AdBannerSlot theme={theme} />

      <NewGameModal
        open={newGameOpen}
        currentDifficulty={game.difficulty}
        theme={theme}
        onClose={() => setNewGameOpen(false)}
        onSelectDifficulty={startFreshDifficulty}
        onStartDaily={() => startDailyChallenge()}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        theme={theme}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onRequestZenMode={handleContinueZen}
      />

      <EndGameModal
        status={game.status}
        difficulty={game.difficulty}
        elapsedSeconds={game.elapsedSeconds}
        mistakes={game.mistakes}
        hintsUsed={game.hintsUsed}
        autoNotesUsed={Boolean(game.autoNotesUsed)}
        score={game.score}
        isNewBestTime={isNewBestTime}
        theme={theme}
        onNewGame={() => startFreshDifficulty(game.difficulty)}
        onChooseDifficulty={() => setNewGameOpen(true)}
        onRetrySameBoard={handleRetrySameBoard}
        onContinueZen={handleContinueZen}
      />

      <RewardedAdModal
        action={pendingRewardAction}
        theme={theme}
        onComplete={handleRewardCompleted}
        onCancel={() => setPendingRewardAction(null)}
      />

      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
    </div>
  );
}
