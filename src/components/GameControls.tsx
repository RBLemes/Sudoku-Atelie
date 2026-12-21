import {
  Check,
  CheckCheck,
  Eraser,
  Film,
  Lightbulb,
  Pencil,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import {
  GameSettings,
  InputMode,
  SmartHint,
} from '../types/sudoku';
import { ThemeTokens } from '../utils/themes';

interface GameControlsProps {
  notesMode: boolean;
  canUndo: boolean;
  digitCounts: Record<number, number>;
  completedDigits: Record<number, boolean>;
  autoCompleteInfo: { digit: number; count: number } | null;
  activeDigitFilter: number | null;
  activeHint: SmartHint | null;
  settings: GameSettings;
  theme: ThemeTokens;
  disabled: boolean;
  onUndo: () => void;
  onErase: () => void;
  onToggleNotes: () => void;
  onAutoNotes: () => void;
  onRequestHint: () => void;
  onApplyHint: () => void;
  onDismissHint: () => void;
  onAutoComplete: () => void;
  onDigitPress: (digit: number) => void;
  onInputModeChange: (mode: InputMode) => void;
}

export function GameControls({
  notesMode,
  canUndo,
  digitCounts,
  completedDigits,
  autoCompleteInfo,
  activeDigitFilter,
  activeHint,
  settings,
  theme,
  disabled,
  onUndo,
  onErase,
  onToggleNotes,
  onAutoNotes,
  onRequestHint,
  onApplyHint,
  onDismissHint,
  onAutoComplete,
  onDigitPress,
  onInputModeChange,
}: GameControlsProps) {
  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Input Mode Segmented Control */}
      <div className="flex items-center justify-between gap-3">
        <span className={`text-xs font-medium ${theme.textMuted}`}>
          Modo de Entrada
        </span>
        <div
          role="group"
          aria-label="Modo de entrada"
          className={`flex items-center gap-1 p-1 rounded-lg ${theme.surfaceMutedBg}`}
        >
          <button
            type="button"
            onClick={() => onInputModeChange('CELL_FIRST')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              settings.inputMode === 'CELL_FIRST'
                ? `${theme.surfaceBg} ${theme.textPrimary} shadow-xs`
                : `${theme.textMuted} hover:${theme.textPrimary}`
            }`}
          >
            Célula Primeiro
          </button>
          <button
            type="button"
            onClick={() => onInputModeChange('DIGIT_FIRST')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              settings.inputMode === 'DIGIT_FIRST'
                ? `${theme.surfaceBg} ${theme.textPrimary} shadow-xs`
                : `${theme.textMuted} hover:${theme.textPrimary}`
            }`}
          >
            Dígito Rápido
          </button>
        </div>
      </div>

      {/* Primary Action Toolbar */}
      <div className="grid grid-cols-5 gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={disabled || !canUndo}
          title="Desfazer (Z)"
          className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textPrimary} transition-colors hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed min-h-[56px]`}
        >
          <Undo2 className="w-4 h-4" />
          <span className="text-[11px] font-medium whitespace-nowrap">
            Desfazer
          </span>
        </button>

        <button
          type="button"
          onClick={onErase}
          disabled={disabled}
          title="Apagar (Backspace)"
          className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textPrimary} transition-colors hover:opacity-90 disabled:opacity-40 min-h-[56px]`}
        >
          <Eraser className="w-4 h-4" />
          <span className="text-[11px] font-medium whitespace-nowrap">
            Apagar
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleNotes}
          disabled={disabled}
          aria-pressed={notesMode}
          title="Alternar Notas (N)"
          className={`relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-lg border transition-colors disabled:opacity-40 min-h-[56px] ${
            notesMode
              ? `${theme.accentBg} border-transparent text-white`
              : `${theme.borderSubtle} ${theme.surfaceBg} ${theme.textPrimary}`
          }`}
        >
          <Pencil className="w-4 h-4" />
          <span className="text-[11px] font-medium whitespace-nowrap">
            Notas {notesMode ? 'ON' : 'OFF'}
          </span>
        </button>

        <button
          type="button"
          onClick={onAutoNotes}
          disabled={disabled}
          title="Assistir vídeo para preencher candidatos válidos automaticamente"
          className={`relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textPrimary} transition-colors hover:opacity-90 disabled:opacity-40 min-h-[56px]`}
        >
          <Film
            aria-hidden="true"
            className={`absolute top-1.5 right-1.5 w-3 h-3 ${theme.textMuted}`}
          />
          <Sparkles className="w-4 h-4" />
          <span className="text-[11px] font-medium whitespace-nowrap">
            Auto-Notas
          </span>
        </button>

        <button
          type="button"
          onClick={onRequestHint}
          disabled={disabled}
          title="Assistir vídeo para ver Dica Lógica Explicada (H)"
          className={`relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.accentText} transition-colors hover:opacity-90 disabled:opacity-40 min-h-[56px]`}
        >
          <Film
            aria-hidden="true"
            className={`absolute top-1.5 right-1.5 w-3 h-3 ${theme.accentText} opacity-80`}
          />
          <Lightbulb className="w-4 h-4" />
          <span className="text-[11px] font-semibold whitespace-nowrap">
            Dica Lógica
          </span>
        </button>
      </div>

      {/* Auto-Complete Banner when only 1 digit option remains */}
      {autoCompleteInfo && (
        <button
          type="button"
          onClick={onAutoComplete}
          disabled={disabled}
          className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm`}
        >
          <CheckCheck className="w-4 h-4" />
          <span>
            Auto-Completar Tabuleiro ({autoCompleteInfo.count}× número{' '}
            {autoCompleteInfo.digit})
          </span>
        </button>
      )}

      {/* 1-9 Tactile Keypad */}
      <div className="grid grid-cols-9 md:grid-cols-3 gap-1.5 md:gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
          const placed = digitCounts[digit] || 0;
          const remaining = Math.max(0, 9 - placed);
          const isComplete = Boolean(completedDigits[digit]);
          const isSelectedDigit =
            !isComplete &&
            settings.inputMode === 'DIGIT_FIRST' &&
            activeDigitFilter === digit;

          return (
            <button
              key={digit}
              type="button"
              disabled={disabled || isComplete}
              onClick={() => onDigitPress(digit)}
              aria-label={
                isComplete
                  ? `Dígito ${digit}, completo`
                  : `Dígito ${digit}, ${remaining} restantes`
              }
              className={`flex flex-col items-center justify-center rounded-lg border transition-all duration-100 min-h-[52px] md:min-h-[60px] ${
                isComplete
                  ? `${theme.borderSubtle} ${theme.surfaceMutedBg} ${theme.textMuted} opacity-45 cursor-not-allowed`
                  : isSelectedDigit
                  ? `${theme.accentBg} border-transparent text-white shadow-sm active:scale-95`
                  : `${theme.borderSubtle} ${theme.surfaceBg} ${theme.textPrimary} hover:${theme.surfaceMutedBg} active:scale-95`
              }`}
            >
              <span className="font-mono-tabular text-xl md:text-2xl font-bold leading-none">
                {digit}
              </span>
              {settings.showRemainingCount && (
                <span
                  className={`mt-1 text-[10px] font-mono-tabular leading-none ${
                    isSelectedDigit ? 'text-white/85' : theme.textMuted
                  }`}
                >
                  {isComplete ? (
                    <Check className="w-3 h-3 inline" aria-hidden="true" />
                  ) : (
                    remaining
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Teaching Hint Panel */}
      {activeHint && (
        <div
          className={`p-4 rounded-xl border ${theme.borderSubtle} ${theme.surfaceBg} shadow-sm flex flex-col gap-3`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className={`text-xs font-semibold ${theme.accentText}`}>
                Técnica Identificada
              </p>
              <h3 className={`text-sm font-bold mt-0.5 ${theme.textPrimary}`}>
                {activeHint.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onDismissHint}
              aria-label="Fechar dica"
              className={`p-1 rounded-md ${theme.textMuted} hover:${theme.textPrimary}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className={`text-sm leading-relaxed ${theme.textSecondary}`}>
            {activeHint.explanation}
          </p>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onApplyHint}
              className={`px-4 py-2 rounded-lg text-xs font-semibold text-white ${theme.accentBg} ${theme.accentHoverBg} transition-colors whitespace-nowrap`}
            >
              Aplicar {activeHint.value} na Célula
            </button>
            <button
              type="button"
              onClick={onDismissHint}
              className={`px-3 py-2 rounded-lg text-xs font-medium ${theme.surfaceMutedBg} ${theme.textSecondary} hover:${theme.textPrimary} whitespace-nowrap`}
            >
              Entendi, vou preencher
            </button>
          </div>
        </div>
      )}

      {/* Subtle Keyboard Shortcuts Legend on Desktop */}
      <p className={`hidden md:block text-xs ${theme.textMuted}`}>
        Atalhos: Setas para mover · 1–9 para preencher · N para notas · Z desfazer · H dica
      </p>
    </div>
  );
}
