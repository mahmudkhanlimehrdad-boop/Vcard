import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Database,
  Eraser,
  Eye,
  EyeOff,
  ExternalLink,
  Flag,
  Lock,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import type {
  BusinessCard,
  CardLocation,
  GuildType,
  NearbyCardItem,
  NearbyReportReason,
  NearbySearchResponse,
  NearbySortId,
  UserProfile,
} from '../types';
import { auth, db } from '../lib/firebase';
import { GUILD_PRESETS, TEMPLATES } from '../templates/registry';
import { formatDistanceFa } from '../lib/geohash';
import { cardRepository, syncSampleBToFirestore } from '../lib/repository';
import { getAvailableMapLinks } from '../lib/share';
import { toPersianDigits } from '../lib/slug';
import { CardRenderer } from './CardRenderer';
import { NearbyLeafletMap } from './NearbyLeafletMap';
import { GuildIcon } from './SocialIcon';

interface NearbyPageProps {
  savedCards: BusinessCard[];
  userProfile: UserProfile | null;
  onOpenCard: (slug: string) => void;
  onOpenAuth: (reason?: string) => void;
  onRefreshCards: () => Promise<void>;
}

const RADIUS_OPTIONS = [1, 2, 5, 10, 25];

const SORT_OPTIONS: { id: NearbySortId; labelFa: string }[] = [
  { id: 'distance', labelFa: 'نزدیک‌ترین فاصله' },
  { id: 'newest', labelFa: 'جدیدترین' },
  { id: 'name', labelFa: 'مرتب‌سازی الفبایی' },
];

const REPORT_REASONS: { id: NearbyReportReason; labelFa: string }[] = [
  { id: 'wrong_location', labelFa: 'موقعیت مکانی روی نقشه نادرست است' },
  { id: 'closed_business', labelFa: 'این کسب‌وکار جابجا یا تعطیل شده است' },
  { id: 'wrong_contact', labelFa: 'شماره تماس یا اطلاعات نادرست است' },
  { id: 'spam', labelFa: 'محتوای تبلیغاتی یا نامناسب (اسپم)' },
];

const AREA_PRESETS: { labelFa: string; lat: number; lng: number }[] = [
  { labelFa: 'تهران (ولیعصر / کریم‌خان)', lat: 35.7109, lng: 51.4185 },
  { labelFa: 'تهران (سعادت‌آباد)', lat: 35.7768, lng: 51.3712 },
  { labelFa: 'تهران (شریعتی / میرداماد)', lat: 35.7641, lng: 51.4419 },
  { labelFa: 'کرج (عظیمیه / مهرشهر)', lat: 35.8327, lng: 50.9915 },
  { labelFa: 'اصفهان (چهارباغ)', lat: 32.6335, lng: 51.6675 },
  { labelFa: 'شیراز (معالی‌آباد)', lat: 29.6695, lng: 52.4735 },
];

interface UndoAction {
  type: 'block' | 'report';
  cardId: string;
  cardName: string;
  reportId?: string;
}

const BLOCKED_STORAGE_KEY = 'kartnegar_nearby_blocked_v1';

function readBlockedIds(): { id: string; name: string }[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BLOCKED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeBlockedIds(list: { id: string; name: string }[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BLOCKED_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota
  }
}

function nearbyItemToBusinessCard(item: NearbyCardItem): BusinessCard {
  return {
    id: item.id,
    slug: item.slug,
    guild: item.guild,
    templateId: item.templateId,
    fullName: item.fullName,
    jobTitle: item.jobTitle,
    companyName: item.companyName,
    bio: item.bio,
    phone: item.phone,
    website: item.website,
    address: item.address,
    workingHours: item.workingHours,
    logoDataUrl: item.logoDataUrl,
    avatarDataUrl: item.avatarDataUrl,
    socials: item.socials,
    maps: item.maps,
    location: item.location,
    geohash: item.geohash,
    appearance: { ...TEMPLATES[item.templateId].defaultAppearance },
    createdAt: item.updatedAt,
    updatedAt: item.updatedAt,
    isDemo: item.source === 'sample-b',
  };
}

export const NearbyPage: React.FC<NearbyPageProps> = ({
  savedCards,
  userProfile,
  onOpenCard,
  onOpenAuth,
  onRefreshCards,
}) => {
  // Searcher location is strictly ephemeral in React state and NEVER persisted anywhere
  const [searchCenter, setSearchCenter] = useState<CardLocation>({
    lat: 35.7109,
    lng: 51.4185,
  });
  const [hasClearedLocation, setHasClearedLocation] = useState(false);
  const [radiusKm, setRadiusKm] = useState<number>(5);
  const [guildFilter, setGuildFilter] = useState<GuildType | 'all'>('all');
  const [sortBy, setSortBy] = useState<NearbySortId>('distance');

  const [results, setResults] = useState<NearbyCardItem[]>([]);
  const [searchMeta, setSearchMeta] = useState<NearbySearchResponse['meta'] | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Neshan optional place search (proxied through server when NESHAN_API_KEY is set)
  const [neshanQuery, setNeshanQuery] = useState('');
  const [neshanHits, setNeshanHits] = useState<
    { title: string; address: string; location: { y: number; x: number } }[]
  >([]);

  // Blocked cards + Report + Undo state
  const [blockedList, setBlockedList] = useState<{ id: string; name: string }[]>(() =>
    readBlockedIds()
  );
  const [undoBanner, setUndoBanner] = useState<UndoAction | null>(null);
  const [reportingCardId, setReportingCardId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<NearbyReportReason>('wrong_location');
  const [showBlockedModal, setShowBlockedModal] = useState(false);

  // Privacy Settings Panel
  const [showPrivacyPanel, setShowPrivacyPanel] = useState(false);
  const [privacyBusyId, setPrivacyBusyId] = useState<string | null>(null);
  const [seedBusy, setSeedBusy] = useState(false);
  const [seedNotice, setSeedNotice] = useState<string | null>(null);

  const blockedIdSet = useMemo(
    () => new Set(blockedList.map((b) => b.id)),
    [blockedList]
  );

  // Also include local non-cloud drafts that have coordinates if user hasn't signed in yet
  const localDraftNearbyItems = useMemo(() => {
    if (userProfile) return [];
    return savedCards.filter(
      (c) => c.location && c.nearbyVisible !== false && !blockedIdSet.has(c.id)
    );
  }, [savedCards, userProfile, blockedIdSet]);

  const runServerSearch = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/nearby/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lat: searchCenter.lat,
          lng: searchCenter.lng,
          radiusKm,
          guild: guildFilter,
          sort: sortBy,
          excludeIds: blockedList.map((b) => b.id),
        }),
      });

      if (!response.ok) {
        throw new Error('خطا در جستجوی مکانی سرور');
      }

      const data = (await response.json()) as NearbySearchResponse;
      setSearchMeta(data.meta);

      // Merge any local-only drafts if not signed in
      const items = [...data.items];
      for (const localCard of localDraftNearbyItems) {
        if (!localCard.location) continue;
        if (guildFilter !== 'all' && localCard.guild !== guildFilter) continue;
        if (items.some((x) => x.id === localCard.id)) continue;

        const dLat = ((localCard.location.lat - searchCenter.lat) * Math.PI) / 180;
        const dLng = ((localCard.location.lng - searchCenter.lng) * Math.PI) / 180;
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos((searchCenter.lat * Math.PI) / 180) *
            Math.cos((localCard.location.lat * Math.PI) / 180) *
            Math.sin(dLng / 2) ** 2;
        const distanceKm = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        if (distanceKm <= radiusKm) {
          items.push({
            id: localCard.id,
            slug: localCard.slug,
            guild: localCard.guild,
            templateId: localCard.templateId,
            fullName: localCard.fullName,
            jobTitle: localCard.jobTitle,
            companyName: localCard.companyName,
            bio: localCard.bio,
            phone: localCard.phone,
            website: localCard.website,
            address: localCard.address,
            workingHours: localCard.workingHours,
            logoDataUrl: localCard.logoDataUrl,
            avatarDataUrl: localCard.avatarDataUrl,
            socials: localCard.socials,
            maps: localCard.maps,
            location: localCard.location,
            geohash: localCard.geohash || '',
            distanceKm,
            distanceLabelFa: formatDistanceFa(distanceKm),
            updatedAt: localCard.updatedAt,
            source: 'sample-b',
          });
        }
      }

      setResults(items);
      if (items.length > 0 && !items.some((i) => i.id === selectedId)) {
        setSelectedId(items[0].id);
      } else if (items.length === 0) {
        setSelectedId(null);
      }
    } catch (err) {
      console.error('Nearby search error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [
    searchCenter.lat,
    searchCenter.lng,
    radiusKm,
    guildFilter,
    sortBy,
    blockedList,
    localDraftNearbyItems,
    selectedId,
  ]);

  useEffect(() => {
    void runServerSearch();
  }, [runServerSearch]);

  const selectedCard = useMemo(
    () => results.find((item) => item.id === selectedId) ?? results[0] ?? null,
    [results, selectedId]
  );

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('مرورگر شما از موقعیت‌یابی پشتیبانی نمی‌کند.');
      return;
    }
    setGeoStatus('در حال دریافت موقعیت موقت (بدون ذخیره‌سازی)...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setHasClearedLocation(false);
        setSearchCenter({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setGeoStatus('موقعیت فعلی شما فقط در حافظه موقت صفحه تنظیم شد.');
      },
      () => {
        setGeoStatus('دسترسی به موقعیت داده نشد؛ نقطه روی نقشه را انتخاب کنید.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleClearEphemeralLocation = () => {
    setHasClearedLocation(true);
    setGeoStatus(
      'موقعیت مکانی شما از حافظه موقت پاک شد و مرکز جستجو به حالت پیش‌فرض شهر برگشت.'
    );
    setSearchCenter({ lat: 35.7109, lng: 51.4185 });
  };

  const handleBlockCard = (item: NearbyCardItem) => {
    if (blockedIdSet.has(item.id)) return;
    const next = [...blockedList, { id: item.id, name: item.fullName }];
    setBlockedList(next);
    writeBlockedIds(next);
    setUndoBanner({
      type: 'block',
      cardId: item.id,
      cardName: item.fullName,
    });
    if (selectedId === item.id) {
      setSelectedId(null);
    }
  };

  const handleUnblockCard = (cardId: string) => {
    const next = blockedList.filter((b) => b.id !== cardId);
    setBlockedList(next);
    writeBlockedIds(next);
    if (undoBanner?.cardId === cardId) {
      setUndoBanner(null);
    }
  };

  const handleSubmitReport = async (item: NearbyCardItem) => {
    let createdReportId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    if (auth.currentUser) {
      try {
        await setDoc(doc(db, 'nearbyReports', createdReportId), {
          id: createdReportId,
          cardId: item.id,
          reporterId: auth.currentUser.uid,
          reason: reportReason,
          createdAt: serverTimestamp(),
        });
      } catch {
        // Fallback to server endpoint if offline or demo
      }
    } else {
      try {
        const res = await fetch('/api/nearby/report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cardId: item.id, reason: reportReason }),
        });
        const data = (await res.json()) as { reportId?: string };
        if (data.reportId) createdReportId = data.reportId;
      } catch {
        // ignore network hiccup
      }
    }

    // Also hide reported item immediately with full Undo support
    const nextBlocked = blockedIdSet.has(item.id)
      ? blockedList
      : [...blockedList, { id: item.id, name: item.fullName }];
    setBlockedList(nextBlocked);
    writeBlockedIds(nextBlocked);
    setReportingCardId(null);
    setUndoBanner({
      type: 'report',
      cardId: item.id,
      cardName: item.fullName,
      reportId: createdReportId,
    });
  };

  const handleUndoAction = async () => {
    if (!undoBanner) return;
    if (undoBanner.type === 'report' && undoBanner.reportId && auth.currentUser) {
      try {
        await deleteDoc(doc(db, 'nearbyReports', undoBanner.reportId));
      } catch {
        // ignore if already removed
      }
    }
    handleUnblockCard(undoBanner.cardId);
    setUndoBanner(null);
  };

  const handleToggleCardPrivacy = async (card: BusinessCard) => {
    setPrivacyBusyId(card.id);
    try {
      await cardRepository.saveCard({
        ...card,
        nearbyVisible: card.nearbyVisible === false ? true : false,
      });
      await onRefreshCards();
      await runServerSearch();
    } finally {
      setPrivacyBusyId(null);
    }
  };

  const handleSyncSampleB = async () => {
    if (!auth.currentUser) {
      onOpenAuth('برای ثبت داده نمونه B در Firestore لطفاً وارد حساب خود شوید.');
      return;
    }
    setSeedBusy(true);
    setSeedNotice(null);
    try {
      const count = await syncSampleBToFirestore();
      setSeedNotice(
        count > 0
          ? `${toPersianDigits(count)} کارت نمونه B در Firestore ثبت و همگام‌سازی شد.`
          : 'همه کارت‌های نمونه B از پیش در Firestore ثبت شده‌اند.'
      );
      await runServerSearch();
    } finally {
      setSeedBusy(false);
    }
  };

  const handleNeshanPlaceSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!neshanQuery.trim()) return;
    try {
      const res = await fetch(
        `/api/neshan/search?term=${encodeURIComponent(neshanQuery)}&lat=${
          searchCenter.lat
        }&lng=${searchCenter.lng}`
      );
      if (!res.ok) return;
      const json = (await res.json()) as {
        items?: { title: string; address: string; location: { y: number; x: number } }[];
      };
      setNeshanHits(json.items?.slice(0, 5) || []);
    } catch {
      setNeshanHits([]);
    }
  };

  const cardsWithLocation = useMemo(
    () => savedCards.filter((c) => Boolean(c.location)),
    [savedCards]
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Page Header & Top Action Bar */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
            <MapPin className="w-4 h-4" />
            <span>جستجوی مکانی بدون ذخیره‌سازی موقعیت کاربر</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-zinc-50">
            کارت‌های اطراف
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 max-w-2xl">
            کسب‌وکارها، پزشکان، وکلا و اصناف نزدیک خود را روی نقشه زنده OpenStreetMap در شعاع دلخواه پیدا کنید. موقعیت جستجوی شما هیچ‌جا ذخیره نمی‌شود.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            className="px-3.5 py-2.5 min-h-[42px] rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Crosshair className="w-4 h-4" />
            موقعیت فعلی من
          </button>

          <button
            type="button"
            onClick={handleClearEphemeralLocation}
            className="px-3.5 py-2.5 min-h-[42px] rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-stone-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Eraser className="w-4 h-4" />
            پاک کردن موقعیت از حافظه
          </button>

          <button
            type="button"
            onClick={() => setShowPrivacyPanel((v) => !v)}
            className={`px-3.5 py-2.5 min-h-[42px] rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              showPrivacyPanel
                ? 'border-teal-700 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                : 'border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800'
            }`}
          >
            <Shield className="w-4 h-4" />
            تنظیم حریم خصوصی
          </button>

          {blockedList.length > 0 && (
            <button
              type="button"
              onClick={() => setShowBlockedModal((v) => !v)}
              className="px-3.5 py-2.5 min-h-[42px] rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ShieldAlert className="w-4 h-4" />
              مسدودشده‌ها ({toPersianDigits(blockedList.length)})
            </button>
          )}
        </div>
      </section>

      {/* Privacy Drawer */}
      {showPrivacyPanel && (
        <section className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <Lock className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                تنظیم حریم خصوصی و کنترل نمایش کارت در اطراف
              </h2>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                موقعیت جغرافیایی جستجوگر فقط به‌صورت لحظه‌ای در حافظه موقت صفحه نگهداری می‌شود و در هیچ کوکی، حافظه محلی یا پایگاه‌داده‌ای ذخیره نمی‌شود. صاحبان کارت می‌توانند نمایش یا عدم نمایش کارت خود در نقشه اطراف را اینجا مدیریت کنند.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPrivacyPanel(false)}
              aria-label="بستن"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-stone-100 dark:hover:bg-zinc-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-3 border-t border-stone-100 dark:border-zinc-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                وضعیت نمایش کارت‌های موقعیت‌دار شما در جستجوی اطراف:
              </span>
              <button
                type="button"
                disabled={seedBusy}
                onClick={handleSyncSampleB}
                className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 text-[11px] font-semibold text-slate-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5"
              >
                <Database className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                {seedBusy ? 'در حال ثبت...' : 'ثبت داده نمونه B در Firestore'}
              </button>
            </div>

            {seedNotice && (
              <p className="text-xs text-teal-700 dark:text-teal-400 font-medium">
                {seedNotice}
              </p>
            )}

            {cardsWithLocation.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                شما هنوز کارتی با موقعیت مکانی ثبت نکرده‌اید. هنگام ساخت یا ویرایش کارت در گام ۳، موقعیت مکانی را مشخص کنید.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {cardsWithLocation.map((card) => {
                  const isVisible = card.nearbyVisible !== false;
                  const busy = privacyBusyId === card.id;
                  return (
                    <div
                      key={card.id}
                      className="p-3.5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-800/50 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                          {card.fullName}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                          {isVisible
                            ? 'قابل مشاهده در صفحه کارت‌های اطراف'
                            : 'مخفی از جستجوی اطراف'}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleToggleCardPrivacy(card)}
                        className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                          isVisible
                            ? 'bg-teal-700 text-white hover:bg-teal-800'
                            : 'bg-stone-200 dark:bg-zinc-700 text-slate-700 dark:text-zinc-200'
                        }`}
                      >
                        {isVisible ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            فعال
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            مخفی
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Blocked Cards Drawer */}
      {showBlockedModal && blockedList.length > 0 && (
        <section className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-rose-200 dark:border-rose-900/60 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100">
              کارت‌های مسدودشده در مرورگر شما
            </h3>
            <button
              type="button"
              onClick={() => {
                setBlockedList([]);
                writeBlockedIds([]);
                setShowBlockedModal(false);
              }}
              className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              برگردان همه کارت‌ها
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {blockedList.map((b) => (
              <div
                key={b.id}
                className="px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-zinc-800 text-xs flex items-center gap-2"
              >
                <span>{b.name}</span>
                <button
                  type="button"
                  onClick={() => handleUnblockCard(b.id)}
                  className="text-teal-700 dark:text-teal-400 font-bold hover:underline inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  برگردان
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Undo Banner for Report / Block */}
      {undoBanner && (
        <div
          role="status"
          className="p-4 rounded-2xl bg-slate-900 dark:bg-zinc-800 text-white flex flex-wrap items-center justify-between gap-3 shadow-sm"
        >
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {undoBanner.type === 'block'
                ? `کارت «${undoBanner.cardName}» مسدود و از فهرست و نقشه پنهان شد.`
                : `گزارش شما برای «${undoBanner.cardName}» ثبت شد و کارت موقتاً پنهان گردید.`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndoAction}
              className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              برگردان
            </button>
            <button
              type="button"
              onClick={() => setUndoBanner(null)}
              aria-label="بستن اعلان"
              className="p-1 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Area Presets & Search Controls */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900/80 border border-stone-200 dark:border-zinc-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 ml-1">
              نقطه سریع:
            </span>
            {AREA_PRESETS.map((area) => {
              const active =
                Math.abs(searchCenter.lat - area.lat) < 0.002 &&
                Math.abs(searchCenter.lng - area.lng) < 0.002;
              return (
                <button
                  key={area.labelFa}
                  type="button"
                  onClick={() => {
                    setHasClearedLocation(false);
                    setGeoStatus(null);
                    setSearchCenter({ lat: area.lat, lng: area.lng });
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                    active
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : 'border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:border-teal-600'
                  }`}
                >
                  {area.labelFa}
                </button>
              );
            })}
          </div>

          {searchMeta?.hasNeshanKey && (
            <form
              onSubmit={handleNeshanPlaceSearch}
              className="flex items-center gap-1.5 w-full sm:w-auto"
            >
              <input
                type="text"
                value={neshanQuery}
                onChange={(e) => setNeshanQuery(e.target.value)}
                placeholder="جستجوی محله در نشان..."
                className="px-3 py-1.5 min-h-[36px] rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-teal-600/30"
              />
              <button
                type="submit"
                className="px-3 py-1.5 min-h-[36px] rounded-lg bg-slate-900 dark:bg-zinc-100 text-white dark:text-slate-900 text-xs font-bold inline-flex items-center gap-1"
              >
                <Search className="w-3.5 h-3.5" />
                بگرد
              </button>
            </form>
          )}
        </div>

        {neshanHits.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {neshanHits.map((hit, idx) => (
              <button
                key={`${hit.title}-${idx}`}
                type="button"
                onClick={() => {
                  setSearchCenter({ lat: hit.location.y, lng: hit.location.x });
                  setNeshanHits([]);
                }}
                className="px-3 py-1.5 rounded-lg border border-teal-600/40 bg-teal-50/70 dark:bg-teal-950/30 text-xs text-slate-800 dark:text-zinc-200 text-right"
              >
                <span className="font-bold">{hit.title}</span>
                {hit.address ? ` · ${hit.address}` : ''}
              </button>
            ))}
          </div>
        )}

        {geoStatus && (
          <p className="text-xs text-teal-700 dark:text-teal-400 font-medium">
            {geoStatus}
          </p>
        )}

        {/* Radius, Guild & Sort Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-stone-100 dark:border-zinc-800 items-center">
          {/* Radius chips */}
          <div className="lg:col-span-4 flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-700 dark:text-zinc-300 ml-1 inline-flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              شعاع:
            </span>
            {RADIUS_OPTIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRadiusKm(r)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold tabular-nums-fa transition-colors ${
                  radiusKm === r
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300'
                }`}
              >
                {toPersianDigits(r)} کم
              </button>
            ))}
          </div>

          {/* Guild filter */}
          <div className="lg:col-span-5 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setGuildFilter('all')}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                guildFilter === 'all'
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-slate-900'
                  : 'border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300'
              }`}
            >
              همه اصناف
            </button>
            {GUILD_PRESETS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGuildFilter(g.id)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                  guildFilter === g.id
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-slate-900'
                    : 'border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300'
                }`}
              >
                <GuildIcon guild={g.id} className="w-3 h-3" />
                {g.nameFa.split(' ')[0]}
              </button>
            ))}
          </div>

          {/* Sort selector */}
          <div className="lg:col-span-3 flex items-center justify-end gap-2">
            <label
              htmlFor="nearby-sort"
              className="text-xs font-semibold text-slate-600 dark:text-zinc-400 whitespace-nowrap"
            >
              مرتب‌سازی:
            </label>
            <select
              id="nearby-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as NearbySortId)}
              className="px-3 py-2 rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-slate-800 dark:text-zinc-200 focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.labelFa}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Main Split: Leaflet Map + Results List + Selected Card Panel */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Map + Results Summary */}
        <div className="lg:col-span-7 space-y-4">
          <NearbyLeafletMap
            center={searchCenter}
            radiusKm={radiusKm}
            items={results}
            selectedId={selectedCard?.id ?? null}
            onChangeCenter={(next) => {
              setHasClearedLocation(false);
              setSearchCenter(next);
            }}
            onSelectCard={(id) => setSelectedId(id)}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400 px-1">
            <span>
              {isLoading
                ? 'در حال جستجوی Geohash سمت سرور...'
                : `${toPersianDigits(results.length)} کارت در شعاع ${toPersianDigits(
                    radiusKm
                  )} کیلومتری`}
            </span>
            <span>
              {hasClearedLocation
                ? 'موقعیت قبلی پاک شده است (جستجو روی مرکز پیش‌فرض)'
                : 'روی نقشه کلیک کنید یا پین سبز را بکشید تا مرکز جستجو تغییر کند'}
            </span>
          </div>

          {/* Scrollable Cards List */}
          <div className="space-y-3">
            {results.length === 0 && !isLoading ? (
              <div className="p-8 rounded-2xl border border-dashed border-stone-300 dark:border-zinc-700 bg-white/60 dark:bg-zinc-900/40 text-center space-y-3">
                <p className="text-sm font-bold text-slate-700 dark:text-zinc-200">
                  کارتی در این شعاع و فیلتر پیدا نشد.
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  شعاع جستجو را افزایش دهید یا یکی از شهرها و نقاط سریع بالا را انتخاب کنید.
                </p>
              </div>
            ) : (
              results.map((item) => {
                const isSelected = selectedCard?.id === item.id;
                const guildLabel =
                  GUILD_PRESETS.find((g) => g.id === item.guild)?.nameFa || item.guild;

                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-colors flex items-start justify-between gap-4 ${
                      isSelected
                        ? 'border-teal-700 bg-teal-50/70 dark:bg-teal-950/30 dark:border-teal-500'
                        : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-stone-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-teal-700/10 dark:bg-teal-500/15 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
                        <GuildIcon guild={item.guild} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-extrabold text-slate-900 dark:text-zinc-100 truncate">
                            {item.fullName}
                          </h3>
                          <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                            {guildLabel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-zinc-400 truncate">
                          {item.jobTitle}
                          {item.companyName ? ` · ${item.companyName}` : ''}
                        </p>
                        {item.address && (
                          <p className="text-[11px] text-slate-500 dark:text-zinc-500 truncate">
                            {item.address}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-left shrink-0 space-y-1">
                      <span className="block text-xs font-extrabold text-slate-900 dark:text-zinc-100 tabular-nums-fa">
                        {item.distanceLabelFa}
                      </span>
                      {item.workingHours && (
                        <span className="block text-[10px] text-slate-500 dark:text-zinc-400 max-w-[110px] truncate">
                          {item.workingHours}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Selected Card Panel (پنل کارت) */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          {selectedCard ? (
            <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-teal-700 dark:text-teal-400 block">
                    پنل کارت انتخاب‌شده · فاصله {selectedCard.distanceLabelFa}
                  </span>
                  <h2 className="text-lg font-black text-slate-900 dark:text-zinc-50 truncate mt-0.5">
                    {selectedCard.fullName}
                  </h2>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setReportingCardId((cur) =>
                        cur === selectedCard.id ? null : selectedCard.id
                      )
                    }
                    title="گزارش کارت"
                    aria-label="گزارش کارت"
                    className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-700 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    گزارش
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBlockCard(selectedCard)}
                    title="مسدود کردن و پنهان از نقشه"
                    aria-label="مسدود کردن کارت"
                    className="px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 inline-flex items-center gap-1"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    مسدود
                  </button>
                </div>
              </div>

              {/* Inline Report Panel */}
              {reportingCardId === selectedCard.id && (
                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-zinc-800/80 border border-stone-200 dark:border-zinc-700 space-y-3">
                  <p className="text-xs font-bold text-slate-800 dark:text-zinc-100">
                    علت گزارش این کارت چیست؟
                  </p>
                  <div className="space-y-1.5">
                    {REPORT_REASONS.map((reason) => (
                      <label
                        key={reason.id}
                        className="flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name={`report-${selectedCard.id}`}
                          checked={reportReason === reason.id}
                          onChange={() => setReportReason(reason.id)}
                          className="accent-teal-700"
                        />
                        <span>{reason.labelFa}</span>
                      </label>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSubmitReport(selectedCard)}
                      className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                    >
                      ثبت گزارش
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportingCardId(null)}
                      className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-600 text-xs font-semibold text-slate-600 dark:text-zinc-300"
                    >
                      انصراف
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${selectedCard.phone}`}
                  className="px-3 py-2.5 min-h-[42px] rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  تماس مستقیم
                </a>
                <a
                  href={`sms:${selectedCard.phone}`}
                  className="px-3 py-2.5 min-h-[42px] rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-stone-100 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-100 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  ارسال پیامک
                </a>
                <a
                  href={
                    getAvailableMapLinks(nearbyItemToBusinessCard(selectedCard))[0]
                      ?.url ||
                    `https://neshan.org/maps/@${selectedCard.location.lat},${selectedCard.location.lng},16z`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2.5 min-h-[42px] rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-stone-100 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-100 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  مسیریابی نشان
                </a>
                <button
                  type="button"
                  onClick={() => onOpenCard(selectedCard.slug)}
                  className="px-3 py-2.5 min-h-[42px] rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  صفحه کامل کارت
                </button>
              </div>

              {/* Embedded CardRenderer Preview */}
              <div className="pt-2">
                <CardRenderer card={nearbyItemToBusinessCard(selectedCard)} />
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 text-center space-y-2">
              <MapPin className="w-7 h-7 text-teal-700 dark:text-teal-400 mx-auto" />
              <p className="text-sm font-bold text-slate-800 dark:text-zinc-100">
                کارتی انتخاب نشده است
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                روی یکی از پین‌های نقشه یا کارت‌های فهرست کلیک کنید تا جزئیات و دکمه‌های ارتباطی آن نمایش داده شود.
              </p>
            </div>
          )}
        </aside>
      </section>
    </main>
  );
};
