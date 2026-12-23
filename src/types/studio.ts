import type { AdFormatToggles, AdSourceMode } from './monetization';

export type StudioTab =
  | 'dashboard'
  | 'content'
  | 'analytics'
  | 'comments'
  | 'subtitles'
  | 'monetization'
  | 'customization'
  | 'audio-library'
  | 'settings'
  | 'alerts'
  | 'permissions';

export const STUDIO_TAB_HASHES: StudioTab[] = [
  'dashboard',
  'content',
  'analytics',
  'comments',
  'subtitles',
  'monetization',
  'customization',
  'audio-library',
  'settings',
  'alerts',
  'permissions'
];

export function resolveStudioTabFromHash(hash: string): StudioTab | null {
  const cleaned = hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!cleaned) return null;
  return (STUDIO_TAB_HASHES.find((t) => t === cleaned) as StudioTab | undefined) || null;
}

export type StudioRole = 'owner' | 'manager' | 'editor';

export type StudioCommentStatus = 'published' | 'held' | 'spam';

export interface StudioComment {
  id: string;
  videoId: string;
  videoTitle: string;
  author: string;
  avatar: string;
  text: string;
  timestamp: string;
  likes: number;
  status: StudioCommentStatus;
  pinned?: boolean;
  hidden?: boolean;
  reply?: {
    text: string;
    author: string;
    timestamp: string;
  };
}

export type StudioAlertType = 'copyright' | 'policy' | 'monetization';

export interface StudioAlert {
  id: string;
  type: StudioAlertType;
  severity: 'warning' | 'info' | 'critical' | 'success';
  title: string;
  message: string;
  timestamp: string;
  videoId?: string;
  videoTitle?: string;
  policyCode?: string;
  removalReason?: string;
  appealStatus?: 'none' | 'pending' | 'granted' | 'denied';
  targetType?: 'video' | 'short' | 'comment' | 'account';
  read: boolean;
  dismissed?: boolean;
}

export interface StudioTeamMember {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: StudioRole;
  addedAt: string;
}

export interface StudioMonetizationState {
  globalAdsEnabled: boolean;
  agreementAccepted: boolean;
  agreementAcceptedAt?: string;
  defaultAdFormats: AdFormatToggles;
  sourceMode: AdSourceMode;
  estimatedEarningsUsd: number;
  watchUiEarningsUsd: number;
  shortsEarningsUsd: number;
  payoutThresholdUsd: number;
  taxInfoComplete: boolean;
  payoutMethodLinked: boolean;
}

export interface StudioPersistedState {
  comments: StudioComment[];
  alerts: StudioAlert[];
  monetization: StudioMonetizationState;
  team: StudioTeamMember[];
  activeRole: StudioRole;
  deletedVideoIds: string[];
  deletedShortIds: string[];
}

export const STUDIO_STORAGE_KEY = 'wetube_creator_studio_v1';

export const ROLE_PERMISSIONS: Record<
  StudioRole,
  {
    label: string;
    summary: string;
    canEditMetadata: boolean;
    canPublishPublic: boolean;
    canDeleteContent: boolean;
    canManageMonetization: boolean;
    canModerateComments: boolean;
    canCustomizeChannel: boolean;
    canManagePermissions: boolean;
  }
> = {
  owner: {
    label: 'Owner',
    summary: 'Full access to content, monetization, customization, alerts, and team roles.',
    canEditMetadata: true,
    canPublishPublic: true,
    canDeleteContent: true,
    canManageMonetization: true,
    canModerateComments: true,
    canCustomizeChannel: true,
    canManagePermissions: true
  },
  manager: {
    label: 'Manager',
    summary: 'Can edit/delete content, moderate comments, and respond to alerts. Cannot change roles or monetization payouts.',
    canEditMetadata: true,
    canPublishPublic: true,
    canDeleteContent: true,
    canManageMonetization: false,
    canModerateComments: true,
    canCustomizeChannel: true,
    canManagePermissions: false
  },
  editor: {
    label: 'Editor',
    summary: 'Can edit drafts, metadata, and thumbnails and view analytics. Cannot delete content, publish publicly, or manage monetization.',
    canEditMetadata: true,
    canPublishPublic: false,
    canDeleteContent: false,
    canManageMonetization: false,
    canModerateComments: false,
    canCustomizeChannel: false,
    canManagePermissions: false
  }
};

export const DEFAULT_STUDIO_COMMENTS: StudioComment[] = [];

export const DEFAULT_STUDIO_ALERTS: StudioAlert[] = [
  {
    id: 'al-1',
    type: 'monetization',
    severity: 'success',
    title: 'WeTube UI Ad Slots Eligible',
    message: 'Your channel is eligible for WeTube monetization previews on uploaded videos and Shorts.',
    timestamp: 'Today, 09:10 AM',
    read: false
  },
  {
    id: 'al-3',
    type: 'policy',
    severity: 'info',
    title: 'Community Guidelines Active',
    message: 'No active policy strikes. Upload original videos and keep titles and descriptions accurate.',
    timestamp: '3 days ago',
    read: true
  }
];

export const DEFAULT_TEAM_MEMBERS: StudioTeamMember[] = [
  {
    id: 'tm-1',
    name: 'Alex Designer',
    email: 'alex@wetube.studio',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    role: 'owner',
    addedAt: 'Channel creator'
  },
  {
    id: 'tm-2',
    name: 'Neha Patel',
    email: 'neha.ops@wetube.studio',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    role: 'manager',
    addedAt: 'Added Oct 2026'
  },
  {
    id: 'tm-3',
    name: 'Samir Khan',
    email: 'samir.edit@wetube.studio',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    role: 'editor',
    addedAt: 'Added Nov 2026'
  }
];

export const DEFAULT_STUDIO_STATE: StudioPersistedState = {
  comments: DEFAULT_STUDIO_COMMENTS,
  alerts: DEFAULT_STUDIO_ALERTS,
  monetization: {
    globalAdsEnabled: true,
    agreementAccepted: false,
    defaultAdFormats: {
      preRoll: true,
      midRoll: true,
      postRoll: true,
      banner: true
    },
    sourceMode: 'internal_only',
    estimatedEarningsUsd: 0,
    watchUiEarningsUsd: 0,
    shortsEarningsUsd: 0,
    payoutThresholdUsd: 100,
    taxInfoComplete: false,
    payoutMethodLinked: false
  },
  team: DEFAULT_TEAM_MEMBERS,
  activeRole: 'owner',
  deletedVideoIds: [],
  deletedShortIds: []
};

export function loadStudioState(): StudioPersistedState {
  try {
    const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
    if (!raw) return DEFAULT_STUDIO_STATE;
    const parsed = JSON.parse(raw) as Partial<StudioPersistedState>;
    const legacyVideoIds = new Set(['yt-claude-landing', 'yt-saas-pricing', 'yt-portfolio-next', 'yt-ai-agents', 'yt-design-tokens', 'yt-motion-react']);
    return {
      comments: Array.isArray(parsed.comments)
        ? parsed.comments.filter((c) => !legacyVideoIds.has(c.videoId))
        : DEFAULT_STUDIO_COMMENTS,
      alerts: Array.isArray(parsed.alerts)
        ? parsed.alerts.filter((a) => a.id !== 'al-2' && !legacyVideoIds.has(a.videoId || ''))
        : DEFAULT_STUDIO_ALERTS,
      monetization: {
        ...DEFAULT_STUDIO_STATE.monetization,
        ...(parsed.monetization || {}),
        defaultAdFormats: {
          ...DEFAULT_STUDIO_STATE.monetization.defaultAdFormats,
          ...(parsed.monetization?.defaultAdFormats || {})
        }
      },
      team: Array.isArray(parsed.team) ? parsed.team : DEFAULT_TEAM_MEMBERS,
      activeRole: parsed.activeRole || 'owner',
      deletedVideoIds: Array.isArray(parsed.deletedVideoIds) ? parsed.deletedVideoIds : [],
      deletedShortIds: Array.isArray(parsed.deletedShortIds) ? parsed.deletedShortIds : []
    };
  } catch {
    return DEFAULT_STUDIO_STATE;
  }
}
