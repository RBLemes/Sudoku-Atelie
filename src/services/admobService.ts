export const ADMOB_CONFIG = {
  bannerName: 'SudokuBanner',
  bannerId: 'ca-app-pub-8508236391335275/9361102117',
  rewardedName: 'SudokuPremiado',
  rewardedId: 'ca-app-pub-8508236391335275/8431163826',
} as const;

export type RewardActionType =
  | 'HINT'
  | 'AUTO_NOTES'
  | 'ZEN_MODE'
  | 'RESET_STATS';

export const REWARD_ACTION_META: Record<
  RewardActionType,
  { title: string; description: string; buttonLabel: string }
> = {
  HINT: {
    title: 'Desbloquear Dica Lógica',
    description:
      'Assista ao vídeo premiado para revelar a próxima dedução explicada passo a passo.',
    buttonLabel: 'Receber Dica',
  },
  AUTO_NOTES: {
    title: 'Ativar Auto-Notas',
    description:
      'Assista ao vídeo premiado para preencher automaticamente todos os candidatos válidos do tabuleiro.',
    buttonLabel: 'Preencher Notas',
  },
  ZEN_MODE: {
    title: 'Desbloquear Modo Zen',
    description:
      'Assista ao vídeo premiado para jogar sem limite de erros nesta sessão.',
    buttonLabel: 'Ativar Modo Zen',
  },
  RESET_STATS: {
    title: 'Zerar Estatísticas',
    description:
      'Assista ao vídeo premiado para confirmar a limpeza completa do seu histórico.',
    buttonLabel: 'Zerar Estatísticas',
  },
};

interface CapacitorAdMobPlugin {
  initialize?: (options?: Record<string, unknown>) => Promise<void>;
  showBanner?: (options: {
    adId: string;
    adSize?: string;
    position?: string;
    margin?: number;
    isTesting?: boolean;
  }) => Promise<void>;
  hideBanner?: () => Promise<void>;
  prepareRewardVideoAd?: (options: {
    adId: string;
    isTesting?: boolean;
  }) => Promise<void>;
  showRewardVideoAd?: () => Promise<{ type?: string; amount?: number }>;
}

interface AndroidAdMobBridge {
  showBanner?: (adUnitId: string) => void;
  showRewarded?: (adUnitId: string) => boolean | Promise<boolean>;
}

declare global {
  interface Window {
    Capacitor?: {
      Plugins?: {
        AdMob?: CapacitorAdMobPlugin;
      };
      isNativePlatform?: () => boolean;
    };
    AndroidAdMob?: AndroidAdMobBridge;
    __onAndroidAdRewarded?: (rewarded: boolean) => void;
  }
}

export function isNativeAdMobAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.Capacitor?.Plugins?.AdMob || window.AndroidAdMob
  );
}

export async function initializeAndShowBanner(): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  const capAdMob = window.Capacitor?.Plugins?.AdMob;
  if (capAdMob?.showBanner) {
    try {
      if (capAdMob.initialize) {
        await capAdMob.initialize({ initializeForTesting: false });
      }
      await capAdMob.showBanner({
        adId: ADMOB_CONFIG.bannerId,
        adSize: 'ADAPTIVE_BANNER',
        position: 'BOTTOM_CENTER',
        margin: 0,
        isTesting: false,
      });
      return true;
    } catch {
      return false;
    }
  }

  if (window.AndroidAdMob?.showBanner) {
    try {
      window.AndroidAdMob.showBanner(ADMOB_CONFIG.bannerId);
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

export async function tryNativeRewardedAd(): Promise<'REWARDED' | 'DISMISSED' | 'UNAVAILABLE'> {
  if (typeof window === 'undefined') return 'UNAVAILABLE';

  const capAdMob = window.Capacitor?.Plugins?.AdMob;
  if (capAdMob?.prepareRewardVideoAd && capAdMob?.showRewardVideoAd) {
    try {
      await capAdMob.prepareRewardVideoAd({
        adId: ADMOB_CONFIG.rewardedId,
        isTesting: false,
      });
      const reward = await capAdMob.showRewardVideoAd();
      return reward ? 'REWARDED' : 'DISMISSED';
    } catch {
      return 'DISMISSED';
    }
  }

  if (window.AndroidAdMob?.showRewarded) {
    try {
      const result = await window.AndroidAdMob.showRewarded(
        ADMOB_CONFIG.rewardedId
      );
      return result ? 'REWARDED' : 'DISMISSED';
    } catch {
      return 'DISMISSED';
    }
  }

  return 'UNAVAILABLE';
}
