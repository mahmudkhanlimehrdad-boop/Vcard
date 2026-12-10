import React, { useState } from 'react';
import { Palette, QrCode, RefreshCw, RotateCcw } from 'lucide-react';
import type {
  BusinessCard,
  CardAppearance,
  CardFontId,
  CardRadiusId,
  PlanId,
  QrConfig,
} from '../types';
import {
  ACCENT_PRESETS,
  FONT_OPTIONS,
  RADIUS_OPTIONS,
  resolveTemplateConfig,
} from '../templates/registry';
import { generateSlugFromName, sanitizeSlug } from '../lib/slug';
import { QrStudio } from './QrStudio';

interface WizardStep4Props {
  draft: BusinessCard;
  userPlan?: PlanId;
  onChangeAppearance: (patch: Partial<CardAppearance>) => void;
  onResetAppearance: () => void;
  onChangeSlug: (slug: string) => void;
  onChangeQr: (qr: QrConfig) => void;
  onUploadLogo: (dataUrl: string) => void;
  onOpenPrint: () => void;
  onOpenPricing?: () => void;
  slugError: string | null;
}

export const WizardStep4: React.FC<WizardStep4Props> = ({
  draft,
  userPlan = 'free',
  onChangeAppearance,
  onResetAppearance,
  onChangeSlug,
  onChangeQr,
  onUploadLogo,
  onOpenPrint,
  onOpenPricing,
  slugError,
}) => {
  const [activeTab, setActiveTab] = useState<'appearance' | 'qr'>('appearance');
  const tpl = resolveTemplateConfig(draft.templateId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
            ظاهر کارت، کد QR و انتشار
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            قالب فعال: «{tpl.nameFa}»
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-100 dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700">
          <button
            type="button"
            onClick={() => setActiveTab('appearance')}
            className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              activeTab === 'appearance'
                ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            ظاهر و آدرس
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('qr')}
            className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              activeTab === 'qr'
                ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            کد QR و چاپ
          </button>
        </div>
      </div>

      {activeTab === 'qr' ? (
        <QrStudio
          card={draft}
          userPlan={userPlan}
          onChangeQr={onChangeQr}
          onSyncAppearance={onChangeAppearance}
          onUploadLogo={onUploadLogo}
          onOpenPrint={onOpenPrint}
          onOpenPricing={onOpenPricing}
        />
      ) : (
        <div className="space-y-7">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              تغییرات مستقیماً روی متغیرهای قالب اعمال می‌شوند.
            </p>

            <button
              type="button"
              onClick={onResetAppearance}
              className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-700 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              پیش‌فرض قالب
            </button>
          </div>

      {/* Accent & Surface Colors */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2">
            رنگ تاکیدی (دکمه‌ها و خطوط اصلی)
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            {ACCENT_PRESETS.map((preset) => {
              const selected =
                draft.appearance.accentColor.toLowerCase() === preset.value.toLowerCase();
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => onChangeAppearance({ accentColor: preset.value })}
                  title={preset.labelFa}
                  aria-label={preset.labelFa}
                  className={`w-9 h-9 rounded-xl border-2 transition-transform ${
                    selected
                      ? 'border-slate-900 dark:border-white scale-110'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: preset.value }}
                />
              );
            })}

            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium cursor-pointer">
              <span>رنگ دلخواه</span>
              <input
                type="color"
                value={draft.appearance.accentColor || '#0f766e'}
                onChange={(e) => onChangeAppearance({ accentColor: e.target.value })}
                className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
          </div>
        </div>

        {(tpl.category === 'classic' || tpl.category === 'neumorphic') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                رنگ پس‌زمینه کارت
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={
                    draft.appearance.surfaceColor?.startsWith('#')
                      ? draft.appearance.surfaceColor
                      : '#ffffff'
                  }
                  onChange={(e) => onChangeAppearance({ surfaceColor: e.target.value })}
                  className="w-10 h-10 rounded-xl border border-stone-300 dark:border-zinc-700 cursor-pointer"
                />
                <span className="text-xs text-slate-500 dark:text-zinc-400" dir="ltr">
                  {draft.appearance.surfaceColor || 'پیش‌فرض'}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                رنگ متن اصلی
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={
                    draft.appearance.textColor?.startsWith('#')
                      ? draft.appearance.textColor
                      : '#0f172a'
                  }
                  onChange={(e) => onChangeAppearance({ textColor: e.target.value })}
                  className="w-10 h-10 rounded-xl border border-stone-300 dark:border-zinc-700 cursor-pointer"
                />
                <span className="text-xs text-slate-500 dark:text-zinc-400" dir="ltr">
                  {draft.appearance.textColor || 'پیش‌فرض'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Font Selection */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2">
          فونت کارت ویزیت
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {FONT_OPTIONS.map((font) => {
            const active = draft.appearance.font === font.id;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() => onChangeAppearance({ font: font.id as CardFontId })}
                className={`p-3 rounded-xl border text-right transition-colors ${
                  active
                    ? 'border-teal-700 bg-teal-50/70 dark:bg-teal-950/35 dark:border-teal-500'
                    : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-stone-300'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                  {font.labelFa}
                </div>
                <div
                  className="text-sm text-slate-600 dark:text-zinc-400 mt-1"
                  style={{ fontFamily: font.cssValue }}
                >
                  {font.sampleFa}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Radius Selection */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2">
          انحنای گوشه‌های کارت
        </label>
        <div className="flex flex-wrap gap-2">
          {RADIUS_OPTIONS.map((rad) => {
            const active = draft.appearance.radius === rad.id;
            return (
              <button
                key={rad.id}
                type="button"
                onClick={() => onChangeAppearance({ radius: rad.id as CardRadiusId })}
                className={`px-3.5 py-2 min-h-[40px] rounded-xl border text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'border-teal-700 bg-teal-700 text-white dark:bg-teal-600'
                    : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 hover:border-stone-300'
                }`}
              >
                {rad.labelFa}
              </button>
            );
          })}
        </div>
      </div>

      {/* Public Slug */}
      <div className="pt-4 border-t border-stone-200 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
            آدرس اختصاصی صفحه عمومی کارت <span className="text-rose-600">*</span>
          </label>
          <button
            type="button"
            onClick={() =>
              onChangeSlug(generateSlugFromName(draft.fullName || draft.companyName))
            }
            className="text-xs text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            ساخت خودکار از نام
          </button>
        </div>

        <div className="flex items-center rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 overflow-hidden" dir="ltr">
          <span className="px-3 py-2.5 text-xs text-slate-500 dark:text-zinc-400 bg-stone-100 dark:bg-zinc-800 border-r border-stone-200 dark:border-zinc-700 select-none">
            /c/
          </span>
          <input
            type="text"
            value={draft.slug}
            onChange={(e) => onChangeSlug(sanitizeSlug(e.target.value))}
            placeholder="my-business-card"
            className="flex-1 px-3 py-2.5 text-sm bg-transparent text-slate-900 dark:text-zinc-100 focus:outline-none"
          />
        </div>
        {slugError ? (
          <p className="text-xs text-rose-600 mt-1.5">{slugError}</p>
        ) : (
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1.5">
            مشتریان شما از طریق این نشانی به کارت دسترسی خواهند داشت.
          </p>
        )}
      </div>
        </div>
      )}
    </div>
  );
};
