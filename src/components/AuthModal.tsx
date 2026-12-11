import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Lock, Mail, ShieldCheck, X } from 'lucide-react';
import {
  ensureUserProfile,
  mapFirebaseAuthError,
  normalizeIranPhone,
  registerWithEmail,
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogle,
} from '../lib/firebaseAuth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (user: User) => void;
  reasonMessage?: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthenticated,
  reasonMessage,
}) => {
  const [emailMode, setEmailMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [optionalPhone, setOptionalPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setError(null);
      setInfo(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      const user =
        emailMode === 'login'
          ? await signInWithEmail(email, password)
          : await registerWithEmail(email, password, displayName);
      if (emailMode === 'register' && optionalPhone.trim()) {
        await ensureUserProfile(user, {
          phoneNumber: normalizeIranPhone(optionalPhone),
        });
      }
      onAuthenticated(user);
      onClose();
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setError('لطفاً ابتدا نشانی ایمیل خود را وارد کنید.');
      return;
    }
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await sendPasswordReset(email);
      setInfo('لینک بازیابی رمز عبور به ایمیل شما ارسال شد.');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      const user = await signInWithGoogle();
      onAuthenticated(user);
      onClose();
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="ورود یا ثبت‌نام در کارت‌نگار"
    >
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 p-5 sm:p-6 space-y-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-zinc-50">
              ورود یا ساخت حساب کاربری
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
              {reasonMessage ||
                'برای ذخیره دائمی کارت‌ها، آپلود تصاویر و دسترسی به آمار بازدید وارد شوید.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="w-9 h-9 rounded-xl border border-stone-200 dark:border-zinc-700 flex items-center justify-center text-slate-500 hover:bg-stone-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Login / Register Toggle */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-stone-100 dark:bg-zinc-800">
          <button
            type="button"
            onClick={() => {
              setEmailMode('login');
              setError(null);
              setInfo(null);
            }}
            className={`px-3 py-2.5 min-h-[40px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
              emailMode === 'login'
                ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            ورود به حساب
          </button>
          <button
            type="button"
            onClick={() => {
              setEmailMode('register');
              setError(null);
              setInfo(null);
            }}
            className={`px-3 py-2.5 min-h-[40px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
              emailMode === 'register'
                ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            ثبت‌نام جدید
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs leading-relaxed">
            {error}
          </div>
        )}

        {info && (
          <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200 text-xs leading-relaxed">
            {info}
          </div>
        )}

        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          {emailMode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  نام و نام خانوادگی
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="مثلاً سارا محمدی"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  شماره موبایل (اختیاری)
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={optionalPhone}
                  onChange={(e) => setOptionalPhone(e.target.value)}
                  placeholder="09123456789"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-left text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              ایمیل
            </label>
            <input
              type="email"
              dir="ltr"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-left text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                رمز عبور
              </label>
              {emailMode === 'login' && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[11px] text-slate-500 hover:text-teal-700 dark:hover:text-teal-400"
                >
                  فراموشی رمز عبور
                </button>
              )}
            </div>
            <input
              type="password"
              dir="ltr"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-left text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full px-4 py-3 min-h-[46px] rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            {busy
              ? 'در حال ارتباط...'
              : emailMode === 'login'
              ? 'ورود به حساب'
              : 'ساخت حساب کاربری'}
          </button>
        </form>

        {/* Divider + Google Popup */}
        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-stone-200 dark:border-zinc-800" />
          <span className="mx-3 text-[11px] text-slate-400">یا</span>
          <div className="flex-grow border-t border-stone-200 dark:border-zinc-800" />
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleGoogle}
          className="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-800 hover:bg-stone-100 dark:hover:bg-zinc-700 text-xs font-bold text-slate-800 dark:text-zinc-100 inline-flex items-center justify-center gap-2 transition-colors"
        >
          <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          ورود سریع با حساب گوگل
        </button>
      </div>
    </div>
  );
};
