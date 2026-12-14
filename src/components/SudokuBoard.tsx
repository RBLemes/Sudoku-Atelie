import { Play, AlertCircle } from 'lucide-react';
import {
  boxOf,
  colOf,
  hasConflicts,
  rowOf,
} from '../engine/sudokuEngine';
import {
  GameSettings,
  GameStatus,
  SmartHint,
} from '../types/sudoku';
import { ThemeTokens } from '../utils/themes';

interface SudokuBoardProps {
  board: number[];
  initialBoard: number[];
  solution: number[];
  notes: number[][];
  selectedCell: number | null;
  activeDigitFilter: number | null;
  lastPlacedCell: number | null;
  errorCell: number | null;
  flashingCells: Set<number>;
  activeHint: SmartHint | null;
  status: GameStatus;
  settings: GameSettings;
  theme: ThemeTokens;
  onSelectCell: (index: number) => void;
  onResume: () => void;
}

export function SudokuBoard({
  board,
  initialBoard,
  solution,
  notes,
  selectedCell,
  activeDigitFilter,
  lastPlacedCell,
  errorCell,
  flashingCells,
  activeHint,
  status,
  settings,
  theme,
  onSelectCell,
  onResume,
}: SudokuBoardProps) {
  const conflicts = hasConflicts(board);

  const selectedRow = selectedCell !== null ? rowOf(selectedCell) : -1;
  const selectedCol = selectedCell !== null ? colOf(selectedCell) : -1;
  const selectedBox = selectedCell !== null ? boxOf(selectedCell) : -1;
  const selectedValue =
    selectedCell !== null && board[selectedCell] !== 0
      ? board[selectedCell]
      : activeDigitFilter;

  const hintRelatedSet = activeHint
    ? new Set(activeHint.relatedIndices)
    : null;

  return (
    <div className="relative w-full max-w-[540px] mx-auto aspect-square select-none">
      <div
        role="grid"
        aria-label="Tabuleiro de Sudoku 9 por 9"
        className={`grid grid-cols-9 grid-rows-9 w-full h-full border-2 ${theme.boardFrameBorder} ${theme.surfaceBg} rounded-lg overflow-hidden shadow-sm`}
      >
        {board.map((val, idx) => {
          const r = rowOf(idx);
          const c = colOf(idx);
          const b = boxOf(idx);
          const isGiven = initialBoard[idx] !== 0;
          const isSelected = selectedCell === idx;
          const isPeer =
            settings.highlightPeers &&
            selectedCell !== null &&
            !isSelected &&
            (r === selectedRow || c === selectedCol || b === selectedBox);
          const isSameDigit =
            settings.highlightSameDigits &&
            selectedValue !== null &&
            selectedValue !== 0 &&
            val === selectedValue &&
            !isSelected;

          const isWrongAgainstSolution =
            settings.autoCheckErrors &&
            val !== 0 &&
            !isGiven &&
            val !== solution[idx];
          const isConflict = conflicts.has(idx);
          const isError = isWrongAgainstSolution || isConflict;

          const isHintTarget = activeHint?.targetIndex === idx;
          const isHintRelated = hintRelatedSet?.has(idx) ?? false;
          const isFlashing = flashingCells.has(idx);

          let cellBg = theme.cellDefaultBg;
          if (isError) {
            cellBg = theme.cellErrorBg;
          } else if (isHintTarget) {
            cellBg = theme.cellHintTargetBg;
          } else if (isSelected) {
            cellBg = theme.cellSelectedBg;
          } else if (isFlashing) {
            cellBg = theme.cellCompletedFlashBg;
          } else if (isSameDigit) {
            cellBg = theme.cellSameDigitBg;
          } else if (isHintRelated) {
            cellBg = theme.cellHintRelatedBg;
          } else if (isPeer) {
            cellBg = theme.cellPeerBg;
          }

          let textColor = isGiven
            ? theme.digitGivenText
            : theme.digitUserText;
          if (isError) {
            textColor = theme.digitErrorText;
          }

          // Borders: thick between 3x3 boxes, thin between inner cells
          const borderRight =
            c === 8
              ? ''
              : c % 3 === 2
              ? `border-r-2 ${theme.gridThickBorder}`
              : `border-r ${theme.gridThinBorder}`;
          const borderBottom =
            r === 8
              ? ''
              : r % 3 === 2
              ? `border-b-2 ${theme.gridThickBorder}`
              : `border-b ${theme.gridThinBorder}`;

          const cellNotes = notes[idx] || [];

          return (
            <button
              key={idx}
              type="button"
              role="gridcell"
              aria-label={`Linha ${r + 1}, Coluna ${c + 1}${
                val !== 0 ? `, valor ${val}` : ', vazia'
              }${isError ? ', conflito' : ''}`}
              aria-selected={isSelected}
              onClick={() => onSelectCell(idx)}
              className={`relative flex items-center justify-center p-0.5 transition-colors duration-100 focus-visible:outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset ${theme.accentRing} ${cellBg} ${borderRight} ${borderBottom} ${
                isSelected ? `ring-2 ring-inset ${theme.accentRing} z-10` : ''
              } ${errorCell === idx ? 'animate-cell-shake' : ''} ${
                isFlashing ? 'animate-unit-flash' : ''
              }`}
            >
              {status !== 'PAUSED' && val !== 0 ? (
                <span
                  className={`font-mono-tabular text-[clamp(1.25rem,3.6vw,1.85rem)] leading-none ${
                    isGiven ? 'font-bold' : 'font-semibold'
                  } ${textColor} ${
                    lastPlacedCell === idx ? 'animate-cell-pop' : ''
                  }`}
                >
                  {val}
                </span>
              ) : status !== 'PAUSED' && cellNotes.length > 0 ? (
                <div className="grid grid-cols-3 grid-rows-3 w-full h-full place-items-center p-[1px]">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
                    const hasNote = cellNotes.includes(n);
                    const isHighlightedNote =
                      hasNote &&
                      settings.highlightSameDigits &&
                      selectedValue === n;
                    return (
                      <span
                        key={n}
                        className={`font-mono-tabular text-[clamp(0.5rem,1.4vw,0.68rem)] leading-none ${
                          hasNote
                            ? isHighlightedNote
                              ? theme.noteHighlightText
                              : theme.noteText
                            : 'opacity-0'
                        }`}
                      >
                        {hasNote ? n : ''}
                      </span>
                    );
                  })}
                </div>
              ) : null}

              {/* Non-hue-only error affordance icon */}
              {status !== 'PAUSED' && isError && (
                <AlertCircle
                  aria-hidden="true"
                  className={`absolute top-0.5 right-0.5 w-2.5 h-2.5 ${theme.digitErrorText}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Pause Screen Cover (prevents peeking at board when paused) */}
      {status === 'PAUSED' && (
        <div
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 rounded-lg ${theme.surfaceBg}/95 backdrop-blur-sm border-2 ${theme.boardFrameBorder}`}
        >
          <p className={`font-display text-2xl font-bold ${theme.textPrimary}`}>
            Jogo Pausado
          </p>
          <p className={`text-sm ${theme.textMuted}`}>
            O cronômetro foi interrompido.
          </p>
          <button
            type="button"
            onClick={onResume}
            className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm text-white ${theme.accentBg} ${theme.accentHoverBg} transition-colors shadow-sm`}
          >
            <Play className="w-4 h-4 fill-current" />
            Retomar Partida
          </button>
        </div>
      )}
    </div>
  );
}
