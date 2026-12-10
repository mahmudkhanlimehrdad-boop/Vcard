import type { BusinessCard, MapLinks, SocialLinks } from '../types';
import { toEnglishDigits } from './slug';

export interface SocialPlatformMeta {
  key: keyof SocialLinks;
  labelFa: string;
  placeholder: string;
  buildUrl: (raw: string) => string;
}

function normalizeHandleOrUrl(raw: string, baseUrl: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const handle = trimmed.replace(/^@+/, '');
  return `${baseUrl}${encodeURIComponent(handle)}`;
}

export const SOCIAL_PLATFORMS: SocialPlatformMeta[] = [
  {
    key: 'instagram',
    labelFa: 'اینستاگرام',
    placeholder: 'آیدی یا لینک (مثلاً studio_pars)',
    buildUrl: (raw) => normalizeHandleOrUrl(raw, 'https://instagram.com/'),
  },
  {
    key: 'telegram',
    labelFa: 'تلگرام',
    placeholder: 'آیدی یا لینک (مثلاً @mychannel)',
    buildUrl: (raw) => normalizeHandleOrUrl(raw, 'https://t.me/'),
  },
  {
    key: 'whatsapp',
    labelFa: 'واتساپ',
    placeholder: 'شماره موبایل یا لینک (مثلاً 09123456789)',
    buildUrl: (raw) => {
      const trimmed = raw.trim();
      if (!trimmed) return '';
      if (/^https?:\/\//i.test(trimmed)) return trimmed;
      let digits = toEnglishDigits(trimmed).replace(/\D/g, '');
      if (digits.startsWith('0')) {
        digits = `98${digits.slice(1)}`;
      }
      return `https://wa.me/${digits}`;
    },
  },
  {
    key: 'eitaa',
    labelFa: 'ایتا',
    placeholder: 'آیدی یا لینک ایتا',
    buildUrl: (raw) => normalizeHandleOrUrl(raw, 'https://eitaa.com/'),
  },
  {
    key: 'rubika',
    labelFa: 'روبیکا',
    placeholder: 'آیدی یا لینک روبیکا',
    buildUrl: (raw) => normalizeHandleOrUrl(raw, 'https://rubika.ir/'),
  },
  {
    key: 'bale',
    labelFa: 'بله',
    placeholder: 'آیدی یا لینک پیام‌رسان بله',
    buildUrl: (raw) => normalizeHandleOrUrl(raw, 'https://ble.ir/'),
  },
  {
    key: 'linkedin',
    labelFa: 'لینکدین',
    placeholder: 'نام کاربری یا لینک پروفایل',
    buildUrl: (raw) => normalizeHandleOrUrl(raw, 'https://linkedin.com/in/'),
  },
];

export interface MapProviderLink {
  key: keyof MapLinks;
  labelFa: string;
  url: string;
  accentClass: string;
}

export function extractCoordsFromMapUrl(
  url: string
): { lat: number; lng: number } | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  // Matches @lat,lng or q=lat,lng or ll=lat,lng or #zoom/lat/lng
  const patterns = [
    /@(-?\d+\.\d+),(-?\d+\.\d+)/,
    /[?&](?:q|query|ll|center)=(-?\d+\.\d+),(-?\d+\.\d+)/,
    /#\d+(?:\.\d+)?\/(-?\d+\.\d+)\/(-?\d+\.\d+)/,
  ];

  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[2]);
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
      ) {
        return { lat, lng };
      }
    }
  }
  return null;
}

export function getAvailableMapLinks(card: BusinessCard): MapProviderLink[] {
  const result: MapProviderLink[] = [];
  const loc = card.location;

  const neshanUrl = card.maps.neshan?.trim()
    ? ensureHttpUrl(card.maps.neshan)
    : loc
    ? `https://neshan.org/maps/@${loc.lat.toFixed(6)},${loc.lng.toFixed(6)},16z`
    : '';

  const baladUrl = card.maps.balad?.trim()
    ? ensureHttpUrl(card.maps.balad)
    : loc
    ? `https://balad.ir/#16/${loc.lat.toFixed(6)}/${loc.lng.toFixed(6)}`
    : '';

  const googleUrl = card.maps.googleMaps?.trim()
    ? ensureHttpUrl(card.maps.googleMaps)
    : loc
    ? `https://www.google.com/maps/search/?api=1&query=${loc.lat.toFixed(6)},${loc.lng.toFixed(6)}`
    : '';

  if (neshanUrl) {
    result.push({
      key: 'neshan',
      labelFa: 'مسیریابی با نشان',
      url: neshanUrl,
      accentClass: 'bg-blue-600 text-white hover:bg-blue-700',
    });
  }
  if (baladUrl) {
    result.push({
      key: 'balad',
      labelFa: 'مسیریابی با بلد',
      url: baladUrl,
      accentClass: 'bg-emerald-600 text-white hover:bg-emerald-700',
    });
  }
  if (googleUrl) {
    result.push({
      key: 'googleMaps',
      labelFa: 'مسیریابی با گوگل‌مپ',
      url: googleUrl,
      accentClass: 'bg-slate-800 text-white hover:bg-slate-900 dark:bg-zinc-700 dark:hover:bg-zinc-600',
    });
  }
  return result;
}

export function ensureHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getPublicCardUrl(slug: string): string {
  if (typeof window === 'undefined') return `/c/${slug}`;
  return `${window.location.origin}/c/${slug}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export async function shareCard(card: BusinessCard): Promise<'shared' | 'copied' | 'failed'> {
  const url = getPublicCardUrl(card.slug);
  const title = `${card.fullName}${card.companyName ? ` | ${card.companyName}` : ''}`;
  const text = `کارت ویزیت دیجیتال ${card.fullName} — ${card.jobTitle}`;

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return 'shared';
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return 'failed';
      }
    }
  }

  const copied = await copyToClipboard(url);
  return copied ? 'copied' : 'failed';
}
