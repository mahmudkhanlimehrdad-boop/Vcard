import React from 'react';
import {
  Contact,
  CreditCard,
  Home,
  LogOut,
  MapPin,
  Moon,
  PlusCircle,
  Sun,
  UserCheck,
} from 'lucide-react';
import type { UserProfile } from '../types';
import type { AppTheme } from '../lib/storage';
import { getPlanConfig } from '../lib/plans';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  theme: AppTheme;
  onToggleTheme: () => void;
  userProfile: UserProfile | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  onNavigate,
  theme,
  onToggleTheme,
  userProfile,
  onOpenAuth,
  onSignOut,
}) => {
  const handleAnchorOrRoute = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const userLabel =
    userProfile?.displayName ||
    userProfile?.phoneNumber ||
    userProfile?.email?.split('@')[0] ||
    'حساب من';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-stone-200/80 dark:border-zinc-800 bg-stone-50/95 dark:bg-zinc-950/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-16 flex items-center justify-between gap-2 md:gap-4 lg:gap-6">
          {/* Zone 1: Brand wordmark */}
          <a
            href="/"
            onClick={(e) => handleAnchorOrRoute(e, '/')}
            className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50 whitespace-nowrap shrink-0"
          >
            کارت‌نگار
          </a>

          {/* Zone 2: Clean single-line navigation links (Tablet md & Desktop lg/xl) */}
          <nav className="hidden md:flex items-center gap-3 lg:gap-5 xl:gap-6 text-xs lg:text-sm font-medium text-slate-600 dark:text-zinc-300">
            <a
              href="/"
              onClick={(e) => handleAnchorOrRoute(e, '/')}
              className={`whitespace-nowrap shrink-0 hover:text-teal-700 dark:hover:text-teal-400 transition-colors ${
                currentPath === '/' ? 'text-slate-900 dark:text-white font-semibold' : ''
              }`}
            >
              خانه
            </a>
            <a
              href="/#templates"
              onClick={(e) => {
                e.preventDefault();
                if (currentPath !== '/') {
                  onNavigate('/');
                  setTimeout(() => {
                    document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' });
                  }, 80);
                } else {
                  document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="whitespace-nowrap shrink-0 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
            >
              <span className="xl:hidden">قالب‌ها</span>
              <span className="hidden xl:inline">گالری قالب‌ها</span>
            </a>
            <a
              href="/nearby"
              onClick={(e) => handleAnchorOrRoute(e, '/nearby')}
              className={`whitespace-nowrap shrink-0 hover:text-teal-700 dark:hover:text-teal-400 transition-colors ${
                currentPath === '/nearby' ? 'text-teal-700 dark:text-teal-400 font-bold' : ''
              }`}
            >
              <span className="xl:hidden">نزدیک من</span>
              <span className="hidden xl:inline">جستجوی کارت‌های نزدیک من</span>
            </a>
            <a
              href="/#my-cards"
              onClick={(e) => {
                e.preventDefault();
                if (currentPath !== '/') {
                  onNavigate('/');
                  setTimeout(() => {
                    document.getElementById('my-cards')?.scrollIntoView({ behavior: 'smooth' });
                  }, 80);
                } else {
                  document.getElementById('my-cards')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="whitespace-nowrap shrink-0 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
            >
              کارت‌های من
            </a>
            <a
              href="/pricing"
              onClick={(e) => handleAnchorOrRoute(e, '/pricing')}
              className={`whitespace-nowrap shrink-0 hover:text-teal-700 dark:hover:text-teal-400 transition-colors ${
                currentPath === '/pricing' ? 'text-slate-900 dark:text-white font-semibold' : ''
              }`}
            >
              تعرفه‌ها
            </a>
          </nav>

          {/* Zone 3: Theme, Auth & Primary CTA */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تیره'}
              title={theme === 'dark' ? 'حالت روشن' : 'حالت تیره'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 flex items-center justify-center hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {userProfile ? (
              <div className="flex items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={() => onNavigate('/pricing')}
                  title={`پلن ${getPlanConfig(userProfile.plan).nameFa}`}
                  className="px-2 sm:px-3 py-2 min-h-[38px] sm:min-h-[40px] rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 hover:bg-stone-100 dark:hover:bg-zinc-800"
                >
                  <UserCheck className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                  <span className="max-w-[54px] sm:max-w-[84px] lg:max-w-[110px] truncate">{userLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  title="خروج از حساب"
                  aria-label="خروج از حساب"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 flex items-center justify-center hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-2.5 lg:px-3.5 py-2 min-h-[38px] sm:min-h-[40px] rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                <span className="hidden lg:inline">ورود / ثبت‌نام</span>
                <span className="lg:hidden">ورود</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('/create')}
              className="px-2.5 sm:px-3.5 lg:px-4 py-2 min-h-[38px] sm:min-h-[40px] rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs lg:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <span className="hidden lg:inline">ساخت کارت رایگان</span>
              <span className="lg:hidden">ساخت کارت</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Thumb-zone navigation across all phones) */}
      <nav
        aria-label="منوی سریع موبایل"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-t border-stone-200 dark:border-zinc-800 grid grid-cols-5 items-center px-0.5"
      >
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] sm:text-[11px] whitespace-nowrap transition-colors ${
            currentPath === '/'
              ? 'text-teal-700 dark:text-teal-400 font-bold'
              : 'text-slate-600 dark:text-zinc-400 font-medium'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>خانه</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (currentPath !== '/') {
              onNavigate('/');
              setTimeout(() => {
                document.getElementById('my-cards')?.scrollIntoView({ behavior: 'smooth' });
              }, 90);
            } else {
              document.getElementById('my-cards')?.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className="h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] sm:text-[11px] whitespace-nowrap text-slate-700 dark:text-zinc-300 font-semibold hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
        >
          <Contact className="w-5 h-5" />
          <span>کارت‌های من</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/nearby')}
          className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] sm:text-[11px] whitespace-nowrap transition-colors ${
            currentPath === '/nearby'
              ? 'text-teal-700 dark:text-teal-400 font-bold'
              : 'text-slate-600 dark:text-zinc-400 font-medium'
          }`}
        >
          <MapPin className="w-5 h-5" />
          <span>نزدیک من</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/create')}
          className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] sm:text-[11px] whitespace-nowrap transition-colors ${
            currentPath === '/create' || currentPath.startsWith('/edit')
              ? 'text-teal-700 dark:text-teal-400 font-bold'
              : 'text-slate-600 dark:text-zinc-400 font-medium'
          }`}
        >
          <PlusCircle className="w-5 h-5" />
          <span>ساخت کارت</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/pricing')}
          className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] sm:text-[11px] whitespace-nowrap transition-colors ${
            currentPath === '/pricing'
              ? 'text-teal-700 dark:text-teal-400 font-bold'
              : 'text-slate-600 dark:text-zinc-400 font-medium'
          }`}
        >
          <CreditCard className="w-5 h-5" />
          <span>تعرفه‌ها</span>
        </button>
      </nav>
    </>
  );
};

