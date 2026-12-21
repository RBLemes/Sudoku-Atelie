import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Play,
  Trophy,
} from 'lucide-react';
import { getDailyDifficulty } from '../engine/sudokuEngine';
import { DIFFICULTY_META, PlayerStats } from '../types/sudoku';
import { formatTime, getTodayDateString } from '../utils/storage';
import { ThemeTokens } from '../utils/themes';

interface DailyChallengeViewProps {
  stats: PlayerStats;
  theme: ThemeTokens;
  onPlayDaily: (dateStr: string) => void;
}

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function DailyChallengeView({
  stats,
  theme,
  onPlayDaily,
}: DailyChallengeViewProps) {
  const todayStr = getTodayDateString();
  const [todayYear, todayMonth] = todayStr.split('-').map(Number);

  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(todayMonth - 1); // 0-indexed
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const completedSet = new Set(stats.dailyCompletedDates);

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const completedInMonth = stats.dailyCompletedDates.filter((d) =>
    d.startsWith(monthPrefix)
  ).length;

  const selectedDifficulty = getDailyDifficulty(selectedDate);
  const selectedCompleted = completedSet.has(selectedDate);
  const selectedBestTime = stats.dailyBestTimes[selectedDate];
  const selectedBestMeta = stats.dailyBestMeta?.[selectedDate];

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    const isCurrentMonth =
      viewYear === todayYear && viewMonth === todayMonth - 1;
    if (isCurrentMonth) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const isViewingCurrentMonth =
    viewYear === todayYear && viewMonth === todayMonth - 1;

  return (
    <section className="mx-auto max-w-5xl px-4 md:px-8 py-8 flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1
            className={`font-display text-3xl md:text-4xl font-bold tracking-tight ${theme.textPrimary}`}
          >
            Desafio Diário
          </h1>
          <p className={`text-sm md:text-base mt-1.5 ${theme.textMuted}`}>
            Um quebra-cabeça inédito por dia com dificuldade progressiva ao longo da semana.
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <Trophy className={`w-4 h-4 ${theme.accentText}`} />
            <span className={theme.textMuted}>Concluídos no mês:</span>
            <span className={`font-mono-tabular font-bold ${theme.textPrimary}`}>
              {completedInMonth}/{daysInMonth}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-500" />
            <span className={theme.textMuted}>Sequência:</span>
            <span className={`font-mono-tabular font-bold ${theme.textPrimary}`}>
              {stats.currentStreak}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Calendar */}
        <div
          className={`lg:col-span-7 p-6 rounded-xl border ${theme.borderSubtle} ${theme.surfaceBg}`}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-lg font-bold ${theme.textPrimary}`}>
              {MONTH_NAMES[viewMonth]} {viewYear}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Mês anterior"
                className={`p-2 rounded-lg border ${theme.borderSubtle} ${theme.textSecondary} hover:${theme.surfaceMutedBg}`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                disabled={isViewingCurrentMonth}
                aria-label="Próximo mês"
                className={`p-2 rounded-lg border ${theme.borderSubtle} ${theme.textSecondary} hover:${theme.surfaceMutedBg} disabled:opacity-35 disabled:cursor-not-allowed`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
            {WEEKDAYS.map((wd) => (
              <span
                key={wd}
                className={`text-xs font-semibold py-1 ${theme.textMuted}`}
              >
                {wd}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div key={`empty-${idx}`} className="aspect-square" />
            ))}

            {Array.from({ length: daysInMonth }, (_, i) => {
              const dayNum = i + 1;
              const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(
                2,
                '0'
              )}-${String(dayNum).padStart(2, '0')}`;
              const isFuture = dateStr > todayStr;
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;
              const isCompleted = completedSet.has(dateStr);

              return (
                <button
                  key={dateStr}
                  type="button"
                  disabled={isFuture}
                  onClick={() => setSelectedDate(dateStr)}
                  aria-label={`${dayNum} de ${MONTH_NAMES[viewMonth]}${
                    isCompleted ? ', concluído' : ''
                  }`}
                  className={`relative aspect-square rounded-lg flex flex-col items-center justify-center font-mono-tabular text-sm transition-colors ${
                    isFuture
                      ? `${theme.textMuted} opacity-35 cursor-not-allowed`
                      : isSelected
                      ? `${theme.accentBg} text-white font-bold`
                      : isCompleted
                      ? `${theme.accentSoftBg} ${theme.accentText} font-semibold`
                      : isToday
                      ? `border-2 ${theme.borderSubtle} ${theme.textPrimary} font-bold`
                      : `${theme.textPrimary} hover:${theme.surfaceMutedBg}`
                  }`}
                >
                  <span>{dayNum}</span>
                  {isCompleted && (
                    <CheckCircle2
                      aria-hidden="true"
                      className={`w-3 h-3 mt-0.5 ${
                        isSelected ? 'text-white' : 'text-emerald-600'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Details */}
        <div
          className={`lg:col-span-5 p-6 rounded-xl border ${theme.borderSubtle} ${theme.surfaceBg} flex flex-col gap-5`}
        >
          <div className="flex items-center gap-3">
            <Calendar className={`w-5 h-5 ${theme.accentText}`} />
            <div>
              <p className={`text-xs font-medium ${theme.textMuted}`}>
                {selectedDate === todayStr ? 'Desafio de Hoje' : 'Desafio Selecionado'}
              </p>
              <h3 className={`text-xl font-bold font-mono-tabular ${theme.textPrimary}`}>
                {selectedDate.split('-').reverse().join('/')}
              </h3>
            </div>
          </div>

          <div
            className={`p-4 rounded-lg ${theme.surfaceMutedBg} flex flex-col gap-2.5 text-sm`}
          >
            <div className="flex items-center justify-between">
              <span className={theme.textMuted}>Dificuldade</span>
              <span className={`font-semibold ${theme.textPrimary}`}>
                {DIFFICULTY_META[selectedDifficulty].label}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className={theme.textMuted}>Pistas iniciais</span>
              <span className={`font-mono-tabular font-semibold ${theme.textPrimary}`}>
                {DIFFICULTY_META[selectedDifficulty].cluesTarget}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className={theme.textMuted}>Status</span>
              <span
                className={`font-semibold ${
                  selectedCompleted ? 'text-emerald-600' : theme.textPrimary
                }`}
              >
                {selectedCompleted ? 'Concluído' : 'Pendente'}
              </span>
            </div>
            {selectedBestTime !== undefined && (
              <div className="flex items-start justify-between gap-3">
                <span className={theme.textMuted}>Melhor tempo</span>
                <div className="text-right">
                  <span className={`font-mono-tabular font-bold ${theme.textPrimary}`}>
                    {formatTime(selectedBestTime)}
                  </span>
                  {selectedBestMeta &&
                    (selectedBestMeta.hintsUsed > 0 ||
                      selectedBestMeta.autoNotesUsed) && (
                      <p className="text-[11px] text-amber-600 dark:text-amber-400">
                        Com ajuda:{' '}
                        {[
                          selectedBestMeta.hintsUsed > 0
                            ? `${selectedBestMeta.hintsUsed} ${
                                selectedBestMeta.hintsUsed === 1
                                  ? 'dica'
                                  : 'dicas'
                              }`
                            : null,
                          selectedBestMeta.autoNotesUsed ? 'Auto-Notas' : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onPlayDaily(selectedDate)}
            className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-white ${theme.accentBg} ${theme.accentHoverBg} transition-colors`}
          >
            <Play className="w-4 h-4 fill-current" />
            {selectedCompleted ? 'Jogar Novamente' : 'Iniciar Desafio'}
          </button>
        </div>
      </div>
    </section>
  );
}
