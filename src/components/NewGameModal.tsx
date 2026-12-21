import { Calendar, X } from 'lucide-react';
import { Difficulty, DIFFICULTY_META } from '../types/sudoku';
import { ThemeTokens } from '../utils/themes';

interface NewGameModalProps {
  open: boolean;
  currentDifficulty: Difficulty;
  theme: ThemeTokens;
  onClose: () => void;
  onSelectDifficulty: (difficulty: Difficulty) => void;
  onStartDaily: () => void;
}

const DIFFICULTIES: Difficulty[] = [
  'facil',
  'medio',
  'dificil',
  'especialista',
  'mestre',
  'extremo',
];

export function NewGameModal({
  open,
  currentDifficulty,
  theme,
  onClose,
  onSelectDifficulty,
  onStartDaily,
}: NewGameModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-game-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg rounded-xl border ${theme.borderSubtle} ${theme.surfaceBg} p-6 shadow-xl flex flex-col gap-5`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2
              id="new-game-title"
              className={`font-display text-2xl font-bold ${theme.textPrimary}`}
            >
              Nova Partida
            </h2>
            <p className={`text-sm mt-0.5 ${theme.textMuted}`}>
              Cada tabuleiro é gerado na hora com solução única garantida.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className={`p-2 rounded-lg ${theme.surfaceMutedBg} ${theme.textSecondary} hover:${theme.textPrimary}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {DIFFICULTIES.map((diff) => {
            const meta = DIFFICULTY_META[diff];
            const isCurrent = diff === currentDifficulty;
            return (
              <button
                key={diff}
                type="button"
                onClick={() => onSelectDifficulty(diff)}
                className={`text-left p-3.5 rounded-lg border transition-colors flex flex-col gap-1 ${
                  isCurrent
                    ? `border-transparent ${theme.accentSoftBg} ring-2 ${theme.accentRing}`
                    : `${theme.borderSubtle} ${theme.surfaceBg} hover:${theme.surfaceMutedBg}`
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className={`text-sm font-bold ${theme.textPrimary}`}>
                    {meta.label}
                  </span>
                  <span className={`text-xs font-mono-tabular ${theme.textMuted}`}>
                    {meta.cluesTarget} pistas · {meta.scoreMultiplier}×
                  </span>
                </div>
                <p className={`text-xs leading-snug ${theme.textMuted}`}>
                  {meta.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className={`border-t ${theme.borderSubtle} pt-4 flex items-center justify-between gap-3`}>
          <div className="flex items-center gap-2.5">
            <Calendar className={`w-4 h-4 ${theme.accentText}`} />
            <span className={`text-sm font-medium ${theme.textSecondary}`}>
              Prefere o desafio oficial de hoje?
            </span>
          </div>
          <button
            type="button"
            onClick={onStartDaily}
            className={`px-4 py-2 rounded-lg text-xs font-semibold text-white ${theme.accentBg} ${theme.accentHoverBg} transition-colors whitespace-nowrap`}
          >
            Jogar Desafio Diário
          </button>
        </div>
      </div>
    </div>
  );
}
