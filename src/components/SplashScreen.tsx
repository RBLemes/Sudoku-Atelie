import { useCallback, useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

const SPLASH_LOGO_SRC =
  '/assets/aistudio/Meta_AI_blemes_logo_badmonkey_cutout_20261221_202349_f9cb8f65.png';
const HOLD_MS = 1650;
const FADE_MS = 300;

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [fadingOut, setFadingOut] = useState(false);
  const doneRef = useRef(false);
  const finishTimerRef = useRef<number | null>(null);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const dismiss = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setFadingOut(true);
    finishTimerRef.current = window.setTimeout(() => {
      onFinishRef.current();
    }, FADE_MS);
  }, []);

  useEffect(() => {
    const holdTimer = window.setTimeout(dismiss, HOLD_MS);
    return () => {
      window.clearTimeout(holdTimer);
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
      }
    };
  }, [dismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando Sudoku Atelier"
      onClick={dismiss}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FFFFFF] px-6 transition-opacity duration-300 ease-out cursor-pointer ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-6 animate-splash-logo">
        <img
          src={SPLASH_LOGO_SRC}
          alt="BLEMES"
          referrerPolicy="no-referrer"
          className="w-64 sm:w-72 md:w-80 h-auto object-contain select-none"
          draggable={false}
        />

        <div className="flex flex-col items-center gap-2.5 w-48 sm:w-56">
          <div className="w-full h-1 rounded-full bg-zinc-200 overflow-hidden">
            <div className="w-full h-full bg-zinc-900 origin-left animate-splash-progress" />
          </div>
          <span className="text-xs font-medium text-zinc-500 tracking-wide">
            Carregando Sudoku Atelier
          </span>
        </div>
      </div>
    </div>
  );
}
