import React, { useState } from 'react';
import {
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  Pencil,
  Printer,
  Trash2,
} from 'lucide-react';
import type { BusinessCard, CardStats, UserProfile } from '../types';
import { resolveTemplateConfig } from '../templates/registry';
import { canCreateAnotherCard, getPlanConfig } from '../lib/plans';
import { copyToClipboard, getPublicCardUrl } from '../lib/share';
import { toPersianDigits } from '../lib/slug';

interface MyCardsSectionProps {
  cards: BusinessCard[];
  userProfile: UserProfile | null;
  cardStatsMap: Record<string, CardStats>;
  variant?: 'section' | 'hero';
  onOpenCard: (slug: string) => void;
  onOpenPrint: (card: BusinessCard) => void;
  onEditCard: (cardId: string) => void;
  onDeleteCard: (cardId: string) => void;
  onCreateNew: () => void;
  onOpenAuth: () => void;
  onOpenPricing: () => void;
}

export const MyCardsSection: React.FC<MyCardsSectionProps> = ({
  cards,
  userProfile,
  cardStatsMap,
  variant = 'section',
  onOpenCard,
  onOpenPrint,
  onEditCard,
  onDeleteCard,
  onCreateNew,
  onOpenAuth,
  onOpenPricing,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const plan = getPlanConfig(userProfile?.plan);
  const canAddMore = canCreateAnotherCard(userProfile?.plan, cards.length);
  const isHero = variant === 'hero';

  const handleCopy = async (card: BusinessCard) => {
    const ok = await copyToClipboard(getPublicCardUrl(card));
    if (ok) {
      setCopiedId(card.id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  return (
    <section
      id="my-cards"
      className={
        isHero
          ? 'scroll-mt-20 p-4 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900/80 border border-stone-200 dark:border-zinc-800 space-y-4'
          : 'scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 py-12'
      }
    >
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isHero ? 'pb-3 border-b border-stone-100 dark:border-zinc-800' : 'mb-6 gap-4'
        }`}
      >
        <div className="min-w-0">
          <h2
            className={
              isHero
                ? 'text-lg sm:text-xl font-extrabold text-slate-900 dark:text-zinc-50'
                : 'text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-zinc-50'
            }
          >
            کارت‌های ساخته‌شده شما
          </h2>
          {userProfile ? (
            <div className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1 flex flex-wrap items-center gap-2">
              <span>پلن فعلی: {plan.nameFa}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums-fa">
                {toPersianDigits(cards.length)} از{' '}
                {plan.maxCards === null ? 'نامحدود' : toPersianDigits(plan.maxCards)} کارت
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenPricing}
                className="text-teal-700 dark:text-teal-400 font-semibold hover:underline"
              >
                مدیریت و ارتقای پلن
              </button>
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1">
              برای ذخیره ابری کارت‌ها، آپلود لوگو و آمار بازدید،{' '}
              <button
                type="button"
                onClick={onOpenAuth}
                className="text-teal-700 dark:text-teal-400 font-semibold hover:underline"
              >
                وارد حساب کاربری شوید
              </button>
              .
            </p>
          )}
        </div>

        {canAddMore ? (
          <button
            type="button"
            onClick={onCreateNew}
            className="px-4 py-2.5 min-h-[42px] rounded-xl border border-stone-300 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 text-xs font-semibold whitespace-nowrap shrink-0 self-start sm:self-auto transition-colors"
          >
            ساخت کارت جدید
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenPricing}
            className="px-4 py-2.5 min-h-[42px] rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 self-start sm:self-auto transition-colors"
          >
            ارتقای پلن برای ساخت کارت بیشتر
          </button>
        )}
      </div>

      {cards.length === 0 ? (
        <div
          className={`${
            isHero ? 'p-5 sm:p-6' : 'p-8'
          } rounded-2xl border border-dashed border-stone-300 dark:border-zinc-700 bg-stone-50/70 dark:bg-zinc-900/50 text-center space-y-3`}
        >
          <p className="text-sm font-bold text-slate-800 dark:text-zinc-200">
            هنوز کارت ویزیتی نساخته‌اید.
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
            با انتخاب یکی از قالب‌های آماده یا زدن دکمه زیر، در چند دقیقه اولین کارت خود را بسازید تا همین‌جا نمایش داده شود.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            ساخت اولین کارت رایگان
          </button>
        </div>
      ) : (
        <div
          className={
            isHero
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5 lg:max-h-[460px] lg:overflow-y-auto lg:pl-1'
              : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'
          }
        >
          {cards.map((card) => {
            const tplName = resolveTemplateConfig(card.templateId).nameFa;
            const stats = cardStatsMap[card.id];

            return (
              <div
                key={card.id}
                className={`${
                  isHero
                    ? 'p-4 rounded-2xl bg-stone-50/80 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800'
                    : 'p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800'
                } flex flex-col justify-between gap-3.5`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-900 dark:text-zinc-100 truncate">
                        {card.fullName}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5 truncate">
                        {card.jobTitle}
                        {card.companyName ? ` · ${card.companyName}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-2">
                    <span>قالب {tplName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate" dir="ltr">
                      /c/{card.slug}
                    </span>
                  </div>

                  {userProfile && stats && (
                    <div className="pt-2 border-t border-stone-100 dark:border-zinc-800 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-zinc-400">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <BarChart3 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                          آمار کارت
                        </span>
                        <span className="tabular-nums-fa font-bold text-slate-900 dark:text-zinc-100">
                          {toPersianDigits(stats.totalViews)} بازدید
                        </span>
                      </div>

                      {plan.allowDetailedStats ? (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] text-center text-slate-600 dark:text-zinc-400 pt-1">
                          <div className="p-1.5 rounded-lg bg-stone-50 dark:bg-zinc-800/70">
                            <span className="block font-bold text-slate-900 dark:text-zinc-100 tabular-nums-fa">
                              {toPersianDigits(stats.totalCalls)}
                            </span>
                            <span>تماس</span>
                          </div>
                          <div className="p-1.5 rounded-lg bg-stone-50 dark:bg-zinc-800/70">
                            <span className="block font-bold text-slate-900 dark:text-zinc-100 tabular-nums-fa">
                              {toPersianDigits(stats.totalVCardDownloads)}
                            </span>
                            <span>مخاطب</span>
                          </div>
                          <div className="p-1.5 rounded-lg bg-stone-50 dark:bg-zinc-800/70">
                            <span className="block font-bold text-slate-900 dark:text-zinc-100 tabular-nums-fa">
                              {toPersianDigits(stats.totalMapClicks)}
                            </span>
                            <span>مسیر</span>
                          </div>
                          <div className="p-1.5 rounded-lg bg-stone-50 dark:bg-zinc-800/70">
                            <span className="block font-bold text-slate-900 dark:text-zinc-100 tabular-nums-fa">
                              {toPersianDigits(stats.totalShares)}
                            </span>
                            <span>اشتراک</span>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={onOpenPricing}
                          className="text-[11px] text-teal-700 dark:text-teal-400 hover:underline"
                        >
                          آمار کامل کلیک‌ها با ارتقای پلن
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-stone-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenCard(card.slug)}
                    className="px-3 py-2 min-h-[40px] rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    مشاهده کارت
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenPrint(card)}
                      title="نسخه چاپ و QR"
                      aria-label="نسخه چاپ و QR"
                      className="w-9 h-9 rounded-lg border border-stone-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors"
                    >
                      <Printer className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(card)}
                      title="کپی لینک"
                      aria-label="کپی لینک کارت"
                      className="w-9 h-9 rounded-lg border border-stone-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors"
                    >
                      {copiedId === card.id ? (
                        <Check className="w-4 h-4 text-teal-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditCard(card.id)}
                      title="ویرایش کارت"
                      aria-label="ویرایش کارت"
                      className="w-9 h-9 rounded-lg border border-stone-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteCard(card.id)}
                      title="حذف کارت"
                      aria-label="حذف کارت"
                      className="w-9 h-9 rounded-lg border border-stone-200 dark:border-zinc-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
