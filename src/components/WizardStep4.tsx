import React from 'react';
import { RefreshCw } from 'lucide-react';
import type { BusinessCard, CardAppearance, PlanId, QrConfig } from '../types';
import { resolveTemplateConfig } from '../templates/registry';
import { generateSlugFromName, sanitizeSlug } from '../lib/slug';
import { QrStudio } from './QrStudio';

interface WizardStep4Props {
  draft: BusinessCard;
  userPlan?: PlanId;
  onChangeAppearance: (patch: Partial<CardAppearance>) => void;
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
  onChangeSlug,
  onChangeQr,
  onUploadLogo,
  onOpenPrint,
  onOpenPricing,
  slugError,
}) => {
  const tpl = resolveTemplateConfig(draft.templateId);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
          آدرس اختصاصی، کد QR و انتشار
        </h3>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
          قالب فعال: «{tpl.nameFa}» · نشانی کارت و استایل کد QR را پیش از انتشار نهایی بررسی کنید.
        </p>
      </div>

      {/* Public Slug */}
      <div className="p-4 sm:p-5 rounded-2xl border border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/60">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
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

        <div
          className="flex items-center rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 overflow-hidden"
          dir="ltr"
        >
          <span className="px-3 py-2.5 text-xs text-slate-500 dark:text-zinc-400 bg-stone-100 dark:bg-zinc-800 border-r border-stone-200 dark:border-zinc-700 select-none">
            /c/
          </span>
          <input
            type="text"
            value={draft.slug}
            onChange={(e) => onChangeSlug(sanitizeSlug(e.target.value))}
            placeholder="my-business-card"
            className="min-w-0 flex-1 px-3 py-2.5 min-h-[44px] text-sm bg-transparent text-slate-900 dark:text-zinc-100 focus:outline-none"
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

      {/* QR Code Studio */}
      <div className="pt-2 border-t border-stone-200 dark:border-zinc-800">
        <QrStudio
          card={draft}
          userPlan={userPlan}
          onChangeQr={onChangeQr}
          onSyncAppearance={onChangeAppearance}
          onUploadLogo={onUploadLogo}
          onOpenPrint={onOpenPrint}
          onOpenPricing={onOpenPricing}
        />
      </div>
    </div>
  );
};
