import { BookMarked, LogOut, Map, Moon, Sun, Languages, ShieldAlert, TrendingUp, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { I18N } from '../i18n/translations';

interface NavbarProps {
  tricksOpen?: boolean;
  mapsOpen?: boolean;
  loksevaOpen?: boolean;
  adminOpen?: boolean;
  onOpenTricks: () => void;
  onOpenMaps: () => void;
  onOpenLokseva: () => void;
  onOpenCharts: () => void;
  onOpenAdmin?: () => void;
  onGoHome: () => void;
}

export function Navbar({
  tricksOpen = false,
  mapsOpen = false,
  loksevaOpen = false,
  adminOpen = false,
  onOpenTricks,
  onOpenMaps,
  onOpenLokseva,
  onOpenCharts,
  onOpenAdmin,
  onGoHome,
}: NavbarProps) {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode, language, toggleLanguage } = useTheme();
  const t = I18N[language];
  const isMr = language === 'mr';

  return (
    <header className="safe-top sticky top-0 z-30 w-full overflow-x-clip border-b border-[#E4DCCF] bg-[#F9F5EB]/94 backdrop-blur-md dark:border-[#333333] dark:bg-[#161616]/94">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-1.5 px-2.5 py-2 sm:gap-2 sm:px-4 lg:px-6">
        <button
          type="button"
          onClick={onGoHome}
          data-testid="brand-home-btn"
          className="flex min-w-0 shrink items-center gap-1.5 text-left transition-opacity hover:opacity-90 sm:gap-2"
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
                className={`truncate whitespace-nowrap text-sm font-bold leading-none tracking-tight text-[#002B5B] dark:text-[#ECDBBA] sm:text-base lg:text-lg ${
                  isMr ? 'font-marathi' : 'font-display'
                }`}
              >
                <span className="sm:hidden">{isMr ? 'मायनस ०.२५' : 'Minus 0.25'}</span>
                <span className="hidden sm:inline">{t.brand.name}</span>
              </span>
              <span className="hidden rounded border border-[#E4DCCF] bg-white/80 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-[#EA5455] dark:border-[#333333] dark:bg-[#222222] dark:text-[#C84B31] xl:inline-block">
                MPSC 2026
              </span>
            </div>
            <div
              data-testid="brand-subtitle"
              className={`hidden text-[11px] text-[#57534E] dark:text-[#A89F91] xl:block ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {t.brand.subtitle}
            </div>
          </div>
        </button>

        <div className="flex min-w-0 shrink-0 items-center gap-1 sm:gap-1.5 lg:gap-2">
          {/* Compact Single-Line Bilingual Toggle */}
          <button
            type="button"
            onClick={toggleLanguage}
            data-testid="bilingual-toggle"
            title={t.brand.langToggleLabel}
            className="threeui-tideform-btn inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold sm:h-9 sm:gap-1.5 sm:px-2.5"
          >
            <Languages className="h-3.5 w-3.5 shrink-0 text-[#EA5455] dark:text-[#FDBA74]" />
            <span className="font-marathi whitespace-nowrap leading-snug xl:hidden">
              {t.brand.langToggleCompact}
            </span>
            <span className="font-marathi hidden whitespace-nowrap leading-snug xl:inline">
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
              {/* Compact Tricks Shortcut on Desktop */}
              <button
                type="button"
                onClick={onOpenTricks}
                data-testid="navbar-tricks-btn"
                title={t.brand.tricksBtn}
                aria-label={t.brand.tricksBtn}
                className={`hidden h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold md:inline-flex ${
                  tricksOpen
                    ? 'border border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'threeui-tideform-btn'
                }`}
              >
                <Zap
                  className={`h-3.5 w-3.5 shrink-0 ${
                    tricksOpen ? 'text-current' : 'text-[#EA5455] dark:text-[#FDBA74]'
                  }`}
                />
                <span className={`whitespace-nowrap xl:hidden ${isMr ? 'font-marathi leading-snug' : ''}`}>
                  {isMr ? 'ट्रिक्स' : 'Tricks'}
                </span>
                <span className={`hidden whitespace-nowrap xl:inline ${isMr ? 'font-marathi leading-snug' : ''}`}>
                  {t.brand.tricksBtn}
                </span>
              </button>

              {/* Interactive Maharashtra Maps Button (Desktop) */}
              <button
                type="button"
                onClick={onOpenMaps}
                data-testid="navbar-maps-btn"
                title={isMr ? 'महाराष्ट्र नकाशे' : 'MH Maps'}
                aria-label={isMr ? 'महाराष्ट्र नकाशे' : 'MH Maps'}
                className={`hidden h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold md:inline-flex ${
                  mapsOpen
                    ? 'border border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'threeui-tideform-btn'
                }`}
              >
                <Map
                  className={`h-3.5 w-3.5 shrink-0 ${
                    mapsOpen ? 'text-current' : 'text-[#EA5455] dark:text-[#FDBA74]'
                  }`}
                />
                <span className={`whitespace-nowrap ${isMr ? 'font-marathi leading-snug' : ''}`}>
                  {isMr ? 'नकाशे' : 'Maps'}
                </span>
              </button>

              {/* Separate Lokseva Prac Paper Section (Desktop) */}
              <button
                type="button"
                onClick={onOpenLokseva}
                data-testid="navbar-lokseva-btn"
                title={isMr ? 'लोकसेवा सराव पेपर' : 'Lokseva Prac Paper'}
                aria-label={isMr ? 'लोकसेवा सराव पेपर' : 'Lokseva Prac Paper'}
                className={`hidden h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold md:inline-flex ${
                  loksevaOpen
                    ? 'border border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'threeui-tideform-btn'
                }`}
              >
                <BookMarked
                  className={`h-3.5 w-3.5 shrink-0 ${
                    loksevaOpen ? 'text-current' : 'text-[#EA5455] dark:text-[#FDBA74]'
                  }`}
                />
                <span className={`whitespace-nowrap xl:hidden ${isMr ? 'font-marathi leading-snug' : ''}`}>
                  {isMr ? 'लोकसेवा' : 'Lokseva'}
                </span>
                <span className={`hidden whitespace-nowrap xl:inline ${isMr ? 'font-marathi leading-snug' : ''}`}>
                  {isMr ? 'लोकसेवा सराव पेपर' : 'Lokseva Prac Paper'}
                </span>
              </button>

              {/* Multi-Attempt Progress Charts Button (Desktop) */}
              <button
                type="button"
                onClick={onOpenCharts}
                data-testid="open-charts-btn"
                title={t.brand.chartsBtn}
                aria-label={t.brand.chartsBtn}
                className="threeui-tideform-btn hidden h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold md:inline-flex"
              >
                <TrendingUp className="h-3.5 w-3.5 shrink-0 text-[#EA5455] dark:text-[#FDBA74]" />
                <span className={`whitespace-nowrap xl:hidden ${isMr ? 'font-marathi leading-snug' : ''}`}>
                  {isMr ? 'आलेख' : 'Charts'}
                </span>
                <span
                  className={`hidden whitespace-nowrap xl:inline ${
                    isMr ? 'font-marathi leading-snug' : ''
                  }`}
                >
                  {t.brand.chartsBtn}
                </span>
              </button>

              {onOpenAdmin && user.phone === '+917350170707' && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  data-testid="navbar-admin-btn"
                  title={isMr ? 'प्रशासन अहवाल' : 'Admin Reports'}
                  className={`inline-flex h-8 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold sm:h-9 sm:px-2.5 ${
                    adminOpen
                      ? 'border border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                      : 'threeui-tideform-btn'
                  }`}
                >
                  <ShieldAlert className={`h-3.5 w-3.5 shrink-0 ${adminOpen ? 'text-current' : 'text-[#EA5455] dark:text-[#FDBA74]'}`} />
                  <span className="hidden lg:inline">{isMr ? 'अहवाल' : 'Admin'}</span>
                </button>
              )}

              <div className="hidden items-center gap-2 border-l border-[#E4DCCF] pl-2 dark:border-[#333333] lg:flex">
                <div className="text-right">
                  <div className="text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA]">
                    {user.fullName}
                  </div>
                  <div className="font-mono-tabular hidden text-[11px] text-[#57534E] dark:text-[#A89F91] xl:block">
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
