import { AppView } from '../types/sudoku';
import { ThemeTokens } from '../utils/themes';

interface HeaderBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenNewGame: () => void;
  theme: ThemeTokens;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'GAME', label: 'Jogar' },
  { id: 'DAILY', label: 'Desafio Diário' },
  { id: 'SOLVER', label: 'Solucionador' },
  { id: 'STATS', label: 'Estatísticas' },
];

export function HeaderBar({
  activeView,
  onNavigate,
  onOpenNewGame,
  theme,
}: HeaderBarProps) {
  return (
    <header
      className={`border-b ${theme.borderSubtle} ${theme.surfaceBg} transition-colors duration-200`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 md:gap-8 px-4 md:px-8 h-16">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('GAME')}
          className={`font-display text-xl font-bold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${theme.accentRing} rounded-sm ${theme.textPrimary}`}
        >
          Sudoku Atelier
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.accentRing} rounded-sm ${
                  isActive
                    ? theme.textPrimary
                    : `${theme.textMuted} hover:${theme.textPrimary}`
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-[1px] h-0.5 ${theme.accentBg}`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenNewGame}
            className={`px-4 py-2 text-sm font-semibold text-white rounded-lg ${theme.accentBg} ${theme.accentHoverBg} transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${theme.accentRing} focus-visible:ring-offset-2`}
          >
            Novo Jogo
          </button>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Navegação móvel"
        className={`flex md:hidden items-center justify-around border-t ${theme.borderSubtle} px-2`}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative py-2.5 px-2 text-xs font-medium whitespace-nowrap shrink-0 ${
                isActive ? theme.accentText : theme.textMuted
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-1 bottom-0 h-0.5 ${theme.accentBg}`}
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
