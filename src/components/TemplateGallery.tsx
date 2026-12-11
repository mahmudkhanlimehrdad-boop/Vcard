import React, { useMemo, useState } from 'react';
import { ArrowUpLeft, Eye, Monitor, Smartphone } from 'lucide-react';
import type { TemplateCategory, TemplateId } from '../types';
import { TEMPLATE_CATEGORIES, TEMPLATE_LIST } from '../templates/registry';
import { DEMO_SHOWCASE_CARDS } from '../lib/seed';
import { CardRenderer } from './CardRenderer';

interface TemplateGalleryProps {
  onSelectTemplate: (templateId: TemplateId) => void;
  onPreviewSlug: (slug: string) => void;
}

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  onSelectTemplate,
  onPreviewSlug,
}) => {
  const [category, setCategory] = useState<TemplateCategory>('all');
  const [previewViewport, setPreviewViewport] = useState<'mobile' | 'desktop'>(
    'desktop'
  );

  const filteredTemplates = useMemo(() => {
    if (category === 'all') return TEMPLATE_LIST;
    return TEMPLATE_LIST.filter((tpl) => tpl.category === category);
  }, [category]);

  return (
    <section id="templates" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-zinc-50 text-balance">
            گالری {TEMPLATE_LIST.length} قالب کارت ویزیت
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 mt-2 max-w-2xl">
            تمامی قالب‌ها با ساختار یکپارچه و متغیرهای CSS طراحی شده‌اند. روی کارت‌های چرخان کلیک و روی کارت‌های سه‌بعدی موس را حرکت دهید.
          </p>
        </div>

        {/* Mobile / Desktop Preview Switch */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 self-start">
          <button
            type="button"
            onClick={() => setPreviewViewport('desktop')}
            className={`px-3 py-2 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              previewViewport === 'desktop'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            نمای دسکتاپ
          </button>
          <button
            type="button"
            onClick={() => setPreviewViewport('mobile')}
            className={`px-3 py-2 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              previewViewport === 'mobile'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            نمای موبایل
          </button>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div
        role="tablist"
        aria-label="دسته‌بندی قالب‌ها"
        className="flex flex-wrap items-center gap-1.5 mb-8"
      >
        {TEMPLATE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.id}
            onClick={() => setCategory(cat.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl border whitespace-nowrap shrink-0 transition-colors ${
              category === cat.id
                ? 'bg-teal-700 border-teal-700 text-white dark:bg-teal-600 dark:border-teal-600'
                : 'bg-white dark:bg-zinc-900 border-stone-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:border-stone-300'
            }`}
          >
            {cat.labelFa}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredTemplates.map((tpl) => {
          const sampleCard =
            DEMO_SHOWCASE_CARDS.find((c) => c.templateId === tpl.id) ??
            DEMO_SHOWCASE_CARDS[0];

          return (
            <article
              key={tpl.id}
              className="flex flex-col justify-between p-4 sm:p-6 rounded-2xl bg-white dark:bg-zinc-900/70 border border-stone-200 dark:border-zinc-800"
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                      {tpl.nameFa}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      <span>{tpl.subtitleFa}</span>
                      {tpl.supportsInteractiveHint && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-teal-700 dark:text-teal-400 font-medium">
                            {tpl.supportsInteractiveHint}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Live rendered template preview in Mobile or Desktop container */}
                <div className="py-3 flex justify-center">
                  <div
                    className={`w-full transition-all ${
                      previewViewport === 'mobile' ? 'max-w-[340px]' : 'max-w-[460px]'
                    }`}
                  >
                    <CardRenderer card={sampleCard} compact />
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectTemplate(tpl.id)}
                  className="flex-1 sm:flex-initial justify-center px-4 py-2.5 min-h-[44px] rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  انتخاب این قالب
                  <ArrowUpLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onPreviewSlug(sampleCard.slug)}
                  className="flex-1 sm:flex-initial justify-center px-3.5 py-2.5 min-h-[44px] rounded-xl border border-stone-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  پیش‌نمایش صفحه عمومی
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
