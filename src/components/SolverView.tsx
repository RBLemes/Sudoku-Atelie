import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPaste,
  Eraser,
  Lightbulb,
  Play,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  boxOf,
  colOf,
  countSolutions,
  exportSudokuString,
  findSmartHint,
  hasConflicts,
  parseSudokuString,
  rowOf,
  solveSudoku,
} from '../engine/sudokuEngine';
import { SmartHint } from '../types/sudoku';
import { ThemeTokens } from '../utils/themes';

interface SolverViewProps {
  theme: ThemeTokens;
  onPlayCustomBoard: (initialBoard: number[], solution: number[]) => void;
}

const SAMPLE_CLASSIC =
  '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
const SAMPLE_HARD =
  '800000000003600000070090200050007000000045700000100030001000068008500010090000400';

export function SolverView({ theme, onPlayCustomBoard }: SolverViewProps) {
  const [board, setBoard] = useState<number[]>(() => new Array(81).fill(0));
  const [initialMask, setInitialMask] = useState<boolean[]>(() =>
    new Array(81).fill(false)
  );
  const [selectedCell, setSelectedCell] = useState<number | null>(0);
  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'info' | 'success' | 'error';
    message: string;
  } | null>(null);
  const [stepHint, setStepHint] = useState<SmartHint | null>(null);

  const conflicts = hasConflicts(board);

  const setCellDigit = (idx: number, digit: number) => {
    setStepHint(null);
    setFeedback(null);
    setBoard((prev) => {
      const next = [...prev];
      next[idx] = digit;
      return next;
    });
    setInitialMask((prev) => {
      const next = [...prev];
      next[idx] = digit !== 0;
      return next;
    });
  };

  const handleLoadSample = (raw: string, label: string) => {
    const parsed = parseSudokuString(raw);
    if (!parsed) return;
    setBoard(parsed);
    setInitialMask(parsed.map((v) => v !== 0));
    setStepHint(null);
    setFeedback({
      type: 'info',
      message: `${label} carregado. Você pode resolver passo a passo, completar tudo ou jogar.`,
    });
  };

  const handleImportString = () => {
    const parsed = parseSudokuString(importText);
    if (!parsed) {
      setFeedback({
        type: 'error',
        message:
          'Informe exatamente 81 dígitos (use 0 ou ponto "." para casas vazias).',
      });
      return;
    }
    setBoard(parsed);
    setInitialMask(parsed.map((v) => v !== 0));
    setStepHint(null);
    setFeedback({
      type: 'success',
      message: 'Tabuleiro importado com sucesso.',
    });
  };

  const handleClear = () => {
    setBoard(new Array(81).fill(0));
    setInitialMask(new Array(81).fill(false));
    setStepHint(null);
    setFeedback(null);
  };

  const handleSolveAll = () => {
    setStepHint(null);
    if (conflicts.size > 0) {
      setFeedback({
        type: 'error',
        message:
          'Existem dígitos em conflito no tabuleiro atual. Corrija as casas em vermelho.',
      });
      return;
    }
    const solCount = countSolutions(board, 2);
    if (solCount === 0) {
      setFeedback({
        type: 'error',
        message: 'Este tabuleiro não possui nenhuma solução válida.',
      });
      return;
    }
    const solved = solveSudoku(board);
    if (!solved) return;
    setBoard(solved);
    setFeedback({
      type: 'success',
      message:
        solCount === 1
          ? 'Tabuleiro resolvido! Solução única verificada matematicamente.'
          : 'Tabuleiro resolvido! Observação: esta configuração inicial admite múltiplas soluções.',
    });
  };

  const handleStepLogic = () => {
    if (conflicts.size > 0) {
      setFeedback({
        type: 'error',
        message: 'Corrija os conflitos em vermelho antes de pedir uma dedução.',
      });
      return;
    }
    const solved = solveSudoku(board);
    if (!solved) {
      setFeedback({
        type: 'error',
        message: 'Tabuleiro sem solução válida.',
      });
      return;
    }
    const hint = findSmartHint(board, solved, selectedCell);
    if (!hint) {
      setFeedback({
        type: 'success',
        message: 'O tabuleiro já está completamente resolvido!',
      });
      return;
    }
    setStepHint(hint);
    setSelectedCell(hint.targetIndex);
    setBoard((prev) => {
      const next = [...prev];
      next[hint.targetIndex] = hint.value;
      return next;
    });
    setFeedback({
      type: 'info',
      message: `${hint.title}: ${hint.explanation}`,
    });
  };

  const handlePlayThis = () => {
    if (conflicts.size > 0) {
      setFeedback({
        type: 'error',
        message: 'Corrija os conflitos antes de iniciar uma partida.',
      });
      return;
    }
    const clueCount = board.filter((v) => v !== 0).length;
    if (clueCount < 17) {
      setFeedback({
        type: 'error',
        message:
          'Um Sudoku válido precisa de pelo menos 17 pistas iniciais para ter solução única.',
      });
      return;
    }
    const solCount = countSolutions(board, 2);
    if (solCount === 0) {
      setFeedback({
        type: 'error',
        message: 'Este tabuleiro não possui solução.',
      });
      return;
    }
    const solved = solveSudoku(board);
    if (!solved) return;
    onPlayCustomBoard([...board], solved);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 md:px-8 py-8 flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1
            className={`font-display text-3xl md:text-4xl font-bold tracking-tight ${theme.textPrimary}`}
          >
            Solucionador &amp; Criador
          </h1>
          <p className={`text-sm md:text-base mt-1.5 ${theme.textMuted}`}>
            Digite um Sudoku de jornal ou revista, resolva instantaneamente, avance passo a passo ou jogue com dicas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleLoadSample(SAMPLE_CLASSIC, 'Exemplo Clássico')}
            className={`px-3 py-2 text-xs font-semibold rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textSecondary} hover:${theme.surfaceMutedBg}`}
          >
            Exemplo Clássico
          </button>
          <button
            type="button"
            onClick={() => handleLoadSample(SAMPLE_HARD, 'Desafio Extremo')}
            className={`px-3 py-2 text-xs font-semibold rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textSecondary} hover:${theme.surfaceMutedBg}`}
          >
            Desafio Extremo
          </button>
          <button
            type="button"
            onClick={handleClear}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textMuted} hover:${theme.textPrimary}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Limpar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Editable 9x9 Grid */}
        <div className="lg:col-span-6 w-full max-w-[500px] mx-auto aspect-square">
          <div
            role="grid"
            aria-label="Grade do solucionador de Sudoku"
            className={`grid grid-cols-9 grid-rows-9 w-full h-full border-2 ${theme.boardFrameBorder} ${theme.surfaceBg} rounded-lg overflow-hidden shadow-sm`}
          >
            {board.map((val, idx) => {
              const r = rowOf(idx);
              const c = colOf(idx);
              const b = boxOf(idx);
              const isSelected = selectedCell === idx;
              const isPeer =
                selectedCell !== null &&
                !isSelected &&
                (r === rowOf(selectedCell) ||
                  c === colOf(selectedCell) ||
                  b === boxOf(selectedCell));
              const isError = conflicts.has(idx);
              const isInitial = initialMask[idx];
              const isHint = stepHint?.targetIndex === idx;

              let bg = theme.cellDefaultBg;
              if (isError) bg = theme.cellErrorBg;
              else if (isHint) bg = theme.cellHintTargetBg;
              else if (isSelected) bg = theme.cellSelectedBg;
              else if (isPeer) bg = theme.cellPeerBg;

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

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedCell(idx)}
                  className={`flex items-center justify-center font-mono-tabular text-xl md:text-2xl ${bg} ${borderRight} ${borderBottom} ${
                    isSelected ? `ring-2 ring-inset ${theme.accentRing} z-10` : ''
                  } ${
                    isError
                      ? theme.digitErrorText
                      : isInitial
                      ? `${theme.digitGivenText} font-bold`
                      : `${theme.digitUserText} font-semibold`
                  }`}
                >
                  {val !== 0 ? val : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Solver Controls & Import */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Keypad for filling cells */}
          <div
            className={`p-5 rounded-xl border ${theme.borderSubtle} ${theme.surfaceBg} flex flex-col gap-4`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-sm font-semibold ${theme.textPrimary}`}>
                Preencher Célula Selecionada
              </span>
              <button
                type="button"
                onClick={() => selectedCell !== null && setCellDigit(selectedCell, 0)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${theme.textMuted} hover:${theme.textPrimary}`}
              >
                <Eraser className="w-3.5 h-3.5" />
                Apagar Casa
              </button>
            </div>

            <div className="grid grid-cols-9 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => selectedCell !== null && setCellDigit(selectedCell, d)}
                  className={`h-12 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textPrimary} hover:${theme.surfaceMutedBg} font-mono-tabular text-lg font-bold transition-colors`}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleStepLogic}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textPrimary} hover:${theme.surfaceMutedBg} text-xs font-semibold`}
              >
                <Lightbulb className="w-4 h-4" />
                1 Passo Lógico
              </button>

              <button
                type="button"
                onClick={handleSolveAll}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-white ${theme.accentBg} ${theme.accentHoverBg}`}
              >
                <Sparkles className="w-4 h-4" />
                Resolver Tudo
              </button>

              <button
                type="button"
                onClick={handlePlayThis}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border ${theme.borderSubtle} ${theme.surfaceMutedBg} ${theme.textPrimary} hover:opacity-90 text-xs font-semibold`}
              >
                <Play className="w-4 h-4" />
                Jogar Este
              </button>
            </div>
          </div>

          {/* Feedback banner */}
          {feedback && (
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 text-sm ${
                feedback.type === 'error'
                  ? 'border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200'
                  : feedback.type === 'success'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : `${theme.borderSubtle} ${theme.surfaceBg} ${theme.textSecondary}`
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <p className="leading-relaxed">{feedback.message}</p>
            </div>
          )}

          {/* String Import / Export */}
          <div
            className={`p-5 rounded-xl border ${theme.borderSubtle} ${theme.surfaceBg} flex flex-col gap-3`}
          >
            <label
              htmlFor="sudoku-string-input"
              className={`text-sm font-semibold ${theme.textPrimary}`}
            >
              Importar ou Exportar Sequência (81 dígitos)
            </label>
            <textarea
              id="sudoku-string-input"
              rows={2}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Cole 81 números usando 0 ou . para casas vazias..."
              className={`w-full rounded-lg border ${theme.borderSubtle} ${theme.surfaceMutedBg} ${theme.textPrimary} p-3 font-mono-tabular text-xs focus:outline-none focus:ring-2 ${theme.accentRing}`}
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleImportString}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white ${theme.accentBg} ${theme.accentHoverBg}`}
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                Importar Texto
              </button>
              <button
                type="button"
                onClick={() => setImportText(exportSudokuString(board))}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textSecondary} hover:${theme.surfaceMutedBg}`}
              >
                Gerar Texto do Tabuleiro
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
