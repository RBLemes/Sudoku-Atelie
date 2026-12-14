import { useEffect, useState } from 'react';
import { CheckCircle2, Film, Volume2, VolumeX, X } from 'lucide-react';
import {
  ADMOB_CONFIG,
  REWARD_ACTION_META,
  RewardActionType,
} from '../services/admobService';
import { ThemeTokens } from '../utils/themes';

interface RewardedAdModalProps {
  action: RewardActionType | null;
  theme: ThemeTokens;
  onComplete: (action: RewardActionType) => void;
  onCancel: () => void;
}

const AD_DURATION_SECONDS = 5;

export function RewardedAdModal({
  action,
  theme,
  onComplete,
  onCancel,
}: RewardedAdModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(AD_DURATION_SECONDS);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    if (!action) return;
    setSecondsLeft(AD_DURATION_SECONDS);

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [action]);

  if (!action) return null;

  const meta = REWARD_ACTION_META[action];
  const progress =
    ((AD_DURATION_SECONDS - secondsLeft) / AD_DURATION_SECONDS) * 100;
  const isFinished = secondsLeft === 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rewarded-ad-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
    >
      <div
        data-admob-name={ADMOB_CONFIG.rewardedName}
        data-admob-unit={ADMOB_CONFIG.rewardedId}
        className={`w-full max-w-md rounded-xl border ${theme.borderSubtle} ${theme.surfaceBg} overflow-hidden shadow-2xl flex flex-col`}
      >
        {/* Video Viewport */}
        <div className="relative aspect-video bg-[#0B1120] text-white flex flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">
              Anúncio Premiado · {ADMOB_CONFIG.rewardedName}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Ativar som do anúncio' : 'Silenciar anúncio'}
                className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Fechar vídeo sem recompensa"
                className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center text-center gap-2 my-auto">
            {isFinished ? (
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            ) : (
              <Film className="w-10 h-10 text-sky-400 animate-pulse" />
            )}
            <p className="text-sm font-semibold text-white">
              {isFinished
                ? 'Recompensa liberada!'
                : `Vídeo em reprodução (${secondsLeft}s)`}
            </p>
            <p className="text-[11px] font-mono-tabular text-slate-400">
              {ADMOB_CONFIG.rewardedId}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-emerald-400 transition-all duration-700 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Reward Action Footer */}
        <div className="p-5 flex flex-col gap-3">
          <div>
            <h2
              id="rewarded-ad-title"
              className={`text-base font-bold ${theme.textPrimary}`}
            >
              {meta.title}
            </h2>
            <p className={`text-xs mt-1 leading-relaxed ${theme.textMuted}`}>
              {meta.description}
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              disabled={!isFinished}
              onClick={() => onComplete(action)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold text-white transition-colors ${
                isFinished
                  ? `${theme.accentBg} ${theme.accentHoverBg}`
                  : 'bg-slate-400 cursor-not-allowed opacity-60'
              }`}
            >
              {isFinished
                ? meta.buttonLabel
                : `Aguarde ${secondsLeft}s para liberar`}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className={`py-2.5 px-3.5 rounded-lg border ${theme.borderSubtle} ${theme.surfaceBg} ${theme.textSecondary} hover:${theme.surfaceMutedBg} text-xs font-medium`}
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
