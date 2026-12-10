import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Contact, MapPin, Monitor, Share2, Smartphone } from 'lucide-react';
import type {
  BusinessCard,
  CardStats,
  GuildType,
  TemplateId,
  UserProfile,
} from '../types';
import { GUILD_PRESETS, resolveTemplateConfig, TEMPLATE_LIST } from '../templates/registry';
import { DEMO_SHOWCASE_CARDS } from '../lib/seed';
import { CardRenderer } from './CardRenderer';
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
  onOpenNearby: () => void;
}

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
  const [heroShowcaseIndex, setHeroShowcaseIndex] = useState(0);
  const [heroViewport, setHeroViewport] = useState<'desktop' | 'mobile'>('desktop');
  const heroSamples = [
    DEMO_SHOWCASE_CARDS.find((c) => c.templateId === 'glass') ?? DEMO_SHOWCASE_CARDS[0],
    DEMO_SHOWCASE_CARDS.find((c) => c.templateId === 'tilt-gold') ?? DEMO_SHOWCASE_CARDS[1],
    DEMO_SHOWCASE_CARDS.find((c) => c.templateId === 'holo') ?? DEMO_SHOWCASE_CARDS[2],
    DEMO_SHOWCASE_CARDS.find((c) => c.templateId === 'gameboy') ?? DEMO_SHOWCASE_CARDS[3],
  ];
  const activeHeroCard = heroSamples[heroShowcaseIndex] ?? heroSamples[0];
  const activeHeroTemplate = resolveTemplateConfig(activeHeroCard.templateId);

  return (
    <main>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400">
              کارت ویزیت الکترونیکی ویژه اصناف و کسب‌وکارهای فارسی
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-zinc-50 leading-tight text-balance">
              کارت ویزیت حرفه‌ای، همیشه در دسترس مشتریان شما
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-300 leading-relaxed max-w-xl">
              اطلاعات تماس، شبکه‌های اجتماعی ایرانی و خارجی، لینک مسیریابی نشان و بلد، ساعات کاری و فایل ذخیره مخاطب (vCard) را در یک صفحه سبک و سریع برای موبایل بسازید.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onStartCreate()}
                className="px-6 py-3.5 min-h-[48px] rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm sm:text-base font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors shadow-sm"
              >
                ساخت کارت رایگان
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenNearby}
                className="px-5 py-3.5 min-h-[48px] rounded-xl border border-stone-300 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <MapPin className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                کارت‌های اطراف
              </button>

              <a
                href="#templates"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-5 py-3.5 min-h-[48px] rounded-xl border border-stone-300 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-semibold inline-flex items-center whitespace-nowrap shrink-0 transition-colors"
              >
                مشاهده {TEMPLATE_LIST.length} قالب آماده
              </a>
            </div>

            {/* Clean metadata proof strip */}
            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                سازگار با موبایل
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Contact className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                ذخیره مستقیم در مخاطبین (vCard)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                لینک اختصاصی رایگان
              </span>
            </div>
          </div>

          {/* Live Interactive Card Showcase Column */}
          <div className="lg:col-span-6">
            <div className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-zinc-900/80 border border-stone-200 dark:border-zinc-800">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                  پیش‌نمایش زنده: {activeHeroTemplate.nameFa}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-stone-100 dark:bg-zinc-800">
                    <button
                      type="button"
                      onClick={() => setHeroViewport('desktop')}
                      aria-label="نمای دسکتاپ"
                      title="نمای دسکتاپ"
                      className={`p-1.5 rounded-md transition-colors ${
                        heroViewport === 'desktop'
                          ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-500 dark:text-zinc-400'
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroViewport('mobile')}
                      aria-label="نمای موبایل"
                      title="نمای موبایل"
                      className={`p-1.5 rounded-md transition-colors ${
                        heroViewport === 'mobile'
                          ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-500 dark:text-zinc-400'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1 p-1 rounded-lg bg-stone-100 dark:bg-zinc-800">
                    {heroSamples.map((sample, idx) => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => setHeroShowcaseIndex(idx)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap transition-colors ${
                          heroShowcaseIndex === idx
                            ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                        }`}
                      >
                        {resolveTemplateConfig(sample.templateId).nameFa.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <div
                  className={`w-full transition-all ${
                    heroViewport === 'mobile' ? 'max-w-[330px]' : 'max-w-full'
                  }`}
                >
                  <CardRenderer card={activeHeroCard} />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                <span>
                  {activeHeroTemplate.supportsInteractiveHint ||
                    'چیدمان واکنش‌گرا با متغیرهای CSS'}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenCard(activeHeroCard.slug)}
                  className="text-teal-700 dark:text-teal-400 font-semibold hover:underline whitespace-nowrap"
                >
                  باز کردن صفحه عمومی ←
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guilds Quick-Start Strip */}
      <section
        id="guilds"
        className="border-y border-stone-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-zinc-50">
              طراحی‌شده برای تمام اصناف و مشاغل
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 mt-2">
              صنف خود را انتخاب کنید تا با قالب پیشنهادی و فیلدهای آماده وارد ویزارد ساخت کارت شوید.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GUILD_PRESETS.filter((g) => g.id !== 'other').map((guild) => (
              <button
                key={guild.id}
                type="button"
                onClick={() =>
                  onStartCreate({
                    guild: guild.id,
                    templateId: guild.recommendedTemplate,
                  })
                }
                className="group text-right p-5 rounded-2xl bg-stone-50/80 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 hover:border-teal-600 dark:hover:border-teal-500 transition-colors flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-teal-700/10 dark:bg-teal-500/15 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <GuildIcon guild={guild.id} className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-zinc-100 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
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

      {/* Saved User Cards */}
      <MyCardsSection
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

      {/* All Templates Gallery */}
      <TemplateGallery
        onSelectTemplate={(templateId) => onStartCreate({ templateId })}
        onPreviewSlug={onOpenCard}
      />
    </main>
  );
};
