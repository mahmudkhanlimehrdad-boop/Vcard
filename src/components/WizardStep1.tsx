import React, { useMemo, useState } from 'react';
import { Check, Lock, Sparkles } from 'lucide-react';
import type {
  BusinessCard,
  GuildType,
  PlanId,
  TemplateCategory,
  TemplateId,
} from '../types';
import {
  GUILD_PRESETS,
  TEMPLATE_CATEGORIES,
  TEMPLATE_LIST,
} from '../templates/registry';
import { isTemplateAllowedOnPlan } from '../lib/plans';
import { GuildIcon } from './SocialIcon';

interface WizardStep1Props {
  draft: BusinessCard;
  userPlan?: PlanId;
  onSelectGuild: (guild: GuildType) => void;
  onSelectTemplate: (templateId: TemplateId) => void;
  onFillGuildSample: (guild: GuildType) => void;
}

export const WizardStep1: React.FC<WizardStep1Props> = ({
  draft,
  userPlan = 'free',
  onSelectGuild,
  onSelectTemplate,
  onFillGuildSample,
}) => {
  const [category, setCategory] = useState<TemplateCategory>('all');

  const filteredTemplates = useMemo(() => {
    if (category === 'all') return TEMPLATE_LIST;
    return TEMPLATE_LIST.filter((t) => t.category === category);
  }, [category]);

  return (
    <div className="space-y-8">
      {/* Guild Selection */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
              ۱. صنف یا حوزه فعالیت خود را انتخاب کنید
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              بر اساس صنف، می‌توانید قالب پیشنهادی و اطلاعات نمونه را نیز دریافت کنید.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onFillGuildSample(draft.guild)}
            className="px-3 py-1.5 rounded-lg border border-teal-600/30 text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            پر کردن با نمونه این صنف
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {GUILD_PRESETS.map((guild) => {
            const active = draft.guild === guild.id;
            return (
              <button
                key={guild.id}
                type="button"
                onClick={() => onSelectGuild(guild.id)}
                className={`p-3 rounded-xl border text-right transition-colors flex items-center gap-2.5 min-h-[52px] ${
                  active
                    ? 'border-teal-700 bg-teal-50/80 dark:bg-teal-950/40 dark:border-teal-500 text-slate-900 dark:text-white'
                    : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 hover:border-stone-300 dark:hover:border-zinc-700'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    active
                      ? 'bg-teal-700 text-white dark:bg-teal-600'
                      : 'bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  <GuildIcon guild={guild.id} className="w-4 h-4" />
                </span>
                <span className="text-xs sm:text-sm font-semibold truncate">
                  {guild.nameFa}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Template Selection */}
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100 mb-1">
          ۲. قالب کارت ویزیت را انتخاب کنید ({TEMPLATE_LIST.length} قالب)
        </h3>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mb-3">
          دسته‌بندی دلخواه را فیلتر کنید و نتیجه را هم‌زمان در پیش‌نمایش ببینید.
        </p>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border whitespace-nowrap transition-colors ${
                category === cat.id
                  ? 'bg-teal-700 border-teal-700 text-white dark:bg-teal-600'
                  : 'bg-stone-50 dark:bg-zinc-800 border-stone-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300'
              }`}
            >
              {cat.labelFa}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pl-1">
          {filteredTemplates.map((tpl) => {
            const active = draft.templateId === tpl.id;
            const isRecommended =
              GUILD_PRESETS.find((g) => g.id === draft.guild)?.recommendedTemplate ===
              tpl.id;

            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onSelectTemplate(tpl.id)}
                className={`p-3.5 rounded-xl border text-right transition-colors flex flex-col justify-between gap-2 ${
                  active
                    ? 'border-teal-700 bg-teal-50/70 dark:bg-teal-950/35 dark:border-teal-500'
                    : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-stone-300 dark:hover:border-zinc-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100">
                        {tpl.nameFa}
                      </span>
                      {isRecommended && (
                        <span className="text-[11px] font-medium text-teal-700 dark:text-teal-400">
                          · پیشنهادی
                        </span>
                      )}
                      {!isTemplateAllowedOnPlan(userPlan, tpl.id) && (
                        <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400 inline-flex items-center gap-0.5">
                          <Lock className="w-3 h-3" />
                          حرفه‌ای
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                      {tpl.subtitleFa}
                    </p>
                  </div>

                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                      active
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'border-stone-300 dark:border-zinc-700'
                    }`}
                  >
                    {active && <Check className="w-3 h-3" />}
                  </span>
                </div>

                {/* Color & style swatch indicator */}
                <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                  <span
                    className="w-4 h-4 rounded border border-black/15 shrink-0"
                    style={{ background: tpl.defaultVars['--bg'] }}
                  />
                  <span
                    className="w-4 h-4 rounded border border-black/15 shrink-0"
                    style={{ background: tpl.defaultVars['--ac'] }}
                  />
                  <span>{tpl.isDarkSurface ? 'تیره / رنگی' : 'روشن'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
