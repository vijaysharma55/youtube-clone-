import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Crown,
  Download,
  Film,
  Home,
  ListVideo,
  MoreVertical,
  Play,
  Plus,
  Search,
  Settings,
  Share2,
  ShoppingBag,
  Sparkles,
  ThumbsUp,
  Trash2,
  X
} from 'lucide-react';
import { Video, Short } from '../data/mockData';
import { UserAccount } from '../types/settings';

export const ATTACHED_SCREENSHOT_PATH = '/assets/aistudio/photo_2026-12-20_09-00-34_be32a1e1.jpg';

interface YouLibraryMobileViewProps {
  uploadedVideos: Video[];
  watchLaterVideos: Video[];
  activeAccount: UserAccount;
  accounts: UserAccount[];
  onSwitchAccount: (accountId: string) => void;
  onNavigateHome: () => void;
  onOpenShorts: () => void;
  onOpenCreate: () => void;
  onOpenSettings: () => void;
  onViewChannel: (channel: { name: string; handle: string; avatar?: string; subscribers?: string }) => void;
  onSelectVideo: (video: Video) => void;
  onSelectShort: (short: Short) => void;
  onOpenHistoryFull: () => void;
  onNotify: (msg: string) => void;
}

type LibraryFilter = 'recent' | 'downloaded' | 'playlists' | 'purchased';

interface HistoryDisplayItem {
  id: string;
  title: string;
  subtitle: string;
  kind: 'video' | 'short' | 'shorts-group';
  duration?: string;
  thumbnailSvg?: React.ReactNode;
  thumbnailUrl?: string;
  sourceVideo?: Video;
}

interface LibraryRowItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'playlists' | 'downloaded' | 'purchased';
  badgeIcon: 'thumbs-up' | 'download' | 'playlist' | 'watch-later';
  thumbnailSvg: React.ReactNode;
  thumbnailUrl?: string;
  sortOrder: number;
}

/**
 * Extracts the exact circular "Meri Pahal" avatar logo from the user's attached screenshot
 * into a crisp, artifact-free circular PNG using canvas pixel-bounds detection.
 */
export function useExtractedCircularAvatar(src: string = ATTACHED_SCREENSHOT_PATH): string | null {
  const [croppedDataUrl, setCroppedDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) return;

        // Avatar circle lies in the upper-left quadrant below "Accounts" pill and strictly above "View channel" (~x: 2%..24%, y: 9.8%..19.4%)
        const sx = Math.round(w * 0.02);
        const sy = Math.round(h * 0.098);
        const sw = Math.round(w * 0.22);
        const sh = Math.round(h * 0.096);

        const scanCanvas = document.createElement('canvas');
        scanCanvas.width = sw;
        scanCanvas.height = sh;
        const sctx = scanCanvas.getContext('2d');
        if (!sctx) return;

        sctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
        const data = sctx.getImageData(0, 0, sw, sh).data;

        let minX = sw;
        let maxX = 0;
        let minY = sh;
        let maxY = 0;
        let found = false;

        for (let y = 0; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            const idx = (y * sw + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            if (r > 195 && g > 195 && b > 195) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
              found = true;
            }
          }
        }

        const outSize = 288;
        const outCanvas = document.createElement('canvas');
        outCanvas.width = outSize;
        outCanvas.height = outSize;
        const octx = outCanvas.getContext('2d');
        if (!octx) return;

        octx.imageSmoothingEnabled = true;
        octx.imageSmoothingQuality = 'high';

        octx.beginPath();
        octx.arc(outSize / 2, outSize / 2, outSize / 2, 0, Math.PI * 2);
        octx.closePath();
        octx.clip();

        if (found && maxX - minX > 30 && maxY - minY > 30) {
          const inset = 1.5;
          const cropX = sx + minX + inset;
          const cropY = sy + minY + inset;
          const cropW = Math.max(20, maxX - minX - inset * 2);
          const cropH = Math.max(20, maxY - minY - inset * 2);
          const side = Math.min(cropW, cropH);
          const centeredX = cropX + (cropW - side) / 2;
          const centeredY = cropY + (cropH - side) / 2;
          octx.drawImage(img, centeredX, centeredY, side, side, 0, 0, outSize, outSize);
        } else {
          // Fallback bounding box
          octx.drawImage(
            img,
            w * 0.04,
            h * 0.11,
            w * 0.18,
            w * 0.18,
            0,
            0,
            outSize,
            outSize
          );
        }

        if (!cancelled) {
          setCroppedDataUrl(outCanvas.toDataURL('image/png'));
        }
      } catch {
        // Ignore cross-origin or canvas errors cleanly
      }
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  return croppedDataUrl;
}

const ShortsOutlineIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M16.5 4.2 8.2 9a2.3 2.3 0 0 0 0 4l1.1.6-1.1.6a2.3 2.3 0 0 0 0 4l8.3 4.8a2.3 2.3 0 0 0 2.3-4l-1.1-.6 1.1-.6a2.3 2.3 0 0 0 0-4l-1.1-.6 1.1-.6a2.3 2.3 0 0 0-2.3-4Z" />
    <path d="m10.5 9.8 4 2.2-4 2.2V9.8Z" fill="currentColor" stroke="none" />
  </svg>
);

const Recap2026Badge: React.FC = () => (
  <svg viewBox="0 0 48 48" className="w-11 h-11 rounded-xl shrink-0 shadow-sm" aria-hidden="true">
    <defs>
      <linearGradient id="recapBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FF1744" />
        <stop offset="55%" stopColor="#D50032" />
        <stop offset="100%" stopColor="#4F46E5" />
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#recapBg)" />
    <rect x="6" y="7" width="16" height="16" rx="4" fill="#FFFFFF" fillOpacity="0.18" />
    <rect x="26" y="7" width="16" height="16" rx="4" fill="#FFFFFF" fillOpacity="0.92" />
    <rect x="6" y="26" width="16" height="16" rx="4" fill="#1D4ED8" />
    <rect x="26" y="26" width="16" height="16" rx="4" fill="#FFFFFF" fillOpacity="0.22" />
    <text x="14" y="19" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="system-ui, sans-serif">2</text>
    <text x="34" y="19" textAnchor="middle" fill="#111827" fontSize="11" fontWeight="800" fontFamily="system-ui, sans-serif">0</text>
    <text x="14" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="system-ui, sans-serif">2</text>
    <text x="34" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="system-ui, sans-serif">6</text>
  </svg>
);

const CrispAiAgentThumbnail: React.FC = () => (
  <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
    <defs>
      <linearGradient id="aiCardBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#F1F5F9" />
      </linearGradient>
      <linearGradient id="aiAccent" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#065FD4" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#aiCardBg)" />
    <circle cx="268" cy="94" r="68" fill="#E0ECFF" />
    <text x="18" y="42" fill="#0F172A" fontSize="22" fontWeight="800" fontFamily="system-ui, sans-serif">Build Your First</text>
    <text x="18" y="70" fill="url(#aiAccent)" fontSize="27" fontWeight="900" fontFamily="system-ui, sans-serif">AI Agent</text>
    <rect x="18" y="84" width="94" height="20" rx="10" fill="#065FD4" />
    <text x="65" y="97.5" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily="system-ui, sans-serif">in 15 Minutes</text>
    <rect x="118" y="84" width="66" height="20" rx="10" fill="#0F172A" />
    <text x="151" y="97.5" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily="system-ui, sans-serif">No Coding</text>
    {/* Crisp workflow nodes */}
    <g transform="translate(18, 120)">
      <rect x="0" y="0" width="38" height="28" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="19" cy="14" r="6" fill="#10B981" />
      <line x1="38" y1="14" x2="52" y2="14" stroke="#64748B" strokeWidth="1.5" />
      <rect x="52" y="0" width="42" height="28" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="65" y="8" width="16" height="12" rx="3" fill="#065FD4" />
      <line x1="94" y1="14" x2="108" y2="14" stroke="#64748B" strokeWidth="1.5" />
      <rect x="108" y="0" width="38" height="28" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="127" cy="14" r="6" fill="#F59E0B" />
    </g>
    {/* Clean stylized presenter silhouette */}
    <g transform="translate(222, 34)">
      <circle cx="44" cy="40" r="24" fill="#334155" />
      <circle cx="44" cy="42" r="18" fill="#F5C9B0" />
      <path d="M22 40c0-15 10-24 22-24s22 9 22 24c-6-6-13-9-22-9s-16 3-22 9z" fill="#1E293B" />
      <rect x="31" y="37" width="11" height="7" rx="2.5" fill="none" stroke="#0F172A" strokeWidth="1.8" />
      <rect x="46" y="37" width="11" height="7" rx="2.5" fill="none" stroke="#0F172A" strokeWidth="1.8" />
      <path d="M12 146c2-34 15-52 32-52s30 18 32 52z" fill="#D97757" />
    </g>
  </svg>
);

const CrispShortEditorialThumbnail: React.FC = () => (
  <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
    <defs>
      <linearGradient id="shortWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6E5F50" />
        <stop offset="100%" stopColor="#3B322A" />
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#shortWall)" />
    {/* Center 9:16 crisp studio panel */}
    <rect x="104" y="0" width="112" height="180" fill="#18181B" />
    <rect x="108" y="6" width="104" height="58" rx="4" fill="#27272A" />
    <circle cx="136" cy="34" r="10" fill="#52525B" />
    <circle cx="160" cy="32" r="11" fill="#71717A" />
    <circle cx="184" cy="34" r="10" fill="#52525B" />
    <rect x="108" y="68" width="104" height="106" rx="6" fill="#EDE4D8" />
    <circle cx="160" cy="108" r="18" fill="#D6A584" />
    <path d="M142 104c0-12 8-20 18-20s18 8 18 20c-5-4-11-6-18-6s-13 2-18 6z" fill="#18181B" />
    <path d="M128 174c3-24 15-36 32-36s29 12 32 36z" fill="#111827" />
  </svg>
);

const CrispShortsCollageThumbnail: React.FC = () => (
  <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
    <rect width="320" height="180" fill="#0F0F0F" />
    {/* Top-Left */}
    <rect x="0" y="0" width="158" height="88" fill="#1E1B4B" />
    <rect x="14" y="16" width="130" height="22" rx="4" fill="#DC2626" />
    <text x="79" y="31" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="system-ui, sans-serif">CYBER SECURITY</text>
    <rect x="14" y="46" width="84" height="8" rx="3" fill="#FACC15" />
    <rect x="14" y="60" width="56" height="6" rx="3" fill="#94A3B8" />
    {/* Top-Right */}
    <rect x="162" y="0" width="158" height="88" fill="#27272A" />
    <circle cx="241" cy="36" r="18" fill="#F59E0B" fillOpacity="0.25" />
    <circle cx="241" cy="36" r="11" fill="#FBBF24" />
    <rect x="186" y="60" width="110" height="10" rx="4" fill="#FFFFFF" fillOpacity="0.85" />
    {/* Bottom-Left */}
    <rect x="0" y="92" width="158" height="88" fill="#0F172A" />
    <circle cx="79" cy="130" r="22" fill="#38BDF8" fillOpacity="0.22" />
    <circle cx="79" cy="126" r="12" fill="#E2E8F0" />
    <rect x="34" y="152" width="90" height="8" rx="4" fill="#38BDF8" />
    {/* Bottom-Right */}
    <rect x="162" y="92" width="158" height="88" fill="#14532D" />
    <rect x="180" y="114" width="122" height="16" rx="4" fill="#22C55E" fillOpacity="0.3" />
    <text x="241" y="126" textAnchor="middle" fill="#DCFCE7" fontSize="10" fontWeight="700" fontFamily="system-ui, sans-serif">STUDIO TIPS</text>
    <rect x="196" y="140" width="90" height="8" rx="4" fill="#86EFAC" fillOpacity="0.7" />
  </svg>
);

const CrispStartupDownloadThumbnail: React.FC = () => (
  <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
    <defs>
      <linearGradient id="startupBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1C1917" />
        <stop offset="100%" stopColor="#09090B" />
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#startupBg)" />
    <circle cx="240" cy="95" r="70" fill="#FACC15" fillOpacity="0.12" />
    <text x="20" y="64" fill="#E5E7EB" fontSize="29" fontWeight="900" letterSpacing="-0.5" fontFamily="system-ui, sans-serif">STARTUP</text>
    <text x="20" y="88" fill="#FACC15" fontSize="13" fontWeight="700" fontFamily="system-ui, sans-serif">Complete Course</text>
    <rect x="20" y="106" width="108" height="22" rx="6" fill="#FACC15" />
    <text x="74" y="121" textAnchor="middle" fill="#0F0F0F" fontSize="11" fontWeight="800" fontFamily="system-ui, sans-serif">OFFLINE READY</text>
    <g transform="translate(202, 30)">
      <circle cx="48" cy="48" r="24" fill="#D6A584" />
      <path d="M24 44c0-15 10-24 24-24s24 9 24 24c-6-5-14-7-24-7s-18 2-24 7z" fill="#18181B" />
      <path d="M10 150c4-32 18-48 38-48s34 16 38 48z" fill="#27272A" />
    </g>
  </svg>
);

const CrispWatchLaterThumbnail: React.FC = () => (
  <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
    <defs>
      <linearGradient id="wlBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#wlBg)" />
    <circle cx="160" cy="84" r="34" fill="#38BDF8" fillOpacity="0.18" stroke="#38BDF8" strokeWidth="2.5" />
    <path d="M160 66v20l13 8" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <text x="160" y="146" textAnchor="middle" fill="#E2E8F0" fontSize="13" fontWeight="700" fontFamily="system-ui, sans-serif">Saved Queue</text>
  </svg>
);

export const YouLibraryMobileView: React.FC<YouLibraryMobileViewProps> = ({
  uploadedVideos,
  watchLaterVideos,
  activeAccount,
  accounts,
  onSwitchAccount,
  onNavigateHome,
  onOpenShorts,
  onOpenCreate,
  onOpenSettings,
  onViewChannel,
  onSelectVideo,
  onOpenHistoryFull,
  onNotify
}) => {
  const extractedAvatar = useExtractedCircularAvatar(ATTACHED_SCREENSHOT_PATH);

  // Preserve the user's exact identity from the screenshot unless explicitly switched
  const [selectedProfileMode, setSelectedProfileMode] = useState<'vijay' | string>('vijay');
  const [showAccountsSheet, setShowAccountsSheet] = useState(false);
  const [showNotificationsSheet, setShowNotificationsSheet] = useState(false);
  const [unreadBadgeCount, setUnreadBadgeCount] = useState<string | null>('9+');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showRecapBanner, setShowRecapBanner] = useState(true);
  const [showRecapModal, setShowRecapModal] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [activeLibraryFilter, setActiveLibraryFilter] = useState<LibraryFilter>('recent');
  const [recentSortAsc, setRecentSortAsc] = useState(false);
  const [removedHistoryIds, setRemovedHistoryIds] = useState<string[]>([]);
  const [activeActionMenu, setActiveActionMenu] = useState<{ title: string; id: string; isHistory?: boolean } | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  const currentProfile = useMemo(() => {
    if (selectedProfileMode === 'vijay') {
      return {
        name: 'Vijay Tiwari',
        handle: '@VIJAYTIWARIJAIPUR',
        avatar: extractedAvatar,
        subscribers: '2.4K'
      };
    }
    const found = accounts.find((a) => a.id === selectedProfileMode) || activeAccount;
    return {
      name: found.name,
      handle: found.handle.startsWith('@') ? found.handle : `@${found.handle}`,
      avatar: found.avatar,
      subscribers: found.subscribers
    };
  }, [selectedProfileMode, extractedAvatar, accounts, activeAccount]);

  const historyItems: HistoryDisplayItem[] = useMemo(() => {
    const uploadedItems: HistoryDisplayItem[] = uploadedVideos.map((v) => ({
      id: `up-${v.id}`,
      title: v.title,
      subtitle: v.channel.name,
      kind: v.isShort ? 'short' : 'video',
      duration: v.isShort ? undefined : v.duration,
      thumbnailUrl: v.thumbnail,
      sourceVideo: v
    }));

    const baseMockupItems: HistoryDisplayItem[] = [
      {
        id: 'hist-short-1',
        title: 'India ki kya aukaat hai?...',
        subtitle: 'Think With Yash',
        kind: 'short',
        thumbnailSvg: <CrispShortEditorialThumbnail />
      },
      {
        id: 'hist-vid-2',
        title: 'Build Your First AI Agent That...',
        subtitle: 'Komal Verse',
        kind: 'video',
        duration: '16:22',
        thumbnailSvg: <CrispAiAgentThumbnail />
      },
      {
        id: 'hist-shorts-3',
        title: 'Shorts',
        subtitle: '3 watched',
        kind: 'shorts-group',
        thumbnailSvg: <CrispShortsCollageThumbnail />
      }
    ];

    const combined = [...uploadedItems, ...baseMockupItems].filter(
      (item) => !removedHistoryIds.includes(item.id)
    );

    const q = searchQuery.trim().toLowerCase();
    if (!q) return combined;
    return combined.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
    );
  }, [uploadedVideos, removedHistoryIds, searchQuery]);

  const libraryRows: LibraryRowItem[] = useMemo(() => {
    const rows: LibraryRowItem[] = [
      {
        id: 'lib-liked',
        title: 'Liked videos',
        subtitle: 'Private',
        category: 'playlists',
        badgeIcon: 'thumbs-up',
        thumbnailSvg: <CrispAiAgentThumbnail />,
        thumbnailUrl: uploadedVideos[0]?.thumbnail,
        sortOrder: 1
      },
      {
        id: 'lib-downloads',
        title: 'Downloads',
        subtitle: `${1 + uploadedVideos.length} ${1 + uploadedVideos.length === 1 ? 'video' : 'videos'}`,
        category: 'downloaded',
        badgeIcon: 'download',
        thumbnailSvg: <CrispStartupDownloadThumbnail />,
        sortOrder: 2
      },
      {
        id: 'lib-watch-later',
        title: 'Watch later',
        subtitle: `Private · ${watchLaterVideos.length} videos`,
        category: 'playlists',
        badgeIcon: 'watch-later',
        thumbnailSvg: <CrispWatchLaterThumbnail />,
        thumbnailUrl: watchLaterVideos[0]?.thumbnail,
        sortOrder: 3
      }
    ];

    let filtered = rows;
    if (activeLibraryFilter === 'downloaded') {
      filtered = rows.filter((r) => r.category === 'downloaded');
    } else if (activeLibraryFilter === 'playlists') {
      filtered = rows.filter((r) => r.category === 'playlists');
    } else if (activeLibraryFilter === 'purchased') {
      filtered = rows.filter((r) => r.category === 'purchased');
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      filtered = filtered.filter(
        (r) => r.title.toLowerCase().includes(q) || r.subtitle.toLowerCase().includes(q)
      );
    }

    if (recentSortAsc) {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    return [...filtered].sort((a, b) => a.sortOrder - b.sortOrder);
  }, [uploadedVideos, watchLaterVideos, activeLibraryFilter, searchQuery, recentSortAsc]);

  const renderAvatarCircle = (sizeClass: string, ringClass = '') => (
    <div
      className={`${sizeClass} rounded-full overflow-hidden bg-white shrink-0 relative ${ringClass}`}
    >
      {currentProfile.avatar ? (
        <img
          src={currentProfile.avatar}
          alt={currentProfile.name}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-white text-[#0F0F0F] leading-none select-none p-1 text-center">
          <span className="text-[11px] font-extrabold tracking-tight text-[#111827]">मेरी</span>
          <span className="text-[10px] font-bold tracking-tight text-[#DC2626] -mt-0.5">पहल</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="md:hidden w-full min-h-[100dvh] bg-[#0F0F0F] flex flex-col">
      {/* Strictly Mobile You / Library App Shell (< 768px) */}
      <div className="w-full flex flex-col flex-1 min-h-0 h-[100dvh] overflow-hidden bg-[#0F0F0F] text-white relative">
        {/* Top Mobile App Bar (hidden on md+ where global desktop Header is rendered) */}
        <header className="md:hidden sticky top-0 z-30 h-14 px-4 bg-[#0F0F0F]/95 backdrop-blur-md flex items-center justify-between gap-2 shrink-0">
          {searchOpen ? (
            <div className="flex items-center gap-2 w-full">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#AAAAAA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search history and library..."
                  className="w-full h-10 pl-10 pr-8 rounded-full bg-[#222222] border border-white/10 text-sm text-white placeholder-[#888888] outline-none focus:border-white/30"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#AAAAAA] hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
                className="min-h-[44px] px-2 text-xs font-medium text-[#AAAAAA] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setShowAccountsSheet(true)}
                aria-label="Switch account"
                className="h-9 px-3.5 rounded-full bg-[#1F2426] hover:bg-[#2B3134] border border-white/[0.06] text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors active:scale-[0.97] cursor-pointer whitespace-nowrap"
              >
                <span>Accounts</span>
                <ChevronDown className="w-4 h-4 text-[#CCCCCC]" />
              </button>

              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowNotificationsSheet(true);
                    setUnreadBadgeCount(null);
                  }}
                  aria-label="Notifications"
                  className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-white hover:bg-white/10 transition-colors relative cursor-pointer"
                >
                  <Bell className="w-[21px] h-[21px]" strokeWidth={1.85} />
                  {unreadBadgeCount && (
                    <span className="absolute top-1.5 right-1 min-w-[18px] h-[16px] px-1 rounded-full bg-[#FF0033] text-white text-[10px] font-bold leading-none flex items-center justify-center tabular-nums ring-2 ring-[#0F0F0F]">
                      {unreadBadgeCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Search library"
                  className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Search className="w-[21px] h-[21px]" strokeWidth={1.85} />
                </button>

                <button
                  type="button"
                  onClick={onOpenSettings}
                  aria-label="Settings"
                  className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Settings className="w-[21px] h-[21px]" strokeWidth={1.85} />
                </button>
              </div>
            </>
          )}
        </header>

        {/* Scrollable Content Body (internal scroll on mobile, flows inside main scroll container on desktop) */}
        <div className="flex-1 overflow-y-auto md:overflow-visible overscroll-y-contain px-4 md:px-0 pt-2 md:pt-0 pb-6 md:pb-12 space-y-5 md:space-y-8 no-scrollbar">
          {/* Profile Identity Section */}
          <section aria-label="User profile" className="space-y-4 md:flex md:items-center md:justify-between md:gap-6 md:space-y-0">
            <div className="flex items-center gap-4 md:gap-6 min-w-0">
              {renderAvatarCircle('w-[72px] h-[72px] md:w-24 md:h-24 lg:w-[116px] lg:h-[116px]', 'ring-1 ring-white/15 shadow-md')}
              <div className="min-w-0 flex-1">
                <h1 className="text-[22px] md:text-[32px] lg:text-[36px] font-bold text-white tracking-tight leading-tight truncate">
                  {currentProfile.name}
                </h1>
                <p className="text-[13px] md:text-[14px] text-[#AAAAAA] mt-0.5 md:mt-1 truncate font-normal">
                  {currentProfile.handle}
                  <span className="hidden md:inline text-[#717171]"> · {currentProfile.subscribers} subscribers</span>
                </p>
                {/* Desktop Action Pills inline below profile text */}
                <div className="hidden md:flex flex-wrap items-center gap-2.5 mt-4">
                  <button
                    type="button"
                    onClick={() =>
                      onViewChannel({
                        name: currentProfile.name,
                        handle: currentProfile.handle,
                        avatar: currentProfile.avatar || undefined,
                        subscribers: currentProfile.subscribers
                      })
                    }
                    className="h-9 px-5 rounded-full bg-[#DEF1F7] hover:bg-[#CDE8F0] text-[#0F0F0F] text-[13px] font-semibold transition-colors active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    View channel
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPremiumModal(true)}
                    className="h-9 px-5 rounded-full bg-[#272727] hover:bg-[#383838] text-white text-[13px] font-semibold transition-colors active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    Get Premium
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAccountsSheet(true)}
                    className="h-9 px-4 rounded-full bg-[#1F1F1F] hover:bg-[#303030] border border-white/10 text-[#F1F1F1] text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    <span>Switch account</span>
                    <ChevronDown className="w-4 h-4 text-[#AAAAAA]" />
                  </button>
                  {!showRecapBanner && (
                    <button
                      type="button"
                      onClick={() => setShowRecapBanner(true)}
                      className="h-9 px-3 text-[12px] font-medium text-[#3EA6FF] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Show 2026 Recap
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile Action Pills: View channel & Get Premium */}
            <div className="grid grid-cols-2 gap-2.5 md:hidden">
              <button
                type="button"
                onClick={() =>
                  onViewChannel({
                    name: currentProfile.name,
                    handle: currentProfile.handle,
                    avatar: currentProfile.avatar || undefined,
                    subscribers: currentProfile.subscribers
                  })
                }
                className="h-10 px-4 rounded-full bg-[#DEF1F7] hover:bg-[#CDE8F0] text-[#0F0F0F] text-[13px] font-semibold transition-colors active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                View channel
              </button>
              <button
                type="button"
                onClick={() => setShowPremiumModal(true)}
                className="h-10 px-4 rounded-full bg-[#272727] hover:bg-[#383838] text-white text-[13px] font-semibold transition-colors active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                Get Premium
              </button>
            </div>
          </section>

          {/* 2026 Recap Promo Card (Clean, Elevated, Optional/Dismissible) */}
          {showRecapBanner && (
            <section
              aria-label="2026 Recap promotion"
              className="rounded-2xl bg-[#1D2225] border border-white/[0.08] p-3.5 md:px-5 md:py-4 flex items-center gap-3.5 md:gap-5"
            >
              <button
                type="button"
                onClick={() => setShowRecapModal(true)}
                className="flex items-center gap-3.5 md:gap-5 flex-1 min-w-0 text-left cursor-pointer group"
              >
                <Recap2026Badge />
                <div className="min-w-0 flex-1">
                  <h2 className="text-[14px] md:text-[16px] font-semibold text-white leading-snug group-hover:text-[#DEF1F7] transition-colors">
                    Your 2026 Recap is here!
                  </h2>
                  <p className="text-[12px] md:text-[13px] text-[#B8C0C4] leading-snug mt-0.5 line-clamp-2">
                    Celebrate your year on YouTube. Get yours now.
                  </p>
                </div>
                <span className="hidden md:inline-flex items-center gap-1 h-9 px-4 rounded-full bg-white/10 group-hover:bg-white/20 text-xs font-medium text-white shrink-0 transition-colors">
                  Explore recap
                  <ChevronRight className="w-4 h-4" />
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowRecapBanner(false)}
                aria-label="Dismiss 2026 Recap banner"
                className="min-w-[40px] min-h-[40px] -mr-1.5 md:mr-0 rounded-full flex items-center justify-center text-[#AAAAAA] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </section>
          )}

          {/* History Horizontal Scroll Section */}
          <section aria-label="Watch history" className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={onOpenHistoryFull}
                className="inline-flex items-center gap-1 text-[18px] md:text-[20px] font-bold text-white tracking-tight hover:text-[#DEF1F7] transition-colors cursor-pointer"
              >
                <span>History</span>
                <ChevronRight className="w-5 h-5 text-[#AAAAAA]" />
              </button>
              <button
                type="button"
                onClick={onOpenHistoryFull}
                className="hidden md:inline-flex items-center h-8 px-3.5 rounded-full bg-transparent hover:bg-[#272727] border border-white/15 text-xs font-medium text-[#F1F1F1] transition-colors cursor-pointer"
              >
                View all
              </button>
            </div>

            {historyItems.length === 0 ? (
              <div className="py-8 px-4 rounded-2xl bg-[#161616] border border-white/[0.06] text-center space-y-2">
                <p className="text-sm font-medium text-white">No history items match your filter</p>
                <button
                  type="button"
                  onClick={() => {
                    setRemovedHistoryIds([]);
                    setSearchQuery('');
                  }}
                  className="text-xs text-[#3EA6FF] hover:underline cursor-pointer"
                >
                  Reset history list
                </button>
              </div>
            ) : (
              <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 items-start gap-3 md:gap-4 lg:gap-5 overflow-x-auto md:overflow-visible no-scrollbar snap-x snap-mandatory -mx-4 md:mx-0 px-4 md:px-0 pb-1">
                {historyItems.map((item) => (
                  <article
                    key={item.id}
                    className="w-[152px] sm:w-[164px] md:w-full shrink-0 snap-start space-y-2 group"
                  >
                    <div
                      onClick={() => {
                        if (item.sourceVideo) {
                          onSelectVideo(item.sourceVideo);
                        } else if (item.kind === 'short' || item.kind === 'shorts-group') {
                          onOpenShorts();
                        } else {
                          onNotify(`Opened "${item.title}"`);
                        }
                      }}
                      className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#1E1E1E] border border-white/[0.08] cursor-pointer"
                    >
                      {item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        item.thumbnailSvg
                      )}

                      {item.kind === 'short' && (
                        <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-black/80 flex items-center justify-center text-white">
                          <ShortsOutlineIcon className="w-3.5 h-3.5" />
                        </span>
                      )}

                      {item.duration && (
                        <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/85 text-white text-[11px] font-medium leading-none tabular-nums">
                          {item.duration}
                        </span>
                      )}
                    </div>

                    <div className="flex items-start justify-between gap-1">
                      <div
                        onClick={() => {
                          if (item.sourceVideo) {
                            onSelectVideo(item.sourceVideo);
                          } else if (item.kind === 'short' || item.kind === 'shorts-group') {
                            onOpenShorts();
                          } else {
                            onNotify(`Opened "${item.title}"`);
                          }
                        }}
                        className="min-w-0 flex-1 cursor-pointer"
                      >
                        <h3 className="text-[13px] font-medium text-white leading-[1.3] line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-[12px] text-[#AAAAAA] mt-0.5 truncate">
                          {item.subtitle}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`More actions for ${item.title}`}
                        onClick={() =>
                          setActiveActionMenu({
                            id: item.id,
                            title: item.title,
                            isHistory: true
                          })
                        }
                        className="w-7 h-7 -mr-1.5 rounded-full flex items-center justify-center text-[#AAAAAA] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Library Section + Filter Chips + Stacked Playlist Rows (Grid on desktop) */}
          <section aria-label="Library" className="space-y-3.5 md:space-y-4 pt-1">
            <h2 className="text-[18px] md:text-[20px] font-bold text-white tracking-tight">Library</h2>

            {/* Clean Single-Line Filter Chips */}
            <div
              role="tablist"
              aria-label="Filter library"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 md:mx-0 px-4 md:px-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeLibraryFilter === 'recent'}
                onClick={() => {
                  if (activeLibraryFilter === 'recent') {
                    setRecentSortAsc((prev) => !prev);
                  } else {
                    setActiveLibraryFilter('recent');
                  }
                }}
                className={`h-8 px-3 rounded-lg text-[13px] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeLibraryFilter === 'recent'
                    ? 'bg-white text-[#0F0F0F] font-semibold'
                    : 'bg-[#272727] text-[#F1F1F1] hover:bg-[#383838]'
                }`}
              >
                <span>{recentSortAsc && activeLibraryFilter === 'recent' ? 'A–Z' : 'Recent'}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {(
                [
                  { id: 'downloaded', label: 'Downloaded' },
                  { id: 'playlists', label: 'Playlists' },
                  { id: 'purchased', label: 'Purchased' }
                ] as const
              ).map((chip) => {
                const isActive = activeLibraryFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveLibraryFilter(chip.id)}
                    className={`h-8 px-3.5 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#0F0F0F] font-semibold'
                        : 'bg-[#272727] text-[#F1F1F1] hover:bg-[#383838]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Library Items List */}
            {libraryRows.length === 0 ? (
              <div className="py-10 px-4 rounded-2xl bg-[#161616] border border-white/[0.06] text-center space-y-2">
                <ShoppingBag className="w-8 h-8 text-[#AAAAAA] mx-auto opacity-80" />
                <p className="text-sm font-medium text-white">No purchased items yet</p>
                <p className="text-xs text-[#AAAAAA]">
                  Movies, courses, and channel memberships you purchase appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-5">
                {libraryRows.map((row) => (
                  <div
                    key={row.id}
                    onClick={() => onNotify(`Opened ${row.title}`)}
                    className="flex md:flex-col md:items-stretch items-center gap-3.5 md:gap-2.5 group cursor-pointer"
                  >
                    {/* Stacked Playlist Thumbnail */}
                    <div className="w-[132px] sm:w-[144px] md:w-full shrink-0">
                      <div className="h-[3px] mx-2.5 rounded-t-full bg-white/25" />
                      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#1E1E1E] border border-white/[0.08]">
                        {row.thumbnailUrl ? (
                          <img
                            src={row.thumbnailUrl}
                            alt={row.title}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          row.thumbnailSvg
                        )}
                        <span className="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-full bg-black/80 flex items-center justify-center text-white">
                          {row.badgeIcon === 'thumbs-up' && <ThumbsUp className="w-3.5 h-3.5" />}
                          {row.badgeIcon === 'download' && <Download className="w-3.5 h-3.5" />}
                          {row.badgeIcon === 'watch-later' && <Clock className="w-3.5 h-3.5" />}
                          {row.badgeIcon === 'playlist' && <ListVideo className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                    </div>

                    {/* Title, Subtitle & More Button */}
                    <div className="flex-1 min-w-0 flex items-center md:items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[14px] font-semibold text-white leading-snug truncate">
                          {row.title}
                        </h3>
                        <p className="text-[12px] text-[#AAAAAA] mt-0.5 truncate">
                          {row.subtitle}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`More options for ${row.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveActionMenu({ id: row.id, title: row.title });
                        }}
                        className="min-w-[44px] min-h-[44px] md:min-w-[32px] md:min-h-[32px] -mr-2 md:-mr-1 rounded-full flex items-center justify-center text-[#AAAAAA] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Crisp Mobile Bottom Navigation Bar (hidden on md+ desktops/laptops) */}
        <nav
          aria-label="Mobile primary navigation"
          className="md:hidden sticky bottom-0 z-30 min-h-[60px] pb-[env(safe-area-inset-bottom)] bg-[#0F0F0F]/95 backdrop-blur-md border-t border-white/[0.08] grid grid-cols-4 items-center shrink-0 px-1"
        >
          <button
            type="button"
            onClick={onNavigateHome}
            className="h-full flex flex-col items-center justify-center gap-1 text-[#AAAAAA] hover:text-white transition-colors cursor-pointer"
          >
            <Home className="w-[22px] h-[22px]" strokeWidth={1.85} />
            <span className="text-[10px] font-medium leading-none tracking-tight">Home</span>
          </button>

          <button
            type="button"
            onClick={onOpenShorts}
            className="h-full flex flex-col items-center justify-center gap-1 text-[#AAAAAA] hover:text-white transition-colors cursor-pointer"
          >
            <ShortsOutlineIcon className="w-[22px] h-[22px]" />
            <span className="text-[10px] font-medium leading-none tracking-tight">Shorts</span>
          </button>

          <button
            type="button"
            onClick={onOpenCreate}
            aria-label="Create"
            className="h-full flex flex-col items-center justify-center text-white hover:opacity-90 transition-opacity cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full bg-[#272727] hover:bg-[#383838] border border-white/10 flex items-center justify-center">
              <Plus className="w-5 h-5" strokeWidth={2} />
            </span>
          </button>

          <button
            type="button"
            aria-current="page"
            onClick={() => {
              onNotify('Viewing You / Library');
            }}
            className="h-full flex flex-col items-center justify-center gap-1 text-white cursor-pointer"
          >
            {renderAvatarCircle('w-6 h-6', 'ring-2 ring-white')}
            <span className="text-[10px] font-semibold leading-none tracking-tight">You</span>
          </button>
        </nav>

        {/* Accounts Switcher Bottom Sheet (centered modal on desktop) */}
        {showAccountsSheet && (
          <div
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-end md:items-center justify-center md:p-4"
            onClick={() => setShowAccountsSheet(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full md:max-w-md rounded-t-3xl md:rounded-2xl bg-[#212121] border-t md:border border-white/10 p-4 pb-6 space-y-3 shadow-2xl"
            >
              <div className="md:hidden w-10 h-1 rounded-full bg-white/25 mx-auto mb-1" />
              <div className="flex items-center justify-between px-1">
                <h3 className="text-base font-semibold text-white">Accounts</h3>
                <button
                  type="button"
                  onClick={() => setShowAccountsSheet(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-[#AAAAAA] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProfileMode('vijay');
                    setShowAccountsSheet(false);
                    onNotify('Switched to Vijay Tiwari');
                  }}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-white shrink-0">
                      {extractedAvatar ? (
                        <img src={extractedAvatar} alt="Vijay Tiwari" className="w-full h-full object-cover" />
                      ) : (
                        <span className="w-full h-full flex items-center justify-center text-xs font-bold text-black">VT</span>
                      )}
                    </div>
                    <div className="text-left min-w-0">
                      <div className="text-sm font-medium text-white truncate">Vijay Tiwari</div>
                      <div className="text-xs text-[#AAAAAA] truncate">@VIJAYTIWARIJAIPUR</div>
                    </div>
                  </div>
                  {selectedProfileMode === 'vijay' && <Check className="w-4 h-4 text-[#3EA6FF]" />}
                </button>

                {accounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      setSelectedProfileMode(acc.id);
                      onSwitchAccount(acc.id);
                      setShowAccountsSheet(false);
                      onNotify(`Switched to ${acc.name}`);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={acc.avatar}
                        alt={acc.name}
                        className="w-10 h-10 rounded-full object-cover shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-left min-w-0">
                        <div className="text-sm font-medium text-white truncate">{acc.name}</div>
                        <div className="text-xs text-[#AAAAAA] truncate">{acc.handle}</div>
                      </div>
                    </div>
                    {selectedProfileMode === acc.id && <Check className="w-4 h-4 text-[#3EA6FF]" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Notifications Sheet (centered modal on desktop) */}
        {showNotificationsSheet && (
          <div
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-end md:items-center justify-center md:p-4"
            onClick={() => setShowNotificationsSheet(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full md:max-w-md rounded-t-3xl md:rounded-2xl bg-[#212121] border-t md:border border-white/10 p-4 pb-6 space-y-3 shadow-2xl"
            >
              <div className="md:hidden w-10 h-1 rounded-full bg-white/25 mx-auto mb-1" />
              <div className="flex items-center justify-between px-1">
                <h3 className="text-base font-semibold text-white">Notifications</h3>
                <button
                  type="button"
                  onClick={() => setShowNotificationsSheet(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-[#AAAAAA] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-[#181818] border border-white/[0.06]">
                  <p className="font-medium text-white">Your 2026 Recap is ready to explore</p>
                  <p className="text-[#AAAAAA] mt-0.5">See your top watched categories and creator highlights.</p>
                </div>
                <div className="p-3 rounded-xl bg-[#181818] border border-white/[0.06]">
                  <p className="font-medium text-white">Channel security checkup complete</p>
                  <p className="text-[#AAAAAA] mt-0.5">@VIJAYTIWARIJAIPUR is active and protected.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2026 Recap Summary Sheet (centered modal on desktop) */}
        {showRecapModal && (
          <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-end md:items-center justify-center md:p-4"
            onClick={() => setShowRecapModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full md:max-w-md rounded-t-3xl md:rounded-2xl bg-[#1D2225] border-t md:border border-white/12 p-5 pb-7 space-y-4 shadow-2xl"
            >
              <div className="md:hidden w-10 h-1 rounded-full bg-white/25 mx-auto" />
              <div className="flex items-center gap-3">
                <Recap2026Badge />
                <div className="flex-1">
                  <h3 className="text-base font-bold text-white">2026 Recap Highlights</h3>
                  <p className="text-xs text-[#AAAAAA]">{currentProfile.handle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRecapModal(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-[#AAAAAA] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-2xl bg-[#121517] border border-white/[0.07]">
                  <div className="text-[11px] text-[#AAAAAA]">Top Interest</div>
                  <div className="text-sm font-semibold text-white mt-0.5">AI &amp; Tech</div>
                </div>
                <div className="p-3 rounded-2xl bg-[#121517] border border-white/[0.07]">
                  <div className="text-[11px] text-[#AAAAAA]">Shorts Watched</div>
                  <div className="text-sm font-semibold text-white mt-0.5 tabular-nums">3 recent</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRecapModal(false)}
                className="w-full h-10 rounded-full bg-[#DEF1F7] hover:bg-[#CDE8F0] text-[#0F0F0F] text-sm font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {/* Get Premium Sheet (centered modal on desktop) */}
        {showPremiumModal && (
          <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-end md:items-center justify-center md:p-4"
            onClick={() => setShowPremiumModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full md:max-w-md rounded-t-3xl md:rounded-2xl bg-[#212121] border-t md:border border-white/10 p-5 pb-7 space-y-4 shadow-2xl"
            >
              <div className="md:hidden w-10 h-1 rounded-full bg-white/25 mx-auto" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-[#FF0033]/15 text-[#FF0033] flex items-center justify-center">
                    <Crown className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-white">Premium Membership</h3>
                    <p className="text-xs text-[#AAAAAA]">Ad-free viewing, background play &amp; downloads</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPremiumModal(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-[#AAAAAA] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-xs text-[#CCCCCC]">
                <div className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-[#3EA6FF]" /><span>Ad-free playback across all devices</span></div>
                <div className="flex items-center gap-2"><Download className="w-4 h-4 text-[#3EA6FF]" /><span>Save videos offline in crisp 1080p</span></div>
                <div className="flex items-center gap-2"><Film className="w-4 h-4 text-[#3EA6FF]" /><span>Background play &amp; picture-in-picture</span></div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowPremiumModal(false);
                  onNotify('Premium trial info opened');
                }}
                className="w-full h-10 rounded-full bg-white hover:bg-[#E5E5E5] text-[#0F0F0F] text-sm font-semibold cursor-pointer"
              >
                Try it free
              </button>
            </div>
          </div>
        )}

        {/* Contextual Action Sheet (centered modal on desktop) */}
        {activeActionMenu && (
          <div
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-end md:items-center justify-center md:p-4"
            onClick={() => setActiveActionMenu(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full md:max-w-sm rounded-t-3xl md:rounded-2xl bg-[#212121] border-t md:border border-white/10 p-4 pb-6 space-y-1.5 shadow-2xl"
            >
              <div className="md:hidden w-10 h-1 rounded-full bg-white/25 mx-auto mb-2" />
              <div className="px-3 pb-2 text-xs font-medium text-[#AAAAAA] truncate border-b border-white/10">
                {activeActionMenu.title}
              </div>
              <button
                type="button"
                onClick={() => {
                  onNotify(`Playing "${activeActionMenu.title}"`);
                  setActiveActionMenu(null);
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 text-sm text-white flex items-center gap-3 cursor-pointer"
              >
                <Play className="w-4 h-4 text-[#AAAAAA]" />
                <span>Play now</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href).catch(() => {});
                  onNotify('Link copied');
                  setActiveActionMenu(null);
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 text-sm text-white flex items-center gap-3 cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-[#AAAAAA]" />
                <span>Share</span>
              </button>
              {activeActionMenu.isHistory && (
                <button
                  type="button"
                  onClick={() => {
                    setRemovedHistoryIds((prev) => [...prev, activeActionMenu.id]);
                    onNotify('Removed from watch history');
                    setActiveActionMenu(null);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 text-sm text-[#FF6B6B] flex items-center gap-3 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Remove from watch history</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default YouLibraryMobileView;
