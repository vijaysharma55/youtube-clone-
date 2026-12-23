import React, { useMemo, useState } from 'react';
import {
  Eye,
  Users,
  Film,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Upload,
  Link2,
  Palette,
  Pencil,
  Play,
  Trash2,
  EyeOff,
  Search,
  ThumbsUp,
  MessageSquare,
  Globe,
  Lock,
  BarChart3,
  Clock,
  Sparkles,
  Check,
  X,
  Radio,
  Calendar,
  Plus
} from 'lucide-react';
import { Video, Short } from '../../data/mockData';
import {
  StudioAlert,
  StudioComment,
  StudioMonetizationState,
  StudioRole,
  StudioTab,
  ROLE_PERMISSIONS
} from '../../types/studio';
import {
  estimateVideoEarnings,
  getVideoMonetizationInfo
} from '../../types/monetization';

const formatCompact = (num: number): string => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return String(num);
};

/* =========================================================================
   1. DASHBOARD OVERVIEW
   ========================================================================= */

interface DashboardSectionProps {
  videos: Video[];
  shorts: Short[];
  subscribersLabel: string;
  monetization: StudioMonetizationState;
  alerts: StudioAlert[];
  comments: StudioComment[];
  onOpenTab: (tab: StudioTab) => void;
  onEditVideo: (video: Video) => void;
  onWatchVideo: (video: Video) => void;
  onOpenUpload: () => void;
  onOpenGoLive?: () => void;
}

export const DashboardSection: React.FC<DashboardSectionProps> = ({
  videos,
  shorts,
  subscribersLabel,
  monetization,
  alerts,
  comments,
  onOpenTab,
  onEditVideo,
  onWatchVideo,
  onOpenUpload,
  onOpenGoLive
}) => {
  const totalViews = useMemo(() => videos.reduce((acc, v) => acc + (v.views || 0), 0), [videos]);
  const unreadAlerts = alerts.filter((a) => !a.dismissed && !a.read);
  const warningAlerts = alerts.filter(
    (a) => !a.dismissed && (a.severity === 'warning' || a.severity === 'critical')
  );
  const latestVideo = videos[0];
  const recentComments = comments.slice(0, 3);

  const kpis = [
    {
      label: 'Total views',
      value: formatCompact(totalViews),
      sub: `${videos.length} videos tracked`,
      icon: Eye,
      accent: 'text-[#3ea6ff] bg-[#3ea6ff]/15'
    },
    {
      label: 'Total subscribers',
      value: subscribersLabel,
      sub: 'WeTube channel total',
      icon: Users,
      accent: 'text-[#2ba640] bg-[#2ba640]/15'
    },
    {
      label: 'Videos & Shorts',
      value: `${videos.length + shorts.length}`,
      sub: `${videos.length} videos • ${shorts.length} Shorts`,
      icon: Film,
      accent: 'text-[#c084fc] bg-[#c084fc]/15'
    },
    {
      label: 'Estimated earnings',
      value: `$${monetization.estimatedEarningsUsd.toFixed(2)}`,
      sub: monetization.globalAdsEnabled ? 'Placeholder • Ads ON' : 'Placeholder • Ads OFF',
      icon: DollarSign,
      accent: 'text-[#eab308] bg-[#eab308]/15'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Channel dashboard</h1>
          <p className="text-xs text-[#aaaaaa] mt-0.5">
            Overview of your WeTube performance, content, and alerts (zero YouTube API sync)
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenUpload}
          className="px-4 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          Upload video
        </button>
      </div>

      {/* KPI Row (2x2 on mobile, 4 cols on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] sm:text-xs font-medium text-[#aaaaaa]">
                  {card.label}
                </span>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${card.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-white">{card.value}</div>
              <div className="text-[11px] text-[#8a8a8a] flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-[#2ba640]" />
                <span className="truncate">{card.sub}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Latest Video Snapshot */}
        <div className="lg:col-span-5 bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Latest video performance</h2>
            <button
              type="button"
              onClick={() => onOpenTab('content')}
              className="text-xs text-[#3ea6ff] hover:underline cursor-pointer"
            >
              Manage all
            </button>
          </div>

          {latestVideo ? (
            <div className="space-y-3">
              <div
                onClick={() => onWatchVideo(latestVideo)}
                className="relative aspect-video rounded-xl overflow-hidden bg-black border border-[#272727] cursor-pointer group"
              >
                <img
                  src={latestVideo.thumbnail}
                  alt={latestVideo.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                {latestVideo.source === 'external' && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 text-[#3ea6ff] text-[10px] font-semibold border border-[#3ea6ff]/40">
                    External
                  </span>
                )}
                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono">
                  {latestVideo.duration}
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-sm font-semibold text-white line-clamp-2">
                  {latestVideo.title}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#aaaaaa] capitalize">
                  <span>{latestVideo.visibility || 'public'}</span>
                  <span>•</span>
                  <span>{latestVideo.category}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#272727] text-center">
                <div className="p-2 rounded-lg bg-[#121212]">
                  <div className="text-sm font-bold text-white">
                    {formatCompact(latestVideo.views)}
                  </div>
                  <div className="text-[10px] text-[#8a8a8a]">Views</div>
                </div>
                <div className="p-2 rounded-lg bg-[#121212]">
                  <div className="text-sm font-bold text-white">
                    {formatCompact(latestVideo.likes)}
                  </div>
                  <div className="text-[10px] text-[#8a8a8a]">Likes</div>
                </div>
                <div className="p-2 rounded-lg bg-[#121212]">
                  <div className="text-sm font-bold text-white">
                    {formatCompact(latestVideo.commentsCount)}
                  </div>
                  <div className="text-[10px] text-[#8a8a8a]">Comments</div>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onEditVideo(latestVideo)}
                  className="flex-1 min-h-[40px] rounded-full bg-[#272727] hover:bg-[#383838] text-xs font-medium text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit details
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTab('analytics')}
                  className="flex-1 min-h-[40px] rounded-full bg-[#3ea6ff]/15 hover:bg-[#3ea6ff]/25 text-xs font-medium text-[#3ea6ff] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  Analytics
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#8a8a8a]">No videos yet. Upload your first video to begin.</p>
          )}
        </div>

        {/* Right Column: Quick Actions + Channel Health + Recent Comments */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-5">
          {/* Quick Actions */}
          <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white">Quick actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={onOpenUpload}
                className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#222222] hover:bg-[#2f2f2f] border border-[#303030] flex items-center gap-2.5 text-left cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4 text-[#3ea6ff] shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-white">Upload video</div>
                  <div className="text-[10px] text-[#8a8a8a]">Local file</div>
                </div>
              </button>
              <button
                type="button"
                onClick={onOpenUpload}
                className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#222222] hover:bg-[#2f2f2f] border border-[#303030] flex items-center gap-2.5 text-left cursor-pointer transition-colors"
              >
                <Link2 className="w-4 h-4 text-[#2ba640] shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-white">YouTube Link</div>
                  <div className="text-[10px] text-[#8a8a8a]">External embed</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => (onOpenGoLive ? onOpenGoLive() : onOpenTab('content'))}
                className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#222222] hover:bg-[#2f2f2f] border border-[#303030] flex items-center gap-2.5 text-left cursor-pointer transition-colors"
              >
                <Radio className="w-4 h-4 text-[#e1002d] shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-white">Go Live</div>
                  <div className="text-[10px] text-[#8a8a8a]">Stream studio</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onOpenTab('customization')}
                className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#222222] hover:bg-[#2f2f2f] border border-[#303030] flex items-center gap-2.5 text-left cursor-pointer transition-colors"
              >
                <Palette className="w-4 h-4 text-[#c084fc] shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-white">Customize</div>
                  <div className="text-[10px] text-[#8a8a8a]">Name & banner</div>
                </div>
              </button>
            </div>
          </div>

          {/* Channel Health & Alerts */}
          <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Channel health & alerts</h2>
              <button
                type="button"
                onClick={() => onOpenTab('alerts')}
                className="text-xs text-[#3ea6ff] hover:underline cursor-pointer"
              >
                View alerts ({unreadAlerts.length})
              </button>
            </div>

            {warningAlerts.length === 0 ? (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#2ba640]/10 border border-[#2ba640]/30 text-xs text-[#2ba640]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Channel is in good standing with zero active policy or copyright strikes.</span>
              </div>
            ) : (
              <div className="space-y-2">
                {warningAlerts.slice(0, 2).map((al) => (
                  <div
                    key={al.id}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-[#eab308]/10 border border-[#eab308]/30 text-xs text-[#f1f1f1]"
                  >
                    <AlertTriangle className="w-4 h-4 text-[#eab308] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="font-semibold text-white">{al.title}</div>
                      <p className="text-[11px] text-[#cccccc] mt-0.5 line-clamp-2">{al.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Comments Preview */}
          <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Recent comments</h2>
              <button
                type="button"
                onClick={() => onOpenTab('comments')}
                className="text-xs text-[#3ea6ff] hover:underline cursor-pointer"
              >
                Moderate all
              </button>
            </div>

            <div className="divide-y divide-[#272727]">
              {recentComments.map((c) => (
                <div key={c.id} className="py-2.5 flex items-start gap-3">
                  <img
                    src={c.avatar}
                    alt={c.author}
                    className="w-8 h-8 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="font-semibold text-white">{c.author}</span>
                      <span className="text-[#717171]">{c.timestamp}</span>
                      {c.status !== 'published' && (
                        <span className="px-1.5 py-0.5 rounded bg-[#eab308]/20 text-[#eab308] text-[9px] font-semibold uppercase">
                          {c.status}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#cccccc] line-clamp-1 mt-0.5">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   2. CONTENT MANAGEMENT (VIDEOS & SHORTS + BULK ACTIONS)
   ========================================================================= */

interface ContentSectionProps {
  videos: Video[];
  shorts: Short[];
  role: StudioRole;
  globalAdsEnabled?: boolean;
  onEditVideo: (video: Video) => void;
  onWatchVideo: (video: Video) => void;
  onBulkDeleteVideos: (ids: string[]) => void;
  onBulkHideVideos: (ids: string[]) => void;
  onBulkToggleMonetization: (ids: string[], enabled: boolean) => void;
  onDeleteShort: (shortId: string) => void;
  onOpenUpload: () => void;
  onOpenGoLive?: () => void;
  onNotify: (msg: string) => void;
}

export const ContentSection: React.FC<ContentSectionProps> = ({
  videos,
  shorts,
  role,
  globalAdsEnabled = true,
  onEditVideo,
  onWatchVideo,
  onBulkDeleteVideos,
  onBulkHideVideos,
  onBulkToggleMonetization,
  onDeleteShort,
  onOpenUpload,
  onOpenGoLive,
  onNotify
}) => {
  const perms = ROLE_PERMISSIONS[role];
  const [subTab, setSubTab] = useState<'videos' | 'shorts' | 'live'>('videos');
  const [search, setSearch] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'public' | 'unlisted' | 'private'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'native' | 'external'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Persisted scheduled/custom live streams & status overrides
  type LiveStreamItem = {
    id: string;
    title: string;
    status: 'live' | 'scheduled' | 'ended';
    scheduledLabel: string;
    visibility: 'public' | 'unlisted' | 'private';
    viewers: number;
    thumbnail: string;
    sourceVideo?: Video;
    isCustom?: boolean;
  };

  const LIVE_STORAGE_KEY = 'wetube_studio_live_streams_v1';
  const SHORT_OVERRIDE_KEY = 'wetube_studio_short_overrides_v1';

  const DEFAULT_CUSTOM_STREAMS: LiveStreamItem[] = [
    {
      id: 'demo-live-1',
      title: 'Live Q&A: Building WeTube Design Tokens',
      status: 'scheduled',
      scheduledLabel: 'Tomorrow • 6:00 PM',
      visibility: 'public',
      viewers: 0,
      thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&auto=format&fit=crop&q=70',
      isCustom: true
    },
    {
      id: 'demo-live-2',
      title: 'Late Night Synthwave Coding Stream (Replay)',
      status: 'ended',
      scheduledLabel: 'Ended Dec 16, 2026',
      visibility: 'public',
      viewers: 1420,
      thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop&q=70',
      isCustom: true
    }
  ];

  const [customStreams, setCustomStreams] = useState<LiveStreamItem[]>(() => {
    try {
      const raw = localStorage.getItem(LIVE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CUSTOM_STREAMS;
  });

  const [liveOverrides, setLiveOverrides] = useState<
    Record<string, Partial<Pick<LiveStreamItem, 'title' | 'status' | 'scheduledLabel' | 'visibility'>>>
  >({});

  const persistCustomStreams = (next: LiveStreamItem[]) => {
    setCustomStreams(next);
    try {
      localStorage.setItem(LIVE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [newStreamTitle, setNewStreamTitle] = useState('');
  const [newStreamSchedule, setNewStreamSchedule] = useState('This Friday • 7:00 PM');
  const [newStreamVisibility, setNewStreamVisibility] = useState<'public' | 'unlisted' | 'private'>('public');

  const [managingStreamId, setManagingStreamId] = useState<string | null>(null);
  const [manageDraft, setManageDraft] = useState<{
    title: string;
    status: 'live' | 'scheduled' | 'ended';
    scheduledLabel: string;
    visibility: 'public' | 'unlisted' | 'private';
  } | null>(null);

  const [shortOverrides, setShortOverrides] = useState<Record<string, { title: string; tag: string }>>(() => {
    try {
      const raw = localStorage.getItem(SHORT_OVERRIDE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });

  const [editingShortId, setEditingShortId] = useState<string | null>(null);
  const [shortDraftTitle, setShortDraftTitle] = useState('');
  const [shortDraftTag, setShortDraftTag] = useState('');

  const liveStreams = useMemo<LiveStreamItem[]>(() => {
    const activeVideos: LiveStreamItem[] = videos
      .filter((v) => v.isLive)
      .map((v) => {
        const ov = liveOverrides[v.id] || {};
        return {
          id: v.id,
          title: ov.title ?? v.title,
          status: ov.status ?? 'live',
          scheduledLabel: ov.scheduledLabel ?? 'Streaming now',
          visibility: ov.visibility ?? (v.visibility || 'public'),
          viewers: v.views || 0,
          thumbnail: v.thumbnail,
          sourceVideo: v,
          isCustom: false
        };
      });
    return [...activeVideos, ...customStreams];
  }, [videos, customStreams, liveOverrides]);

  const filteredLiveStreams = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return liveStreams;
    return liveStreams.filter(
      (st) =>
        st.title.toLowerCase().includes(q) ||
        st.status.toLowerCase().includes(q) ||
        st.scheduledLabel.toLowerCase().includes(q)
    );
  }, [liveStreams, search]);

  const managingStream = useMemo(
    () => liveStreams.find((s) => s.id === managingStreamId) || null,
    [liveStreams, managingStreamId]
  );

  const handleOpenManageStream = (stream: LiveStreamItem) => {
    setManagingStreamId(stream.id);
    setManageDraft({
      title: stream.title,
      status: stream.status,
      scheduledLabel: stream.scheduledLabel,
      visibility: stream.visibility
    });
  };

  const handleSaveManagedStream = () => {
    if (!managingStream || !manageDraft) return;
    const cleanTitle = manageDraft.title.trim() || managingStream.title;
    if (managingStream.isCustom) {
      persistCustomStreams(
        customStreams.map((item) =>
          item.id === managingStream.id
            ? {
                ...item,
                title: cleanTitle,
                status: manageDraft.status,
                scheduledLabel: manageDraft.scheduledLabel.trim() || item.scheduledLabel,
                visibility: manageDraft.visibility
              }
            : item
        )
      );
    } else {
      setLiveOverrides((prev) => ({
        ...prev,
        [managingStream.id]: {
          title: cleanTitle,
          status: manageDraft.status,
          scheduledLabel: manageDraft.scheduledLabel.trim() || managingStream.scheduledLabel,
          visibility: manageDraft.visibility
        }
      }));
    }
    onNotify(`Updated live stream "${cleanTitle}"`);
    setManagingStreamId(null);
    setManageDraft(null);
  };

  const handleDeleteCustomStream = (id: string) => {
    persistCustomStreams(customStreams.filter((item) => item.id !== id));
    setManagingStreamId(null);
    setManageDraft(null);
    onNotify('Removed stream from schedule.');
  };

  const handleCreateScheduledStream = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newStreamTitle.trim();
    if (!title) {
      onNotify('Enter a title for the scheduled stream.');
      return;
    }
    const created: LiveStreamItem = {
      id: `custom-live-${Date.now()}`,
      title,
      status: 'scheduled',
      scheduledLabel: newStreamSchedule.trim() || 'Scheduled soon',
      visibility: newStreamVisibility,
      viewers: 0,
      thumbnail:
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&auto=format&fit=crop&q=70',
      isCustom: true
    };
    persistCustomStreams([created, ...customStreams]);
    setNewStreamTitle('');
    setShowScheduleForm(false);
    onNotify(`Scheduled "${title}"`);
  };

  const handleSaveShortEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingShortId) return;
    const next = {
      ...shortOverrides,
      [editingShortId]: {
        title: shortDraftTitle.trim() || 'Untitled Short',
        tag: shortDraftTag.trim() || '#shorts'
      }
    };
    setShortOverrides(next);
    try {
      localStorage.setItem(SHORT_OVERRIDE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setEditingShortId(null);
    onNotify('Short details updated.');
  };

  const filteredVideos = useMemo(() => {
    return videos.filter((v) => {
      const q = search.trim().toLowerCase();
      if (q && !v.title.toLowerCase().includes(q) && !v.category.toLowerCase().includes(q)) {
        return false;
      }
      const vis = v.visibility || 'public';
      if (visibilityFilter !== 'all' && vis !== visibilityFilter) return false;
      const src = v.source === 'external' ? 'external' : 'native';
      if (sourceFilter !== 'all' && src !== sourceFilter) return false;
      const isDisabled = v.source === 'external' && v.isEnabled === false;
      if (statusFilter === 'active' && isDisabled) return false;
      if (statusFilter === 'disabled' && !isDisabled) return false;
      return true;
    });
  }, [videos, search, visibilityFilter, sourceFilter, statusFilter]);

  const filteredShorts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shorts
      .map((s) => ({
        ...s,
        title: shortOverrides[s.id]?.title ?? s.title,
        tag: shortOverrides[s.id]?.tag ?? s.tag
      }))
      .filter((s) => {
        if (!q) return true;
        return s.title.toLowerCase().includes(q) || s.tag.toLowerCase().includes(q);
      });
  }, [shorts, search, shortOverrides]);

  const allChecked =
    filteredVideos.length > 0 && filteredVideos.every((v) => selectedIds.includes(v.id));

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (allChecked) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredVideos.map((v) => v.id));
    }
  };

  const clearSelection = () => {
    setSelectedIds([]);
    setConfirmDelete(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Channel content</h1>
          <p className="text-xs text-[#aaaaaa] mt-0.5">
            Manage native uploads, external YouTube embeds, and Shorts
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenUpload}
          className="px-4 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          Upload / Add link
        </button>
      </div>

      {/* Tabs: Videos | Shorts | Live */}
      <div className="flex items-center gap-6 border-b border-[#272727] overflow-x-auto">
        {(['videos', 'shorts', 'live'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setSubTab(tab);
              clearSelection();
            }}
            className={`pb-3 text-sm font-semibold capitalize border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              subTab === tab
                ? 'text-white border-white'
                : 'text-[#aaaaaa] border-transparent hover:text-white'
            }`}
          >
            {tab === 'live'
              ? `Live streams (${liveStreams.length})`
              : `${tab} (${tab === 'videos' ? videos.length : shorts.length})`}
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#717171] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              subTab === 'videos'
                ? 'Filter videos by title or category...'
                : subTab === 'shorts'
                  ? 'Filter Shorts by title or tag...'
                  : 'Filter live streams by title or status...'
            }
            className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-[#181818] border border-[#272727] focus:border-[#3ea6ff] text-xs text-white outline-none"
          />
        </div>

        {subTab === 'videos' && (
          <div className="flex flex-wrap gap-2">
            <select
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value as any)}
              className="min-h-[40px] px-3 rounded-xl bg-[#181818] border border-[#272727] text-xs text-white outline-none cursor-pointer"
            >
              <option value="all" className="bg-[#212121]">All visibility</option>
              <option value="public" className="bg-[#212121]">Public</option>
              <option value="unlisted" className="bg-[#212121]">Unlisted</option>
              <option value="private" className="bg-[#212121]">Private</option>
            </select>

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as any)}
              className="min-h-[40px] px-3 rounded-xl bg-[#181818] border border-[#272727] text-xs text-white outline-none cursor-pointer"
            >
              <option value="all" className="bg-[#212121]">All sources</option>
              <option value="native" className="bg-[#212121]">Native uploads</option>
              <option value="external" className="bg-[#212121]">External YouTube Link</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="min-h-[40px] px-3 rounded-xl bg-[#181818] border border-[#272727] text-xs text-white outline-none cursor-pointer"
            >
              <option value="all" className="bg-[#212121]">All status</option>
              <option value="active" className="bg-[#212121]">Active</option>
              <option value="disabled" className="bg-[#212121]">Disabled</option>
            </select>
          </div>
        )}
      </div>

      {/* Bulk Actions Toolbar */}
      {subTab === 'videos' && selectedIds.length > 0 && (
        <div className="rounded-xl bg-[#222222] border border-[#3ea6ff]/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <span className="w-5 h-5 rounded-full bg-[#3ea6ff] text-[#0f0f0f] flex items-center justify-center text-[11px] font-bold">
              {selectedIds.length}
            </span>
            <span>selected</span>
          </div>

          {confirmDelete ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#ff6b6b]">
                Permanently delete {selectedIds.length} video(s)?
              </span>
              <button
                type="button"
                onClick={() => {
                  onBulkDeleteVideos(selectedIds);
                  clearSelection();
                }}
                className="px-3 py-1.5 rounded-full bg-[#e1002d] hover:bg-[#cc0028] text-white text-xs font-semibold cursor-pointer"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 rounded-full bg-[#383838] text-white text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onBulkHideVideos(selectedIds);
                  clearSelection();
                }}
                className="px-3 py-1.5 rounded-full bg-[#303030] hover:bg-[#3f3f3f] text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <EyeOff className="w-3.5 h-3.5" />
                Hide (Private)
              </button>
              <button
                type="button"
                disabled={!perms.canManageMonetization}
                onClick={() => {
                  if (!perms.canManageMonetization) {
                    onNotify(`${perms.label} role cannot modify monetization.`);
                    return;
                  }
                  onBulkToggleMonetization(selectedIds, true);
                  clearSelection();
                }}
                className="px-3 py-1.5 rounded-full bg-[#2ba640]/20 hover:bg-[#2ba640]/30 disabled:opacity-40 text-xs font-medium text-[#2ba640] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <DollarSign className="w-3.5 h-3.5" />
                Ads ON
              </button>
              <button
                type="button"
                disabled={!perms.canManageMonetization}
                onClick={() => {
                  onBulkToggleMonetization(selectedIds, false);
                  clearSelection();
                }}
                className="px-3 py-1.5 rounded-full bg-[#303030] hover:bg-[#3f3f3f] disabled:opacity-40 text-xs font-medium text-[#cccccc] inline-flex items-center gap-1.5 cursor-pointer"
              >
                Ads OFF
              </button>
              <button
                type="button"
                disabled={!perms.canDeleteContent}
                onClick={() => setConfirmDelete(true)}
                className="px-3 py-1.5 rounded-full bg-[#e1002d]/15 hover:bg-[#e1002d]/25 disabled:opacity-40 text-xs font-medium text-[#ff6b6b] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
              <button
                type="button"
                onClick={clearSelection}
                className="p-1.5 rounded-full text-[#aaaaaa] hover:text-white hover:bg-[#383838] cursor-pointer"
                title="Clear selection"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* VIDEOS LIST */}
      {subTab === 'videos' && (
        <div className="bg-[#181818] border border-[#272727] rounded-[16px] overflow-hidden">
          {/* Desktop Table Header */}
          <div className="hidden md:grid grid-cols-12 gap-3 px-4 py-3 border-b border-[#272727] text-[11px] font-semibold uppercase tracking-wide text-[#8a8a8a]">
            <div className="col-span-5 flex items-center gap-3">
              <input
                type="checkbox"
                checked={allChecked}
                onChange={toggleSelectAll}
                className="w-4 h-4 accent-[#3ea6ff] cursor-pointer"
                aria-label="Select all videos"
              />
              <span>Video</span>
            </div>
            <div className="col-span-2">Visibility</div>
            <div className="col-span-2">Monetization</div>
            <div className="col-span-1 text-right">Views</div>
            <div className="col-span-1 text-right">Likes</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>

          {filteredVideos.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#8a8a8a]">
              No videos match your current filters.
            </div>
          ) : (
            <div className="divide-y divide-[#272727]">
              {filteredVideos.map((v) => {
                const isSelected = selectedIds.includes(v.id);
                const vis = v.visibility || 'public';
                const isExternal = v.source === 'external';
                const isDisabled = isExternal && v.isEnabled === false;
                const mInfo = getVideoMonetizationInfo(v, globalAdsEnabled);
                const est = estimateVideoEarnings(v, globalAdsEnabled);
                const pillTone =
                  mInfo.status === 'eligible'
                    ? 'bg-[#2ba640]/15 text-[#2ba640]'
                    : mInfo.status === 'limited'
                      ? 'bg-[#eab308]/15 text-[#eab308]'
                      : mInfo.status === 'ineligible'
                        ? 'bg-[#e1002d]/15 text-[#ff6b6b]'
                        : 'bg-[#272727] text-[#8a8a8a]';

                return (
                  <div
                    key={v.id}
                    className={`p-3.5 sm:px-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:items-center transition-colors ${
                      isSelected ? 'bg-[#3ea6ff]/10' : 'hover:bg-[#202020]'
                    }`}
                  >
                    {/* Video Meta */}
                    <div className="md:col-span-5 flex items-start gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(v.id)}
                        className="w-4 h-4 mt-1 accent-[#3ea6ff] cursor-pointer shrink-0"
                        aria-label={`Select ${v.title}`}
                      />
                      <div
                        onClick={() => onEditVideo(v)}
                        className="w-24 sm:w-28 aspect-video rounded-lg overflow-hidden bg-black relative shrink-0 cursor-pointer"
                      >
                        <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/80 text-[9px] font-mono text-white">
                          {v.duration}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div
                          onClick={() => onEditVideo(v)}
                          className="text-xs sm:text-sm font-medium text-white line-clamp-2 cursor-pointer hover:text-[#3ea6ff]"
                        >
                          {v.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                          <span className="text-[#8a8a8a]">{v.category}</span>
                          {isExternal ? (
                            <span className="px-1.5 py-0.5 rounded bg-[#3ea6ff]/15 text-[#3ea6ff] font-semibold">
                              External
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-[#272727] text-[#cccccc]">
                              Native
                            </span>
                          )}
                          {isDisabled && (
                            <span className="px-1.5 py-0.5 rounded bg-[#e1002d]/20 text-[#ff6b6b] font-semibold">
                              Disabled
                            </span>
                          )}
                          {v.includesPaidPromotion && (
                            <span className="px-1.5 py-0.5 rounded bg-[#eab308]/15 text-[#eab308] font-medium">
                              Paid promo
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Visibility */}
                    <div className="md:col-span-2 flex items-center gap-1.5 text-xs capitalize pl-7 md:pl-0">
                      {vis === 'public' && <Globe className="w-3.5 h-3.5 text-[#2ba640]" />}
                      {vis === 'unlisted' && <Link2 className="w-3.5 h-3.5 text-[#eab308]" />}
                      {vis === 'private' && <Lock className="w-3.5 h-3.5 text-[#aaaaaa]" />}
                      <span className="text-[#f1f1f1]">{vis}</span>
                    </div>

                    {/* Monetization Eligibility Pill + Est. Earnings */}
                    <div className="md:col-span-2 pl-7 md:pl-0 space-y-0.5">
                      <span
                        title={mInfo.reason}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${pillTone}`}
                      >
                        <DollarSign className="w-3 h-3" />
                        {mInfo.label}
                      </span>
                      <div className="text-[10px] text-[#8a8a8a]">
                        Est. ${est.creatorShareUsd.toFixed(2)}
                      </div>
                    </div>

                    {/* Metrics */}
                    <div className="md:col-span-1 text-xs text-[#f1f1f1] md:text-right pl-7 md:pl-0 flex md:block items-center gap-3">
                      <span className="md:hidden text-[#8a8a8a]">Views:</span>
                      <span>{formatCompact(v.views)}</span>
                    </div>
                    <div className="md:col-span-1 text-xs text-[#f1f1f1] md:text-right pl-7 md:pl-0 flex md:block items-center gap-3">
                      <span className="md:hidden text-[#8a8a8a]">Likes:</span>
                      <span>{formatCompact(v.likes)}</span>
                    </div>

                    {/* Row Actions */}
                    <div className="md:col-span-1 flex items-center md:justify-end gap-1 pl-7 md:pl-0">
                      <button
                        type="button"
                        onClick={() => onEditVideo(v)}
                        title="Edit video"
                        className="w-8 h-8 rounded-full hover:bg-[#303030] text-[#aaaaaa] hover:text-white flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onWatchVideo(v)}
                        title="Watch on WeTube"
                        className="w-8 h-8 rounded-full hover:bg-[#303030] text-[#aaaaaa] hover:text-white flex items-center justify-center cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SHORTS TAB */}
      {subTab === 'shorts' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredShorts.map((s) => (
            <div
              key={s.id}
              className="bg-[#181818] border border-[#272727] rounded-[16px] p-3.5 flex gap-3"
            >
              <img
                src={s.thumbnail}
                alt={s.title}
                className="w-20 aspect-[9/16] rounded-lg object-cover bg-black shrink-0"
              />
              <div className="min-w-0 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-white line-clamp-2">{s.title}</div>
                  <div className="text-[10px] text-[#3ea6ff] mt-1">{s.tag}</div>
                </div>
                <div className="grid grid-cols-3 gap-1 text-[10px] text-[#cccccc]">
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{s.views}</span>
                  <span className="flex items-center gap-1"><ThumbsUp className="w-3 h-3" />{s.likes}</span>
                  <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" />{s.commentsCount}</span>
                </div>
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    disabled={!perms.canEditMetadata}
                    onClick={() => {
                      setEditingShortId(s.id);
                      setShortDraftTitle(s.title);
                      setShortDraftTag(s.tag);
                    }}
                    className="px-2.5 py-1 rounded-full bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-white text-[10px] font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={!perms.canDeleteContent}
                    onClick={() => onDeleteShort(s.id)}
                    className="px-2.5 py-1 rounded-full bg-[#e1002d]/15 hover:bg-[#e1002d]/25 disabled:opacity-40 text-[#ff6b6b] text-[10px] font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredShorts.length === 0 && (
            <div className="col-span-full py-10 text-center text-xs text-[#8a8a8a]">
              No Shorts available.
            </div>
          )}

          {editingShortId && (
            <div className="fixed inset-0 z-[130] bg-black/70 flex items-center justify-center p-4">
              <form
                onSubmit={handleSaveShortEdit}
                className="w-full max-w-md bg-[#181818] border border-[#303030] rounded-[16px] p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Edit Short</h3>
                  <button
                    type="button"
                    onClick={() => setEditingShortId(null)}
                    className="w-7 h-7 rounded-full hover:bg-[#272727] flex items-center justify-center text-[#aaaaaa] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] text-[#aaaaaa] block mb-1">Title</label>
                    <input
                      type="text"
                      value={shortDraftTitle}
                      onChange={(e) => setShortDraftTitle(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-xs text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#aaaaaa] block mb-1">Tag</label>
                    <input
                      type="text"
                      value={shortDraftTag}
                      onChange={(e) => setShortDraftTag(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-xs text-white outline-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingShortId(null)}
                    className="px-4 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-xs text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-full bg-white hover:bg-[#e5e5e5] text-xs font-semibold text-[#0f0f0f] cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* LIVE STREAMS TAB */}
      {subTab === 'live' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-[16px] bg-[#181818] border border-[#272727]">
            <div className="flex items-center gap-2.5 text-xs">
              <Radio className="w-4 h-4 text-[#e1002d]" />
              <span className="text-[#cccccc]">
                Start a live broadcast or manage scheduled and past streams (saved locally).
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowScheduleForm((prev) => !prev)}
                className="px-3.5 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Schedule stream
              </button>
              {onOpenGoLive && (
                <button
                  type="button"
                  onClick={onOpenGoLive}
                  className="px-4 py-1.5 rounded-full bg-[#e1002d] hover:bg-[#ff1f4b] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Radio className="w-3.5 h-3.5" />
                  Go Live
                </button>
              )}
            </div>
          </div>

          {showScheduleForm && (
            <form
              onSubmit={handleCreateScheduledStream}
              className="p-4 rounded-[16px] bg-[#181818] border border-[#3ea6ff]/40 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#3ea6ff]" />
                  Schedule new live stream
                </h3>
                <button
                  type="button"
                  onClick={() => setShowScheduleForm(false)}
                  className="text-[#aaaaaa] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={newStreamTitle}
                  onChange={(e) => setNewStreamTitle(e.target.value)}
                  placeholder="Stream title..."
                  className="sm:col-span-2 min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-xs text-white outline-none"
                />
                <select
                  value={newStreamVisibility}
                  onChange={(e) =>
                    setNewStreamVisibility(e.target.value as 'public' | 'unlisted' | 'private')
                  }
                  className="min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-xs text-white outline-none cursor-pointer"
                >
                  <option value="public" className="bg-[#212121]">Public</option>
                  <option value="unlisted" className="bg-[#212121]">Unlisted</option>
                  <option value="private" className="bg-[#212121]">Private</option>
                </select>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="text"
                  value={newStreamSchedule}
                  onChange={(e) => setNewStreamSchedule(e.target.value)}
                  placeholder="Date & time (e.g., Sunday • 5:00 PM)"
                  className="flex-1 min-w-[200px] min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-xs text-white outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold cursor-pointer"
                >
                  Save schedule
                </button>
              </div>
            </form>
          )}

          <div className="bg-[#181818] border border-[#272727] rounded-[16px] divide-y divide-[#272727]">
            {filteredLiveStreams.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#8a8a8a]">
                No live streams match your search.
              </div>
            ) : (
              filteredLiveStreams.map((stream) => {
                const isLiveNow = stream.status === 'live';
                const badgeLabel = isLiveNow
                  ? 'LIVE'
                  : stream.status === 'scheduled'
                    ? 'Scheduled'
                    : 'Ended';
                const badgeClass = isLiveNow
                  ? 'bg-[#e1002d] text-white'
                  : stream.status === 'scheduled'
                    ? 'bg-[#3ea6ff]/15 text-[#3ea6ff]'
                    : 'bg-[#272727] text-[#aaaaaa]';
                return (
                  <div key={stream.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={stream.thumbnail}
                        alt={stream.title}
                        className="w-24 aspect-video rounded-lg object-cover bg-black shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${badgeClass}`}>
                            {badgeLabel}
                          </span>
                          <span className="text-[11px] text-[#8a8a8a]">
                            {isLiveNow
                              ? `${formatCompact(stream.viewers)} watching`
                              : stream.scheduledLabel}
                          </span>
                          <span className="text-[10px] text-[#717171] capitalize">
                            • {stream.visibility}
                          </span>
                        </div>
                        <div className="text-sm font-medium text-white truncate mt-1">
                          {stream.title}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {isLiveNow && stream.sourceVideo && (
                        <button
                          type="button"
                          onClick={() => onWatchVideo(stream.sourceVideo!)}
                          className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-xs text-white cursor-pointer"
                        >
                          Open stream
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenManageStream(stream)}
                        className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-xs text-[#3ea6ff] cursor-pointer"
                      >
                        Manage
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {managingStream && manageDraft && (
            <div className="fixed inset-0 z-[130] bg-black/70 flex justify-end">
              <div className="w-full max-w-md bg-[#181818] border-l border-[#303030] h-full p-5 flex flex-col justify-between overflow-y-auto">
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#272727]">
                    <div className="flex items-center gap-2">
                      <Radio className="w-4 h-4 text-[#e1002d]" />
                      <h3 className="text-sm font-semibold text-white">Manage live stream</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setManagingStreamId(null);
                        setManageDraft(null);
                      }}
                      className="w-8 h-8 rounded-full hover:bg-[#272727] flex items-center justify-center text-[#aaaaaa] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <img
                    src={managingStream.thumbnail}
                    alt={managingStream.title}
                    className="w-full aspect-video rounded-xl object-cover bg-black border border-[#272727]"
                  />

                  <div className="space-y-3">
                    <div>
                      <label className="text-[11px] text-[#aaaaaa] block mb-1">Stream title</label>
                      <input
                        type="text"
                        value={manageDraft.title}
                        onChange={(e) =>
                          setManageDraft({ ...manageDraft, title: e.target.value })
                        }
                        className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-xs text-white outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] text-[#aaaaaa] block mb-1">Status</label>
                        <select
                          value={manageDraft.status}
                          onChange={(e) =>
                            setManageDraft({
                              ...manageDraft,
                              status: e.target.value as 'live' | 'scheduled' | 'ended'
                            })
                          }
                          className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-xs text-white outline-none cursor-pointer"
                        >
                          <option value="scheduled" className="bg-[#212121]">Scheduled</option>
                          <option value="live" className="bg-[#212121]">LIVE</option>
                          <option value="ended" className="bg-[#212121]">Ended</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] text-[#aaaaaa] block mb-1">Visibility</label>
                        <select
                          value={manageDraft.visibility}
                          onChange={(e) =>
                            setManageDraft({
                              ...manageDraft,
                              visibility: e.target.value as 'public' | 'unlisted' | 'private'
                            })
                          }
                          className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-xs text-white outline-none cursor-pointer"
                        >
                          <option value="public" className="bg-[#212121]">Public</option>
                          <option value="unlisted" className="bg-[#212121]">Unlisted</option>
                          <option value="private" className="bg-[#212121]">Private</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] text-[#aaaaaa] block mb-1">
                        Schedule / status label
                      </label>
                      <input
                        type="text"
                        value={manageDraft.scheduledLabel}
                        onChange={(e) =>
                          setManageDraft({ ...manageDraft, scheduledLabel: e.target.value })
                        }
                        className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-xs text-white outline-none"
                      />
                    </div>

                    <div className="p-3 rounded-xl bg-[#121212] border border-[#272727] flex items-center justify-between text-xs">
                      <span className="text-[#8a8a8a]">Viewer snapshot</span>
                      <span className="font-semibold text-white">
                        {formatCompact(managingStream.viewers)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#272727] flex items-center justify-between gap-2">
                  {managingStream.isCustom ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomStream(managingStream.id)}
                      className="px-3 py-2 rounded-full bg-[#e1002d]/15 hover:bg-[#e1002d]/25 text-[#ff6b6b] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  ) : (
                    <span className="text-[10px] text-[#717171]">Active feed broadcast</span>
                  )}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setManagingStreamId(null);
                        setManageDraft(null);
                      }}
                      className="px-4 py-2 rounded-full bg-[#272727] hover:bg-[#383838] text-xs text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveManagedStream}
                      className="px-4 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-xs font-semibold text-[#0f0f0f] cursor-pointer"
                    >
                      Save changes
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   3. ANALYTICS SECTION
   ========================================================================= */

interface AnalyticsSectionProps {
  videos: Video[];
  shorts: Short[];
}

export const AnalyticsSection: React.FC<AnalyticsSectionProps> = ({ videos, shorts }) => {
  const [range, setRange] = useState<'7d' | '28d' | '90d' | 'life'>('28d');
  const totalViews = useMemo(() => videos.reduce((acc, v) => acc + (v.views || 0), 0), [videos]);
  const multiplier = range === '7d' ? 0.25 : range === '28d' ? 1 : range === '90d' ? 2.4 : 4.1;
  const displayViews = Math.round(totalViews * multiplier);
  const watchHours = Math.round(displayViews * 0.068);
  const topVideos = useMemo(() => [...videos].sort((a, b) => b.views - a.views).slice(0, 5), [videos]);

  const bars = range === '7d'
    ? [38, 52, 46, 68, 74, 82, 65]
    : range === '28d'
      ? [30, 44, 52, 41, 60, 72, 68, 88, 79, 94, 84, 76]
      : range === '90d'
        ? [25, 36, 48, 52, 45, 63, 70, 66, 80, 92, 87, 96]
        : [20, 28, 39, 44, 51, 58, 66, 74, 79, 86, 92, 100];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Channel analytics</h1>
          <p className="text-xs text-[#aaaaaa] mt-0.5">
            Internal WeTube metrics and placeholder trend insights
          </p>
        </div>

        <div className="flex items-center bg-[#181818] border border-[#272727] rounded-full p-1">
          {(
            [
              { id: '7d', label: '7D' },
              { id: '28d', label: '28D' },
              { id: '90d', label: '90D' },
              { id: 'life', label: 'Lifetime' }
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRange(item.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                range === item.id ? 'bg-white text-[#0f0f0f]' : 'text-[#aaaaaa] hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top Metrics (Views, Watch time, Subscribers, Revenue — dummy estimates) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-1">
          <div className="text-xs text-[#aaaaaa] flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#3ea6ff]" /> Views ({range.toUpperCase()})
          </div>
          <div className="text-2xl font-bold text-white">{formatCompact(displayViews)}</div>
          <div className="text-[11px] text-[#2ba640]">+14.2% vs previous</div>
        </div>
        <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-1">
          <div className="text-xs text-[#aaaaaa] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#c084fc]" /> Watch time (hrs)
          </div>
          <div className="text-2xl font-bold text-white">{watchHours.toLocaleString()}</div>
          <div className="text-[11px] text-[#8a8a8a]">Avg. duration ~4:06</div>
        </div>
        <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-1">
          <div className="text-xs text-[#aaaaaa] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#2ba640]" /> Subscribers
          </div>
          <div className="text-2xl font-bold text-white">
            +{Math.round(displayViews * 0.0085).toLocaleString()}
          </div>
          <div className="text-[11px] text-[#2ba640]">Net gained ({range.toUpperCase()})</div>
        </div>
        <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-1">
          <div className="text-xs text-[#aaaaaa] flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-[#eab308]" /> Est. revenue
          </div>
          <div className="text-2xl font-bold text-white">
            ${(displayViews * 0.0032).toFixed(2)}
          </div>
          <div className="text-[11px] text-[#8a8a8a]">Simulated placeholder</div>
        </div>
      </div>

      {/* Views Over Time Graph Placeholder */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Views over time (preview graph)</h2>
            <p className="text-[11px] text-[#8a8a8a]">Illustrative chart placeholder for WeTube analytics</p>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#3ea6ff]/15 text-[#3ea6ff] text-[10px] font-semibold">
            {range.toUpperCase()}
          </span>
        </div>

        <div className="h-44 flex items-end gap-2 sm:gap-3 pt-4 border-b border-[#272727] pb-1">
          {bars.map((pct, i) => (
            <div key={i} className="flex-1 flex flex-col items-center justify-end h-full group">
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-[#2d98e1]/60 to-[#3ea6ff] group-hover:to-white transition-all"
                style={{ height: `${pct}%` }}
                title={`Period ${i + 1}: ${pct}% peak`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Retention + Top Videos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-white">Audience retention (placeholder)</h2>
            <p className="text-[11px] text-[#8a8a8a]">Typical viewer hold curve across your videos</p>
          </div>

          <div className="space-y-3">
            {[
              { label: '0:00 — Intro hook', pct: 94 },
              { label: '0:30 — First key moment', pct: 76 },
              { label: '2:00 — Mid-video hold', pct: 61 },
              { label: 'End — Completion rate', pct: 43 }
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#cccccc]">{row.label}</span>
                  <span className="text-white font-semibold">{row.pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#272727] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#3ea6ff]"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white">Top performing videos</h2>
          <div className="divide-y divide-[#272727]">
            {topVideos.map((v, idx) => (
              <div key={v.id} className="py-2.5 flex items-center gap-3">
                <span className="text-xs font-mono text-[#717171] w-5">{idx + 1}</span>
                <img src={v.thumbnail} alt={v.title} className="w-16 aspect-video rounded object-cover bg-black shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-white truncate">{v.title}</div>
                  <div className="text-[10px] text-[#8a8a8a]">
                    {v.category} • {v.source === 'external' ? 'External embed' : 'Native'}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-semibold text-white">{formatCompact(v.views)}</div>
                  <div className="text-[10px] text-[#8a8a8a]">{formatCompact(v.likes)} likes</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Shorts Performance Insights */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Shorts performance insights</h2>
          <span className="text-[11px] text-[#aaaaaa]">{shorts.length} published Shorts</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {shorts.slice(0, 4).map((s) => (
            <div key={s.id} className="p-3 rounded-xl bg-[#121212] border border-[#272727] flex items-center gap-3">
              <img src={s.thumbnail} alt={s.title} className="w-11 aspect-[9/16] rounded object-cover shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-medium text-white line-clamp-1">{s.title}</div>
                <div className="text-[11px] text-[#3ea6ff] mt-0.5">{s.views} views</div>
                <div className="text-[10px] text-[#8a8a8a]">{s.likes} likes</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
