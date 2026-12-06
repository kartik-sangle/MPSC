import { LogOut, Map, Moon, Sun, Languages, TrendingUp, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { I18N } from '../i18n/translations';

interface NavbarProps {
  tricksOpen?: boolean;
  mapsOpen?: boolean;
  onOpenTricks: () => void;
  onOpenMaps: () => void;
  onOpenCharts: () => void;
  onGoHome: () => void;
}

export function Navbar({
  tricksOpen = false,
  mapsOpen = false,
  onOpenTricks,
  onOpenMaps,
  onOpenCharts,
  onGoHome,
}: NavbarProps) {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode, language, toggleLanguage } = useTheme();
  const t = I18N[language];
  const isMr = language === 'mr';

  return (
    <header className="safe-top sticky top-0 z-30 border-b border-[#E4DCCF] bg-[#F9F5EB]/94 backdrop-blur-md dark:border-[#333333] dark:bg-[#161616]/94">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-2.5 py-2 sm:gap-2.5 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          data-testid="brand-home-btn"
          className="flex min-w-0 shrink-0 items-center gap-1.5 text-left transition-opacity hover:opacity-90 sm:gap-2.5"
        >
          {/* Minimal typographic -0.25 badge */}
          <div className="flex h-8 shrink-0 items-center justify-center rounded border-2 border-[#002B5B] bg-white px-1.5 py-1 dark:border-[#ECDBBA]/35 dark:bg-[#222222] sm:h-9 sm:px-2">
            <span className="font-mono-tabular whitespace-nowrap text-xs font-bold leading-none tracking-tight text-[#EA5455] dark:text-[#C84B31]">
              -0.25
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                data-testid="brand-title"
                className={`whitespace-nowrap text-sm font-bold leading-none tracking-tight text-[#002B5B] dark:text-[#ECDBBA] sm:text-lg ${
                  isMr ? 'font-marathi' : 'font-display'
                }`}
              >
                <span className="sm:hidden">{isMr ? 'मायनस ०.२५' : 'Minus 0.25'}</span>
                <span className="hidden sm:inline">{t.brand.name}</span>
              </span>
              <span className="hidden rounded border border-[#E4DCCF] bg-white/80 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-[#EA5455] dark:border-[#333333] dark:bg-[#222222] dark:text-[#C84B31] md:inline-block">
                MPSC 2026
              </span>
            </div>
            <div
              data-testid="brand-subtitle"
              className={`hidden text-xs text-[#57534E] dark:text-[#A89F91] sm:block ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {t.brand.subtitle}
            </div>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {/* Compact Single-Line Bilingual Toggle */}
          <button
            type="button"
            onClick={toggleLanguage}
            data-testid="bilingual-toggle"
            title="Switch Language (मराठी / English)"
            className="threeui-tideform-btn inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold sm:h-9 sm:gap-1.5 sm:px-3"
          >
            <Languages className="h-3.5 w-3.5 shrink-0 text-[#EA5455] dark:text-[#C84B31]" />
            <span className="font-marathi whitespace-nowrap leading-none sm:hidden">
              {t.brand.langToggleCompact}
            </span>
            <span className="font-marathi hidden whitespace-nowrap leading-none sm:inline">
              {t.brand.langToggleLabel}
            </span>
          </button>

          {/* ThreeUI Molded Rocker Dark/Light Switch */}
          <button
            type="button"
            onClick={toggleDarkMode}
            data-testid="theme-toggle"
            aria-label="Toggle dark mode"
            title={darkMode ? 'Switch to Light Paper Mode' : 'Switch to Vintage Charcoal Mode'}
            className="threeui-rocker inline-flex h-8 shrink-0 items-center gap-0.5 rounded-lg p-0.5 sm:h-9"
          >
            <span
              className={`inline-flex h-6.5 w-6.5 items-center justify-center rounded-md transition sm:h-7.5 sm:w-7.5 ${
                !darkMode ? 'bg-[#002B5B] text-[#F9F5EB]' : 'text-[#A89F91]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
            </span>
            <span
              className={`inline-flex h-6.5 w-6.5 items-center justify-center rounded-md transition sm:h-7.5 sm:w-7.5 ${
                darkMode ? 'bg-[#C84B31] text-[#ECDBBA]' : 'text-[#57534E]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
            </span>
          </button>

          {user && (
            <>
              {/* Compact Tricks Shortcut on Desktop/Tablet Navbar */}
              <button
                type="button"
                onClick={onOpenTricks}
                data-testid="navbar-tricks-btn"
                title={t.brand.tricksBtn}
                aria-label={t.brand.tricksBtn}
                className={`hidden h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold sm:inline-flex ${
                  tricksOpen
                    ? 'border border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'threeui-tideform-btn'
                }`}
              >
                <Zap
                  className={`h-3.5 w-3.5 shrink-0 ${
                    tricksOpen ? 'text-current' : 'text-[#EA5455] dark:text-[#C84B31]'
                  }`}
                />
                <span className={`whitespace-nowrap ${isMr ? 'font-marathi leading-none' : ''}`}>
                  {t.brand.tricksBtn}
                </span>
              </button>

              {/* Interactive Maharashtra Maps Button (Desktop/Tablet) */}
              <button
                type="button"
                onClick={onOpenMaps}
                data-testid="navbar-maps-btn"
                title={isMr ? 'महाराष्ट्र नकाशे' : 'MH Maps'}
                aria-label={isMr ? 'महाराष्ट्र नकाशे' : 'MH Maps'}
                className={`hidden h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold sm:inline-flex ${
                  mapsOpen
                    ? 'border border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'threeui-tideform-btn'
                }`}
              >
                <Map
                  className={`h-3.5 w-3.5 shrink-0 ${
                    mapsOpen ? 'text-current' : 'text-[#EA5455] dark:text-[#C84B31]'
                  }`}
                />
                <span className={`whitespace-nowrap ${isMr ? 'font-marathi leading-none' : ''}`}>
                  {isMr ? 'नकाशे' : 'Maps'}
                </span>
              </button>

              {/* Multi-Attempt Progress Charts Button (Desktop/Tablet) */}
              <button
                type="button"
                onClick={onOpenCharts}
                data-testid="open-charts-btn"
                title={t.brand.chartsBtn}
                aria-label={t.brand.chartsBtn}
                className="threeui-tideform-btn hidden h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold sm:inline-flex"
              >
                <TrendingUp className="h-3.5 w-3.5 shrink-0 text-[#EA5455] dark:text-[#C84B31]" />
                <span
                  className={`whitespace-nowrap ${
                    isMr ? 'font-marathi leading-none' : ''
                  }`}
                >
                  {t.brand.chartsBtn}
                </span>
              </button>

              <div className="hidden items-center gap-2 border-l border-[#E4DCCF] pl-2.5 dark:border-[#333333] md:flex">
                <div className="text-right">
                  <div className="text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA]">
                    {user.fullName}
                  </div>
                  <div className="font-mono-tabular text-[11px] text-[#57534E] dark:text-[#A89F91]">
                    {user.phone}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={logout}
                data-testid="logout-btn"
                title="Logout"
                className="threeui-tideform-btn inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#57534E] hover:border-[#EA5455] hover:text-[#EA5455] dark:text-[#A89F91] dark:hover:border-[#C84B31] dark:hover:text-[#C84B31] sm:h-9 sm:w-9"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
