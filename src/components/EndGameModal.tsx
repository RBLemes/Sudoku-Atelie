import { Film, RotateCcw, ShieldOff, Trophy, XCircle } from 'lucide-react';
import { DIFFICULTY_META, Difficulty, GameStatus } from '../types/sudoku';
import { formatTime } from '../utils/storage';
import { ThemeTokens } from '../utils/themes';

interface EndGameModalProps {
  status: GameStatus;
  difficulty: Difficulty;
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
  autoNotesUsed: boolean;
  score: number;
  isNewBestTime: boolean;
  theme: ThemeTokens;
  onNewGame: () => void;
  onChooseDifficulty: () => void;
  onRetrySameBoard: () => void;
  onContinueZen: () => void;
}

export function EndGameModal({
  status,
  difficulty,
  elapsedSeconds,
  mistakes,
  hintsUsed,
  autoNotesUsed,
  score,
  isNewBestTime,
  theme,
  onNewGame,
  onChooseDifficulty,
  onRetrySameBoard,
  onContinueZen,
}: EndGameModalProps) {
  if (status !== 'VICTORY' && status !== 'GAME_OVER') return null;

  const isVictory = status === 'VICTORY';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="endgame-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
    >
      <div
        className={`w-full max-w-md rounded-xl border ${theme.borderSubtle} ${theme.surfaceBg} p-6 shadow-xl flex flex-col gap-5`}
      >
        <div className="flex flex-col items-center text-center gap-2 pt-2">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isVictory
                ? 'bg-emerald-500/15 text-emerald-500'
                : 'bg-red-500/15 text-red-500'
            }`}
          >
            {isVictory ? (
              <Trophy className="w-6 h-6" />
            ) : (
              <XCircle className="w-6 h-6" />
            )}
          </div>
          <h2
            id="endgame-title"
            className={`font-display text-2xl font-bold ${theme.textPrimary}`}
          >
            {isVictory ? 'Tabuleiro Concluído' : 'Limite de Erros Atingido'}
          </h2>
          <p className={`text-sm ${theme.textMuted}`}>
            {isVictory
              ? isNewBestTime
                ? (() => {
                    const helpParts: string[] = [];
                    if (hintsUsed > 0) {
                      helpParts.push(
                        `${hintsUsed} ${hintsUsed === 1 ? 'dica' : 'dicas'}`
                      );
                    }
                    if (autoNotesUsed) {
                      helpParts.push('Auto-Notas');
                    }
                    return helpParts.length > 0
                      ? `Novo recorde no nível ${DIFFICULTY_META[difficulty].label} — registrado no placar com aviso de ajuda (${helpParts.join(' · ')}).`
                      : `Novo recorde limpo no nível ${DIFFICULTY_META[difficulty].label} (sem ajudas)!`;
                  })()
                : `Excelente raciocínio no nível ${DIFFICULTY_META[difficulty].label}.`
              : 'Você atingiu 3 erros no Modo Clássico. Escolha como deseja prosseguir.'}
          </p>
        </div>

        <div
          className={`grid grid-cols-2 gap-3 p-4 rounded-lg ${theme.surfaceMutedBg}`}
        >
          <div className="flex flex-col">
            <span className={`text-xs ${theme.textMuted}`}>Tempo</span>
            <span className={`font-mono-tabular text-lg font-bold ${theme.textPrimary}`}>
              {formatTime(elapsedSeconds)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className={`text-xs ${theme.textMuted}`}>Pontuação</span>
            <span className={`font-mono-tabular text-lg font-bold ${theme.textPrimary}`}>
              {score.toLocaleString('pt-BR')}
            </span>
          </div>
          <div className="flex flex-col">
            <span className={`text-xs ${theme.textMuted}`}>Erros</span>
            <span className={`font-mono-tabular text-base font-semibold ${theme.textPrimary}`}>
              {mistakes}
            </span>
          </div>
          <div className="flex flex-col">
            <span className={`text-xs ${theme.textMuted}`}>Dicas usadas</span>
            <span className={`font-mono-tabular text-base font-semibold ${theme.textPrimary}`}>
              {hintsUsed}
            </span>
          </div>
          <div className="col-span-2 flex items-center justify-between border-t border-black/10 dark:border-white/10 pt-2">
            <span className={`text-xs ${theme.textMuted}`}>Auto-Notas</span>
            <span className={`text-xs font-semibold ${autoNotesUsed ? 'text-amber-600 dark:text-amber-400' : theme.textPrimary}`}>
              {autoNotesUsed ? 'Utilizado nesta partida' : 'Não utilizado'}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onNewGame}
            className={`w-full py-3 rounded-lg text-sm font-semibold text-white ${theme.accentBg} ${theme.accentHoverBg} transition-colors`}
          >
            Jogar Novamente
          </button>

          <button
            type="button"
            onClick={onChooseDifficulty}
            className={`w-full py-2.5 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textPrimary} hover:${theme.surfaceMutedBg} text-sm font-medium transition-colors`}
          >
            Escolher Outro Nível
          </button>

          {!isVictory && (
            <button
              type="button"
              onClick={onContinueZen}
              className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textPrimary} hover:${theme.surfaceMutedBg} text-sm font-medium`}
            >
              <ShieldOff className="w-4 h-4" />
              <span>Continuar no Modo Zen (Sem Limite)</span>
              <Film className={`w-3.5 h-3.5 ${theme.accentText}`} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onRetrySameBoard}
            className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textSecondary} hover:${theme.surfaceMutedBg} text-sm font-medium`}
          >
            <RotateCcw className="w-4 h-4" />
            Reiniciar Este Tabuleiro
          </button>
        </div>
      </div>
    </div>
  );
}
