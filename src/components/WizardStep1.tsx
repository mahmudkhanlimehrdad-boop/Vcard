import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, Lock, RotateCcw, Sparkles } from 'lucide-react';
import type {
  BusinessCard,
  CardAppearance,
  CardFontId,
  CardRadiusId,
  GuildType,
  PlanId,
  TemplateCategory,
  TemplateId,
} from '../types';
import {
  ACCENT_PRESETS,
  FONT_OPTIONS,
  GUILD_PRESETS,
  RADIUS_OPTIONS,
  resolveTemplateConfig,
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
  onChangeAppearance: (patch: Partial<CardAppearance>) => void;
  onResetAppearance: () => void;
}

export const WizardStep1: React.FC<WizardStep1Props> = ({
  draft,
  userPlan = 'free',
  onSelectGuild,
  onSelectTemplate,
  onFillGuildSample,
  onChangeAppearance,
  onResetAppearance,
}) => {
  const [category, setCategory] = useState<TemplateCategory>('all');
  const [guildDrawerOpen, setGuildDrawerOpen] = useState(false);
  const [fontDrawerOpen, setFontDrawerOpen] = useState(false);

  const activeGuild = useMemo(
    () => GUILD_PRESETS.find((g) => g.id === draft.guild) ?? GUILD_PRESETS[0],
    [draft.guild]
  );

  const activeFont = useMemo(
    () => FONT_OPTIONS.find((f) => f.id === draft.appearance.font) ?? FONT_OPTIONS[0],
    [draft.appearance.font]
  );

  const activeTemplate = useMemo(
    () => resolveTemplateConfig(draft.templateId),
    [draft.templateId]
  );

  const filteredTemplates = useMemo(() => {
    if (category === 'all') return TEMPLATE_LIST;
    return TEMPLATE_LIST.filter((t) => t.category === category);
  }, [category]);

  return (
    <div className="space-y-8">
      {/* 1. Collapsible Guild Selection Drawer */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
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
            className="px-3 py-1.5 min-h-[38px] rounded-lg border border-teal-600/30 text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            پر کردن با نمونه این صنف
          </button>
        </div>

        {/* Drawer Trigger */}
        <button
          type="button"
          aria-expanded={guildDrawerOpen}
          onClick={() => setGuildDrawerOpen((v) => !v)}
          className={`w-full p-3.5 min-h-[56px] rounded-xl border text-right flex items-center justify-between gap-3 transition-colors ${
            guildDrawerOpen
              ? 'border-teal-700 bg-teal-50/70 dark:bg-teal-950/35 dark:border-teal-500'
              : 'border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-teal-600 dark:hover:border-teal-500'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-teal-700 text-white dark:bg-teal-600 flex items-center justify-center shrink-0">
              <GuildIcon guild={activeGuild.id} className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <span className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">
                {activeGuild.nameFa}
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                {activeGuild.shortDescFa}
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 whitespace-nowrap shrink-0">
            <span>{guildDrawerOpen ? 'بستن فهرست' : 'تغییر صنف'}</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                guildDrawerOpen ? 'rotate-180' : ''
              }`}
            />
          </span>
        </button>

        {/* Collapsible Guild Grid */}
        {guildDrawerOpen && (
          <div className="p-3 rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/60">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {GUILD_PRESETS.map((guild) => {
                const active = draft.guild === guild.id;
                return (
                  <button
                    key={guild.id}
                    type="button"
                    onClick={() => {
                      onSelectGuild(guild.id);
                      setGuildDrawerOpen(false);
                    }}
                    className={`p-2.5 rounded-xl border text-right transition-colors flex items-center gap-2 min-h-[48px] ${
                      active
                        ? 'border-teal-700 bg-teal-50/90 dark:bg-teal-950/50 dark:border-teal-500 text-slate-900 dark:text-white'
                        : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 hover:border-stone-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-teal-700 text-white dark:bg-teal-600'
                          : 'bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                      }`}
                    >
                      <GuildIcon guild={guild.id} className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-semibold truncate">
                      {guild.nameFa}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Template Selection */}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pl-1">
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

      {/* 3. Post-Template Customization: Accent Color, Collapsible Font Drawer, Corner Radius */}
      <div className="pt-6 border-t border-stone-200 dark:border-zinc-800 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
              ۳. رنگ، فونت و گوشه‌های قالب ({activeTemplate.nameFa})
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              پس از انتخاب قالب، رنگ تاکیدی، فونت و انحنای گوشه‌ها را دلخواه تنظیم کنید.
            </p>
          </div>

          <button
            type="button"
            onClick={onResetAppearance}
            className="px-3 py-1.5 min-h-[38px] rounded-lg border border-stone-200 dark:border-zinc-700 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            پیش‌فرض قالب
          </button>
        </div>

        {/* Accent & Classic/Neu Surface Colors */}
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

              <label className="inline-flex items-center gap-2 px-3 py-1.5 min-h-[40px] rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium cursor-pointer">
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

          {(activeTemplate.category === 'classic' ||
            activeTemplate.category === 'neumorphic') && (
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

        {/* Collapsible Font Selection Drawer */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
            فونت کارت ویزیت
          </label>

          <button
            type="button"
            aria-expanded={fontDrawerOpen}
            onClick={() => setFontDrawerOpen((v) => !v)}
            className={`w-full p-3.5 min-h-[54px] rounded-xl border text-right flex items-center justify-between gap-3 transition-colors ${
              fontDrawerOpen
                ? 'border-teal-700 bg-teal-50/70 dark:bg-teal-950/35 dark:border-teal-500'
                : 'border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-teal-600 dark:hover:border-teal-500'
            }`}
          >
            <div className="min-w-0">
              <span className="block text-xs font-bold text-slate-900 dark:text-zinc-100">
                {activeFont.labelFa}
              </span>
              <span
                className="block text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5"
                style={{ fontFamily: activeFont.cssValue }}
              >
                {activeFont.sampleFa}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 whitespace-nowrap shrink-0">
              <span>{fontDrawerOpen ? 'بستن فونت‌ها' : 'انتخاب فونت'}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  fontDrawerOpen ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          {fontDrawerOpen && (
            <div className="p-3 rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/60 max-h-[320px] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FONT_OPTIONS.map((font) => {
                  const active = draft.appearance.font === font.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => {
                        onChangeAppearance({ font: font.id as CardFontId });
                        setFontDrawerOpen(false);
                      }}
                      className={`p-3 rounded-xl border text-right transition-colors min-h-[56px] ${
                        active
                          ? 'border-teal-700 bg-teal-50/90 dark:bg-teal-950/50 dark:border-teal-500'
                          : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-stone-300 dark:hover:border-zinc-700'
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
          )}
        </div>

        {/* Corner Radius Selection */}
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
                  className={`px-3.5 py-2 min-h-[44px] rounded-xl border text-xs font-semibold whitespace-nowrap transition-colors ${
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
      </div>
    </div>
  );
};
