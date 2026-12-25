import { BookMarked, FileSearch, Home, Map, TrendingUp, Zap } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export type MobileNavTab = 'home' | 'lokseva' | 'charts' | 'tricks' | 'maps' | 'pyq';

interface BottomNavProps {
  activeTab: MobileNavTab;
  onSelectHome: () => void;
  onSelectLokseva: () => void;
  onSelectCharts: () => void;
  onSelectTricks: () => void;
  onSelectMaps: () => void;
  onSelectPyq: () => void;
}

export function BottomNav({
  activeTab,
  onSelectHome,
  onSelectLokseva,
  onSelectCharts,
  onSelectTricks,
  onSelectMaps,
  onSelectPyq,
}: BottomNavProps) {
  const { language } = useTheme();
  const isMr = language === 'mr';

  const items: {
    id: MobileNavTab;
    label: string;
    icon: typeof Home;
    onClick: () => void;
  }[] = [
    {
      id: 'home',
      label: isMr ? 'सराव' : 'Home',
      icon: Home,
      onClick: onSelectHome,
    },
    {
      id: 'lokseva',
      label: isMr ? 'लोकसेवा' : 'Lokseva',
      icon: BookMarked,
      onClick: onSelectLokseva,
    },
    {
      id: 'charts',
      label: isMr ? 'आलेख' : 'Charts',
      icon: TrendingUp,
      onClick: onSelectCharts,
    },
    {
      id: 'tricks',
      label: isMr ? 'ट्रिक्स' : 'Tricks',
      icon: Zap,
      onClick: onSelectTricks,
    },
    {
      id: 'maps',
      label: isMr ? 'नकाशे' : 'Maps',
      icon: Map,
      onClick: onSelectMaps,
    },
    {
      id: 'pyq',
      label: isMr ? 'भारांश' : 'Pattern',
      icon: FileSearch,
      onClick: onSelectPyq,
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      data-testid="mobile-bottom-nav"
      className="fixed inset-x-0 bottom-0 z-[60] w-full overflow-x-clip border-t border-[#E4DCCF] bg-[#F9F5EB]/96 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-[#333333] dark:bg-[#161616]/96 md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-6 px-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`bottom-nav-${item.id}`}
              onClick={item.onClick}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition active:scale-[0.96] ${
                active
                  ? 'text-[#EA5455] dark:text-[#FDBA74]'
                  : 'text-[#57534E] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:text-[#ECDBBA]'
              }`}
            >
              <span
                className={`inline-flex h-7 w-9 items-center justify-center rounded-full transition ${
                  active
                    ? 'bg-[#EA5455]/14 dark:bg-[#C84B31]/22'
                    : 'bg-transparent'
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span
                className={`text-[10px] leading-snug ${
                  active ? 'font-bold' : 'font-medium'
                } ${isMr ? 'font-marathi' : ''}`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
