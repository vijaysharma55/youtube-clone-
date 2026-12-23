import type { Short, Video } from '../data/mockData';

export type CampaignType = 'direct_sponsor' | 'partner_promo' | 'house_promo';

export type AdSlotType =
  | 'pre_roll_skippable'
  | 'pre_roll_bumper'
  | 'mid_roll'
  | 'post_roll'
  | 'banner'
  | 'companion'
  | 'shorts_card'
  | 'shorts_strip';

export type MonetizationEligibilityStatus = 'eligible' | 'limited' | 'ineligible' | 'off';

export type AdSourceMode = 'internal_only' | 'direct_and_internal' | 'hybrid_future';

export interface AdFormatToggles {
  preRoll: boolean;
  midRoll: boolean;
  postRoll: boolean;
  banner: boolean;
}

export interface InternalAdCampaign {
  id: string;
  type: CampaignType;
  advertiser: string;
  domain: string;
  headline: string;
  description: string;
  ctaLabel: string;
  badgeText: string;
  accentHex: string;
  imageUrl: string;
  categories: string[];
  skippable: boolean;
  durationSeconds: number;
  maxPerSession: number;
  isBillable: boolean;
  whyText: string;
}

export interface AdSessionState {
  videosWatchedSincePreRoll: number;
  lastPreRollAt: number;
  bannerDismissedUntil: number;
  lastMidRollAt: number;
  midRollsInCurrentVideo: number;
  shortsViewedSinceAd: number;
  campaignImpressions: Record<string, number>;
  impressionLogCount: number;
}

const SESSION_KEY = 'wetube_ad_session_v1';

export const REVENUE_SPLIT = {
  videoCreatorShare: 0.55,
  videoPlatformShare: 0.45,
  shortsCreatorShare: 0.45,
  shortsPlatformShare: 0.55,
  marketplaceSponsorCreatorShare: 0.9,
  marketplaceSponsorPlatformShare: 0.1
} as const;

export const AD_FREQUENCY_LIMITS = {
  preRollEveryNVideos: 2,
  preRollCooldownMs: 10 * 60 * 1000,
  midRollMinVideoSeconds: 8 * 60,
  midRollSpacingMs: 7 * 60 * 1000,
  midRollMaxPerVideo: 3,
  bannerDismissCooldownMs: 15 * 60 * 1000,
  bannerAutoDismissMs: 12 * 1000,
  shortsEveryN: 4,
  defaultCampaignMaxPerSession: 2
} as const;

export const DEFAULT_INTERNAL_CAMPAIGNS: InternalAdCampaign[] = [
  {
    id: 'cmp-direct-framer',
    type: 'direct_sponsor',
    advertiser: 'Lumen UI Kit',
    domain: 'lumenui.internal',
    headline: 'Ship dark-mode dashboards twice as fast',
    description: 'Accessible React & Tailwind blocks crafted for creator platforms and SaaS teams.',
    ctaLabel: 'Explore Kit',
    badgeText: 'Direct Sponsor',
    accentHex: '#3ea6ff',
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=900&auto=format&fit=crop&q=80',
    categories: ['Coding', 'Design Systems', 'Tech & AI'],
    skippable: true,
    durationSeconds: 15,
    maxPerSession: 2,
    isBillable: true,
    whyText: 'Direct-sold WeTube sponsorship matched to this video category. No external tracking or ad networks are used.'
  },
  {
    id: 'cmp-direct-audio',
    type: 'direct_sponsor',
    advertiser: 'PulseDeck Audio',
    domain: 'pulsedeck.internal',
    headline: 'Studio-grade voice isolation in one click',
    description: 'Built for podcasters, live streamers, and mobile creators recording on the go.',
    ctaLabel: 'Try Free',
    badgeText: 'Direct Sponsor',
    accentHex: '#eab308',
    imageUrl: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=900&auto=format&fit=crop&q=80',
    categories: ['Podcasts', 'Music', 'Gaming', 'Soundtracks'],
    skippable: true,
    durationSeconds: 15,
    maxPerSession: 2,
    isBillable: true,
    whyText: 'Internal sponsor placement booked directly through WeTube without third-party profiling.'
  },
  {
    id: 'cmp-bumper-cloud',
    type: 'direct_sponsor',
    advertiser: 'NovaHost',
    domain: 'novahost.internal',
    headline: 'Instant global video previews',
    description: 'Zero-config edge hosting for creative portfolios and product demos.',
    ctaLabel: 'Learn More',
    badgeText: 'Bumper Ad',
    accentHex: '#46c992',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=900&auto=format&fit=crop&q=80',
    categories: ['All'],
    skippable: false,
    durationSeconds: 5,
    maxPerSession: 2,
    isBillable: true,
    whyText: 'Short 5-second non-skippable WeTube bumper campaign from a direct partner.'
  },
  {
    id: 'cmp-partner-design',
    type: 'partner_promo',
    advertiser: 'Creator Spotlight',
    domain: 'wetube.studio/@designlab_hq',
    headline: 'Featured Series: Dark UI Systems',
    description: 'Cross-promotion from a WeTube partner channel covering responsive layouts and tokens.',
    ctaLabel: 'Watch Series',
    badgeText: 'Partner Promo',
    accentHex: '#c084fc',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=900&auto=format&fit=crop&q=80',
    categories: ['Design Systems', 'Coding', 'Cinematography'],
    skippable: true,
    durationSeconds: 12,
    maxPerSession: 2,
    isBillable: true,
    whyText: 'Partner creator cross-promotion curated inside WeTube. Your viewing stays strictly private to this session.'
  },
  {
    id: 'cmp-house-studio',
    type: 'house_promo',
    advertiser: 'WeTube Studio',
    domain: 'wetube.studio',
    headline: 'Manage videos, Shorts & monetization in one place',
    description: 'Switch roles, customize your channel banner, and track estimated earnings inside WeTube.',
    ctaLabel: 'Open Studio',
    badgeText: 'WeTube Promo',
    accentHex: '#e1002d',
    imageUrl: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=900&auto=format&fit=crop&q=80',
    categories: ['All'],
    skippable: true,
    durationSeconds: 10,
    maxPerSession: 3,
    isBillable: false,
    whyText: 'Platform-owned WeTube house promotion shown when paid sponsor slots are unfilled. Generates $0 creator billing.'
  },
  {
    id: 'cmp-house-live',
    type: 'house_promo',
    advertiser: 'WeTube Live',
    domain: 'wetube.studio/live',
    headline: 'Go live straight from your browser',
    description: 'Stream Q&As, coding sessions, and premieres with zero extra software.',
    ctaLabel: 'Start Live',
    badgeText: 'WeTube Promo',
    accentHex: '#2d98e1',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&auto=format&fit=crop&q=80',
    categories: ['All'],
    skippable: false,
    durationSeconds: 5,
    maxPerSession: 2,
    isBillable: false,
    whyText: 'WeTube house feature spotlight displayed with session-only frequency capping.'
  }
];

const DEFAULT_SESSION_STATE: AdSessionState = {
  videosWatchedSincePreRoll: 1, // allows first eligible video to demonstrate pre-roll cleanly
  lastPreRollAt: 0,
  bannerDismissedUntil: 0,
  lastMidRollAt: 0,
  midRollsInCurrentVideo: 0,
  shortsViewedSinceAd: 0,
  campaignImpressions: {},
  impressionLogCount: 0
};

let inMemorySession: AdSessionState = { ...DEFAULT_SESSION_STATE };

export function getAdSession(): AdSessionState {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return inMemorySession;
    const parsed = JSON.parse(raw) as Partial<AdSessionState>;
    inMemorySession = {
      ...DEFAULT_SESSION_STATE,
      ...parsed,
      campaignImpressions: parsed.campaignImpressions || {}
    };
    return inMemorySession;
  } catch {
    return inMemorySession;
  }
}

function saveAdSession(state: AdSessionState): void {
  inMemorySession = state;
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(state));
  } catch {
    // Ignore restricted sessionStorage environments
  }
}

export function resetVideoMidRollCount(): void {
  const s = getAdSession();
  saveAdSession({ ...s, midRollsInCurrentVideo: 0 });
}

export function canShowPreRoll(bypassFrequency = false): boolean {
  if (bypassFrequency) return true;
  const s = getAdSession();
  const now = Date.now();
  const cooledDown =
    s.lastPreRollAt === 0 || now - s.lastPreRollAt >= AD_FREQUENCY_LIMITS.preRollCooldownMs;
  const enoughVideos = s.videosWatchedSincePreRoll + 1 >= AD_FREQUENCY_LIMITS.preRollEveryNVideos;
  return cooledDown || enoughVideos;
}

export function recordPreRollSkippedOrWatched(campaignId?: string): void {
  const s = getAdSession();
  const nextImpressions = { ...s.campaignImpressions };
  if (campaignId) {
    nextImpressions[campaignId] = (nextImpressions[campaignId] || 0) + 1;
  }
  saveAdSession({
    ...s,
    videosWatchedSincePreRoll: 0,
    lastPreRollAt: Date.now(),
    campaignImpressions: nextImpressions,
    impressionLogCount: s.impressionLogCount + 1
  });
}

export function recordVideoWatchWithoutPreRoll(): void {
  const s = getAdSession();
  saveAdSession({
    ...s,
    videosWatchedSincePreRoll: s.videosWatchedSincePreRoll + 1
  });
}

export function canShowBanner(): boolean {
  const s = getAdSession();
  return Date.now() >= s.bannerDismissedUntil;
}

export function recordBannerDismissed(): void {
  const s = getAdSession();
  saveAdSession({
    ...s,
    bannerDismissedUntil: Date.now() + AD_FREQUENCY_LIMITS.bannerDismissCooldownMs
  });
}

export function recordCampaignImpression(campaignId: string): void {
  const s = getAdSession();
  saveAdSession({
    ...s,
    campaignImpressions: {
      ...s.campaignImpressions,
      [campaignId]: (s.campaignImpressions[campaignId] || 0) + 1
    },
    impressionLogCount: s.impressionLogCount + 1
  });
}

export function canShowMidRoll(video: Video, bypassCooldown = false): boolean {
  if (video.source === 'external') return false;
  if ((video.durationSeconds || 0) < AD_FREQUENCY_LIMITS.midRollMinVideoSeconds) return false;
  if (bypassCooldown) return true;
  const s = getAdSession();
  if (s.midRollsInCurrentVideo >= AD_FREQUENCY_LIMITS.midRollMaxPerVideo) return false;
  if (s.lastMidRollAt === 0) return true;
  return Date.now() - s.lastMidRollAt >= AD_FREQUENCY_LIMITS.midRollSpacingMs;
}

export function recordMidRollShown(campaignId: string): void {
  const s = getAdSession();
  saveAdSession({
    ...s,
    lastMidRollAt: Date.now(),
    midRollsInCurrentVideo: s.midRollsInCurrentVideo + 1,
    campaignImpressions: {
      ...s.campaignImpressions,
      [campaignId]: (s.campaignImpressions[campaignId] || 0) + 1
    },
    impressionLogCount: s.impressionLogCount + 1
  });
}

export function pickCampaignForSlot(
  slot: AdSlotType,
  category?: string,
  ignoreCap = false
): InternalAdCampaign | null {
  const s = getAdSession();
  const priorityOrder: CampaignType[] = ['direct_sponsor', 'partner_promo', 'house_promo'];

  const slotFiltered = DEFAULT_INTERNAL_CAMPAIGNS.filter((c) => {
    if (slot === 'pre_roll_bumper') return !c.skippable;
    if (slot === 'pre_roll_skippable') return c.skippable;
    return true;
  });

  const pool = slotFiltered.length > 0 ? slotFiltered : DEFAULT_INTERNAL_CAMPAIGNS;

  for (const type of priorityOrder) {
    const byType = pool.filter((c) => c.type === type);
    const matchingCategory = category
      ? byType.filter(
          (c) =>
            c.categories.includes('All') ||
            c.categories.some((cat) => cat.toLowerCase() === category.toLowerCase())
        )
      : byType;

    const candidates = matchingCategory.length > 0 ? matchingCategory : byType;
    const withinCap = ignoreCap
      ? candidates
      : candidates.filter(
          (c) =>
            (s.campaignImpressions[c.id] || 0) <
            (c.maxPerSession || AD_FREQUENCY_LIMITS.defaultCampaignMaxPerSession)
        );

    if (withinCap.length > 0) {
      return withinCap[s.impressionLogCount % withinCap.length];
    }
  }

  return ignoreCap ? pool[0] : null;
}

export function getVideoMonetizationInfo(
  video: Video,
  globalAdsEnabled = true
): {
  status: MonetizationEligibilityStatus;
  label: string;
  reason: string;
} {
  if (!globalAdsEnabled) {
    return {
      status: 'off',
      label: 'Off',
      reason: 'Global channel monetization is turned off in Studio.'
    };
  }
  if (video.monetizationEnabled === false) {
    return {
      status: 'off',
      label: 'Off',
      reason: 'Monetization is manually turned off for this video.'
    };
  }
  if (video.source === 'external' && video.isEnabled === false) {
    return {
      status: 'ineligible',
      label: 'Ineligible',
      reason: 'External embedded video is disabled by an administrator.'
    };
  }
  if (video.visibility === 'private' || video.visibility === 'unlisted') {
    return {
      status: 'ineligible',
      label: 'Ineligible',
      reason: `${video.visibility === 'private' ? 'Private' : 'Unlisted'} videos do not serve ads.`
    };
  }
  if (video.monetizationStatus === 'ineligible') {
    return {
      status: 'ineligible',
      label: 'Ineligible',
      reason: video.monetizationReviewReason || 'Policy or copyright restriction prevents ads.'
    };
  }
  if (video.monetizationStatus === 'under_review') {
    return {
      status: 'limited',
      label: 'Under review',
      reason: 'Appeal submitted — limited internal promotions until review completes.'
    };
  }
  if (video.madeForKids || video.monetizationStatus === 'limited') {
    return {
      status: 'limited',
      label: 'Limited',
      reason: video.madeForKids
        ? 'Made-for-kids content runs non-targeted internal promotions only.'
        : video.monetizationReviewReason || 'Limited advertiser suitability — house promos eligible.'
    };
  }
  return {
    status: 'eligible',
    label: 'Eligible',
    reason:
      video.source === 'external'
        ? 'Eligible for WeTube UI pre-roll slate & companion banner outside the YouTube iframe.'
        : 'Eligible for internal pre-roll, mid-roll (>8m), post-roll, and player banner overlays.'
  };
}

export function estimateVideoEarnings(
  video: Video,
  globalAdsEnabled = true
): {
  grossUsd: number;
  creatorShareUsd: number;
  platformShareUsd: number;
  rpmUsd: number;
  monetizedPlaybacks: number;
} {
  const { status } = getVideoMonetizationInfo(video, globalAdsEnabled);
  if (status === 'off' || status === 'ineligible' || !video.views) {
    return {
      grossUsd: 0,
      creatorShareUsd: 0,
      platformShareUsd: 0,
      rpmUsd: 0,
      monetizedPlaybacks: 0
    };
  }

  const baseRpm = video.source === 'external' ? 1.15 : video.durationSeconds >= 480 ? 3.45 : 2.15;
  const statusFactor = status === 'limited' ? 0.35 : 1;
  const monetizedRate = video.source === 'external' ? 0.42 : 0.64;
  const monetizedPlaybacks = Math.round(video.views * monetizedRate * statusFactor);
  const grossUsd = (monetizedPlaybacks / 1000) * (baseRpm / REVENUE_SPLIT.videoCreatorShare);
  const creatorShareUsd = grossUsd * REVENUE_SPLIT.videoCreatorShare;
  const platformShareUsd = grossUsd * REVENUE_SPLIT.videoPlatformShare;
  const rpmUsd = video.views > 0 ? (creatorShareUsd / video.views) * 1000 : 0;

  return {
    grossUsd: Number(grossUsd.toFixed(2)),
    creatorShareUsd: Number(creatorShareUsd.toFixed(2)),
    platformShareUsd: Number(platformShareUsd.toFixed(2)),
    rpmUsd: Number(rpmUsd.toFixed(2)),
    monetizedPlaybacks
  };
}

export function estimateShortsPoolEarnings(
  shorts: Short[],
  globalAdsEnabled = true
): {
  grossUsd: number;
  creatorShareUsd: number;
  platformShareUsd: number;
  totalViews: number;
} {
  if (!globalAdsEnabled || shorts.length === 0) {
    return { grossUsd: 0, creatorShareUsd: 0, platformShareUsd: 0, totalViews: 0 };
  }
  const parseCompact = (val: string) => {
    const cleaned = val.replace(/,/g, '').trim().toUpperCase();
    const num = parseFloat(cleaned) || 0;
    if (cleaned.endsWith('M')) return num * 1_000_000;
    if (cleaned.endsWith('K')) return num * 1_000;
    return num;
  };
  const totalViews = shorts.reduce((acc, s) => acc + parseCompact(s.views), 0);
  const grossUsd = (totalViews / 1000) * 0.08;
  return {
    grossUsd: Number(grossUsd.toFixed(2)),
    creatorShareUsd: Number((grossUsd * REVENUE_SPLIT.shortsCreatorShare).toFixed(2)),
    platformShareUsd: Number((grossUsd * REVENUE_SPLIT.shortsPlatformShare).toFixed(2)),
    totalViews
  };
}

export interface MonthlyPerformanceRow {
  id: string;
  month: string;
  grossUsd: number;
  creatorShareUsd: number;
  platformShareUsd: number;
  status: 'Estimated' | 'Pending Threshold' | 'Scheduled' | 'Paid';
  deltaPct: string;
}

export const MONTHLY_PERFORMANCE_ROWS: MonthlyPerformanceRow[] = [
  {
    id: 'm-dec',
    month: 'Dec 2026',
    grossUsd: 412.8,
    creatorShareUsd: 221.6,
    platformShareUsd: 191.2,
    status: 'Estimated',
    deltaPct: '+14.2%'
  },
  {
    id: 'm-nov',
    month: 'Nov 2026',
    grossUsd: 361.4,
    creatorShareUsd: 194.1,
    platformShareUsd: 167.3,
    status: 'Scheduled',
    deltaPct: '+8.5%'
  },
  {
    id: 'm-oct',
    month: 'Oct 2026',
    grossUsd: 333.0,
    creatorShareUsd: 178.9,
    platformShareUsd: 154.1,
    status: 'Paid',
    deltaPct: '+5.1%'
  },
  {
    id: 'm-sep',
    month: 'Sep 2026',
    grossUsd: 316.8,
    creatorShareUsd: 169.4,
    platformShareUsd: 147.4,
    status: 'Paid',
    deltaPct: '-2.3%'
  },
  {
    id: 'm-aug',
    month: 'Aug 2026',
    grossUsd: 324.2,
    creatorShareUsd: 173.8,
    platformShareUsd: 150.4,
    status: 'Paid',
    deltaPct: '+11.4%'
  },
  {
    id: 'm-jul',
    month: 'Jul 2026',
    grossUsd: 291.0,
    creatorShareUsd: 156.2,
    platformShareUsd: 134.8,
    status: 'Paid',
    deltaPct: '+6.0%'
  }
];
