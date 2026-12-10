import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'خطای غیرمنتظره رخ داد.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyMsg = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage) as { error?: string };
        if (parsed?.error) {
          friendlyMsg = parsed.error.includes('permission')
            ? 'دسترسی لازم برای انجام این عملیات تایید نشد. لطفاً مطمئن شوید با حساب مالک کارت وارد شده‌اید.'
            : parsed.error;
        }
      } catch {
        // Keep plain message
      }

      return (
        <div
          dir="rtl"
          className="min-h-screen flex items-center justify-center p-6 bg-stone-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100"
        >
          <div className="max-w-md w-full p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-4 text-center">
            <h1 className="text-lg font-extrabold">خطا در بارگذاری یا دسترسی</h1>
            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed break-words">
              {friendlyMsg}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 min-h-[42px] rounded-xl bg-teal-700 text-white text-xs font-bold"
            >
              بارگذاری مجدد صفحه
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
