import firebaseConfig from './firebase-applet-config.json';
import {
  formatDistanceFa,
  getGeohashSearchPrefixes,
  haversineDistanceKm,
} from './src/lib/geohash.ts';
import { SAMPLE_B_NEARBY_CARDS } from './src/lib/nearbySampleB.ts';
import type {
  GuildType,
  NearbyCardItem,
  NearbyReportReason,
  NearbySortId,
  TemplateId,
} from './src/types.ts';

interface WorkerEnv {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
  NESHAN_API_KEY?: string;
}

interface FirestoreValue {
  nullValue?: null;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  timestampValue?: string;
  stringValue?: string;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
}

interface FirestoreRunQueryRow {
  document?: {
    name?: string;
    fields?: Record<string, FirestoreValue>;
  };
}

interface RawNearbyRecord {
  id: string;
  slug: string;
  guild: GuildType;
  templateId: TemplateId;
  fullName: string;
  jobTitle: string;
  companyName: string;
  bio?: string;
  phone: string;
  website?: string;
  address?: string;
  workingHours?: string;
  logoDataUrl?: string;
  avatarDataUrl?: string;
  socials: NearbyCardItem['socials'];
  maps: NearbyCardItem['maps'];
  lat: number;
  lng: number;
  geohash: string;
  updatedAt: string;
  source: 'firestore' | 'sample-b';
}

const ALLOWED_GUILDS = new Set<GuildType>([
  'restaurant',
  'clinic',
  'shop',
  'salon',
  'lawyer',
  'freelancer',
  'other',
]);

const ALLOWED_REASONS = new Set<NearbyReportReason>([
  'wrong_location',
  'closed_business',
  'wrong_contact',
  'spam',
]);

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function decodeFirestoreValue(val: FirestoreValue | undefined): unknown {
  if (!val) return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('doubleValue' in val) return val.doubleValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    return (val.arrayValue?.values || []).map((item) => decodeFirestoreValue(item));
  }
  if ('mapValue' in val) {
    const out: Record<string, unknown> = {};
    const fields = val.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

function decodeFirestoreFields(
  fields: Record<string, FirestoreValue> | undefined
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!fields) return out;
  for (const [k, v] of Object.entries(fields)) {
    out[k] = decodeFirestoreValue(v);
  }
  return out;
}

function toIsoString(value: unknown): string {
  if (typeof value === 'string' && value) return value;
  return '2026-12-01T00:00:00.000Z';
}

async function fetchFirestoreByGeohashPrefixes(
  prefixes: string[]
): Promise<RawNearbyRecord[]> {
  const seen = new Map<string, RawNearbyRecord>();
  const runQueryUrl = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents:runQuery?key=${firebaseConfig.apiKey}`;

  await Promise.all(
    prefixes.map(async (prefix) => {
      try {
        const res = await fetch(runQueryUrl, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            structuredQuery: {
              from: [{ collectionId: 'nearbyDirectory' }],
              where: {
                compositeFilter: {
                  op: 'AND',
                  filters: [
                    {
                      fieldFilter: {
                        field: { fieldPath: 'geohash' },
                        op: 'GREATER_THAN_OR_EQUAL',
                        value: { stringValue: prefix },
                      },
                    },
                    {
                      fieldFilter: {
                        field: { fieldPath: 'geohash' },
                        op: 'LESS_THAN_OR_EQUAL',
                        value: { stringValue: `${prefix}\uf8ff` },
                      },
                    },
                  ],
                },
              },
              orderBy: [
                {
                  field: { fieldPath: 'geohash' },
                  direction: 'ASCENDING',
                },
              ],
              limit: 100,
            },
          }),
        });

        if (!res.ok) return;
        const rows = (await res.json()) as FirestoreRunQueryRow[];
        if (!Array.isArray(rows)) return;

        for (const row of rows) {
          const doc = row.document;
          if (!doc?.name || !doc.fields) continue;
          const docId = doc.name.split('/').pop() || '';
          if (!docId) continue;

          const d = decodeFirestoreFields(doc.fields);
          if (d.nearbyVisible === false) continue;

          const lat = Number(d.lat);
          const lng = Number(d.lng);
          const geohash = String(d.geohash || '');
          if (!Number.isFinite(lat) || !Number.isFinite(lng) || !geohash) continue;

          seen.set(docId, {
            id: docId,
            slug: String(d.slug || docId),
            guild: (ALLOWED_GUILDS.has(d.guild as GuildType)
              ? d.guild
              : 'other') as GuildType,
            templateId: String(d.templateId || 'classic') as TemplateId,
            fullName: String(d.fullName || ''),
            jobTitle: String(d.jobTitle || ''),
            companyName: String(d.companyName || ''),
            bio: typeof d.bio === 'string' ? d.bio : undefined,
            phone: String(d.phone || ''),
            website: typeof d.website === 'string' ? d.website : undefined,
            address: typeof d.address === 'string' ? d.address : undefined,
            workingHours:
              typeof d.workingHours === 'string' ? d.workingHours : undefined,
            logoDataUrl:
              typeof d.logoDataUrl === 'string' ? d.logoDataUrl : undefined,
            avatarDataUrl:
              typeof d.avatarDataUrl === 'string' ? d.avatarDataUrl : undefined,
            socials: (d.socials as NearbyCardItem['socials']) || {},
            maps: (d.maps as NearbyCardItem['maps']) || {},
            lat,
            lng,
            geohash,
            updatedAt: toIsoString(d.updatedAt),
            source: d.isSampleB ? 'sample-b' : 'firestore',
          });
        }
      } catch {
        // Silently fall back to Sample B results when Firestore REST is unreachable
      }
    })
  );

  return Array.from(seen.values());
}

/**
 * Transient edge Geohash search over Firestore nearbyDirectory + Sample B.
 * Searcher coordinates are processed strictly in-memory and never stored or logged.
 */
async function handleNearbySearch(request: Request, env: WorkerEnv): Promise<Response> {
  let body: {
    lat?: unknown;
    lng?: unknown;
    radiusKm?: unknown;
    guild?: unknown;
    sort?: unknown;
    excludeIds?: unknown;
  } = {};

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonResponse({ error: 'بدنه درخواست معتبر نیست.' }, 400);
  }

  const lat = Number(body.lat);
  const lng = Number(body.lng);
  const rawRadius = Number(body.radiusKm ?? 5);
  const radiusKm = Number.isFinite(rawRadius)
    ? Math.min(50, Math.max(0.5, rawRadius))
    : 5;

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return jsonResponse({ error: 'مختصات جغرافیایی نامعتبر است.' }, 400);
  }

  const guildFilter =
    typeof body.guild === 'string' && ALLOWED_GUILDS.has(body.guild as GuildType)
      ? (body.guild as GuildType)
      : 'all';

  const sortMode: NearbySortId =
    body.sort === 'newest' || body.sort === 'name' ? body.sort : 'distance';

  const excludeSet = new Set<string>(
    Array.isArray(body.excludeIds)
      ? body.excludeIds.filter((v): v is string => typeof v === 'string').slice(0, 100)
      : []
  );

  const geohashPrefixes = getGeohashSearchPrefixes(lat, lng, radiusKm);
  const firestoreRecords = await fetchFirestoreByGeohashPrefixes(geohashPrefixes);

  const mergedMap = new Map<string, RawNearbyRecord>();
  for (const rec of firestoreRecords) {
    mergedMap.set(rec.id, rec);
  }

  for (const sample of SAMPLE_B_NEARBY_CARDS) {
    if (mergedMap.has(sample.id)) continue;
    if (!geohashPrefixes.some((prefix) => sample.geohash.startsWith(prefix))) {
      continue;
    }
    mergedMap.set(sample.id, {
      id: sample.id,
      slug: sample.slug,
      guild: sample.guild,
      templateId: sample.templateId,
      fullName: sample.fullName,
      jobTitle: sample.jobTitle,
      companyName: sample.companyName,
      bio: sample.bio,
      phone: sample.phone,
      address: sample.address,
      workingHours: sample.workingHours,
      socials: sample.socials,
      maps: sample.maps,
      lat: sample.lat,
      lng: sample.lng,
      geohash: sample.geohash,
      updatedAt: sample.updatedAt,
      source: 'sample-b',
    });
  }

  const candidates = Array.from(mergedMap.values());
  const matched: NearbyCardItem[] = [];

  for (const item of candidates) {
    if (excludeSet.has(item.id)) continue;
    if (guildFilter !== 'all' && item.guild !== guildFilter) continue;

    const distanceKm = haversineDistanceKm(lat, lng, item.lat, item.lng);
    if (distanceKm > radiusKm) continue;

    matched.push({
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
      location: { lat: item.lat, lng: item.lng },
      geohash: item.geohash,
      distanceKm,
      distanceLabelFa: formatDistanceFa(distanceKm),
      updatedAt: item.updatedAt,
      source: item.source,
    });
  }

  matched.sort((a, b) => {
    if (sortMode === 'newest') {
      return b.updatedAt.localeCompare(a.updatedAt);
    }
    if (sortMode === 'name') {
      return a.fullName.localeCompare(b.fullName, 'fa');
    }
    return a.distanceKm - b.distanceKm;
  });

  return jsonResponse({
    items: matched,
    meta: {
      engine: 'firestore-geohash',
      geohashPrefixes,
      radiusKm,
      totalScanned: candidates.length,
      returnedCount: matched.length,
      hasNeshanKey: Boolean(env.NESHAN_API_KEY),
    },
  });
}

async function handleNearbyReport(request: Request): Promise<Response> {
  let body: { cardId?: unknown; reason?: unknown } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonResponse({ error: 'اطلاعات گزارش معتبر نیست.' }, 400);
  }

  if (
    typeof body.cardId !== 'string' ||
    !body.cardId ||
    typeof body.reason !== 'string' ||
    !ALLOWED_REASONS.has(body.reason as NearbyReportReason)
  ) {
    return jsonResponse({ error: 'اطلاعات گزارش معتبر نیست.' }, 400);
  }

  return jsonResponse({
    ok: true,
    reportId: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  });
}

async function handleNeshanSearch(url: URL, env: WorkerEnv): Promise<Response> {
  const apiKey = env.NESHAN_API_KEY;
  if (!apiKey) {
    return jsonResponse({ error: 'NESHAN_API_KEY تنظیم نشده است.' }, 503);
  }

  const term = (url.searchParams.get('term') || '').trim();
  const lat = Number(url.searchParams.get('lat') ?? 35.6997);
  const lng = Number(url.searchParams.get('lng') ?? 51.338);
  if (!term) {
    return jsonResponse({ items: [] });
  }

  try {
    const upstreamUrl = `https://api.neshan.org/v1/search?term=${encodeURIComponent(
      term
    )}&lat=${lat}&lng=${lng}`;
    const upstream = await fetch(upstreamUrl, {
      headers: { 'Api-Key': apiKey },
    });
    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  } catch {
    return jsonResponse({ error: 'خطا در ارتباط با سرویس نشان.' }, 502);
  }
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse({
        ok: true,
        runtime: 'cloudflare-workers',
        nearbyEngine: 'firestore-geohash',
        hasNeshanKey: Boolean(env.NESHAN_API_KEY),
      });
    }

    if (pathname === '/api/nearby/search' && request.method === 'POST') {
      return handleNearbySearch(request, env);
    }

    if (pathname === '/api/nearby/report' && request.method === 'POST') {
      return handleNearbyReport(request);
    }

    if (pathname === '/api/neshan/search' && request.method === 'GET') {
      return handleNeshanSearch(url, env);
    }

    if (pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'Not Found' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
