export type AdminRole = 'super_admin' | 'moderator' | 'support_staff';

export type AdminTab =
  | 'overview'
  | 'queue'
  | 'content'
  | 'users'
  | 'copyright'
  | 'policies'
  | 'appeals'
  | 'logs'
  | 'roles';

export type ReportCategory = 'copyright' | 'nudity' | 'violence' | 'hate_speech' | 'spam';

export type ReportPriority = 'P0' | 'P1' | 'P2';

export type ModerationTargetType = 'video' | 'short' | 'comment';

export type ContentModerationStatus =
  | 'approved'
  | 'pending_review'
  | 'limited'
  | 'suspended'
  | 'rejected'
  | 'hidden'
  | 'removed';

export type UserAccountStatus = 'active' | 'warned' | 'restricted' | 'suspended' | 'banned';

export type CopyrightClaimStatus =
  | 'submitted'
  | 'completeness_check'
  | 'incomplete'
  | 'removed'
  | 'counter_notice_window'
  | 'counter_notice_received'
  | 'retracted'
  | 'restored'
  | 'rejected';

export type AppealStatus = 'pending' | 'granted' | 'denied';

export interface PolicyGuideline {
  code: string;
  title: string;
  category: ReportCategory | 'policy' | 'evasion';
  summary: string;
  allowedExample: string;
  violatingExample: string;
  defaultPenalty: string;
}

export const COMMUNITY_GUIDELINES: PolicyGuideline[] = [
  {
    code: 'CG-01',
    title: 'Nudity & Sexual Content',
    category: 'nudity',
    summary: 'Explicit sexual imagery, pornography, or non-consensual intimate media is prohibited.',
    allowedExample: 'Educational health diagrams or artistic documentaries with proper context.',
    violatingExample: 'Explicit adult scenes, sexualized thumbnails, or suggestive clips involving minors.',
    defaultPenalty: 'Hide/Remove + Strike 1 (Critical zero-tolerance for minor safety).'
  },
  {
    code: 'CG-02',
    title: 'Violent or Graphic Content',
    category: 'violence',
    summary: 'Gratuitous violence, gore, real-world harm incitement, or dangerous stunt promotion.',
    allowedExample: 'News reporting with blurred imagery, stylized film VFX breakdowns, or video games.',
    violatingExample: 'Unedited assault footage, self-harm encouragement, or threats of violence.',
    defaultPenalty: 'Remove + Strike 1–3 depending on severity.'
  },
  {
    code: 'CG-03',
    title: 'Hate Speech & Harassment',
    category: 'hate_speech',
    summary: 'Slurs, dehumanization, incitement to hatred, doxxing, or targeted harassment.',
    allowedExample: 'Constructive criticism of ideas, policies, or public design decisions.',
    violatingExample: 'Coordinated harassment, hate slurs, or sharing private personal addresses.',
    defaultPenalty: 'Warning or Strike 1; repeat behavior escalates to Strike 2.'
  },
  {
    code: 'CG-04',
    title: 'Spam, Scams & Deceptive Links',
    category: 'spam',
    summary: 'Misleading thumbnails, phishing links, fake giveaways, or undisclosed paid promotions.',
    allowedExample: 'Clearly labeled affiliate links and disclosed brand sponsorships.',
    violatingExample: 'Automated comment spam, crypto giveaway scams, or duplicate repost farms.',
    defaultPenalty: 'Remove + Upload restriction for repeat spam.'
  },
  {
    code: 'CR-01',
    title: 'Copyright & Intellectual Property',
    category: 'copyright',
    summary: 'Unauthorized re-uploads or unpermitted embedded listings subject to rights-holder notices.',
    allowedExample: 'Original recordings, licensed audio, or transformative fair-use commentary.',
    violatingExample: 'Full pirated movies, stolen creator videos, or re-posting a blocklisted external ID.',
    defaultPenalty: 'Immediate takedown/disable + Copyright Strike (rolling 90 days).'
  },
  {
    code: 'CG-05',
    title: 'Impersonation & Ban Evasion',
    category: 'evasion',
    summary: 'Pretending to be another channel/brand or opening new accounts to bypass a ban.',
    allowedExample: 'Parody or fan channels clearly marked in channel name and bio.',
    violatingExample: 'Cloning a verified creator avatar/handle to trick viewers or evading termination.',
    defaultPenalty: 'Suspension or Permanent Ban (Super Admin approval).'
  }
];

export const REPORT_CATEGORY_META: Record<
  ReportCategory,
  { label: string; description: string; defaultPriority: ReportPriority; policyCode: string; color: string }
> = {
  copyright: {
    label: 'Copyright',
    description: 'Unauthorized use, stolen re-upload, or rights-holder claim',
    defaultPriority: 'P1',
    policyCode: 'CR-01',
    color: '#3ea6ff'
  },
  nudity: {
    label: 'Nudity',
    description: 'Explicit sexual content or inappropriate imagery',
    defaultPriority: 'P0',
    policyCode: 'CG-01',
    color: '#ff6b6b'
  },
  violence: {
    label: 'Violence',
    description: 'Graphic harm, dangerous acts, or violent threats',
    defaultPriority: 'P0',
    policyCode: 'CG-02',
    color: '#ff6b6b'
  },
  hate_speech: {
    label: 'Hate speech',
    description: 'Slurs, targeted harassment, threats, or hate incitement',
    defaultPriority: 'P1',
    policyCode: 'CG-03',
    color: '#eab308'
  },
  spam: {
    label: 'Spam',
    description: 'Scams, misleading links, repetitive junk, or undisclosed ads',
    defaultPriority: 'P2',
    policyCode: 'CG-04',
    color: '#aaaaaa'
  }
};

export interface AdminRolePermissions {
  label: string;
  summary: string;
  canReviewActions: boolean;
  canHardDelete: boolean;
  canBlocklistExternal: boolean;
  canWarnUser: boolean;
  canRestrictUser: boolean;
  canBanUser: boolean;
  canProcessCopyright: boolean;
  canIssueStrike: boolean;
  canReviewAppeals: boolean;
  canExportLogs: boolean;
  canToggleLegalHold: boolean;
  canManageRoles: boolean;
  canOverrideMonetization: boolean;
}

export const ADMIN_ROLE_PERMISSIONS: Record<AdminRole, AdminRolePermissions> = {
  super_admin: {
    label: 'Super Admin',
    summary: 'Full platform governance, permanent bans, hard deletes, legal holds, and audit export.',
    canReviewActions: true,
    canHardDelete: true,
    canBlocklistExternal: true,
    canWarnUser: true,
    canRestrictUser: true,
    canBanUser: true,
    canProcessCopyright: true,
    canIssueStrike: true,
    canReviewAppeals: true,
    canExportLogs: true,
    canToggleLegalHold: true,
    canManageRoles: true,
    canOverrideMonetization: true
  },
  moderator: {
    label: 'Moderator',
    summary: 'Queue triage, content hide/suspend, temporary restrictions, Strike 1–2, and claim intake.',
    canReviewActions: true,
    canHardDelete: false,
    canBlocklistExternal: false,
    canWarnUser: true,
    canRestrictUser: true,
    canBanUser: false,
    canProcessCopyright: true,
    canIssueStrike: true,
    canReviewAppeals: true,
    canExportLogs: false,
    canToggleLegalHold: false,
    canManageRoles: false,
    canOverrideMonetization: true
  },
  support_staff: {
    label: 'Support Staff',
    summary: 'Read-only queues, user history inspection, minor warnings, and status note updates.',
    canReviewActions: false,
    canHardDelete: false,
    canBlocklistExternal: false,
    canWarnUser: true,
    canRestrictUser: false,
    canBanUser: false,
    canProcessCopyright: false,
    canIssueStrike: false,
    canReviewAppeals: false,
    canExportLogs: false,
    canToggleLegalHold: false,
    canManageRoles: false,
    canOverrideMonetization: false
  }
};

export interface AdminUserActivity {
  id: string;
  timestamp: string;
  type: 'upload' | 'comment' | 'report_filed' | 'report_received' | 'strike' | 'copyright' | 'appeal' | 'admin_action';
  summary: string;
}

export interface AdminUserStrike {
  id: string;
  kind: 'community' | 'copyright';
  policyCode: string;
  reason: string;
  issuedAt: string;
  expiresAt: string;
  targetTitle: string;
  active: boolean;
}

export interface AdminManagedUser {
  id: string;
  name: string;
  handle: string;
  email: string;
  avatar: string;
  status: UserAccountStatus;
  joinedAt: string;
  subscribersLabel: string;
  videosCount: number;
  shortsCount: number;
  externalVideosCount: number;
  reportsFiledCount: number;
  reportsReceivedCount: number;
  restrictionUntil?: string;
  legalHold?: boolean;
  isCurrentUser?: boolean;
  strikes: AdminUserStrike[];
  activity: AdminUserActivity[];
}

export interface ModerationReport {
  id: string;
  targetType: ModerationTargetType;
  targetId: string;
  targetTitle: string;
  targetChannelHandle: string;
  targetSource: 'native' | 'external';
  targetYoutubeId?: string;
  category: ReportCategory;
  priority: ReportPriority;
  timestampLabel?: string;
  details: string;
  reporterHandle: string;
  createdAt: string;
  status: 'open' | 'escalated' | 'resolved' | 'invalid';
  assignedTo?: string;
  resolutionNote?: string;
}

export interface ContentModerationRecord {
  status: ContentModerationStatus;
  policyCode?: string;
  creatorReason?: string;
  internalNote?: string;
  suspendedUntil?: string;
  legalHold?: boolean;
  externalDisabled?: boolean;
  updatedAt: string;
  updatedBy: string;
  isTombstone?: boolean;
  titleSnapshot?: string;
  channelHandleSnapshot?: string;
  sourceSnapshot?: 'native' | 'external';
  youtubeIdSnapshot?: string;
}

export interface CopyrightClaim {
  id: string;
  claimantName: string;
  claimantOrg: string;
  claimantEmail: string;
  claimantAddress: string;
  relationship: 'owner' | 'authorized_agent';
  targetId: string;
  targetTitle: string;
  targetType: 'video' | 'short';
  targetSource: 'native' | 'external';
  targetYoutubeId?: string;
  uploaderHandle: string;
  timestampRange?: string;
  originalWorkDescription: string;
  proofUrl?: string;
  signature: string;
  status: CopyrightClaimStatus;
  submittedAt: string;
  updatedAt: string;
  counterNoticeText?: string;
  counterNoticeAt?: string;
  legalHold?: boolean;
  notes?: string;
}

export interface AdminAppeal {
  id: string;
  targetType: ModerationTargetType | 'account';
  targetId: string;
  targetTitle: string;
  appellantHandle: string;
  originalActor: string;
  originalAction: string;
  policyCode: string;
  statement: string;
  evidenceNote?: string;
  submittedAt: string;
  status: AppealStatus;
  reviewedBy?: string;
  decisionNote?: string;
}

export interface AdminAuditLogEntry {
  id: string;
  batchId?: string;
  timestampUtc: string;
  actorName: string;
  actorRole: AdminRole;
  actionType: string;
  targetType: string;
  targetId: string;
  targetLabel: string;
  stateChange: string;
  policyCode?: string;
  creatorReason?: string;
  internalNote?: string;
  relatedCaseId?: string;
}

export interface BlockedExternalVideo {
  youtubeId: string;
  titleSnapshot: string;
  reason: string;
  policyCode: string;
  claimId?: string;
  blockedAt: string;
  blockedBy: string;
}

export interface AdminPersistedState {
  activeRole: AdminRole;
  activeActorName: string;
  users: AdminManagedUser[];
  reports: ModerationReport[];
  contentRecords: Record<string, ContentModerationRecord>;
  copyrightClaims: CopyrightClaim[];
  appeals: AdminAppeal[];
  auditLogs: AdminAuditLogEntry[];
  blockedExternalIds: BlockedExternalVideo[];
  savedStaffNote?: string;
}

export const ADMIN_STORAGE_KEY = 'wetube_admin_moderation_v1';

export const DEFAULT_ADMIN_USERS: AdminManagedUser[] = [
  {
    id: 'usr-alex',
    name: 'Alex Designer',
    handle: '@alex_ui_engineer',
    email: 'alex@wetube.studio',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    status: 'active',
    joinedAt: '2024-03-14',
    subscribersLabel: '12.4K',
    videosCount: 0,
    shortsCount: 0,
    externalVideosCount: 0,
    reportsFiledCount: 0,
    reportsReceivedCount: 0,
    isCurrentUser: true,
    strikes: [],
    activity: []
  },
  {
    id: 'usr-neon',
    name: 'Neon Horizon FM',
    handle: '@neonhorizon',
    email: 'studio@neonhorizon.fm',
    avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=120&auto=format&fit=crop&q=80',
    status: 'active',
    joinedAt: '2023-11-02',
    subscribersLabel: '0',
    videosCount: 0,
    shortsCount: 0,
    externalVideosCount: 0,
    reportsFiledCount: 0,
    reportsReceivedCount: 0,
    strikes: [],
    activity: []
  },
  {
    id: 'usr-maya',
    name: 'Maya Cinema Lab',
    handle: '@mayacinema',
    email: 'maya@cinemalab.io',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
    status: 'active',
    joinedAt: '2025-01-19',
    subscribersLabel: '0',
    videosCount: 0,
    shortsCount: 0,
    externalVideosCount: 0,
    reportsFiledCount: 0,
    reportsReceivedCount: 0,
    strikes: [],
    activity: []
  }
];

export const DEFAULT_ADMIN_REPORTS: ModerationReport[] = [];

export const DEFAULT_COPYRIGHT_CLAIMS: CopyrightClaim[] = [];

export const DEFAULT_APPEALS: AdminAppeal[] = [];

export const DEFAULT_BLOCKED_EXTERNAL_IDS: BlockedExternalVideo[] = [];

export const DEFAULT_AUDIT_LOGS: AdminAuditLogEntry[] = [];

export const DEFAULT_ADMIN_STATE: AdminPersistedState = {
  activeRole: 'super_admin',
  activeActorName: 'Elena (Super Admin)',
  users: DEFAULT_ADMIN_USERS,
  reports: DEFAULT_ADMIN_REPORTS,
  contentRecords: {},
  copyrightClaims: DEFAULT_COPYRIGHT_CLAIMS,
  appeals: DEFAULT_APPEALS,
  auditLogs: DEFAULT_AUDIT_LOGS,
  blockedExternalIds: DEFAULT_BLOCKED_EXTERNAL_IDS
};

const LEGACY_MOCK_TARGET_IDS = new Set([
  'yt-claude-landing',
  'yt-saas-pricing',
  'yt-portfolio-next',
  'yt-ai-agents',
  'yt-design-tokens',
  'yt-motion-react',
  'ext-demo-ref',
  'short-1',
  'short-2',
  'short-3',
  'short-4',
  'short-5'
]);

export function loadAdminState(): AdminPersistedState {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw) return DEFAULT_ADMIN_STATE;
    const parsed = JSON.parse(raw) as Partial<AdminPersistedState>;
    const rawRecords =
      parsed.contentRecords && typeof parsed.contentRecords === 'object'
        ? parsed.contentRecords
        : {};
    const cleanRecords: Record<string, ContentModerationRecord> = {};
    Object.entries(rawRecords).forEach(([k, v]) => {
      if (!LEGACY_MOCK_TARGET_IDS.has(k) && v.youtubeIdSnapshot !== 'dQw4w9WgXcQ') {
        cleanRecords[k] = v;
      }
    });
    return {
      activeRole: parsed.activeRole || 'super_admin',
      activeActorName: parsed.activeActorName || 'Elena (Super Admin)',
      users: Array.isArray(parsed.users) ? parsed.users : DEFAULT_ADMIN_USERS,
      reports: Array.isArray(parsed.reports)
        ? parsed.reports.filter(
            (r) => !LEGACY_MOCK_TARGET_IDS.has(r.targetId) && r.targetYoutubeId !== 'dQw4w9WgXcQ'
          )
        : DEFAULT_ADMIN_REPORTS,
      contentRecords: cleanRecords,
      copyrightClaims: Array.isArray(parsed.copyrightClaims)
        ? parsed.copyrightClaims.filter(
            (c) => !LEGACY_MOCK_TARGET_IDS.has(c.targetId) && c.targetYoutubeId !== 'dQw4w9WgXcQ'
          )
        : DEFAULT_COPYRIGHT_CLAIMS,
      appeals: Array.isArray(parsed.appeals)
        ? parsed.appeals.filter((a) => !LEGACY_MOCK_TARGET_IDS.has(a.targetId))
        : DEFAULT_APPEALS,
      auditLogs: Array.isArray(parsed.auditLogs)
        ? parsed.auditLogs.filter((l) => !LEGACY_MOCK_TARGET_IDS.has(l.targetId))
        : DEFAULT_AUDIT_LOGS,
      blockedExternalIds: Array.isArray(parsed.blockedExternalIds)
        ? parsed.blockedExternalIds.filter((b) => b.youtubeId !== '9bZkp7q19f0')
        : DEFAULT_BLOCKED_EXTERNAL_IDS
    };
  } catch {
    return DEFAULT_ADMIN_STATE;
  }
}

export function formatUtcNow(): string {
  const d = new Date();
  return `${d.toISOString().replace('T', ' ').slice(0, 16)} UTC`;
}

export function extractYoutubeIdFromInput(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').slice(0, 11);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    const v = url.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
    const embed = url.pathname.match(/\/(?:embed|shorts)\/([a-zA-Z0-9_-]{11})/);
    if (embed) return embed[1];
    return null;
  } catch {
    return null;
  }
}

export function exportAuditLogsCsv(logs: AdminAuditLogEntry[]): void {
  const escapeCsv = (val: string | undefined) =>
    `"${String(val ?? '').replace(/"/g, '""')}"`;
  const header = [
    'Log ID',
    'Batch ID',
    'Timestamp (UTC)',
    'Actor',
    'Role',
    'Action',
    'Target Type',
    'Target ID',
    'Target Label',
    'State Change',
    'Policy Code',
    'Creator Notice',
    'Internal Note',
    'Related Case'
  ].join(',');
  const rows = logs.map((l) =>
    [
      l.id,
      l.batchId,
      l.timestampUtc,
      l.actorName,
      l.actorRole,
      l.actionType,
      l.targetType,
      l.targetId,
      l.targetLabel,
      l.stateChange,
      l.policyCode,
      l.creatorReason,
      l.internalNote,
      l.relatedCaseId
    ]
      .map(escapeCsv)
      .join(',')
  );
  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `wetube-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
