import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Contact,
  MapPin,
  Search,
  Share2,
  Smartphone,
} from 'lucide-react';
import type {
  BusinessCard,
  CardStats,
  GuildType,
  TemplateId,
  UserProfile,
} from '../types';
import { GUILD_PRESETS, resolveTemplateConfig, TEMPLATE_LIST } from '../templates/registry';
import { SAMPLE_B_NEARBY_CARDS } from '../lib/nearbySampleB';
import { formatRadiusLabelFa } from '../lib/geohash';
import { GuildIcon } from './SocialIcon';
import { TemplateGallery } from './TemplateGallery';
import { MyCardsSection } from './MyCardsSection';

interface HomePageProps {
  savedCards: BusinessCard[];
  userProfile: UserProfile | null;
  cardStatsMap: Record<string, CardStats>;
  onStartCreate: (options?: { guild?: GuildType; templateId?: TemplateId }) => void;
  onOpenCard: (slug: string) => void;
  onOpenPrint: (card: BusinessCard) => void;
  onEditCard: (cardId: string) => void;
  onDeleteCard: (cardId: string) => void;
  onOpenAuth: () => void;
  onOpenPricing: () => void;
  onOpenNearby: (radiusKm?: number) => void;
}

const SPOTLIGHT_RADII_KM = [0.05, 0.1, 0.5, 2, 10, 25] as const;

const SPOTLIGHT_SAMPLE_CARDS = [
  {
    seed: SAMPLE_B_NEARBY_CARDS[0],
    distanceFa: '۸۰ متر',
  },
  {
    seed: SAMPLE_B_NEARBY_CARDS[1],
    distanceFa: '۳۵۰ متر',
  },
  {
    seed: SAMPLE_B_NEARBY_CARDS[7],
    distanceFa: '۱٫۲ کیلومتر',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  savedCards,
  userProfile,
  cardStatsMap,
  onStartCreate,
  onOpenCard,
  onOpenPrint,
  onEditCard,
  onDeleteCard,
  onOpenAuth,
  onOpenPricing,
  onOpenNearby,
}) => {
  const [spotlightRadiusKm, setSpotlightRadiusKm] = useState<number>(0.5);

  return (
    <main>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Copy Column */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6">
            <p className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400">
              کارت ویزیت الکترونیکی ویژه اصناف و کسب‌وکارهای فارسی
            </p>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-zinc-50 leading-tight text-balance">
              کارت ویزیت حرفه‌ای، همیشه در دسترس مشتریان شما
            </h1>

            <p className="text-sm sm:text-lg text-slate-600 dark:text-zinc-300 leading-relaxed max-w-xl">
              اطلاعات تماس، شبکه‌های اجتماعی ایرانی و خارجی، لینک مسیریابی نشان و بلد، ساعات کاری و فایل ذخیره مخاطب (vCard) را در یک صفحه سبک و سریع برای موبایل بسازید.
            </p>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
              <button
                type="button"
                onClick={() => onStartCreate()}
                className="w-full sm:w-auto justify-center px-6 py-3.5 min-h-[48px] rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm sm:text-base font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors shadow-sm"
              >
                ساخت کارت رایگان
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenNearby()}
                className="flex-1 sm:flex-initial justify-center px-4 sm:px-5 py-3.5 min-h-[48px] rounded-xl border border-stone-300 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <MapPin className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                جستجوی کارت‌های نزدیک من
              </button>

              <a
                href="#templates"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-4 sm:px-5 py-3.5 min-h-[48px] rounded-xl border border-stone-300 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 text-xs sm:text-sm font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors"
              >
                مشاهده {TEMPLATE_LIST.length} قالب آماده
              </a>
            </div>

            {/* Clean metadata proof strip */}
            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                سازگار با موبایل
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Contact className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                ذخیره مستقیم در مخاطبین (vCard)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                لینک اختصاصی رایگان
              </span>
            </div>
          </div>

          {/* User Created Cards Column (Swapped with Live Preview) */}
          <div className="lg:col-span-6">
            <MyCardsSection
              variant="hero"
              cards={savedCards}
              userProfile={userProfile}
              cardStatsMap={cardStatsMap}
              onOpenCard={onOpenCard}
              onOpenPrint={onOpenPrint}
              onEditCard={onEditCard}
              onDeleteCard={onDeleteCard}
              onCreateNew={() => onStartCreate()}
              onOpenAuth={onOpenAuth}
              onOpenPricing={onOpenPricing}
            />
          </div>
        </div>
      </section>

      {/* Prominent Nearby Search Spotlight Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-950 via-teal-900 to-slate-900 text-white p-5 sm:p-8 lg:p-10 shadow-xl border border-teal-800/60">
          {/* Concentric Architectural Radar Rings */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 600"
            className="pointer-events-none absolute -left-24 -top-24 w-[420px] sm:w-[540px] h-[420px] sm:h-[540px] text-teal-400/15"
            fill="none"
          >
            <circle cx="300" cy="300" r="85" stroke="currentColor" strokeWidth="1.25" strokeDasharray="6 6" />
            <circle cx="300" cy="300" r="160" stroke="currentColor" strokeWidth="1.25" />
            <circle cx="300" cy="300" r="235" stroke="currentColor" strokeWidth="1.25" strokeDasharray="10 6" />
            <circle cx="300" cy="300" r="295" stroke="currentColor" strokeWidth="1" />
          </svg>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* Right Column: Feature Spotlight Copy + Quick Radius Selector */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-300">
                <Compass className="w-4 h-4 shrink-0" />
                رادار محلی اصناف و کسب‌وکارهای همسایه
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black leading-tight text-balance">
                جستجوی کارت‌های نزدیک من
              </h2>

              <p className="text-sm sm:text-base text-teal-100/90 leading-relaxed max-w-2xl">
                با تایپ دستی آدرس یا انتخاب مستقیم روی نقشه، نزدیک‌ترین کسب‌وکارهای معتبر را از شعاع <strong className="text-white">۵۰ متر</strong> تا <strong className="text-white">۲۵ کیلومتر</strong> پیدا کنید.
              </p>

              {/* Capabilities Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-teal-50">
                <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5 flex items-center gap-2">
                  <Search className="w-4 h-4 text-teal-300 shrink-0" />
                  <span>تایپ دستی محله و خیابان</span>
                </div>
                <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-teal-300 shrink-0" />
                  <span>انتخاب دقیق روی نقشه</span>
                </div>
              </div>

              {/* Interactive Radius Quick-Pick for Immediate Launch */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between gap-2 text-xs text-teal-200">
                  <span>شعاع جستجوی فوری (تنظیم ولومی کامل در صفحه رادار):</span>
                  <span className="font-extrabold text-white tabular-nums-fa">
                    {formatRadiusLabelFa(spotlightRadiusKm)}
                  </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {SPOTLIGHT_RADII_KM.map((radius) => {
                    const active = spotlightRadiusKm === radius;
                    return (
                      <button
                        key={radius}
                        type="button"
                        onClick={() => setSpotlightRadiusKm(radius)}
                        className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-bold tabular-nums-fa transition-all border ${
                          active
                            ? 'bg-white text-teal-950 border-white shadow-sm'
                            : 'bg-white/10 text-teal-100 border-white/15 hover:bg-white/20'
                        }`}
                      >
                        {formatRadiusLabelFa(radius)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenNearby(spotlightRadiusKm)}
                  className="w-full sm:w-auto justify-center px-5 sm:px-6 py-3.5 min-h-[48px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-base font-extrabold inline-flex items-center gap-2 text-center leading-snug transition-colors shadow-md"
                >
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>جستجوی کارت‌های نزدیک من ({formatRadiusLabelFa(spotlightRadiusKm)})</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenNearby()}
                  className="w-full sm:w-auto justify-center px-4 sm:px-5 py-3.5 min-h-[48px] rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 text-center leading-snug transition-colors"
                >
                  <MapPin className="w-4 h-4 text-teal-300 shrink-0" />
                  <span>تایپ مکان یا انتخاب روی نقشه</span>
                </button>
              </div>
            </div>

            {/* Left Column: Live Nearby Sample Radar List */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-slate-950/55 border border-white/15 p-4 sm:p-5 space-y-3 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                  <span className="text-xs sm:text-sm font-bold text-teal-200 inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
                    نمونه کارت‌های نزدیک اطراف
                  </span>
                  <span className="text-[11px] text-teal-300/90 tabular-nums-fa">
                    فاصله از ۵۰ متر
                  </span>
                </div>

                <div className="space-y-2.5">
                  {SPOTLIGHT_SAMPLE_CARDS.map(({ seed, distanceFa }) => (
                    <button
                      key={seed.id}
                      type="button"
                      onClick={() => onOpenCard(seed.slug)}
                      className="w-full text-right p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-white truncate">
                          {seed.fullName}
                        </p>
                        <p className="text-[11px] text-teal-200/85 truncate mt-0.5">
                          {seed.jobTitle} · {seed.address}
                        </p>
                      </div>
                      <span className="shrink-0 px-2.5 py-1 rounded-lg bg-teal-400/20 text-teal-200 text-[11px] font-bold tabular-nums-fa">
                        {distanceFa}
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenNearby(spotlightRadiusKm)}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/30 text-teal-100 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  باز کردن نقشه و تنظیم ولومی فاصله
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All Templates Gallery */}
      <TemplateGallery
        onSelectTemplate={(templateId) => onStartCreate({ templateId })}
        onPreviewSlug={onOpenCard}
      />

      {/* Guilds Quick-Start Strip (Placed below the 28-template gallery) */}
      <section
        id="guilds"
        className="border-t border-stone-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-zinc-50 text-balance">
              طراحی‌شده برای تمام اصناف و مشاغل ایران
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 mt-2">
              از میان اصناف متنوع کشور، حوزه کسب‌وکار خود را انتخاب کنید تا با قالب پیشنهادی و فیلدهای آماده وارد ویزارد ساخت کارت شوید.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {GUILD_PRESETS.map((guild) => (
              <button
                key={guild.id}
                type="button"
                onClick={() =>
                  onStartCreate({
                    guild: guild.id,
                    templateId: guild.recommendedTemplate,
                  })
                }
                className="group text-right p-4 sm:p-5 rounded-2xl bg-stone-50/80 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 hover:border-teal-600 dark:hover:border-teal-500 transition-colors flex items-start gap-3.5 sm:gap-4 min-h-[44px]"
              >
                <div className="w-11 h-11 rounded-xl bg-teal-700/10 dark:bg-teal-500/15 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <GuildIcon guild={guild.id} className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-zinc-100 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors truncate">
                      {guild.nameFa}
                    </h3>
                    <CheckCircle2 className="w-4 h-4 text-teal-700 dark:text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 leading-relaxed">
                    {guild.shortDescFa}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-500 mt-2">
                    قالب پیشنهادی: {resolveTemplateConfig(guild.recommendedTemplate).nameFa}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
