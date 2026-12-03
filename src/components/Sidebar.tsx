import React from 'react';
import {
  Activity,
  AlertTriangle,
  Bot,
  CalendarClock,
  Camera,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Mic,
  Pill,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import type { LanguageCode, NavSection } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  onLogout: () => void;
  language: LanguageCode;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  icon: React.ComponentType<{ className?: string }>;
  isSos?: boolean;
}> = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'scheduler', icon: CalendarClock },
  { id: 'scanner', icon: Camera },
  { id: 'analytics', icon: Activity },
  { id: 'pill-matcher', icon: Pill },
  { id: 'health-twin', icon: UserCheck },
  { id: 'assistant', icon: Bot },
  { id: 'voice', icon: Mic },
  { id: 'caregiver', icon: Users },
  { id: 'sos', icon: AlertTriangle, isSos: true },
  { id: 'settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelect,
  onLogout,
  language,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const t = TRANSLATIONS[language];

  const navContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
            <HeartPulse className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-lg text-slate-900 dark:text-white truncate">
            {t.appName}
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={t.header.closeMenu}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label={t.appName}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                onCloseMobile();
              }}
              className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-left text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                item.isSos
                  ? active
                    ? 'bg-red-600 text-white'
                    : 'text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50'
                  : active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="truncate">{t.nav[item.id]}</span>
            </button>
          );
        })}

        <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onLogout}
            className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-left text-base font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className="truncate">{t.nav.logout}</span>
          </button>
        </div>
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[272px] shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{navContent}</aside>
        </div>
      )}
    </>
  );
}
