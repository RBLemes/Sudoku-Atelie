import { useEffect, useState } from 'react';
import {
  ADMOB_CONFIG,
  initializeAndShowBanner,
} from '../services/admobService';
import { ThemeTokens } from '../utils/themes';

interface AdBannerSlotProps {
  theme: ThemeTokens;
}

export function AdBannerSlot({ theme }: AdBannerSlotProps) {
  const [nativeActive, setNativeActive] = useState(false);

  useEffect(() => {
    let mounted = true;
    initializeAndShowBanner().then((ok) => {
      if (mounted && ok) {
        setNativeActive(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // When running inside a native Capacitor/Android WebView container,
  // reserve clean bottom spacing for the native AdMob banner overlay.
  if (nativeActive) {
    return (
      <div
        aria-hidden="true"
        data-admob-unit={ADMOB_CONFIG.bannerId}
        className="w-full h-[64px] shrink-0"
      />
    );
  }

  // In web browser preview, render a clean footer banner slot showing the configured AdMob unit.
  return (
    <footer
      aria-label="Espaço de anúncio AdMob"
      data-admob-name={ADMOB_CONFIG.bannerName}
      data-admob-unit={ADMOB_CONFIG.bannerId}
      className={`mt-auto border-t ${theme.borderSubtle} ${theme.surfaceBg} transition-colors duration-200`}
    >
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-center">
        <div
          className={`w-full max-w-[728px] min-h-[56px] rounded-lg border border-dashed ${theme.borderSubtle} ${theme.surfaceMutedBg} px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left`}
        >
          <div className="flex items-center gap-2.5">
            <span className={`text-xs font-semibold ${theme.textSecondary}`}>
              {ADMOB_CONFIG.bannerName}
            </span>
            <span aria-hidden="true" className={`text-xs ${theme.textMuted}`}>
              ·
            </span>
            <span className={`text-xs font-mono-tabular ${theme.textMuted}`}>
              {ADMOB_CONFIG.bannerId}
            </span>
          </div>
          <span className={`text-[11px] ${theme.textMuted}`}>
            Banner AdMob (ativo no app Android/iOS)
          </span>
        </div>
      </div>
    </footer>
  );
}
