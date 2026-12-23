import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { FilterChips } from './components/FilterChips';
import { VideoCard } from './components/VideoCard';
import { ShortsShelf } from './components/ShortsShelf';
import { ShortsViewer } from './components/ShortsViewer';
import { WatchView } from './components/WatchView';
import { LibraryView } from './components/LibraryView';
import { YouLibraryMobileView, useExtractedCircularAvatar } from './components/YouLibraryMobileView';
import { ChannelProfileView, SelectedChannelInfo } from './components/ChannelProfileView';
import { TrendingView } from './components/TrendingView';
import { SettingsView } from './components/SettingsView';
import { DesignSystemModal } from './components/DesignSystemModal';
import { OriginalDesignPatternView } from './components/OriginalDesignPatternView';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { UploadVideoModal } from './components/UploadVideoModal';
import { GoLiveModal } from './components/GoLiveModal';
import { CreatorStudio } from './components/CreatorStudio';
import { AdminConsole } from './components/AdminConsole';
import { ReportModal, ReportTarget } from './components/admin/ReportModal';
import { CopyrightClaimModal } from './components/admin/CopyrightClaimModal';
import { MiniPlayer } from './components/MiniPlayer';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { Video, Short } from './data/mockData';
import { Upload, Video as VideoIcon, RotateCcw, Home, Plus } from 'lucide-react';
import {
  YouTubeSettings,
  SettingsSection,
  loadSettings,
  SETTINGS_STORAGE_KEY,
  getActiveAccount
} from './types/settings';
import {
  STUDIO_STORAGE_KEY,
  StudioAlert,
  StudioComment,
  StudioMonetizationState,
  StudioPersistedState,
  StudioRole,
  loadStudioState,
  resolveStudioTabFromHash
} from './types/studio';
import {
  ADMIN_ROLE_PERMISSIONS,
  ADMIN_STORAGE_KEY,
  AdminAuditLogEntry,
  AdminPersistedState,
  AdminRole,
  CopyrightClaimStatus,
  ModerationReport,
  REPORT_CATEGORY_META,
  ReportCategory,
  formatUtcNow,
  loadAdminState
} from './types/admin';

export default function App() {
  useKeyboardShortcuts({
    onSearch: () => {
      const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement | null;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  // Navigation & View States (supports direct Studio hash routes like #dashboard, #content)
  const initialStudioHash =
    typeof window !== 'undefined' ? resolveStudioTabFromHash(window.location.hash) : null;
  const [activeNav, setActiveNav] = useState<string>(() => {
    if (initialStudioHash) return 'studio';
    if (typeof window !== 'undefined' && window.innerWidth < 768) return 'you';
    return 'home';
  });
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [selectedChannelInfo, setSelectedChannelInfo] = useState<SelectedChannelInfo | null>(null);
  const [miniPlayerVideo, setMiniPlayerVideo] = useState<Video | null>(null);
  const [selectedShort, setSelectedShort] = useState<Short | null>(null);
  const [isShortsOpen, setIsShortsOpen] = useState<boolean>(false);
  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const lastBreakpointRef = useRef<'mobile' | 'tablet' | 'desktop'>(
    typeof window === 'undefined'
      ? 'desktop'
      : window.innerWidth >= 1024
        ? 'desktop'
        : window.innerWidth >= 768
          ? 'tablet'
          : 'mobile'
  );
  const extractedYouAvatar = useExtractedCircularAvatar();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isDesignSystemOpen, setIsDesignSystemOpen] = useState<boolean>(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [isGoLiveOpen, setIsGoLiveOpen] = useState<boolean>(false);

  // User Uploaded / Live Videos (appear first in feed & remain watchable)
  const [uploadedVideos, setUploadedVideos] = useState<Video[]>(() => {
    try {
      const saved = localStorage.getItem('yt_clone_uploaded_videos_v1');
      if (!saved) return [];
      const parsed = JSON.parse(saved) as Video[];
      // Skip ephemeral blob URLs and any legacy external YouTube items
      return Array.isArray(parsed)
        ? parsed.filter(
            (v) =>
              v.videoUrl &&
              !v.videoUrl.startsWith('blob:') &&
              v.source !== 'external' &&
              !v.youtubeId
          )
        : [];
    } catch {
      return [];
    }
  });

  // Creator Studio State & Video Overrides (persisted in localStorage)
  const [studioState, setStudioState] = useState<StudioPersistedState>(() => loadStudioState());
  const [adminState, setAdminState] = useState<AdminPersistedState>(() => loadAdminState());
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
  const [claimModalTarget, setClaimModalTarget] = useState<ReportTarget | null | undefined>(undefined);
  const [videoOverrides, setVideoOverrides] = useState<Record<string, Partial<Video>>>(() => {
    try {
      const raw = localStorage.getItem('wetube_video_overrides_v1');
      return raw ? (JSON.parse(raw) as Record<string, Partial<Video>>) : {};
    } catch {
      return {};
    }
  });

  // Persisted YouTube Settings State
  const [settings, setSettings] = useState<YouTubeSettings>(() => loadSettings());
  const activeAccount = useMemo(() => getActiveAccount(settings), [settings]);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('account');
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (resolveStudioTabFromHash(window.location.hash)) {
        setSelectedVideo(null);
        setActiveNav('studio');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const selectedVideoRef = useRef<Video | null>(selectedVideo);
  useEffect(() => {
    selectedVideoRef.current = selectedVideo;
  }, [selectedVideo]);

  // Keep sidebar/rail/mobile-drawer state aligned when resizing across breakpoints
  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      const next: 'mobile' | 'tablet' | 'desktop' =
        w >= 1024 ? 'desktop' : w >= 768 ? 'tablet' : 'mobile';
      if (next !== lastBreakpointRef.current) {
        lastBreakpointRef.current = next;
        setIsMobileViewport(next === 'mobile');
        if (next === 'mobile') {
          setSidebarExpanded(false);
        } else if (next === 'desktop' && !selectedVideoRef.current) {
          setSidebarExpanded(true);
        } else {
          setSidebarExpanded(false);
        }
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Persist settings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }, [settings]);

  // Persist non-blob uploaded videos to localStorage
  useEffect(() => {
    try {
      const persistable = uploadedVideos.filter(
        (v) => v.videoUrl && !v.videoUrl.startsWith('blob:')
      );
      localStorage.setItem('yt_clone_uploaded_videos_v1', JSON.stringify(persistable));
    } catch {
      // Ignore storage quota errors
    }
  }, [uploadedVideos]);

  // Persist Studio state & video overrides to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(studioState));
    } catch {}
  }, [studioState]);

  useEffect(() => {
    try {
      localStorage.setItem('wetube_video_overrides_v1', JSON.stringify(videoOverrides));
    } catch {}
  }, [videoOverrides]);

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(adminState));
    } catch {}
  }, [adminState]);

  const appendAuditLog = useCallback(
    (entry: Omit<AdminAuditLogEntry, 'id' | 'timestampUtc' | 'actorName' | 'actorRole'>) => {
      setAdminState((prev) => ({
        ...prev,
        auditLogs: [
          {
            ...entry,
            id: `LOG-${Math.floor(1000 + Math.random() * 8999)}`,
            timestampUtc: formatUtcNow(),
            actorName: prev.activeActorName,
            actorRole: prev.activeRole
          },
          ...prev.auditLogs
        ]
      }));
    },
    []
  );

  const allVideos = useMemo(() => {
    const deletedSet = new Set(studioState.deletedVideoIds);
    return uploadedVideos
      .filter((v) => !deletedSet.has(v.id))
      .map((v) => (videoOverrides[v.id] ? { ...v, ...videoOverrides[v.id] } : v));
  }, [uploadedVideos, videoOverrides, studioState.deletedVideoIds]);

  const mapVideoToShort = useCallback(
    (v: Video): Short => ({
      id: v.id,
      title: v.title,
      channel: v.channel.name,
      avatar: v.channel.avatar,
      views: v.views >= 1000 ? `${(v.views / 1000).toFixed(1)}K` : String(v.views),
      likes: v.likes >= 1000 ? `${(v.likes / 1000).toFixed(1)}K` : String(v.likes),
      commentsCount: String(v.commentsCount),
      soundTrack: `Original Sound - ${v.channel.name}`,
      videoUrl: v.videoUrl,
      thumbnail: v.thumbnail,
      tag: v.tags?.[0] || v.category || 'Shorts'
    }),
    []
  );

  const allShortsForAdmin = useMemo(() => {
    const deletedSet = new Set(studioState.deletedShortIds);
    return allVideos
      .filter((v) => v.isShort && !deletedSet.has(v.id))
      .map(mapVideoToShort);
  }, [allVideos, studioState.deletedShortIds, mapVideoToShort]);

  const studioShorts = useMemo(() => {
    return allShortsForAdmin.filter((s) => {
      const rec = adminState.contentRecords[s.id];
      if (rec && (rec.status === 'removed' || rec.status === 'hidden' || rec.status === 'suspended' || rec.status === 'rejected')) {
        return false;
      }
      return true;
    });
  }, [allShortsForAdmin, adminState.contentRecords]);

  const openReportsCount = useMemo(
    () => adminState.reports.filter((r) => r.status === 'open' || r.status === 'escalated').length,
    [adminState.reports]
  );

  const blockedYoutubeIds = useMemo(
    () => adminState.blockedExternalIds.map((b) => b.youtubeId),
    [adminState.blockedExternalIds]
  );

  const handlePublishUploadedVideo = (video: Video) => {
    setUploadedVideos((prev) => [video, ...prev.filter((v) => v.id !== video.id)]);
  };

  const handleStudioEditVideo = (videoId: string, patch: Partial<Video>) => {
    setVideoOverrides((prev) => ({
      ...prev,
      [videoId]: { ...(prev[videoId] || {}), ...patch }
    }));
    setSelectedVideo((prev) => (prev && prev.id === videoId ? { ...prev, ...patch } : prev));
  };

  const handleBulkDeleteVideos = (ids: string[]) => {
    const idSet = new Set(ids);
    setUploadedVideos((prev) => prev.filter((v) => !idSet.has(v.id)));
    setWatchLaterList((prev) => prev.filter((v) => !idSet.has(v.id)));
    setStudioState((prev) => ({
      ...prev,
      deletedVideoIds: Array.from(new Set([...prev.deletedVideoIds, ...ids]))
    }));
    setSelectedVideo((prev) => (prev && idSet.has(prev.id) ? null : prev));
    notify(`Deleted ${ids.length} video(s)`);
  };

  const handleBulkHideVideos = (ids: string[]) => {
    setVideoOverrides((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = { ...(next[id] || {}), visibility: 'private' };
      });
      return next;
    });
    notify(`Set ${ids.length} video(s) to Private`);
  };

  const handleBulkToggleMonetization = (ids: string[], enabled: boolean) => {
    setVideoOverrides((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = { ...(next[id] || {}), monetizationEnabled: enabled };
      });
      return next;
    });
    notify(`Monetization turned ${enabled ? 'ON' : 'OFF'} for ${ids.length} video(s)`);
  };

  const handleDeleteShort = (shortId: string) => {
    setStudioState((prev) => ({
      ...prev,
      deletedShortIds: Array.from(new Set([...prev.deletedShortIds, shortId]))
    }));
    notify('Short removed from channel');
  };

  const handleUpdateMonetization = (patch: Partial<StudioMonetizationState>) => {
    setStudioState((prev) => ({
      ...prev,
      monetization: { ...prev.monetization, ...patch }
    }));
  };

  const handleRequestMonetizationReview = (video: Video) => {
    handleStudioEditVideo(video.id, {
      monetizationStatus: 'under_review',
      monetizationReviewReason: 'Human review requested via WeTube Studio.'
    });
    setStudioState((prev) => ({
      ...prev,
      alerts: [
        {
          id: `al-rev-${Date.now()}`,
          type: 'monetization',
          severity: 'info',
          title: `Review requested: ${video.title.slice(0, 42)}`,
          message: 'Your monetization appeal is under review. Limited house promotions apply in the meantime.',
          timestamp: 'Just now',
          videoId: video.id,
          videoTitle: video.title,
          read: false
        },
        ...prev.alerts
      ]
    }));
    notify('Monetization review requested');
  };

  const handleUpdateComment = (id: string, patch: Partial<StudioComment>) => {
    setStudioState((prev) => ({
      ...prev,
      comments: prev.comments.map((c) => (c.id === id ? { ...c, ...patch } : c))
    }));
  };

  const handleDeleteComment = (id: string) => {
    setStudioState((prev) => ({
      ...prev,
      comments: prev.comments.filter((c) => c.id !== id)
    }));
  };

  const handleUpdateAlert = (id: string, patch: Partial<StudioAlert>) => {
    setStudioState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => (a.id === id ? { ...a, ...patch } : a))
    }));
  };

  const handleSaveStudioAccount = (patch: Partial<typeof activeAccount>) => {
    setSettings((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === prev.activeAccountId ? { ...acc, ...patch } : acc
      )
    }));
  };

  const handleInviteMember = (email: string, role: StudioRole) => {
    setStudioState((prev) => ({
      ...prev,
      team: [
        ...prev.team,
        {
          id: `tm-${Date.now()}`,
          name: email.split('@')[0],
          email,
          avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&auto=format&fit=crop&q=80',
          role,
          addedAt: 'Invited just now'
        }
      ]
    }));
    notify(`Invited ${email} as ${role}`);
  };

  const handleUpdateMemberRole = (memberId: string, role: StudioRole) => {
    setStudioState((prev) => ({
      ...prev,
      team: prev.team.map((m) => (m.id === memberId ? { ...m, role } : m))
    }));
    notify(`Updated role to ${role}`);
  };

  // --- Admin Moderation & Copyright Safety Handlers ---
  const handleAdminChangeRole = (role: AdminRole) => {
    const names: Record<AdminRole, string> = {
      super_admin: 'Elena (Super Admin)',
      moderator: 'Jordan (Moderator)',
      support_staff: 'Sam (Support Staff)'
    };
    setAdminState((prev) => ({
      ...prev,
      activeRole: role,
      activeActorName: names[role]
    }));
  };

  const handleSubmitReport = (payload: {
    target: ReportTarget;
    category: ReportCategory;
    timestampLabel?: string;
    details: string;
  }) => {
    const duplicate = adminState.reports.some(
      (r) =>
        r.targetId === payload.target.targetId &&
        r.reporterHandle === activeAccount.handle &&
        (r.status === 'open' || r.status === 'escalated')
    );
    if (duplicate) {
      return { ok: false, reason: 'You already have an open report on this item.' };
    }
    const meta = REPORT_CATEGORY_META[payload.category];
    const newReport: ModerationReport = {
      id: `RPT-${Math.floor(500 + Math.random() * 8999)}`,
      targetType: payload.target.targetType,
      targetId: payload.target.targetId,
      targetTitle: payload.target.targetTitle,
      targetChannelHandle: payload.target.targetChannelHandle,
      targetSource: payload.target.targetSource,
      targetYoutubeId: payload.target.targetYoutubeId,
      category: payload.category,
      priority: meta.defaultPriority,
      timestampLabel: payload.timestampLabel,
      details: payload.details,
      reporterHandle: activeAccount.handle,
      createdAt: formatUtcNow(),
      status: 'open'
    };
    setAdminState((prev) => ({
      ...prev,
      reports: [newReport, ...prev.reports]
    }));
    notify('Report submitted to Admin Review Queue');
    return { ok: true };
  };

  const handleSubmitCopyrightClaim = (claimInput: {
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
  }) => {
    const caseId = `CLM-2026-${Math.floor(100 + Math.random() * 899)}`;
    const now = formatUtcNow();
    setAdminState((prev) => ({
      ...prev,
      copyrightClaims: [
        {
          ...claimInput,
          id: caseId,
          status: 'completeness_check',
          submittedAt: now,
          updatedAt: now
        },
        ...prev.copyrightClaims
      ],
      auditLogs: [
        {
          id: `LOG-${Math.floor(1000 + Math.random() * 8999)}`,
          timestampUtc: now,
          actorName: claimInput.claimantName,
          actorRole: 'support_staff',
          actionType: 'COPYRIGHT_CLAIM_SUBMITTED',
          targetType: claimInput.targetType,
          targetId: claimInput.targetId,
          targetLabel: claimInput.targetTitle,
          stateChange: 'new -> completeness_check',
          policyCode: 'CR-01',
          internalNote: `External source: ${claimInput.targetSource}${claimInput.targetYoutubeId ? ` (${claimInput.targetYoutubeId})` : ''}`,
          relatedCaseId: caseId
        },
        ...prev.auditLogs
      ]
    }));
    notify(`Copyright claim ${caseId} submitted`);
    return caseId;
  };

  const handleApplyAdminContentAction = (payload: {
    ids: string[];
    action:
      | 'approve'
      | 'reject'
      | 'hide'
      | 'remove'
      | 'suspend'
      | 'disable_external'
      | 'monetization_limited'
      | 'toggle_legal_hold';
    policyCode: string;
    creatorReason: string;
    internalNote: string;
    suspendDays?: number;
    itemsMeta: {
      id: string;
      title: string;
      channelHandle: string;
      source: 'native' | 'external';
      youtubeId?: string;
      type: 'video' | 'short';
    }[];
  }) => {
    const now = formatUtcNow();
    const batchId = payload.ids.length > 1 ? `B-${Math.floor(100 + Math.random() * 899)}` : undefined;
    const suspendUntil =
      payload.action === 'suspend'
        ? new Date(Date.now() + (payload.suspendDays || 7) * 86400000).toISOString().slice(0, 10)
        : undefined;

    setAdminState((prev) => {
      const nextRecords = { ...prev.contentRecords };
      const newLogs: AdminAuditLogEntry[] = [];

      payload.itemsMeta.forEach((meta) => {
        const existing = nextRecords[meta.id];
        const prevStatus = existing?.status || 'approved';
        let nextStatus = prevStatus;
        let legalHold = existing?.legalHold || false;
        let externalDisabled = existing?.externalDisabled || false;
        let isTombstone = existing?.isTombstone || false;

        if (payload.action === 'approve') {
          nextStatus = 'approved';
          externalDisabled = false;
        } else if (payload.action === 'reject') {
          nextStatus = 'rejected';
        } else if (payload.action === 'hide') {
          nextStatus = 'hidden';
        } else if (payload.action === 'suspend') {
          nextStatus = 'suspended';
        } else if (payload.action === 'remove') {
          nextStatus = 'removed';
          isTombstone = true;
          if (meta.source === 'external') externalDisabled = true;
        } else if (payload.action === 'disable_external') {
          nextStatus = 'hidden';
          externalDisabled = true;
        } else if (payload.action === 'monetization_limited') {
          nextStatus = 'limited';
        } else if (payload.action === 'toggle_legal_hold') {
          legalHold = !legalHold;
        }

        nextRecords[meta.id] = {
          ...existing,
          status: nextStatus,
          policyCode: payload.policyCode,
          creatorReason: payload.creatorReason,
          internalNote: payload.internalNote,
          suspendedUntil: suspendUntil ?? existing?.suspendedUntil,
          legalHold,
          externalDisabled,
          isTombstone,
          updatedAt: now,
          updatedBy: prev.activeActorName,
          titleSnapshot: meta.title,
          channelHandleSnapshot: meta.channelHandle,
          sourceSnapshot: meta.source,
          youtubeIdSnapshot: meta.youtubeId
        };

        newLogs.push({
          id: `LOG-${Math.floor(1000 + Math.random() * 8999)}`,
          batchId,
          timestampUtc: now,
          actorName: prev.activeActorName,
          actorRole: prev.activeRole,
          actionType: `CONTENT_${payload.action.toUpperCase()}`,
          targetType: meta.type,
          targetId: meta.id,
          targetLabel: meta.title,
          stateChange: `${prevStatus} -> ${nextStatus}`,
          policyCode: payload.policyCode,
          creatorReason: payload.creatorReason,
          internalNote: payload.internalNote
        });
      });

      return {
        ...prev,
        contentRecords: nextRecords,
        auditLogs: [...newLogs, ...prev.auditLogs]
      };
    });

    // Sync monetization & external visibility overrides with live app
    setVideoOverrides((prev) => {
      const next = { ...prev };
      payload.itemsMeta.forEach((meta) => {
        if (payload.action === 'monetization_limited') {
          next[meta.id] = { ...(next[meta.id] || {}), monetizationStatus: 'limited' };
        } else if (payload.action === 'remove') {
          next[meta.id] = { ...(next[meta.id] || {}), monetizationStatus: 'ineligible', isEnabled: false };
        } else if (payload.action === 'disable_external') {
          next[meta.id] = { ...(next[meta.id] || {}), isEnabled: false };
        } else if (payload.action === 'approve') {
          next[meta.id] = { ...(next[meta.id] || {}), isEnabled: true, monetizationStatus: 'eligible' };
        }
      });
      return next;
    });

    // Send two-layer creator notices to Studio Alerts for non-silent moderation actions
    if (['hide', 'reject', 'remove', 'suspend', 'disable_external', 'monetization_limited'].includes(payload.action)) {
      setStudioState((prev) => ({
        ...prev,
        alerts: [
          ...payload.itemsMeta.map((meta) => ({
            id: `al-mod-${Date.now()}-${meta.id}`,
            type: payload.policyCode === 'CR-01' ? ('copyright' as const) : ('policy' as const),
            severity: payload.action === 'remove' ? ('critical' as const) : ('warning' as const),
            title: `${payload.action.replace('_', ' ')}: ${meta.title.slice(0, 42)}`,
            message: payload.creatorReason,
            timestamp: 'Just now',
            videoId: meta.id,
            videoTitle: meta.title,
            policyCode: payload.policyCode,
            removalReason: payload.creatorReason,
            appealStatus: 'none' as const,
            targetType: meta.type,
            read: false
          })),
          ...prev.alerts
        ]
      }));
    }

    notify(`Applied "${payload.action.replace('_', ' ')}" to ${payload.ids.length} item(s)`);
  };

  const handleUpdateReportsStatus = (ids: string[], status: ModerationReport['status'], note?: string) => {
    const idSet = new Set(ids);
    setAdminState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        idSet.has(r.id) ? { ...r, status, resolutionNote: note } : r
      )
    }));
    appendAuditLog({
      actionType: `REPORTS_${status.toUpperCase()}`,
      targetType: 'report_batch',
      targetId: ids.join(','),
      targetLabel: `${ids.length} report(s)`,
      stateChange: `open -> ${status}`,
      internalNote: note
    });
    notify(`Marked ${ids.length} report(s) as ${status}`);
  };

  const handleAssignReportGroup = (targetId: string, assignee: string) => {
    setAdminState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.targetId === targetId && (r.status === 'open' || r.status === 'escalated')
          ? { ...r, assignedTo: assignee }
          : r
      )
    }));
    notify(`Assigned case to ${assignee}`);
  };

  const handleQuickModerateFromReport = (report: ModerationReport, action: 'approve' | 'hide' | 'remove') => {
    if (report.targetType === 'comment') {
      appendAuditLog({
        actionType: `COMMENT_${action.toUpperCase()}`,
        targetType: 'comment',
        targetId: report.targetId,
        targetLabel: report.targetTitle,
        stateChange: `reported -> ${action}`,
        policyCode: REPORT_CATEGORY_META[report.category].policyCode,
        internalNote: `Quick action from review queue report ${report.id}`
      });
      notify(`Comment marked: ${action}`);
      return;
    }
    handleApplyAdminContentAction({
      ids: [report.targetId],
      action,
      policyCode: REPORT_CATEGORY_META[report.category].policyCode,
      creatorReason: `Moderated following report review under ${REPORT_CATEGORY_META[report.category].policyCode}.`,
      internalNote: `Quick queue action (${report.id})`,
      itemsMeta: [
        {
          id: report.targetId,
          title: report.targetTitle,
          channelHandle: report.targetChannelHandle,
          source: report.targetSource,
          youtubeId: report.targetYoutubeId,
          type: report.targetType === 'short' ? 'short' : 'video'
        }
      ]
    });
  };

  const handleApplyUserAction = (payload: {
    userId: string;
    action: 'warn' | 'restrict_uploads' | 'suspend' | 'ban' | 'reinstate' | 'issue_strike' | 'toggle_legal_hold';
    policyCode: string;
    reason: string;
    days?: number;
    strikeKind?: 'community' | 'copyright';
  }) => {
    const now = formatUtcNow();
    const until = new Date(Date.now() + (payload.days || 14) * 86400000).toISOString().slice(0, 10);
    const expires90 = new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);

    setAdminState((prev) => {
      const targetUser = prev.users.find((u) => u.id === payload.userId);
      if (!targetUser) return prev;
      let nextStatus = targetUser.status;
      let restrictionUntil = targetUser.restrictionUntil;
      let legalHold = !!targetUser.legalHold;
      let strikes = targetUser.strikes;

      if (payload.action === 'warn') nextStatus = targetUser.status === 'active' ? 'warned' : targetUser.status;
      if (payload.action === 'restrict_uploads') {
        nextStatus = 'restricted';
        restrictionUntil = until;
      }
      if (payload.action === 'suspend') {
        nextStatus = 'suspended';
        restrictionUntil = until;
      }
      if (payload.action === 'ban') nextStatus = 'banned';
      if (payload.action === 'reinstate') {
        nextStatus = 'active';
        restrictionUntil = undefined;
      }
      if (payload.action === 'toggle_legal_hold') legalHold = !legalHold;
      if (payload.action === 'issue_strike') {
        strikes = [
          {
            id: `str-${Date.now()}`,
            kind: payload.strikeKind || 'community',
            policyCode: payload.policyCode,
            reason: payload.reason,
            issuedAt: now.slice(0, 10),
            expiresAt: expires90,
            targetTitle: 'Policy enforcement notice',
            active: true
          },
          ...strikes
        ];
        if (strikes.filter((s) => s.active).length >= 3) {
          nextStatus = 'suspended';
        }
      }

      const newActivity = {
        id: `act-${Date.now()}`,
        timestamp: now,
        type: payload.action === 'issue_strike' ? ('strike' as const) : ('admin_action' as const),
        summary: `${payload.action.replace('_', ' ')} (${payload.policyCode}): ${payload.reason}`
      };

      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === payload.userId
            ? { ...u, status: nextStatus, restrictionUntil, legalHold, strikes, activity: [newActivity, ...u.activity] }
            : u
        ),
        auditLogs: [
          {
            id: `LOG-${Math.floor(1000 + Math.random() * 8999)}`,
            timestampUtc: now,
            actorName: prev.activeActorName,
            actorRole: prev.activeRole,
            actionType: `USER_${payload.action.toUpperCase()}`,
            targetType: 'user',
            targetId: targetUser.id,
            targetLabel: targetUser.handle,
            stateChange: `${targetUser.status} -> ${nextStatus}`,
            policyCode: payload.policyCode,
            creatorReason: payload.reason
          },
          ...prev.auditLogs
        ]
      };
    });
    notify(`User enforcement applied: ${payload.action.replace('_', ' ')}`);
  };

  const handleUpdateClaimStatus = (
    claimId: string,
    status: CopyrightClaimStatus,
    note?: string,
    blockYoutubeId?: boolean
  ) => {
    const now = formatUtcNow();
    setAdminState((prev) => {
      const claim = prev.copyrightClaims.find((c) => c.id === claimId);
      if (!claim) return prev;
      let nextBlocked = prev.blockedExternalIds;
      if (blockYoutubeId && claim.targetYoutubeId && !nextBlocked.some((b) => b.youtubeId === claim.targetYoutubeId)) {
        nextBlocked = [
          {
            youtubeId: claim.targetYoutubeId,
            titleSnapshot: claim.targetTitle,
            reason: note || `Blocked via copyright claim ${claim.id}`,
            policyCode: 'CR-01',
            claimId: claim.id,
            blockedAt: now,
            blockedBy: prev.activeActorName
          },
          ...nextBlocked
        ];
      }
      const nextRecords = { ...prev.contentRecords };
      if (status === 'removed') {
        nextRecords[claim.targetId] = {
          ...(nextRecords[claim.targetId] || {}),
          status: 'removed',
          policyCode: 'CR-01',
          creatorReason: note || `Removed due to copyright claim ${claim.id}`,
          externalDisabled: claim.targetSource === 'external',
          isTombstone: true,
          updatedAt: now,
          updatedBy: prev.activeActorName,
          titleSnapshot: claim.targetTitle,
          channelHandleSnapshot: claim.uploaderHandle,
          sourceSnapshot: claim.targetSource,
          youtubeIdSnapshot: claim.targetYoutubeId
        };
      } else if (status === 'retracted' || status === 'restored') {
        nextRecords[claim.targetId] = {
          ...(nextRecords[claim.targetId] || {}),
          status: 'approved',
          externalDisabled: false,
          isTombstone: false,
          updatedAt: now,
          updatedBy: prev.activeActorName
        };
      }

      return {
        ...prev,
        blockedExternalIds: nextBlocked,
        contentRecords: nextRecords,
        copyrightClaims: prev.copyrightClaims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                status,
                updatedAt: now,
                notes: note || c.notes,
                counterNoticeAt: status === 'counter_notice_received' ? now : c.counterNoticeAt
              }
            : c
        ),
        auditLogs: [
          {
            id: `LOG-${Math.floor(1000 + Math.random() * 8999)}`,
            timestampUtc: now,
            actorName: prev.activeActorName,
            actorRole: prev.activeRole,
            actionType: `DMCA_${status.toUpperCase()}`,
            targetType: 'claim',
            targetId: claim.id,
            targetLabel: claim.targetTitle,
            stateChange: `${claim.status} -> ${status}`,
            policyCode: 'CR-01',
            creatorReason: note,
            relatedCaseId: claim.id
          },
          ...prev.auditLogs
        ]
      };
    });
    notify(`Copyright claim ${claimId} updated to ${status.replace(/_/g, ' ')}`);
  };

  const handleToggleClaimLegalHold = (claimId: string) => {
    setAdminState((prev) => ({
      ...prev,
      copyrightClaims: prev.copyrightClaims.map((c) =>
        c.id === claimId ? { ...c, legalHold: !c.legalHold } : c
      )
    }));
    notify('Claim Legal Hold toggled');
  };

  const handleAddBlockedExternal = (youtubeId: string, title: string, reason: string) => {
    if (adminState.blockedExternalIds.some((b) => b.youtubeId === youtubeId)) {
      notify('That YouTube ID is already blocklisted.');
      return;
    }
    setAdminState((prev) => ({
      ...prev,
      blockedExternalIds: [
        {
          youtubeId,
          titleSnapshot: title,
          reason,
          policyCode: 'CR-01',
          blockedAt: formatUtcNow(),
          blockedBy: prev.activeActorName
        },
        ...prev.blockedExternalIds
      ]
    }));
    appendAuditLog({
      actionType: 'BLOCK_EXTERNAL_ID',
      targetType: 'external_id',
      targetId: youtubeId,
      targetLabel: title,
      stateChange: 'allowed -> blocked',
      policyCode: 'CR-01',
      internalNote: reason
    });
    notify(`Blocked external ID: ${youtubeId}`);
  };

  const handleRemoveBlockedExternal = (youtubeId: string) => {
    setAdminState((prev) => ({
      ...prev,
      blockedExternalIds: prev.blockedExternalIds.filter((b) => b.youtubeId !== youtubeId)
    }));
    notify(`Unblocked external ID: ${youtubeId}`);
  };

  const handleSubmitStudioAppeal = (alert: StudioAlert, statement: string) => {
    const appealId = `APL-${Math.floor(100 + Math.random() * 899)}`;
    setAdminState((prev) => ({
      ...prev,
      appeals: [
        {
          id: appealId,
          targetType: alert.targetType || 'video',
          targetId: alert.videoId || alert.id,
          targetTitle: alert.videoTitle || alert.title,
          appellantHandle: activeAccount.handle,
          originalActor: prev.activeActorName,
          originalAction: alert.title,
          policyCode: alert.policyCode || 'CG-04',
          statement,
          submittedAt: formatUtcNow(),
          status: 'pending'
        },
        ...prev.appeals
      ]
    }));
    handleUpdateAlert(alert.id, { appealStatus: 'pending' });
    notify(`Appeal ${appealId} sent to Admin Appeals queue`);
  };

  const handleDecideAppeal = (appealId: string, decision: 'granted' | 'denied', note: string) => {
    const now = formatUtcNow();
    const targetAppeal = adminState.appeals.find((a) => a.id === appealId);
    setAdminState((prev) => {
      const nextRecords = { ...prev.contentRecords };
      if (decision === 'granted' && targetAppeal) {
        nextRecords[targetAppeal.targetId] = {
          ...(nextRecords[targetAppeal.targetId] || {}),
          status: 'approved',
          externalDisabled: false,
          isTombstone: false,
          updatedAt: now,
          updatedBy: prev.activeActorName
        };
      }
      return {
        ...prev,
        contentRecords: nextRecords,
        appeals: prev.appeals.map((a) =>
          a.id === appealId
            ? { ...a, status: decision, reviewedBy: prev.activeActorName, decisionNote: note }
            : a
        ),
        auditLogs: [
          {
            id: `LOG-${Math.floor(1000 + Math.random() * 8999)}`,
            timestampUtc: now,
            actorName: prev.activeActorName,
            actorRole: prev.activeRole,
            actionType: `APPEAL_${decision.toUpperCase()}`,
            targetType: 'appeal',
            targetId: appealId,
            targetLabel: targetAppeal?.targetTitle || appealId,
            stateChange: `pending -> ${decision}`,
            policyCode: targetAppeal?.policyCode,
            creatorReason: note,
            relatedCaseId: appealId
          },
          ...prev.auditLogs
        ]
      };
    });

    if (targetAppeal) {
      if (decision === 'granted') {
        handleStudioEditVideo(targetAppeal.targetId, { isEnabled: true, monetizationStatus: 'eligible' });
      }
      setStudioState((prev) => ({
        ...prev,
        alerts: prev.alerts.map((al) =>
          al.videoId === targetAppeal.targetId ? { ...al, appealStatus: decision } : al
        )
      }));
    }
    notify(`Appeal ${appealId} ${decision} (${ADMIN_ROLE_PERMISSIONS[adminState.activeRole].label})`);
  };

  const externalVideos = useMemo(
    () => uploadedVideos.filter((v) => v.source === 'external'),
    [uploadedVideos]
  );

  const handleToggleExternalVideo = (videoId: string) => {
    setUploadedVideos((prev) =>
      prev.map((v) => {
        if (v.id !== videoId) return v;
        const nextEnabled = v.isEnabled === false ? true : false;
        notify(nextEnabled ? 'External video enabled' : 'External video disabled by admin');
        return { ...v, isEnabled: nextEnabled };
      })
    );
    setSelectedVideo((prev) =>
      prev && prev.id === videoId
        ? { ...prev, isEnabled: prev.isEnabled === false ? true : false }
        : prev
    );
  };

  const handleRemoveExternalVideo = (videoId: string) => {
    setUploadedVideos((prev) => prev.filter((v) => v.id !== videoId));
    setWatchLaterList((prev) => prev.filter((v) => v.id !== videoId));
    setSelectedVideo((prev) => (prev && prev.id === videoId ? null : prev));
    notify('External video removed from WeTube');
  };

  // Listen for OS color-scheme changes when Appearance = 'device'
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  const isLightTheme =
    settings.appearance === 'light' ||
    (settings.appearance === 'device' && !systemPrefersDark);

  // Sync document title with active view
  useEffect(() => {
    if (selectedVideo) {
      document.title = `${selectedVideo.title} - Wetube`;
    } else if (activeNav === 'admin') {
      document.title = 'Admin Console - Wetube';
    } else if (activeNav === 'studio') {
      document.title = 'Creator Studio - Wetube';
    } else if (activeNav === 'settings') {
      document.title = 'Settings - Wetube';
    } else {
      document.title = 'Wetube';
    }
  }, [selectedVideo, activeNav]);
  
  // User Saved Data
  const [watchLaterList, setWatchLaterList] = useState<Video[]>([]);

  // Toggle Watch Later bookmark
  const handleToggleWatchLater = (video: Video) => {
    setWatchLaterList((prev) => {
      const exists = prev.some((v) => v.id === video.id);
      if (exists) {
        return prev.filter((v) => v.id !== video.id);
      } else {
        return [...prev, video];
      }
    });
  };

  const publicVideos = useMemo(
    () =>
      allVideos.filter((v) => {
        if (v.visibility === 'private') return false;
        const rec = adminState.contentRecords[v.id];
        if (rec && ['removed', 'hidden', 'suspended', 'rejected'].includes(rec.status)) {
          return false;
        }
        return true;
      }),
    [allVideos, adminState.contentRecords]
  );

  // Filtered video list based on Category and Search Query
  const filteredVideos = useMemo(() => {
    let result = publicVideos;

    if (selectedCategory !== 'All') {
      if (selectedCategory === 'Watched') {
        result = result.slice(0, 3);
      } else if (selectedCategory === 'Recently uploaded') {
        result = [...result].sort((a, b) => {
          const aNew = uploadedVideos.some((u) => u.id === a.id) ? 1 : 0;
          const bNew = uploadedVideos.some((u) => u.id === b.id) ? 1 : 0;
          if (aNew !== bNew) return bNew - aNew;
          return b.views - a.views;
        });
      } else if (selectedCategory === 'Live') {
        result = result.filter((v) => v.isLive);
      } else {
        result = result.filter(
          (v) => v.category.toLowerCase() === selectedCategory.toLowerCase()
        );
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.channel.name.toLowerCase().includes(q) ||
          v.tags.some((t) => t.toLowerCase().includes(q)) ||
          v.category.toLowerCase().includes(q)
      );
    }

    return result;
  }, [publicVideos, uploadedVideos, selectedCategory, searchQuery]);

  const handleSelectCategory = (category: string) => {
    if (category === 'Trending') {
      setActiveNav('trending');
    } else {
      setActiveNav('home');
      setSelectedCategory(category);
    }
  };

  // Open YouTube Settings view at a specific section
  const handleOpenSettings = (section: SettingsSection = 'account') => {
    setSelectedVideo(null);
    setSettingsSection(section);
    setActiveNav('settings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigation router
  const handleNavigate = (destination: string) => {
    setSelectedVideo(null);
    if (destination === 'shorts') {
      setSelectedShort(studioShorts[0] || null);
      setIsShortsOpen(true);
    } else if (destination === 'settings') {
      handleOpenSettings('account');
    } else if (destination.startsWith('more:')) {
      const label = destination.replace('more:', '').replace(/-/g, ' ');
      notify(`Opened ${label}`);
    } else if (destination.startsWith('channel-')) {
      const colonIdx = destination.indexOf(':');
      const chName = colonIdx > -1 ? destination.slice(colonIdx + 1) : 'Creator Studio';
      const matched = allVideos.find(
        (v) => v.channel.name.toLowerCase() === chName.toLowerCase()
      );
      setSelectedChannelInfo(
        matched
          ? {
              id: matched.channel.id,
              name: matched.channel.name,
              handle: matched.channel.handle,
              avatar: matched.channel.avatar,
              subscribers: matched.channel.subscribers
            }
          : {
              name: chName,
              handle: `@${chName.toLowerCase().replace(/[^a-z0-9]/g, '')}`
            }
      );
      setActiveNav(destination);
    } else {
      if (destination === 'profile' || destination === 'channel') {
        setSelectedChannelInfo(null);
      }
      setActiveNav(destination);
    }
  };

  const handleSelectVideo = (video: Video) => {
    setSelectedVideo(video);
    setMiniPlayerVideo(null);
    setSidebarExpanded(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMinimizeVideo = (video: Video) => {
    setMiniPlayerVideo(video);
    setSelectedVideo(null);
  };

  const handleExpandMiniPlayer = (video: Video) => {
    setSelectedVideo(video);
    setMiniPlayerVideo(null);
    setSidebarExpanded(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isMainShell = !((activeNav === 'admin' || activeNav === 'studio') && !selectedVideo);
  const showMobileBottomNav = isMainShell && !selectedVideo && activeNav !== 'you';

  return (
    <div
      className={`min-h-[100dvh] w-full overflow-x-hidden bg-[#0f0f0f] text-[#f1f1f1] flex flex-col font-['Roboto',sans-serif] transition-colors ${
        isMainShell ? 'md:h-screen md:overflow-hidden' : ''
      } ${
        isLightTheme ? 'theme-light' : ''
      } ${settings.advanced.highContrastFocus ? 'high-contrast-focus' : ''}`}
    >
      {activeNav === 'admin' && !selectedVideo ? (
        <AdminConsole
          adminState={adminState}
          videos={allVideos}
          shorts={allShortsForAdmin}
          onBackToWeTube={() => setActiveNav('home')}
          onChangeRole={handleAdminChangeRole}
          onOpenClaimModal={() => setClaimModalTarget(null)}
          onUpdateReportsStatus={handleUpdateReportsStatus}
          onAssignGroup={handleAssignReportGroup}
          onQuickModerateTarget={handleQuickModerateFromReport}
          onApplyContentAction={handleApplyAdminContentAction}
          onApplyUserAction={handleApplyUserAction}
          onUpdateClaimStatus={handleUpdateClaimStatus}
          onToggleClaimLegalHold={handleToggleClaimLegalHold}
          onAddBlockedExternal={handleAddBlockedExternal}
          onRemoveBlockedExternal={handleRemoveBlockedExternal}
          onDecideAppeal={handleDecideAppeal}
          onNotify={notify}
        />
      ) : activeNav === 'studio' && !selectedVideo ? (
        <CreatorStudio
          account={activeAccount}
          videos={allVideos}
          shorts={studioShorts}
          studioState={studioState}
          onBackToWeTube={() => setActiveNav('home')}
          onOpenUpload={() => setIsUploadOpen(true)}
          onOpenGoLive={() => setIsGoLiveOpen(true)}
          onWatchVideo={(video) => {
            handleSelectVideo(video);
          }}
          onEditVideoSave={handleStudioEditVideo}
          onBulkDeleteVideos={handleBulkDeleteVideos}
          onBulkHideVideos={handleBulkHideVideos}
          onBulkToggleMonetization={handleBulkToggleMonetization}
          onDeleteShort={handleDeleteShort}
          onUpdateMonetization={handleUpdateMonetization}
          onUpdateComment={handleUpdateComment}
          onDeleteComment={handleDeleteComment}
          onSaveAccount={handleSaveStudioAccount}
          onUpdateAlert={handleUpdateAlert}
          onChangeRole={(role) => setStudioState((prev) => ({ ...prev, activeRole: role }))}
          onInviteMember={handleInviteMember}
          onUpdateMemberRole={handleUpdateMemberRole}
          onRequestReview={handleRequestMonetizationReview}
          onSubmitAppeal={handleSubmitStudioAppeal}
          onNotify={notify}
        />
      ) : (
      <>
      {/* Top Bar matching WeTube Contract (hidden on mobile when YouLibraryMobileView renders its native mobile top bar) */}
      <div className={activeNav === 'you' && !selectedVideo ? 'hidden md:block shrink-0' : 'shrink-0'}>
        <Header
          onToggleSidebar={() => setSidebarExpanded(!sidebarExpanded)}
          onOpenDesignSystem={() => setIsDesignSystemOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNavigateHome={() => {
            setSelectedVideo(null);
            setActiveNav('home');
            setSelectedCategory('All');
            setSearchQuery('');
          }}
          onOpenSettings={handleOpenSettings}
          onOpenShortcuts={() => setIsShortcutsOpen(true)}
          onNavigateChannel={() => {
            setSelectedVideo(null);
            setSelectedChannelInfo(null);
            setActiveNav('profile');
          }}
          onOpenYouLibrary={() => {
            setSelectedVideo(null);
            setActiveNav('you');
          }}
          onOpenUpload={() => setIsUploadOpen(true)}
          onOpenGoLive={() => setIsGoLiveOpen(true)}
          onOpenStudio={() => {
            setSelectedVideo(null);
            setActiveNav('studio');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenAdmin={() => {
            setSelectedVideo(null);
            setActiveNav('admin');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          adminOpenReportsCount={openReportsCount}
          settings={settings}
          onUpdateSettings={setSettings}
          onNotify={notify}
        />
      </div>

      <div className="flex-1 min-h-0 flex overflow-hidden relative w-full">
        {/* Desktop Inline Sidebar Navigation (hidden on mobile < md so <main> never gets squashed) */}
        {!selectedVideo && (
          <motion.div
            animate={{ width: sidebarExpanded ? 240 : 72 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="hidden md:block shrink-0 h-full overflow-hidden bg-[#0f0f0f] border-r border-[#212121] z-30"
          >
            <Sidebar
              isExpanded={sidebarExpanded}
              activeNav={activeNav}
              onNavigate={handleNavigate}
              onOpenDesignSystem={() => setIsDesignSystemOpen(true)}
            />
          </motion.div>
        )}

        {/* Mobile Overlay Drawer Sidebar (and Desktop Theatre/Watch Mode Drawer) */}
        <AnimatePresence>
          {sidebarExpanded && (
            <div className={`fixed inset-0 z-50 flex ${selectedVideo ? '' : 'md:hidden'}`}>
              {/* Dark Overlay Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/75 backdrop-blur-[2px] cursor-pointer"
                onClick={() => setSidebarExpanded(false)}
              />
              {/* Sliding Drawer Sidebar */}
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 360, damping: 36 }}
                className="relative z-10 w-60 h-full bg-[#0f0f0f] border-r border-[#212121] shadow-2xl overflow-y-auto"
              >
                <Sidebar
                  isExpanded={true}
                  activeNav={activeNav}
                  onNavigate={(dest) => {
                    handleNavigate(dest);
                    setSidebarExpanded(false);
                  }}
                  onOpenDesignSystem={() => {
                    setIsDesignSystemOpen(true);
                    setSidebarExpanded(false);
                  }}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <main className={`flex-1 min-w-0 overflow-y-auto bg-[#0f0f0f] ${showMobileBottomNav ? 'pb-[68px] md:pb-0' : ''}`}>
          {selectedVideo ? (
            /* Full Watch View with Custom Player & Comments */
            <WatchView
              video={selectedVideo}
              onSelectVideo={handleSelectVideo}
              onBackToFeed={() => setSelectedVideo(null)}
              onToggleWatchLater={handleToggleWatchLater}
              isWatchLater={watchLaterList.some((v) => v.id === selectedVideo.id)}
              onMinimizeVideo={handleMinimizeVideo}
              allVideos={allVideos}
              globalAdsEnabled={studioState.monetization.globalAdsEnabled}
              defaultAdFormats={studioState.monetization.defaultAdFormats}
              onReport={(t) => setReportTarget(t)}
              onOpenCopyrightClaim={(t) => setClaimModalTarget(t)}
              onOpenUpload={() => setIsUploadOpen(true)}
              onSelectChannel={(ch) => {
                setSelectedVideo(null);
                setSelectedChannelInfo({
                  id: ch.id,
                  name: ch.name,
                  handle: ch.handle,
                  avatar: ch.avatar,
                  subscribers: ch.subscribers
                });
                setActiveNav('channel');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ) : activeNav === 'settings' ? (
            /* Complete Wetube Settings View */
            <SettingsView
              settings={settings}
              activeSection={settingsSection}
              onChangeSection={setSettingsSection}
              onUpdateSettings={setSettings}
              onBack={() => setActiveNav('home')}
              onNotify={notify}
              onOpenDesignSystem={() => setIsDesignSystemOpen(true)}
              externalVideos={externalVideos}
              onToggleExternalVideo={handleToggleExternalVideo}
              onRemoveExternalVideo={handleRemoveExternalVideo}
            />
          ) : activeNav === 'you' ? (
            isMobileViewport ? (
              <div className="md:hidden">
                <YouLibraryMobileView
                  uploadedVideos={publicVideos}
                  watchLaterVideos={watchLaterList}
                  activeAccount={activeAccount}
                  accounts={settings.accounts}
                  onSwitchAccount={(accountId) =>
                    setSettings((prev) => ({ ...prev, activeAccountId: accountId }))
                  }
                  onNavigateHome={() => {
                    setSelectedVideo(null);
                    setActiveNav('home');
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                  onOpenShorts={() => {
                    setSelectedShort(studioShorts[0] || null);
                    setIsShortsOpen(true);
                  }}
                  onOpenCreate={() => setIsUploadOpen(true)}
                  onOpenSettings={() => handleOpenSettings('account')}
                  onViewChannel={(ch) => {
                    setSelectedVideo(null);
                    setSelectedChannelInfo({
                      name: ch.name,
                      handle: ch.handle,
                      avatar: ch.avatar,
                      subscribers: ch.subscribers
                    });
                    setActiveNav('channel');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onSelectVideo={handleSelectVideo}
                  onSelectShort={(s) => {
                    setSelectedShort(s);
                    setIsShortsOpen(true);
                  }}
                  onOpenHistoryFull={() => setActiveNav('history')}
                  onNotify={notify}
                />
              </div>
            ) : (
              <div className="hidden md:block w-full max-w-none">
                <LibraryView
                  viewMode="library"
                  watchLaterVideos={watchLaterList}
                  onSelectVideo={handleSelectVideo}
                  onToggleWatchLater={handleToggleWatchLater}
                  allVideos={allVideos}
                  onOpenUpload={() => setIsUploadOpen(true)}
                  activeAccount={activeAccount}
                  onNavigate={handleNavigate}
                  onOpenDesignSystem={() => setIsDesignSystemOpen(true)}
                />
              </div>
            )
          ) : activeNav === 'profile' || activeNav === 'channel' || activeNav === 'ui-kit' || activeNav.startsWith('channel-') ? (
            <ChannelProfileView
              videos={publicVideos}
              shorts={studioShorts}
              watchLaterVideos={watchLaterList}
              activeAccount={activeAccount}
              selectedChannel={selectedChannelInfo}
              onSelectVideo={handleSelectVideo}
              onSelectShort={(s) => {
                setSelectedShort(s);
                setIsShortsOpen(true);
              }}
              onToggleWatchLater={handleToggleWatchLater}
              onNotify={notify}
              onOpenUpload={() => setIsUploadOpen(true)}
              initialMode={activeNav === 'ui-kit' ? 'ui-kit' : 'profile'}
            />
          ) : activeNav === 'design-ui' ? (
            <OriginalDesignPatternView
              onOpenTokenModal={() => setIsDesignSystemOpen(true)}
              onNotify={notify}
            />
          ) : activeNav === 'trending' ? (
            /* Dedicated Trending View sorted by highest view count */
            <TrendingView
              videos={publicVideos}
              onSelectVideo={handleSelectVideo}
              onToggleWatchLater={handleToggleWatchLater}
              watchLaterVideos={watchLaterList}
              onOpenUpload={() => setIsUploadOpen(true)}
            />
          ) : activeNav === 'home' ? (
            /* Home Video Feed */
            <div className="pb-12">
              {/* Filter Chips Bar */}
              <FilterChips
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
              />

              {/* Feed Container */}
              <div className="p-4 md:p-6 space-y-6 w-full max-w-none">
                {/* Search result indicator if searching */}
                {searchQuery && (
                  <div className="flex items-center justify-between pb-2 border-b border-[#212121]">
                    <div className="text-sm text-[#aaaaaa]">
                      Showing results for "<span className="text-white font-medium">{searchQuery}</span>" ({filteredVideos.length})
                    </div>
                    <button
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-[#2d98e1] hover:underline"
                    >
                      Clear search
                    </button>
                  </div>
                )}

                {/* Primary Rich Grid or Clean Empty State */}
                {filteredVideos.length === 0 ? (
                  <div className="py-20 px-6 flex flex-col items-center justify-center text-center bg-[#161616] rounded-[20px] border border-[#272727] space-y-3 max-w-xl mx-auto mt-6">
                    <div className="w-16 h-16 rounded-full bg-[#272727] flex items-center justify-center text-[#aaaaaa]">
                      <VideoIcon className="w-8 h-8" />
                    </div>
                    <h2 className="text-lg font-medium text-white">
                      {publicVideos.length === 0
                        ? 'No videos uploaded yet'
                        : searchQuery.trim()
                          ? 'No matching videos found'
                          : 'No videos in this category'}
                    </h2>
                    <p className="text-xs text-[#aaaaaa] max-w-sm">
                      {publicVideos.length === 0
                        ? 'Upload your own video or Short through WeTube Studio to start watching.'
                        : 'Try clearing your search or category filter, or upload a new video.'}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      {(searchQuery.trim() || selectedCategory !== 'All') && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setSelectedCategory('All');
                          }}
                          className="h-10 px-4 rounded-full bg-[#272727] hover:bg-[#3f3f3f] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Reset filters</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setIsUploadOpen(true)}
                        className="h-10 px-5 rounded-full bg-[#ff0033] hover:bg-[#e1002d] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload Video</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
                      {filteredVideos.slice(0, 4).map((video) => (
                        <VideoCard
                          key={video.id}
                          video={video}
                          onSelectVideo={handleSelectVideo}
                          onToggleWatchLater={handleToggleWatchLater}
                          isWatchLater={watchLaterList.some((v) => v.id === video.id)}
                          onSelectChannel={(ch) => {
                            setSelectedVideo(null);
                            setSelectedChannelInfo({
                              id: ch.id,
                              name: ch.name,
                              handle: ch.handle,
                              avatar: ch.avatar,
                              subscribers: ch.subscribers
                            });
                            setActiveNav('channel');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        />
                      ))}
                    </div>

                    {/* YouTube Shorts Shelf after first row */}
                    {!searchQuery && selectedCategory === 'All' && studioShorts.length > 0 && (
                      <ShortsShelf
                        shorts={studioShorts}
                        onSelectShort={(s) => {
                          setSelectedShort(s);
                          setIsShortsOpen(true);
                        }}
                        onViewAllShorts={() => {
                          setSelectedShort(studioShorts[0] || null);
                          setIsShortsOpen(true);
                        }}
                      />
                    )}

                    {/* Second Video Grid Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
                      {filteredVideos.slice(4).map((video) => (
                        <VideoCard
                          key={video.id}
                          video={video}
                          onSelectVideo={handleSelectVideo}
                          onToggleWatchLater={handleToggleWatchLater}
                          isWatchLater={watchLaterList.some((v) => v.id === video.id)}
                          onSelectChannel={(ch) => {
                            setSelectedVideo(null);
                            setSelectedChannelInfo({
                              id: ch.id,
                              name: ch.name,
                              handle: ch.handle,
                              avatar: ch.avatar,
                              subscribers: ch.subscribers
                            });
                            setActiveNav('channel');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            /* Library / History / Watch Later / Subscriptions Views */
            <LibraryView
              viewMode={activeNav as 'library' | 'history' | 'watch-later' | 'liked' | 'subscriptions'}
              watchLaterVideos={watchLaterList}
              onSelectVideo={handleSelectVideo}
              onToggleWatchLater={handleToggleWatchLater}
              allVideos={allVideos}
              onOpenUpload={() => setIsUploadOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Shared Mobile Bottom Navigation Bar across Home, Profile, Trending, Library, etc. */}
      {showMobileBottomNav && (
        <nav
          aria-label="Mobile bottom navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 min-h-[60px] pb-[env(safe-area-inset-bottom)] bg-[#0f0f0f]/95 backdrop-blur-md border-t border-white/[0.08] grid grid-cols-4 items-center px-1"
        >
          <button
            type="button"
            onClick={() => {
              setSelectedVideo(null);
              setActiveNav('home');
              setSelectedCategory('All');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`h-full py-1.5 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeNav === 'home' ? 'text-white' : 'text-[#AAAAAA] hover:text-white'
            }`}
          >
            <Home className="w-[22px] h-[22px]" strokeWidth={activeNav === 'home' ? 2.2 : 1.85} />
            <span className="text-[10px] font-medium leading-none tracking-tight">Home</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedShort(studioShorts[0] || null);
              setIsShortsOpen(true);
            }}
            className="h-full py-1.5 flex flex-col items-center justify-center gap-1 text-[#AAAAAA] hover:text-white transition-colors cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-[22px] h-[22px]"
              aria-hidden="true"
            >
              <path d="M16.5 4.2 8.2 9a2.3 2.3 0 0 0 0 4l1.1.6-1.1.6a2.3 2.3 0 0 0 0 4l8.3 4.8a2.3 2.3 0 0 0 2.3-4l-1.1-.6 1.1-.6a2.3 2.3 0 0 0 0-4l-1.1-.6 1.1-.6a2.3 2.3 0 0 0-2.3-4Z" />
              <path d="m10.5 9.8 4 2.2-4 2.2V9.8Z" fill="currentColor" stroke="none" />
            </svg>
            <span className="text-[10px] font-medium leading-none tracking-tight">Shorts</span>
          </button>

          <button
            type="button"
            onClick={() => setIsUploadOpen(true)}
            aria-label="Create"
            className="h-full py-1.5 flex flex-col items-center justify-center text-white hover:opacity-90 transition-opacity cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full bg-[#272727] hover:bg-[#383838] border border-white/10 flex items-center justify-center">
              <Plus className="w-5 h-5" strokeWidth={2} />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedVideo(null);
              setActiveNav('you');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="h-full py-1.5 flex flex-col items-center justify-center gap-1 text-[#AAAAAA] hover:text-white transition-colors cursor-pointer"
          >
            <div className="w-6 h-6 rounded-full overflow-hidden bg-white shrink-0 ring-1 ring-white/20">
              {extractedYouAvatar || activeAccount.avatar ? (
                <img
                  src={extractedYouAvatar || activeAccount.avatar}
                  alt="You"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-[#0F0F0F]">
                  VT
                </div>
              )}
            </div>
            <span className="text-[10px] font-medium leading-none tracking-tight">You</span>
          </button>
        </nav>
      )}
      </>
      )}

      {/* Shorts Modal Overlay */}
      {isShortsOpen && (
        <ShortsViewer
          initialShort={selectedShort}
          shortsList={studioShorts}
          globalAdsEnabled={studioState.monetization.globalAdsEnabled}
          onReport={(t) => setReportTarget(t)}
          onOpenUpload={() => {
            setIsShortsOpen(false);
            setSelectedShort(null);
            setIsUploadOpen(true);
          }}
          onClose={() => {
            setIsShortsOpen(false);
            setSelectedShort(null);
          }}
        />
      )}

      {/* Extracted Design System Tokens Inspector Modal */}
      <DesignSystemModal
        isOpen={isDesignSystemOpen}
        onClose={() => setIsDesignSystemOpen(false)}
        onOpenOriginalUI={() => {
          setSelectedVideo(null);
          setActiveNav('design-ui');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Keyboard Shortcuts Reference Modal */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      {/* YouTube Studio Upload Video Modal */}
      <UploadVideoModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        activeAccount={activeAccount}
        blockedYoutubeIds={blockedYoutubeIds}
        onPublishVideo={handlePublishUploadedVideo}
        onWatchVideo={(video) => {
          setActiveNav('home');
          handleSelectVideo(video);
        }}
        onNotify={notify}
      />

      {/* User-Facing Report Modal (Videos, Shorts, Comments) */}
      <ReportModal
        isOpen={Boolean(reportTarget)}
        target={reportTarget}
        onClose={() => setReportTarget(null)}
        onSubmitReport={handleSubmitReport}
        onOpenCopyrightClaim={(t) => setClaimModalTarget(t)}
      />

      {/* Formal DMCA-Style Copyright Claim Submission Modal */}
      <CopyrightClaimModal
        isOpen={claimModalTarget !== undefined}
        initialTarget={claimModalTarget || null}
        onClose={() => setClaimModalTarget(undefined)}
        onSubmitClaim={handleSubmitCopyrightClaim}
      />

      {/* YouTube Studio Go Live Modal */}
      <GoLiveModal
        isOpen={isGoLiveOpen}
        onClose={() => setIsGoLiveOpen(false)}
        activeAccount={activeAccount}
        onStartLive={(liveVideo) => {
          handlePublishUploadedVideo(liveVideo);
          setActiveNav('home');
          handleSelectVideo(liveVideo);
        }}
        onNotify={notify}
      />

      {/* Floating Draggable Mini-Player */}
      <AnimatePresence>
        {miniPlayerVideo && !selectedVideo && (
          <MiniPlayer
            video={miniPlayerVideo}
            onExpand={handleExpandMiniPlayer}
            onClose={() => setMiniPlayerVideo(null)}
          />
        )}
      </AnimatePresence>

      {/* Global Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-20 md:bottom-6 left-4 md:left-6 right-4 md:right-auto z-[100] px-4 py-3 rounded-lg bg-black/90 text-white text-sm font-medium border border-white/10 shadow-2xl md:max-w-sm"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
