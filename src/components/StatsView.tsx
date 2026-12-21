import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Clock,
  Film,
  Flame,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { Difficulty, DIFFICULTY_META, PlayerStats } from '../types/sudoku';
import { formatTime } from '../utils/storage';
import { ThemeTokens } from '../utils/themes';

interface StatsViewProps {
  stats: PlayerStats;
  theme: ThemeTokens;
  onResetStats: () => void;
}

const DIFFICULTIES: Difficulty[] = [
  'facil',
  'medio',
  'dificil',
  'especialista',
  'mestre',
  'extremo',
];

export function StatsView({ stats, theme, onResetStats }: StatsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalStarted = DIFFICULTIES.reduce(
    (acc, d) => acc + stats.byDifficulty[d].started,
    0
  );
  const totalWon = DIFFICULTIES.reduce(
    (acc, d) => acc + stats.byDifficulty[d].won,
    0
  );
  const totalPerfect = DIFFICULTIES.reduce(
    (acc, d) => acc + stats.byDifficulty[d].perfectWins,
    0
  );
  const winRate =
    totalStarted > 0 ? Math.round((totalWon / totalStarted) * 100) : 0;

  return (
    <section className="mx-auto max-w-5xl px-4 md:px-8 py-8 flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1
            className={`font-display text-3xl md:text-4xl font-bold tracking-tight ${theme.textPrimary}`}
          >
            Estatísticas
          </h1>
          <p className={`text-sm md:text-base mt-1.5 ${theme.textMuted}`}>
            Seu histórico de desempenho em todos os níveis de dificuldade.
          </p>
        </div>

        <div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textMuted} hover:${theme.textPrimary} text-xs font-medium`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Zerar Estatísticas
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetStats();
                  setConfirmReset(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
              >
                <Film className="w-3.5 h-3.5" aria-hidden="true" />
                Confirmar Limpeza
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className={`px-3 py-2 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textSecondary} text-xs font-medium`}
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div
        className={`grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-xl border ${theme.borderSubtle} ${theme.surfaceBg}`}
      >
        <div className="flex flex-col gap-1">
          <span className={`text-xs font-medium ${theme.textMuted}`}>
            Vitórias / Partidas
          </span>
          <span className={`font-mono-tabular text-2xl font-bold ${theme.textPrimary}`}>
            {totalWon} / {totalStarted}
          </span>
          <span className={`text-xs font-mono-tabular ${theme.accentText}`}>
            {winRate}% de aproveitamento
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className={`text-xs font-medium ${theme.textMuted}`}>
            Sequência Atual
          </span>
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            <span className={`font-mono-tabular text-2xl font-bold ${theme.textPrimary}`}>
              {stats.currentStreak}
            </span>
          </div>
          <span className={`text-xs font-mono-tabular ${theme.textMuted}`}>
            Recorde: {stats.bestStreak} seguidas
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className={`text-xs font-medium ${theme.textMuted}`}>
            Partidas Perfeitas
          </span>
          <div className="flex items-center gap-2">
            <Award className={`w-5 h-5 ${theme.accentText}`} />
            <span className={`font-mono-tabular text-2xl font-bold ${theme.textPrimary}`}>
              {totalPerfect}
            </span>
          </div>
          <span className={`text-xs ${theme.textMuted}`}>
            Concluídas com 0 erros
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className={`text-xs font-medium ${theme.textMuted}`}>
            Desafios Diários
          </span>
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-emerald-500" />
            <span className={`font-mono-tabular text-2xl font-bold ${theme.textPrimary}`}>
              {stats.dailyCompletedDates.length}
            </span>
          </div>
          <span className={`text-xs ${theme.textMuted}`}>
            Dias vencidos no calendário
          </span>
        </div>
      </div>

      {/* Per-Difficulty Breakdown Table */}
      <div
        className={`rounded-xl border ${theme.borderSubtle} ${theme.surfaceBg} overflow-hidden`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b ${theme.borderSubtle} ${theme.surfaceMutedBg}`}>
                <th className={`py-3.5 px-5 text-xs font-semibold ${theme.textMuted}`}>
                  Nível
                </th>
                <th className={`py-3.5 px-4 text-xs font-semibold ${theme.textMuted}`}>
                  Iniciadas
                </th>
                <th className={`py-3.5 px-4 text-xs font-semibold ${theme.textMuted}`}>
                  Vitórias
                </th>
                <th className={`py-3.5 px-4 text-xs font-semibold ${theme.textMuted}`}>
                  Melhor Tempo
                </th>
                <th className={`py-3.5 px-4 text-xs font-semibold ${theme.textMuted}`}>
                  Tempo Médio
                </th>
                <th className={`py-3.5 px-5 text-xs font-semibold ${theme.textMuted}`}>
                  Maior Pontuação
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${theme.borderSubtle}`}>
              {DIFFICULTIES.map((diff) => {
                const row = stats.byDifficulty[diff];
                const avg =
                  row.won > 0
                    ? Math.round(row.totalTimeSeconds / row.won)
                    : null;

                return (
                  <tr key={diff} className="text-sm">
                    <td className={`py-4 px-5 font-semibold ${theme.textPrimary}`}>
                      {DIFFICULTY_META[diff].label}
                    </td>
                    <td className={`py-4 px-4 font-mono-tabular ${theme.textSecondary}`}>
                      {row.started}
                    </td>
                    <td className={`py-4 px-4 font-mono-tabular ${theme.textSecondary}`}>
                      {row.won}
                    </td>
                    <td className={`py-4 px-4 font-mono-tabular ${theme.textPrimary}`}>
                      {row.bestTimeSeconds !== null ? (
                        <div className="flex flex-col gap-0.5">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className={`w-3.5 h-3.5 ${theme.accentText}`} />
                            {formatTime(row.bestTimeSeconds)}
                          </span>
                          {(() => {
                            const hints = row.bestTimeHintsUsed ?? 0;
                            const autoNotes = Boolean(row.bestTimeAutoNotesUsed);
                            if (hints === 0 && !autoNotes) {
                              return (
                                <span className="font-sans text-[11px] text-emerald-600 dark:text-emerald-400">
                                  Sem ajudas
                                </span>
                              );
                            }
                            const parts: string[] = [];
                            if (hints > 0) {
                              parts.push(
                                `${hints} ${hints === 1 ? 'dica' : 'dicas'}`
                              );
                            }
                            if (autoNotes) {
                              parts.push('Auto-Notas');
                            }
                            return (
                              <span className="font-sans inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400">
                                <AlertTriangle
                                  className="w-3 h-3 shrink-0"
                                  aria-hidden="true"
                                />
                                Com ajuda: {parts.join(' · ')}
                              </span>
                            );
                          })()}
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className={`py-4 px-4 font-mono-tabular ${theme.textSecondary}`}>
                      {avg !== null ? formatTime(avg) : '—'}
                    </td>
                    <td className={`py-4 px-5 font-mono-tabular font-semibold ${theme.textPrimary}`}>
                      {row.bestScore > 0 ? row.bestScore.toLocaleString('pt-BR') : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
