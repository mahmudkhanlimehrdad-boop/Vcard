import React from 'react';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-stone-200 dark:border-zinc-800 bg-stone-100/70 dark:bg-zinc-900/50 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-sm text-slate-600 dark:text-zinc-400">
        <div>
          <p className="font-bold text-slate-900 dark:text-zinc-100">کارت‌نگار</p>
          <p className="text-xs mt-1">
            ساخت کارت ویزیت الکترونیکی فارسی برای اصناف، پزشکان، وکلا، فروشگاه‌ها و فریلنسرها
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs">
          <button
            type="button"
            onClick={() => {
              onNavigate('/');
              setTimeout(() => {
                document.getElementById('my-cards')?.scrollIntoView({ behavior: 'smooth' });
              }, 90);
            }}
            className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap"
          >
            کارت‌های من
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/create')}
            className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap"
          >
            ساخت کارت رایگان
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/nearby')}
            className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap"
          >
            جستجوی کارت‌های نزدیک من
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/pricing')}
            className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap"
          >
            تعرفه‌ها و پلن‌ها
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/c/shahrzad-restaurant')}
            className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap"
          >
            نمونه صفحه عمومی
          </button>
        </div>
      </div>
    </footer>
  );
};
