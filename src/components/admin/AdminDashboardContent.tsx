import React, { useMemo, useState } from 'react';
import {
  Users,
  Film,
  Flag,
  ShieldAlert,
  Scale,
  AlertTriangle,
  ArrowRight,
  Search,
  CheckCircle2,
  EyeOff,
  Trash2,
  Clock,
  Lock,
  ExternalLink,
  X,
  DollarSign,
  Ban,
  Download,
  BookOpen,
  SkipForward
} from 'lucide-react';
import { Video, Short } from '../../data/mockData';
import {
  ADMIN_ROLE_PERMISSIONS,
  AdminPersistedState,
  AdminTab,
  COMMUNITY_GUIDELINES,
  ContentModerationStatus,
  ModerationReport,
  REPORT_CATEGORY_META,
  ReportCategory,
  ReportPriority
} from '../../types/admin';

/* =========================================================================
   1. ADMIN OVERVIEW DASHBOARD
   ========================================================================= */

interface OverviewProps {
  adminState: AdminPersistedState;
  videos: Video[];
  shorts: Short[];
  onNavigateTab: (tab: AdminTab) => void;
  onOpenClaimModal: () => void;
  onExportLogs: () => void;
  onOpenGuidelines: () => void;
}

export const AdminOverviewSection: React.FC<OverviewProps> = ({
  adminState,
  videos,
  shorts,
  onNavigateTab,
  onOpenClaimModal,
  onExportLogs,
  onOpenGuidelines
}) => {
  const perms = ADMIN_ROLE_PERMISSIONS[adminState.activeRole];
  const openReports = adminState.reports.filter((r) => r.status === 'open' || r.status === 'escalated');
  const p0Count = openReports.filter((r) => r.priority === 'P0').length;
  const externalCount = videos.filter((v) => v.source === 'external').length;
  const flaggedCount = Object.values(adminState.contentRecords).filter((c) =>
    ['pending_review', 'hidden', 'suspended', 'rejected', 'removed', 'limited'].includes(c.status)
  ).length;
  const activeClaims = adminState.copyrightClaims.filter(
    (c) => !['retracted', 'restored', 'rejected'].includes(c.status)
  );
  const repeatOffenders = adminState.users.filter(
    (u) => u.strikes.filter((s) => s.active).length >= 2
  );

  const userBreakdown = {
    active: adminState.users.filter((u) => u.status === 'active').length,
    warned: adminState.users.filter((u) => u.status === 'warned').length,
    restricted: adminState.users.filter((u) => u.status === 'restricted' || u.status === 'suspended').length,
    banned: adminState.users.filter((u) => u.status === 'banned').length
  };

  const categoryCounts = (['copyright', 'nudity', 'violence', 'hate_speech', 'spam'] as ReportCategory[]).map(
    (cat) => ({
      cat,
      meta: REPORT_CATEGORY_META[cat],
      count: openReports.filter((r) => r.category === cat).length
    })
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Moderation overview</h1>
          <p className="text-xs text-[#aaaaaa] mt-0.5">
            Live Trust & Safety snapshot across native uploads, Shorts, comments, and external embeds
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenGuidelines}
            className="px-3.5 py-2 rounded-full bg-[#272727] hover:bg-[#383838] text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#3ea6ff]" />
            Guidelines
          </button>
          <button
            type="button"
            onClick={onOpenClaimModal}
            className="px-3.5 py-2 rounded-full bg-[#272727] hover:bg-[#383838] text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5 text-[#eab308]" />
            Log claim
          </button>
          {perms.canExportLogs && (
            <button
              type="button"
              onClick={onExportLogs}
              className="px-3.5 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          )}
        </div>
      </div>

      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('users')}
          className="text-left bg-[#181818] hover:bg-[#1f1f1f] border border-[#272727] rounded-[16px] p-4 space-y-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#aaaaaa]">
            <span>Total users</span>
            <Users className="w-4 h-4 text-[#3ea6ff]" />
          </div>
          <div className="text-2xl font-bold text-white">{adminState.users.length}</div>
          <div className="text-[11px] text-[#8a8a8a]">
            {userBreakdown.active} active • {userBreakdown.warned} warned • {userBreakdown.restricted} restricted • {userBreakdown.banned} banned
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('content')}
          className="text-left bg-[#181818] hover:bg-[#1f1f1f] border border-[#272727] rounded-[16px] p-4 space-y-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#aaaaaa]">
            <span>Videos & Shorts</span>
            <Film className="w-4 h-4 text-[#2ba640]" />
          </div>
          <div className="text-2xl font-bold text-white">{videos.length + shorts.length}</div>
          <div className="text-[11px] text-[#8a8a8a]">
            {videos.length - externalCount} native • {externalCount} external • {shorts.length} Shorts
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('queue')}
          className="text-left bg-[#181818] hover:bg-[#1f1f1f] border border-[#272727] rounded-[16px] p-4 space-y-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#aaaaaa]">
            <span>Open reports</span>
            <Flag className="w-4 h-4 text-[#ff6b6b]" />
          </div>
          <div className="text-2xl font-bold text-white">{openReports.length}</div>
          <div className="text-[11px] text-[#ff8a8a]">
            {p0Count} critical (P0) • {openReports.filter((r) => r.status === 'escalated').length} escalated
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('content')}
          className="text-left bg-[#181818] hover:bg-[#1f1f1f] border border-[#272727] rounded-[16px] p-4 space-y-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#aaaaaa]">
            <span>Flagged content</span>
            <ShieldAlert className="w-4 h-4 text-[#eab308]" />
          </div>
          <div className="text-2xl font-bold text-white">{flaggedCount}</div>
          <div className="text-[11px] text-[#8a8a8a]">
            {adminState.blockedExternalIds.length} external IDs blocklisted
          </div>
        </button>
      </div>

      {/* Category Breakdown + Copyright/Escalations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Moderation queue by category</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('queue')}
              className="text-xs text-[#3ea6ff] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Open queue <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {categoryCounts.map(({ cat, meta, count }) => {
              const pct = openReports.length > 0 ? Math.round((count / openReports.length) * 100) : 0;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#f1f1f1] font-medium flex items-center gap-2">
                      <span>{meta.label}</span>
                      <span className="text-[10px] font-mono text-[#717171]">{meta.policyCode}</span>
                    </span>
                    <span className="text-[#aaaaaa]">{count} open</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#272727] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${Math.max(pct, count > 0 ? 8 : 0)}%`, backgroundColor: meta.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#eab308]" />
              Escalations & DMCA
            </h2>
          </div>

          <div className="space-y-2.5 text-xs">
            <button
              type="button"
              onClick={() => onNavigateTab('copyright')}
              className="w-full text-left p-3 rounded-xl bg-[#121212] hover:bg-[#222222] border border-[#2a2a2a] cursor-pointer space-y-1"
            >
              <div className="font-semibold text-white flex items-center justify-between">
                <span>Active copyright claims</span>
                <span className="text-[#3ea6ff] font-bold">{activeClaims.length}</span>
              </div>
              <p className="text-[11px] text-[#8a8a8a]">
                {adminState.copyrightClaims.filter((c) => c.status === 'counter_notice_window').length} in counter-notice window
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('users')}
              className="w-full text-left p-3 rounded-xl bg-[#121212] hover:bg-[#222222] border border-[#e1002d]/30 cursor-pointer space-y-1"
            >
              <div className="font-semibold text-white flex items-center justify-between">
                <span>Repeat offenders (2+ strikes)</span>
                <span className="text-[#ff6b6b] font-bold">{repeatOffenders.length}</span>
              </div>
              <p className="text-[11px] text-[#8a8a8a]">
                {repeatOffenders.map((u) => u.handle).join(', ') || 'None approaching termination'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('appeals')}
              className="w-full text-left p-3 rounded-xl bg-[#121212] hover:bg-[#222222] border border-[#2a2a2a] cursor-pointer space-y-1"
            >
              <div className="font-semibold text-white flex items-center justify-between">
                <span>Pending appeals</span>
                <span className="text-[#eab308] font-bold">
                  {adminState.appeals.filter((a) => a.status === 'pending').length}
                </span>
              </div>
              <p className="text-[11px] text-[#8a8a8a]">
                Independent review required for original actor cases
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* Recent Staff Actions */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Recent staff actions</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('logs')}
            className="text-xs text-[#3ea6ff] hover:underline cursor-pointer"
          >
            View all logs
          </button>
        </div>
        <div className="divide-y divide-[#272727]">
          {adminState.auditLogs.slice(0, 5).map((log) => (
            <div key={log.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="min-w-0 space-y-0.5">
                <div className="text-white font-medium truncate">
                  {log.actionType.replace(/_/g, ' ')} • <span className="text-[#aaaaaa] font-normal">{log.targetLabel}</span>
                </div>
                <div className="text-[11px] text-[#8a8a8a]">
                  {log.actorName} {log.policyCode && `• ${log.policyCode}`}
                </div>
              </div>
              <span className="text-[11px] font-mono text-[#717171] shrink-0">
                {log.timestampUtc}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   2. GROUPED ADMIN REVIEW QUEUE (P0 / P1 / P2)
   ========================================================================= */

interface ReviewQueueProps {
  adminState: AdminPersistedState;
  onUpdateReportsStatus: (ids: string[], status: ModerationReport['status'], note?: string) => void;
  onAssignGroup: (targetId: string, assignee: string) => void;
  onQuickModerateTarget: (report: ModerationReport, action: 'approve' | 'hide' | 'remove') => void;
  onOpenContentInTab: (targetId: string) => void;
  onNotify: (msg: string) => void;
}

export const AdminReviewQueueSection: React.FC<ReviewQueueProps> = ({
  adminState,
  onUpdateReportsStatus,
  onAssignGroup,
  onQuickModerateTarget,
  onOpenContentInTab,
  onNotify
}) => {
  const perms = ADMIN_ROLE_PERMISSIONS[adminState.activeRole];
  const [statusFilter, setStatusFilter] = useState<'active' | 'escalated' | 'resolved' | 'invalid'>('active');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ReportCategory>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | ReportPriority>('all');
  const [search, setSearch] = useState('');
  const [selectedCaseKey, setSelectedCaseKey] = useState<string | null>(null);

  const groupedCases = useMemo(() => {
    const map = new Map<string, ModerationReport[]>();
    adminState.reports.forEach((r) => {
      if (statusFilter === 'active' && r.status !== 'open' && r.status !== 'escalated') return;
      if (statusFilter === 'escalated' && r.status !== 'escalated') return;
      if (statusFilter === 'resolved' && r.status !== 'resolved') return;
      if (statusFilter === 'invalid' && r.status !== 'invalid') return;
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return;
      if (priorityFilter !== 'all' && r.priority !== priorityFilter) return;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          r.targetTitle.toLowerCase().includes(q) ||
          r.targetChannelHandle.toLowerCase().includes(q) ||
          r.targetId.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          (r.targetYoutubeId || '').toLowerCase().includes(q);
        if (!match) return;
      }
      const key = `${r.targetType}:${r.targetId}`;
      const list = map.get(key) || [];
      list.push(r);
      map.set(key, list);
    });

    const rank: Record<ReportPriority, number> = { P0: 0, P1: 1, P2: 2 };
    return Array.from(map.entries())
      .map(([key, reports]) => {
        const topPriority = reports.reduce<ReportPriority>(
          (best, cur) => (rank[cur.priority] < rank[best] ? cur.priority : best),
          'P2'
        );
        return { key, reports, topPriority, primary: reports[0] };
      })
      .sort((a, b) => rank[a.topPriority] - rank[b.topPriority] || b.reports.length - a.reports.length);
  }, [adminState.reports, statusFilter, categoryFilter, priorityFilter, search]);

  const handleNextCase = () => {
    if (groupedCases.length === 0) return;
    const idx = groupedCases.findIndex((c) => c.key === selectedCaseKey);
    const next = groupedCases[(idx + 1) % groupedCases.length];
    setSelectedCaseKey(next.key);
    onNotify(`Focused case: ${next.primary.targetTitle.slice(0, 38)}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Review queue</h1>
          <p className="text-xs text-[#aaaaaa] mt-0.5">
            Grouped reports prioritized by severity: P0 (&lt;2h), P1 (&lt;12h), P2 (&lt;48h)
          </p>
        </div>
        <button
          type="button"
          onClick={handleNextCase}
          disabled={groupedCases.length === 0}
          className="px-4 py-2 rounded-full bg-white hover:bg-[#e5e5e5] disabled:opacity-40 text-[#0f0f0f] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <SkipForward className="w-3.5 h-3.5" />
          Next case
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#717171] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by report ID, title, @handle, or external YouTube ID..."
            className="w-full min-h-[38px] pl-9 pr-3 rounded-xl bg-[#181818] border border-[#2d2d2d] text-xs text-white outline-none focus:border-[#3ea6ff]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | ReportCategory)}
          className="min-h-[38px] px-3 rounded-xl bg-[#181818] border border-[#2d2d2d] text-xs text-white outline-none"
        >
          <option value="all" className="bg-[#212121]">All categories</option>
          {(['copyright', 'nudity', 'violence', 'hate_speech', 'spam'] as ReportCategory[]).map((c) => (
            <option key={c} value={c} className="bg-[#212121]">
              {REPORT_CATEGORY_META[c].label}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as 'all' | ReportPriority)}
          className="min-h-[38px] px-3 rounded-xl bg-[#181818] border border-[#2d2d2d] text-xs text-white outline-none"
        >
          <option value="all" className="bg-[#212121]">All priorities</option>
          <option value="P0" className="bg-[#212121]">P0 — Critical</option>
          <option value="P1" className="bg-[#212121]">P1 — High</option>
          <option value="P2" className="bg-[#212121]">P2 — Standard</option>
        </select>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'active', label: 'Needs triage' },
            { id: 'escalated', label: 'Escalated' },
            { id: 'resolved', label: 'Resolved' },
            { id: 'invalid', label: 'Invalid / No violation' }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              statusFilter === tab.id
                ? 'bg-white text-[#0f0f0f]'
                : 'bg-[#181818] border border-[#272727] text-[#cccccc] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grouped Case Cards */}
      <div className="space-y-3">
        {groupedCases.length === 0 ? (
          <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-10 text-center text-xs text-[#8a8a8a]">
            Queue clear — no matching report cases in this view.
          </div>
        ) : (
          groupedCases.map(({ key, reports, topPriority, primary }) => {
            const pBadge =
              topPriority === 'P0'
                ? 'bg-[#e1002d]/20 text-[#ff6b6b] border-[#e1002d]/40'
                : topPriority === 'P1'
                  ? 'bg-[#eab308]/20 text-[#eab308] border-[#eab308]/40'
                  : 'bg-[#272727] text-[#cccccc] border-[#383838]';
            const reportIds = reports.map((r) => r.id);
            const focused = selectedCaseKey === key;

            return (
              <div
                key={key}
                onClick={() => setSelectedCaseKey(key)}
                className={`bg-[#181818] border rounded-[16px] p-4 space-y-3 transition-colors ${
                  focused ? 'border-[#3ea6ff]' : 'border-[#272727]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${pBadge}`}>
                        {topPriority}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#272727] text-[10px] uppercase font-semibold text-[#e5e5e5]">
                        {primary.targetType}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          primary.targetSource === 'external'
                            ? 'bg-[#3ea6ff]/15 text-[#3ea6ff]'
                            : 'bg-[#2ba640]/15 text-[#2ba640]'
                        }`}
                      >
                        {primary.targetSource === 'external' ? 'External Embed' : 'Native'}
                      </span>
                      <span className="text-[11px] font-semibold text-[#ff8a8a]">
                        {reports.length} grouped report{reports.length > 1 ? 's' : ''}
                      </span>
                      {primary.assignedTo && (
                        <span className="text-[11px] text-[#3ea6ff]">
                          Assigned: {primary.assignedTo}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-white">{primary.targetTitle}</h3>
                    <div className="text-[11px] text-[#8a8a8a]">
                      Creator: {primary.targetChannelHandle}
                      {primary.targetYoutubeId && ` • YouTube ID: ${primary.targetYoutubeId}`}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenContentInTab(primary.targetId);
                    }}
                    className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-[11px] font-medium text-[#3ea6ff] cursor-pointer"
                  >
                    Inspect item
                  </button>
                </div>

                {/* Individual Report Notes */}
                <div className="space-y-1.5 bg-[#121212] rounded-xl p-3 border border-[#252525]">
                  {reports.map((rep) => (
                    <div key={rep.id} className="text-[11px] flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="font-mono text-[#717171] mr-1.5">{rep.id}</span>
                        <span className="font-semibold text-white mr-1.5">
                          {REPORT_CATEGORY_META[rep.category].label}
                        </span>
                        {rep.timestampLabel && (
                          <span className="text-[#eab308] mr-1.5">@ {rep.timestampLabel}</span>
                        )}
                        <span className="text-[#cccccc]">{rep.details}</span>
                      </div>
                      <span className="text-[#717171] shrink-0">{rep.createdAt}</span>
                    </div>
                  ))}
                </div>

                {/* Queue Action Bar */}
                {statusFilter === 'active' || statusFilter === 'escalated' ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAssignGroup(primary.targetId, adminState.activeActorName);
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-[11px] text-white cursor-pointer"
                    >
                      Claim case
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateReportsStatus(reportIds, 'escalated', 'Escalated for Super Admin review');
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#eab308]/15 hover:bg-[#eab308]/25 text-[11px] font-medium text-[#eab308] cursor-pointer"
                    >
                      Escalate
                    </button>
                    <button
                      type="button"
                      disabled={!perms.canReviewActions}
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickModerateTarget(primary, 'approve');
                        onUpdateReportsStatus(reportIds, 'invalid', 'No guideline violation found');
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#2ba640]/15 hover:bg-[#2ba640]/25 disabled:opacity-40 text-[11px] font-medium text-[#2ba640] cursor-pointer"
                    >
                      No violation
                    </button>
                    <button
                      type="button"
                      disabled={!perms.canReviewActions}
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickModerateTarget(primary, 'hide');
                        onUpdateReportsStatus(reportIds, 'resolved', 'Content hidden pending creator fix');
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-[11px] font-medium text-white cursor-pointer"
                    >
                      Hide content
                    </button>
                    <button
                      type="button"
                      disabled={!perms.canReviewActions}
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickModerateTarget(primary, 'remove');
                        onUpdateReportsStatus(reportIds, 'resolved', 'Removed for policy violation');
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#e1002d]/20 hover:bg-[#e1002d]/30 disabled:opacity-40 text-[11px] font-medium text-[#ff6b6b] cursor-pointer"
                    >
                      Remove content
                    </button>
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   3. CONTENT MODERATION TOOLS + BULK BAR + REVIEW DRAWER
   ========================================================================= */

interface ContentModerationProps {
  adminState: AdminPersistedState;
  videos: Video[];
  shorts: Short[];
  focusedContentId: string | null;
  onClearFocus: () => void;
  onApplyContentAction: (payload: {
    ids: string[];
    action: 'approve' | 'reject' | 'hide' | 'remove' | 'suspend' | 'disable_external' | 'monetization_limited' | 'toggle_legal_hold';
    policyCode: string;
    creatorReason: string;
    internalNote: string;
    suspendDays?: number;
    itemsMeta: { id: string; title: string; channelHandle: string; source: 'native' | 'external'; youtubeId?: string; type: 'video' | 'short' }[];
  }) => void;
  onNotify: (msg: string) => void;
}

interface UnifiedContentItem {
  id: string;
  type: 'video' | 'short';
  title: string;
  thumbnail: string;
  channelHandle: string;
  channelName: string;
  source: 'native' | 'external';
  youtubeId?: string;
  embedUrl?: string;
  videoUrl?: string;
  status: ContentModerationStatus;
  reportCount: number;
  monetizationStatus: string;
  legalHold: boolean;
  externalDisabled: boolean;
  isTombstone: boolean;
  policyCode?: string;
  creatorReason?: string;
  internalNote?: string;
  suspendedUntil?: string;
}

export const AdminContentSection: React.FC<ContentModerationProps> = ({
  adminState,
  videos,
  shorts,
  focusedContentId,
  onClearFocus,
  onApplyContentAction,
  onNotify
}) => {
  const perms = ADMIN_ROLE_PERMISSIONS[adminState.activeRole];
  const [tab, setTab] = useState<'all' | 'native' | 'shorts' | 'external' | 'flagged' | 'removed'>('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ContentModerationStatus>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drawerItem, setDrawerItem] = useState<UnifiedContentItem | null>(null);
  const [reasonPolicy, setReasonPolicy] = useState('CG-04');
  const [creatorNotice, setCreatorNotice] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [suspendDays, setSuspendDays] = useState(7);
  const [simulateUpstreamDown, setSimulateUpstreamDown] = useState(false);

  // Build unified item list including tombstoned removed records
  const allItems = useMemo<UnifiedContentItem[]>(() => {
    const map = new Map<string, UnifiedContentItem>();

    videos.forEach((v) => {
      const rec = adminState.contentRecords[v.id];
      const reports = adminState.reports.filter((r) => r.targetId === v.id).length;
      map.set(v.id, {
        id: v.id,
        type: 'video',
        title: v.title,
        thumbnail: v.thumbnail,
        channelHandle: v.channel.handle,
        channelName: v.channel.name,
        source: v.source === 'external' ? 'external' : 'native',
        youtubeId: v.youtubeId,
        embedUrl: v.embedUrl,
        videoUrl: v.videoUrl,
        status: rec?.status || (v.isEnabled === false ? 'hidden' : 'approved'),
        reportCount: reports,
        monetizationStatus: v.monetizationStatus || 'eligible',
        legalHold: !!rec?.legalHold,
        externalDisabled: !!rec?.externalDisabled || v.isEnabled === false,
        isTombstone: !!rec?.isTombstone,
        policyCode: rec?.policyCode,
        creatorReason: rec?.creatorReason,
        internalNote: rec?.internalNote,
        suspendedUntil: rec?.suspendedUntil
      });
    });

    shorts.forEach((s) => {
      const rec = adminState.contentRecords[s.id];
      const reports = adminState.reports.filter((r) => r.targetId === s.id).length;
      map.set(s.id, {
        id: s.id,
        type: 'short',
        title: s.title,
        thumbnail: s.thumbnail,
        channelHandle: `@${s.channel.replace(/\s+/g, '').toLowerCase()}`,
        channelName: s.channel,
        source: 'native',
        videoUrl: s.videoUrl,
        status: rec?.status || 'approved',
        reportCount: reports,
        monetizationStatus: 'eligible',
        legalHold: !!rec?.legalHold,
        externalDisabled: false,
        isTombstone: !!rec?.isTombstone,
        policyCode: rec?.policyCode,
        creatorReason: rec?.creatorReason,
        internalNote: rec?.internalNote,
        suspendedUntil: rec?.suspendedUntil
      });
    });

    // Include tombstone records that are no longer in live feed
    Object.entries(adminState.contentRecords).forEach(([id, rec]) => {
      if (!map.has(id) && rec.isTombstone) {
        const reports = adminState.reports.filter((r) => r.targetId === id).length;
        map.set(id, {
          id,
          type: 'video',
          title: rec.titleSnapshot || id,
          thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=60',
          channelHandle: rec.channelHandleSnapshot || '@unknown',
          channelName: rec.channelHandleSnapshot || 'Removed Channel',
          source: rec.sourceSnapshot || 'native',
          youtubeId: rec.youtubeIdSnapshot,
          status: rec.status,
          reportCount: reports,
          monetizationStatus: 'ineligible',
          legalHold: !!rec.legalHold,
          externalDisabled: !!rec.externalDisabled,
          isTombstone: true,
          policyCode: rec.policyCode,
          creatorReason: rec.creatorReason,
          internalNote: rec.internalNote,
          suspendedUntil: rec.suspendedUntil
        });
      }
    });

    return Array.from(map.values());
  }, [videos, shorts, adminState.contentRecords, adminState.reports]);

  // Auto-open review drawer when navigated from Review Queue
  React.useEffect(() => {
    if (!focusedContentId) return;
    const found = allItems.find((i) => i.id === focusedContentId);
    if (found) {
      setDrawerItem(found);
      setCreatorNotice(found.creatorReason || '');
      setInternalNote(found.internalNote || '');
      setReasonPolicy(found.policyCode || 'CG-04');
    }
    onClearFocus();
  }, [focusedContentId, allItems, onClearFocus]);

  const filtered = useMemo(() => {
    return allItems.filter((item) => {
      if (tab === 'native' && (item.source !== 'native' || item.type !== 'video')) return false;
      if (tab === 'shorts' && item.type !== 'short') return false;
      if (tab === 'external' && item.source !== 'external') return false;
      if (tab === 'flagged' && item.reportCount === 0 && !['pending_review', 'hidden', 'suspended', 'rejected', 'limited'].includes(item.status)) return false;
      if (tab === 'removed' && item.status !== 'removed' && !item.isTombstone) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.channelHandle.toLowerCase().includes(q) ||
          (item.youtubeId || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allItems, tab, statusFilter, search]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAllVisible = () => {
    const visibleIds = filtered.map((i) => i.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : visibleIds);
  };

  const runAction = (
    items: UnifiedContentItem[],
    action: 'approve' | 'reject' | 'hide' | 'remove' | 'suspend' | 'disable_external' | 'monetization_limited' | 'toggle_legal_hold'
  ) => {
    if (action === 'remove' && !perms.canHardDelete) {
      onNotify('Hard delete requires Super Admin role — escalate or use Hide.');
      return;
    }
    if (action === 'toggle_legal_hold' && !perms.canToggleLegalHold) {
      onNotify('Legal Hold requires Super Admin role.');
      return;
    }
    const finalReason =
      creatorNotice.trim() ||
      (action === 'approve'
        ? 'Reviewed and confirmed compliant with WeTube guidelines.'
        : `Moderation action (${action.replace('_', ' ')}) under policy ${reasonPolicy}.`);
    onApplyContentAction({
      ids: items.map((i) => i.id),
      action,
      policyCode: reasonPolicy,
      creatorReason: finalReason,
      internalNote: internalNote.trim(),
      suspendDays: action === 'suspend' ? suspendDays : undefined,
      itemsMeta: items.map((i) => ({
        id: i.id,
        title: i.title,
        channelHandle: i.channelHandle,
        source: i.source,
        youtubeId: i.youtubeId,
        type: i.type
      }))
    });
    setSelectedIds([]);
    if (drawerItem) {
      setDrawerItem(null);
    }
  };

  const statusPillClass = (s: ContentModerationStatus) => {
    if (s === 'approved') return 'bg-[#2ba640]/15 text-[#2ba640]';
    if (s === 'removed' || s === 'rejected') return 'bg-[#e1002d]/20 text-[#ff6b6b]';
    if (s === 'suspended' || s === 'limited' || s === 'pending_review') return 'bg-[#eab308]/20 text-[#eab308]';
    return 'bg-[#272727] text-[#cccccc]';
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Content moderation</h1>
        <p className="text-xs text-[#aaaaaa] mt-0.5">
          Review native uploads, Shorts, and external embeds with reason codes, tombstones, and bulk controls
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: 'All Content' },
            { id: 'native', label: 'Native Videos' },
            { id: 'shorts', label: 'Shorts' },
            { id: 'external', label: 'External Links' },
            { id: 'flagged', label: 'Held / Flagged' },
            { id: 'removed', label: 'Removed' }
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              tab === t.id
                ? 'bg-white text-[#0f0f0f]'
                : 'bg-[#181818] border border-[#272727] text-[#cccccc] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#717171] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, ID, @handle, or YouTube ID..."
            className="w-full min-h-[38px] pl-9 pr-3 rounded-xl bg-[#181818] border border-[#2d2d2d] text-xs text-white outline-none focus:border-[#3ea6ff]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ContentModerationStatus)}
          className="min-h-[38px] px-3 rounded-xl bg-[#181818] border border-[#2d2d2d] text-xs text-white outline-none"
        >
          <option value="all" className="bg-[#212121]">All statuses</option>
          <option value="approved" className="bg-[#212121]">Approved</option>
          <option value="pending_review" className="bg-[#212121]">Pending Review</option>
          <option value="limited" className="bg-[#212121]">Limited</option>
          <option value="hidden" className="bg-[#212121]">Hidden</option>
          <option value="suspended" className="bg-[#212121]">Suspended</option>
          <option value="rejected" className="bg-[#212121]">Rejected</option>
          <option value="removed" className="bg-[#212121]">Removed</option>
        </select>
      </div>

      {/* Sticky Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="sticky top-16 z-30 bg-[#212121] border border-[#3ea6ff]/50 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
          <div className="text-xs font-semibold text-white">
            {selectedIds.length} selected
            <select
              value={reasonPolicy}
              onChange={(e) => setReasonPolicy(e.target.value)}
              className="ml-3 px-2 py-1 rounded-lg bg-[#121212] border border-[#303030] text-[11px] font-normal text-white outline-none"
            >
              {COMMUNITY_GUIDELINES.map((g) => (
                <option key={g.code} value={g.code} className="bg-[#212121]">
                  {g.code}: {g.title}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!perms.canReviewActions}
              onClick={() => runAction(allItems.filter((i) => selectedIds.includes(i.id)), 'approve')}
              className="px-3 py-1.5 rounded-full bg-[#2ba640]/20 hover:bg-[#2ba640]/30 disabled:opacity-40 text-[#2ba640] text-[11px] font-semibold cursor-pointer"
            >
              Approve
            </button>
            <button
              type="button"
              disabled={!perms.canReviewActions}
              onClick={() => runAction(allItems.filter((i) => selectedIds.includes(i.id)), 'hide')}
              className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-white text-[11px] font-semibold cursor-pointer"
            >
              Hide
            </button>
            <button
              type="button"
              disabled={!perms.canOverrideMonetization}
              onClick={() => runAction(allItems.filter((i) => selectedIds.includes(i.id)), 'monetization_limited')}
              className="px-3 py-1.5 rounded-full bg-[#eab308]/20 hover:bg-[#eab308]/30 disabled:opacity-40 text-[#eab308] text-[11px] font-semibold cursor-pointer"
            >
              Monetization Limited
            </button>
            <button
              type="button"
              disabled={!perms.canHardDelete}
              onClick={() => runAction(allItems.filter((i) => selectedIds.includes(i.id)), 'remove')}
              className="px-3 py-1.5 rounded-full bg-[#e1002d]/20 hover:bg-[#e1002d]/30 disabled:opacity-40 text-[#ff6b6b] text-[11px] font-semibold cursor-pointer"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-3 py-1.5 rounded-full text-[11px] text-[#aaaaaa] hover:text-white cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[760px]">
          <thead className="border-b border-[#272727] text-[#8a8a8a] text-[11px] uppercase">
            <tr>
              <th className="p-3 w-10">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && filtered.every((i) => selectedIds.includes(i.id))}
                  onChange={toggleAllVisible}
                  className="accent-[#3ea6ff]"
                  aria-label="Select all visible content"
                />
              </th>
              <th className="p-3">Content</th>
              <th className="p-3">Source</th>
              <th className="p-3">Status</th>
              <th className="p-3">Reports</th>
              <th className="p-3">Monetization</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#242424]">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-[#1f1f1f] transition-colors">
                <td className="p-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleSelect(item.id)}
                    className="accent-[#3ea6ff]"
                    aria-label={`Select ${item.title}`}
                  />
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-3 max-w-[320px]">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-16 aspect-video rounded-md object-cover bg-[#121212] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-white font-medium truncate flex items-center gap-1.5">
                        <span className="truncate">{item.title}</span>
                        {item.legalHold && (
                          <span title="Legal Hold active" className="text-[#eab308] shrink-0">
                            <Lock className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#8a8a8a] truncate">
                        {item.type.toUpperCase()} • {item.channelHandle}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      item.source === 'external'
                        ? 'bg-[#3ea6ff]/15 text-[#3ea6ff]'
                        : 'bg-[#2ba640]/15 text-[#2ba640]'
                    }`}
                  >
                    {item.source === 'external' ? 'External Embed' : 'Native'}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${statusPillClass(item.status)}`}>
                    {item.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="p-3">
                  <span className={item.reportCount > 0 ? 'text-[#ff8a8a] font-semibold' : 'text-[#8a8a8a]'}>
                    {item.reportCount}
                  </span>
                </td>
                <td className="p-3 text-[#cccccc] capitalize">{item.monetizationStatus}</td>
                <td className="p-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerItem(item);
                      setCreatorNotice(item.creatorReason || '');
                      setInternalNote(item.internalNote || '');
                      setReasonPolicy(item.policyCode || 'CG-04');
                      setSimulateUpstreamDown(false);
                    }}
                    className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-[#3ea6ff] font-medium cursor-pointer"
                  >
                    Review
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-10 text-center text-xs text-[#8a8a8a]">No items match your filters.</div>
        )}
      </div>

      {/* Content Review Drawer */}
      {drawerItem && (
        <div
          className="fixed inset-0 z-[110] bg-black/70 flex justify-end"
          onClick={() => setDrawerItem(null)}
        >
          <div
            className="w-full max-w-lg h-full bg-[#181818] border-l border-[#2e2e2e] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#272727] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] uppercase font-semibold text-[#8a8a8a]">
                  Content Review Drawer • {drawerItem.id}
                </div>
                <h2 className="text-sm font-bold text-white truncate">{drawerItem.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerItem(null)}
                className="w-8 h-8 rounded-full hover:bg-[#272727] flex items-center justify-center text-[#aaaaaa] cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {/* Preview */}
              <div className="rounded-xl overflow-hidden bg-black border border-[#2d2d2d]">
                {drawerItem.source === 'external' ? (
                  simulateUpstreamDown ? (
                    <div className="aspect-video flex flex-col items-center justify-center p-5 text-center space-y-2">
                      <AlertTriangle className="w-7 h-7 text-[#eab308]" />
                      <div className="text-white font-semibold">Upstream video unavailable</div>
                      <p className="text-[11px] text-[#aaaaaa]">
                        This external YouTube video appears removed or private upstream. Consider
                        disabling or removing the listing on WeTube.
                      </p>
                    </div>
                  ) : drawerItem.embedUrl ? (
                    <iframe
                      src={drawerItem.embedUrl}
                      title={drawerItem.title}
                      className="w-full aspect-video"
                      allowFullScreen
                    />
                  ) : (
                    <div className="aspect-video flex items-center justify-center p-4 text-center text-[#aaaaaa]">
                      External YouTube ID: {drawerItem.youtubeId || 'N/A'} (Preview unavailable)
                    </div>
                  )
                ) : (
                  <img
                    src={drawerItem.thumbnail}
                    alt={drawerItem.title}
                    className="w-full aspect-video object-cover"
                  />
                )}
              </div>

              {drawerItem.source === 'external' && (
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#3ea6ff]/10 border border-[#3ea6ff]/30 text-[11px] text-[#d6ecff]">
                  <span className="inline-flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5 text-[#3ea6ff]" />
                    External embed • Not hosted on WeTube servers
                  </span>
                  <button
                    type="button"
                    onClick={() => setSimulateUpstreamDown((p) => !p)}
                    className="text-[#3ea6ff] font-semibold hover:underline cursor-pointer shrink-0"
                  >
                    {simulateUpstreamDown ? 'Show embed' : 'Test fallback'}
                  </button>
                </div>
              )}

              {/* Current Status & Legal Hold */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-[#121212] border border-[#272727]">
                  <div className="text-[10px] text-[#8a8a8a] uppercase">Current Status</div>
                  <div className="text-white font-semibold capitalize mt-0.5">
                    {drawerItem.status.replace('_', ' ')}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#121212] border border-[#272727]">
                  <div className="text-[10px] text-[#8a8a8a] uppercase">Legal Hold</div>
                  <div className={`font-semibold mt-0.5 ${drawerItem.legalHold ? 'text-[#eab308]' : 'text-[#aaaaaa]'}`}>
                    {drawerItem.legalHold ? 'Locked (Active)' : 'Not held'}
                  </div>
                </div>
              </div>

              {/* Reason Code + Two-Layer Notes */}
              <div className="space-y-3 pt-2 border-t border-[#272727]">
                <div className="space-y-1">
                  <label className="font-semibold text-white">Policy / Reason Code *</label>
                  <select
                    value={reasonPolicy}
                    onChange={(e) => setReasonPolicy(e.target.value)}
                    className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none"
                  >
                    {COMMUNITY_GUIDELINES.map((g) => (
                      <option key={g.code} value={g.code} className="bg-[#212121]">
                        {g.code} — {g.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-white">Creator-facing notice (shown in Studio Alerts)</label>
                  <textarea
                    rows={2}
                    value={creatorNotice}
                    onChange={(e) => setCreatorNotice(e.target.value)}
                    placeholder="Plain-language explanation and appeal eligibility..."
                    className="w-full p-2.5 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-white">Internal staff note (private to Admin logs)</label>
                  <textarea
                    rows={2}
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                    placeholder="Case evidence, upstream status, or escalation context..."
                    className="w-full p-2.5 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <label className="text-[#cccccc]">Temp suspension duration (days)</label>
                  <select
                    value={suspendDays}
                    onChange={(e) => setSuspendDays(Number(e.target.value))}
                    className="min-h-[34px] px-3 rounded-lg bg-[#121212] border border-[#303030] text-white outline-none"
                  >
                    <option value={1} className="bg-[#212121]">1 day (24h)</option>
                    <option value={7} className="bg-[#212121]">7 days</option>
                    <option value={30} className="bg-[#212121]">30 days</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#272727]">
                <button
                  type="button"
                  disabled={!perms.canReviewActions}
                  onClick={() => runAction([drawerItem], 'approve')}
                  className="min-h-[40px] px-3 rounded-xl bg-[#2ba640]/20 hover:bg-[#2ba640]/30 disabled:opacity-40 text-[#2ba640] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" /> Approve / Restore
                </button>
                <button
                  type="button"
                  disabled={!perms.canReviewActions}
                  onClick={() => runAction([drawerItem], 'hide')}
                  className="min-h-[40px] px-3 rounded-xl bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <EyeOff className="w-4 h-4" /> Hide from feed
                </button>
                <button
                  type="button"
                  disabled={!perms.canReviewActions}
                  onClick={() => runAction([drawerItem], 'reject')}
                  className="min-h-[40px] px-3 rounded-xl bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-[#eab308] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Ban className="w-4 h-4" /> Reject
                </button>
                <button
                  type="button"
                  disabled={!perms.canReviewActions}
                  onClick={() => runAction([drawerItem], 'suspend')}
                  className="min-h-[40px] px-3 rounded-xl bg-[#eab308]/15 hover:bg-[#eab308]/25 disabled:opacity-40 text-[#eab308] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Clock className="w-4 h-4" /> Temp suspend ({suspendDays}d)
                </button>
                <button
                  type="button"
                  disabled={!perms.canOverrideMonetization}
                  onClick={() => runAction([drawerItem], 'monetization_limited')}
                  className="min-h-[40px] px-3 rounded-xl bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-[#3ea6ff] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <DollarSign className="w-4 h-4" /> Limit monetization
                </button>
                {drawerItem.source === 'external' && (
                  <button
                    type="button"
                    disabled={!perms.canReviewActions}
                    onClick={() => runAction([drawerItem], 'disable_external')}
                    className="min-h-[40px] px-3 rounded-xl bg-[#3ea6ff]/15 hover:bg-[#3ea6ff]/25 disabled:opacity-40 text-[#3ea6ff] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" /> Disable embed
                  </button>
                )}
                <button
                  type="button"
                  disabled={!perms.canToggleLegalHold}
                  onClick={() => runAction([drawerItem], 'toggle_legal_hold')}
                  className="min-h-[40px] px-3 rounded-xl bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-[#eab308] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-4 h-4" /> {drawerItem.legalHold ? 'Lift Legal Hold' : 'Set Legal Hold'}
                </button>
                <button
                  type="button"
                  disabled={!perms.canHardDelete}
                  onClick={() => runAction([drawerItem], 'remove')}
                  className="min-h-[40px] px-3 rounded-xl bg-[#e1002d]/20 hover:bg-[#e1002d]/30 disabled:opacity-40 text-[#ff6b6b] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" /> Delete (tombstone)
                </button>
              </div>
              {!perms.canHardDelete && (
                <p className="text-[11px] text-[#8a8a8a]">
                  Hard delete and Legal Hold require the <strong className="text-white">Super Admin</strong> role.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
