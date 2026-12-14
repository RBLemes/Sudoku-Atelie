import { Film, X } from 'lucide-react';
import { GameSettings, ThemeId } from '../types/sudoku';
import { THEMES, ThemeTokens } from '../utils/themes';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  theme: ThemeTokens;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onRequestZenMode: () => void;
}

const THEME_IDS: ThemeId[] = ['editorial', 'studio', 'midnight', 'sepia'];

export function SettingsModal({
  open,
  settings,
  theme,
  onClose,
  onUpdateSettings,
  onRequestZenMode,
}: SettingsModalProps) {
  if (!open) return null;

  const toggleRows: Array<{
    key: keyof GameSettings;
    label: string;
    description: string;
  }> = [
    {
      key: 'soundEnabled',
      label: 'Efeitos Sonoros',
      description: 'Tons suaves ao preencher números, completar blocos e vencer.',
    },
    {
      key: 'mistakeLimitEnabled',
      label: 'Limite de 3 Erros (Modo Clássico)',
      description:
        'Desative para entrar no Modo Zen sem limite de erros (requer vídeo premiado).',
    },
    {
      key: 'autoCheckErrors',
      label: 'Verificar Erros Instantaneamente',
      description: 'Sinaliza na hora quando um dígito difere da solução única.',
    },
    {
      key: 'autoRemoveNotes',
      label: 'Limpar Notas Automaticamente',
      description: 'Remove anotações conflitantes da linha, coluna e bloco ao preencher.',
    },
    {
      key: 'highlightSameDigits',
      label: 'Destacar Dígitos Iguais',
      description: 'Realça no tabuleiro todas as ocorrências do número selecionado.',
    },
    {
      key: 'highlightPeers',
      label: 'Destacar Linha, Coluna e Bloco',
      description: 'Ilumina a região cruzada da casa selecionada.',
    },
    {
      key: 'showRemainingCount',
      label: 'Contagem Restante no Teclado',
      description: 'Mostra quantas ocorrências faltam para cada dígito de 1 a 9.',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-xl border ${theme.borderSubtle} ${theme.surfaceBg} p-6 shadow-xl flex flex-col gap-6`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id="settings-title"
            className={`font-display text-2xl font-bold ${theme.textPrimary}`}
          >
            Preferências &amp; Tema
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar preferências"
            className={`p-2 rounded-lg ${theme.surfaceMutedBg} ${theme.textSecondary} hover:${theme.textPrimary}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Theme Selector */}
        <div className="flex flex-col gap-2.5">
          <span className={`text-xs font-semibold ${theme.textMuted}`}>
            Tema Visual
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {THEME_IDS.map((id) => {
              const t = THEMES[id];
              const active = settings.theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: id })}
                  className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${
                    active
                      ? `border-transparent ${theme.accentSoftBg} ring-2 ${theme.accentRing}`
                      : `${theme.borderSubtle} ${theme.surfaceBg} hover:${theme.surfaceMutedBg}`
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="w-6 h-6 rounded-md border border-black/15 shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: t.swatchBg }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-xs"
                      style={{ backgroundColor: t.swatchAccent }}
                    />
                  </span>
                  <span className={`text-sm font-semibold ${theme.textPrimary}`}>
                    {t.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggles */}
        <div className={`border-t ${theme.borderSubtle} pt-4 flex flex-col divide-y ${theme.borderSubtle}`}>
          {toggleRows.map((row) => {
            const checked = Boolean(settings[row.key]);
            return (
              <label
                key={row.key}
                className="flex items-center justify-between gap-4 py-3 cursor-pointer"
              >
                <div className="flex flex-col gap-0.5">
                  <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${theme.textPrimary}`}>
                    {row.label}
                    {row.key === 'mistakeLimitEnabled' && checked && (
                      <Film
                        aria-hidden="true"
                        className={`w-3.5 h-3.5 ${theme.accentText}`}
                      />
                    )}
                  </span>
                  <span className={`text-xs ${theme.textMuted}`}>
                    {row.description}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  onClick={() => {
                    if (row.key === 'mistakeLimitEnabled' && checked) {
                      onRequestZenMode();
                    } else {
                      onUpdateSettings({
                        [row.key]: !checked,
                      } as Partial<GameSettings>);
                    }
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    checked ? theme.accentBg : theme.surfaceMutedBg
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                      checked ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
