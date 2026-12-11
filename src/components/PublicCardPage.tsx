import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  MapPin,
  MessageSquare,
  Moon,
  Navigation,
  Phone,
  Printer,
  QrCode,
  Share2,
  ShieldAlert,
  Sun,
  UserPlus,
} from 'lucide-react';
import type { BusinessCard, SocialLinks } from '../types';
import type { AppTheme } from '../lib/storage';
import { cardRepository } from '../lib/repository';
import { toEnglishDigits } from '../lib/slug';
import { downloadVCard } from '../lib/vcard';
import {
  downloadStyledQr,
  evaluateQrContrast,
  getQrTargetUrl,
  resolveQrConfig,
} from '../lib/qr';
import {
  copyToClipboard,
  decodeCardSharePayload,
  getAvailableMapLinks,
  getPublicCardUrl,
  shareCard,
  SOCIAL_PLATFORMS,
} from '../lib/share';
import { CardRenderer } from './CardRenderer';
import { MapPickerModal } from './MapPickerModal';
import { LeafletMap } from './LeafletMap';
import { QrCodeCanvas } from './QrCodeCanvas';
import { SocialGlyph } from './SocialIcon';
import { recordCardStat } from '../lib/stats';

interface PublicCardPageProps {
  slug: string;
  theme: AppTheme;
  onToggleTheme: () => void;
  onNavigateHome: () => void;
  onOpenPrint: (card: BusinessCard) => void;
  onCreateOwn: () => void;
}

export const PublicCardPage: React.FC<PublicCardPageProps> = ({
  slug,
  theme,
  onToggleTheme,
  onNavigateHome,
  onOpenPrint,
  onCreateOwn,
}) => {
  const [card, setCard] = useState<BusinessCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const dParam =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('d') || ''
        : '';

    cardRepository
      .getCardBySlug(slug)
      .then((found) => {
        if (!active) return;
        const resolved =
          found ?? (dParam ? decodeCardSharePayload(dParam, slug) : null);
        setCard(resolved);
        setLoading(false);
        if (resolved) {
          void recordCardStat(resolved.id, 'totalViews', resolved.isDemo);
        }
      })
      .catch((err) => {
        console.error('Public card load error:', err);
        if (!active) return;
        const fallback = dParam ? decodeCardSharePayload(dParam, slug) : null;
        setCard(fallback);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2400);
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="text-sm text-slate-500 dark:text-zinc-400">
          در حال بارگذاری کارت ویزیت...
        </div>
      </main>
    );
  }

  if (!card) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full p-7 rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 text-center space-y-4">
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-zinc-100">
            کارت ویزیت پیدا نشد
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400">
            ممکن است این کارت حذف شده باشد یا نشانی <span dir="ltr">/c/{slug}</span> اشتباه باشد.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={onNavigateHome}
              className="flex-1 px-4 py-2.5 min-h-[44px] rounded-xl border border-stone-300 dark:border-zinc-700 text-sm font-semibold text-slate-800 dark:text-zinc-200"
            >
              صفحه اصلی
            </button>
            <button
              type="button"
              onClick={onCreateOwn}
              className="flex-1 px-4 py-2.5 min-h-[44px] rounded-xl bg-teal-700 text-white text-sm font-bold"
            >
              ساخت کارت رایگان
            </button>
          </div>
        </div>
      </main>
    );
  }

  const cleanPhone = toEnglishDigits(card.phone || '').replace(/[^\d+]/g, '');
  const mapProviders = getAvailableMapLinks(card);
  const activeSocials = SOCIAL_PLATFORMS.filter(
    (p) => Boolean(card.socials?.[p.key]?.trim())
  );
  const qrConfig = resolveQrConfig(card.qr);
  const qrTargetUrl = getQrTargetUrl(card);
  const qrContrast = evaluateQrContrast(qrConfig);

  const handleNavigation = async () => {
    void recordCardStat(card.id, 'totalMapClicks', card.isDemo);
    if (mapProviders.length >= 1) {
      setMapModalOpen(true);
      return;
    }
    if (card.address) {
      const ok = await copyToClipboard(card.address);
      showToast(ok ? 'آدرس در حافظه کپی شد' : 'لینک نقشه ثبت نشده است');
    } else {
      showToast('لینک نقشه برای این کارت ثبت نشده است');
    }
  };

  const scrollToMapOrNavigate = () => {
    const mapSection = document.getElementById('public-card-map');
    if (mapSection) {
      mapSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      handleNavigation();
    }
  };

  const handleShare = async () => {
    void recordCardStat(card.id, 'totalShares', card.isDemo);
    const result = await shareCard(card);
    if (result === 'copied') {
      showToast('لینک کارت برای اشتراک‌گذاری کپی شد');
    } else if (result === 'shared') {
      showToast('کارت به اشتراک گذاشته شد');
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(getPublicCardUrl(card));
    showToast(ok ? 'لینک کارت کپی شد' : 'امکان کپی وجود ندارد');
  };

  const handleSaveVCard = () => {
    void recordCardStat(card.id, 'totalVCardDownloads', card.isDemo);
    downloadVCard(card);
    showToast('فایل مخاطب (vCard) دانلود شد');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-stone-100 dark:bg-zinc-950">
      {/* Compact minimal top utility bar */}
      <div className="max-w-lg w-full mx-auto px-4 pt-4 pb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={onNavigateHome}
          className="px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-900 inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          کارت‌نگار
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'حالت روشن' : 'حالت تیره'}
          className="w-10 h-10 rounded-xl bg-white/80 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-200 flex items-center justify-center"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Mobile-First Card & Actions */}
      <main className="max-w-lg w-full mx-auto px-4 py-4 space-y-5 flex-1">
        <CardRenderer card={card} onAddressClick={scrollToMapOrNavigate} />

        {/* Feedback Toast */}
        {feedback && (
          <div
            role="status"
            className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-zinc-800 text-white text-xs font-medium flex items-center justify-center gap-2 shadow-sm"
          >
            <Check className="w-4 h-4 text-teal-400" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Primary Action Grid (Touch targets >= 48px) */}
        <section
          aria-label="اقدامات سریع ارتباط"
          className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-3"
        >
          {/* Save to Contacts Primary CTA */}
          <button
            type="button"
            onClick={handleSaveVCard}
            className="w-full px-4 py-3.5 min-h-[50px] rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <UserPlus className="w-5 h-5" />
            ذخیره در مخاطبین (vCard)
          </button>

          {/* Call, SMS, Navigation */}
          <div className="grid grid-cols-3 gap-2.5">
            <a
              href={cleanPhone ? `tel:${cleanPhone}` : undefined}
              onClick={() => void recordCardStat(card.id, 'totalCalls', card.isDemo)}
              className={`px-3 py-3 min-h-[48px] rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-800/70 text-slate-800 dark:text-zinc-100 text-xs font-semibold flex flex-col items-center justify-center gap-1 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors ${
                !cleanPhone ? 'opacity-50 pointer-events-none' : ''
              }`}
            >
              <Phone className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>تماس</span>
            </a>

            <a
              href={cleanPhone ? `sms:${cleanPhone}` : undefined}
              onClick={() => void recordCardStat(card.id, 'totalSms', card.isDemo)}
              className={`px-3 py-3 min-h-[48px] rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-800/70 text-slate-800 dark:text-zinc-100 text-xs font-semibold flex flex-col items-center justify-center gap-1 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors ${
                !cleanPhone ? 'opacity-50 pointer-events-none' : ''
              }`}
            >
              <MessageSquare className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>پیامک</span>
            </a>

            <button
              type="button"
              onClick={handleNavigation}
              className="px-3 py-3 min-h-[48px] rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-800/70 text-slate-800 dark:text-zinc-100 text-xs font-semibold flex flex-col items-center justify-center gap-1 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Navigation className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>مسیریابی</span>
            </button>
          </div>

          {/* Share, Copy Link & QR */}
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="px-1.5 sm:px-2 py-2.5 min-h-[44px] rounded-xl border border-stone-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 text-[10.5px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" />
              <span>اشتراک</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="px-1.5 sm:px-2 py-2.5 min-h-[44px] rounded-xl border border-stone-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 text-[10.5px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5 shrink-0" />
              <span>کپی لینک</span>
            </button>

            <button
              type="button"
              onClick={() => setQrOpen((v) => !v)}
              className={`px-1.5 sm:px-2 py-2.5 min-h-[44px] rounded-xl border text-[10.5px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                qrOpen
                  ? 'border-teal-700 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                  : 'border-stone-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800'
              }`}
            >
              <QrCode className="w-3.5 h-3.5 shrink-0" />
              <span>کد QR و چاپ</span>
            </button>
          </div>
        </section>

        {/* Expandable QR Code & Print Panel */}
        {qrOpen && (
          <section
            aria-label="کد QR اختصاصی و نسخه چاپ"
            className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 flex flex-col items-center text-center space-y-4"
          >
            <div className="w-full flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                اسکن کد QR کارت
              </h2>
              <span dir="ltr" className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 truncate">
                /c/{card.slug}
              </span>
            </div>

            <div
              className="p-3 rounded-2xl border border-stone-200 dark:border-zinc-700 inline-flex"
              style={{ backgroundColor: qrConfig.bgColor || '#ffffff' }}
            >
              <QrCodeCanvas
                url={qrTargetUrl}
                config={qrConfig}
                logoDataUrl={card.logoDataUrl}
                size={200}
              />
            </div>

            {qrContrast.status !== 'good' && (
              <div
                role="status"
                className="w-full p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-[11px] flex items-start gap-2 text-right"
              >
                {qrContrast.status === 'danger' ? (
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{qrContrast.messageFa}</span>
              </div>
            )}

            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadStyledQr(
                    qrTargetUrl,
                    qrConfig,
                    card.logoDataUrl,
                    'png',
                    card.slug
                  )
                }
                className="px-3 py-2.5 min-h-[42px] rounded-xl border border-stone-200 dark:border-zinc-700 text-xs font-semibold text-slate-800 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 inline-flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                دانلود PNG
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadStyledQr(
                    qrTargetUrl,
                    qrConfig,
                    card.logoDataUrl,
                    'svg',
                    card.slug
                  )
                }
                className="px-3 py-2.5 min-h-[42px] rounded-xl border border-stone-200 dark:border-zinc-700 text-xs font-semibold text-slate-800 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 inline-flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                دانلود SVG
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenPrint(card)}
              className="w-full px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-bold inline-flex items-center justify-center gap-2 text-center leading-snug transition-colors"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>نسخه آماده چاپ (کارت ۹×۵، استند A6، استیکر)</span>
            </button>
          </section>
        )}

        {/* Direct Social Networks & Messengers Connect List */}
        {activeSocials.length > 0 && (
          <section
            aria-label="شبکه‌های اجتماعی و پیام‌رسان‌ها"
            className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-3"
          >
            <h2 className="text-xs font-bold text-slate-700 dark:text-zinc-300">
              اتصال مستقیم در شبکه‌های اجتماعی
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeSocials.map((platform) => {
                const rawVal = card.socials[platform.key as keyof SocialLinks] || '';
                const href = platform.buildUrl(rawVal);
                const cleanHandle = rawVal.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
                return (
                  <a
                    key={platform.key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2.5 min-h-[46px] rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-800/60 hover:border-teal-600 dark:hover:border-teal-500 flex items-center justify-between gap-2 transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-teal-700/10 dark:bg-teal-500/15 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
                        <SocialGlyph platform={platform.key} className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-slate-900 dark:text-zinc-100">
                          {platform.labelFa}
                        </span>
                        <span className="block text-[11px] text-slate-500 dark:text-zinc-400 truncate" dir="ltr">
                          {cleanHandle}
                        </span>
                      </span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* Embedded Interactive Location Map */}
        {card.location && (
          <section
            id="public-card-map"
            aria-label="موقعیت مکانی روی نقشه"
            className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                موقعیت مکانی روی نقشه
              </h2>
              {mapProviders.length > 0 && (
                <button
                  type="button"
                  onClick={handleNavigation}
                  className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                >
                  باز کردن در مسیریاب
                </button>
              )}
            </div>

            <LeafletMap
              location={card.location}
              editable={false}
              title={card.fullName}
              address={card.address}
              heightClass="h-52"
            />

            {mapProviders.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {mapProviders.map((provider) => (
                  <a
                    key={provider.key}
                    href={provider.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex-1 min-w-[110px] px-3 py-2.5 min-h-[42px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${provider.accentClass}`}
                  >
                    <span>{provider.labelFa}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Lightweight Brand Footer */}
      <footer className="max-w-lg w-full mx-auto px-4 py-6 text-center">
        <button
          type="button"
          onClick={onCreateOwn}
          className="text-xs text-slate-500 dark:text-zinc-400 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
        >
          ساخته‌شده با <span className="font-bold">کارت‌نگار</span> · کارت رایگان خود را بسازید
        </button>
      </footer>

      <MapPickerModal
        isOpen={mapModalOpen}
        address={card.address}
        providers={mapProviders}
        onClose={() => setMapModalOpen(false)}
      />
    </div>
  );
};
