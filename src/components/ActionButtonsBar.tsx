import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  BellOff,
  BellRing,
  Bookmark,
  ChevronDown,
  Download,
  Flag,
  MoreHorizontal,
  PictureInPicture2,
  Scale,
  Scissors,
  ThumbsDown,
  ThumbsUp,
  UserMinus
} from 'lucide-react';

export type NotificationLevel = 'all' | 'personalized' | 'none' | 'unsubscribed';
export type VoteState = 'like' | 'dislike' | null;

export interface MoreMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  danger?: boolean;
}

export interface ActionButtonsBarProps {
  /** Initial notification level when uncontrolled */
  initialNotification?: NotificationLevel;
  /** Controlled notification level */
  notification?: NotificationLevel;
  /** Initial like count displayed in the segmented pill */
  initialLikeCount?: number;
  /** Initial vote state when uncontrolled */
  initialVote?: VoteState;
  /** Initial saved/bookmarked state when uncontrolled */
  initialSaved?: boolean;
  /** Controlled saved/bookmarked state */
  saved?: boolean;
  /** URL copied when Share is triggered (if no custom onShare handles it) */
  shareUrl?: string;
  /** Optional custom items for the overflow (...) context menu */
  moreMenuItems?: MoreMenuItem[];
  /** Show built-in toast notifications (disable when parent handles toasts) */
  showToast?: boolean;
  /** Extra classes for the outer flex bar */
  className?: string;
  /** Callbacks */
  onNotificationChange?: (level: NotificationLevel) => void;
  onVoteChange?: (vote: VoteState, likeCount: number) => void;
  onShare?: () => void;
  onAiClick?: () => void;
  onSaveToggle?: (isSaved: boolean) => void;
  onMoreAction?: (actionId: string) => void;
}

const DEFAULT_MORE_ITEMS: MoreMenuItem[] = [
  { id: 'download', label: 'Download', icon: <Download className="w-4 h-4" /> },
  { id: 'clip', label: 'Clip', icon: <Scissors className="w-4 h-4" /> },
  { id: 'miniplayer', label: 'Miniplayer', icon: <PictureInPicture2 className="w-4 h-4" /> },
  { id: 'report', label: 'Report', icon: <Flag className="w-4 h-4" />, danger: true },
  { id: 'copyright', label: 'Copyright claim', icon: <Scale className="w-4 h-4" /> }
];

const formatLikeCount = (count: number): string => {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return String(Math.max(0, count));
};

/** Clean YouTube-style curved forward share arrow SVG */
const ForwardShareIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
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
    <path d="M14 5l7 7-7 7" />
    <path d="M21 12H10a6 6 0 0 0-6 6v1" />
  </svg>
);

/** Clean 4-point AI sparkle star SVG matching the reference button */
const FourPointSparkleIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2.5C12.55 7.45 16.55 11.45 21.5 12C16.55 12.55 12.55 16.55 12 21.5C11.45 16.55 7.45 12.55 2.5 12C7.45 11.45 11.45 7.45 12 2.5Z" />
  </svg>
);

interface MenuCoords {
  top: number;
  left: number;
  alignRight: boolean;
}

export const ActionButtonsBar: React.FC<ActionButtonsBarProps> = ({
  initialNotification = 'all',
  notification: controlledNotification,
  initialLikeCount = 120,
  initialVote = null,
  initialSaved = false,
  saved: controlledSaved,
  shareUrl,
  moreMenuItems = DEFAULT_MORE_ITEMS,
  showToast = true,
  className = '',
  onNotificationChange,
  onVoteChange,
  onShare,
  onAiClick,
  onSaveToggle,
  onMoreAction
}) => {
  const [internalNotification, setInternalNotification] = useState<NotificationLevel>(initialNotification);
  const [vote, setVote] = useState<VoteState>(initialVote);
  const [likeCount, setLikeCount] = useState<number>(initialLikeCount);
  const [internalSaved, setInternalSaved] = useState<boolean>(initialSaved);

  const [openMenu, setOpenMenu] = useState<'bell' | 'more' | null>(null);
  const [menuCoords, setMenuCoords] = useState<MenuCoords>({ top: 0, left: 0, alignRight: false });
  const [toast, setToast] = useState<string | null>(null);

  const bellTriggerRef = useRef<HTMLDivElement>(null);
  const moreTriggerRef = useRef<HTMLButtonElement>(null);
  const menuPortalRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notification = controlledNotification ?? internalNotification;
  const isSaved = controlledSaved ?? internalSaved;

  useEffect(() => {
    setLikeCount(initialLikeCount);
  }, [initialLikeCount]);

  useEffect(() => {
    setVote(initialVote);
  }, [initialVote]);

  const triggerLocalToast = useCallback(
    (message: string) => {
      if (!showToast) return;
      setToast(message);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
    },
    [showToast]
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const positionMenu = useCallback((kind: 'bell' | 'more') => {
    const anchor = kind === 'bell' ? bellTriggerRef.current : moreTriggerRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const menuWidth = kind === 'bell' ? 196 : 210;
    const spaceRight = window.innerWidth - rect.left;
    const alignRight = kind === 'more' || spaceRight < menuWidth + 12;

    const menuHeight = kind === 'bell' ? 184 : Math.min(260, moreMenuItems.length * 40 + 16);
    const shouldFlipUp = window.innerHeight - rect.bottom < menuHeight + 16 && rect.top > menuHeight;
    const top = shouldFlipUp ? Math.max(8, rect.top - menuHeight - 8) : rect.bottom + 8;

    setMenuCoords({
      top,
      left: alignRight ? Math.max(12, Math.min(window.innerWidth - 12, rect.right)) : Math.max(12, rect.left),
      alignRight
    });
  }, [moreMenuItems.length]);

  const toggleMenu = (kind: 'bell' | 'more') => {
    if (openMenu === kind) {
      setOpenMenu(null);
      return;
    }
    positionMenu(kind);
    setOpenMenu(kind);
  };

  // Outside-click, Escape key, and viewport repositioning for open dropdowns
  useEffect(() => {
    if (!openMenu) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuPortalRef.current?.contains(target) ||
        bellTriggerRef.current?.contains(target) ||
        moreTriggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpenMenu(null);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
      }
    };

    const handleReposition = () => positionMenu(openMenu);

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [openMenu, positionMenu]);

  const setNotificationLevel = (level: NotificationLevel) => {
    if (controlledNotification === undefined) {
      setInternalNotification(level);
    }
    onNotificationChange?.(level);
    setOpenMenu(null);

    const labels: Record<NotificationLevel, string> = {
      all: 'Notifications set to All',
      personalized: 'Notifications set to Personalized',
      none: 'Notifications turned off',
      unsubscribed: 'Unsubscribed from channel'
    };
    triggerLocalToast(labels[level]);
  };

  const handleBellIconClick = () => {
    const next: NotificationLevel =
      notification === 'all' ? 'none' : 'all';
    setNotificationLevel(next);
  };

  const handleLikeClick = () => {
    let nextVote: VoteState;
    let nextCount: number;
    if (vote === 'like') {
      nextVote = null;
      nextCount = Math.max(0, likeCount - 1);
    } else {
      nextVote = 'like';
      nextCount = likeCount + 1;
      triggerLocalToast('Added to Liked Videos');
    }
    setVote(nextVote);
    setLikeCount(nextCount);
    onVoteChange?.(nextVote, nextCount);
  };

  const handleDislikeClick = () => {
    const nextVote: VoteState = vote === 'dislike' ? null : 'dislike';
    const nextCount = vote === 'like' ? Math.max(0, likeCount - 1) : likeCount;
    setVote(nextVote);
    setLikeCount(nextCount);
    onVoteChange?.(nextVote, nextCount);
  };

  const handleShareClick = async () => {
    if (onShare) {
      onShare();
      return;
    }
    const urlToCopy = shareUrl || (typeof window !== 'undefined' ? window.location.href : '');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(urlToCopy);
      }
      triggerLocalToast('Link copied to clipboard');
    } catch {
      triggerLocalToast('Ready to share');
    }
  };

  const handleAiButtonClick = () => {
    if (onAiClick) {
      onAiClick();
    } else {
      triggerLocalToast('AI summary requested');
    }
  };

  const handleSaveClick = () => {
    const next = !isSaved;
    if (controlledSaved === undefined) {
      setInternalSaved(next);
    }
    onSaveToggle?.(next);
    triggerLocalToast(next ? 'Saved to Watch Later' : 'Removed from Watch Later');
  };

  const handleMoreItemClick = (id: string, label: string) => {
    setOpenMenu(null);
    if (onMoreAction) {
      onMoreAction(id);
    } else {
      triggerLocalToast(`${label} selected`);
    }
  };

  const bellIcon =
    notification === 'all' ? (
      <BellRing className="w-[18px] h-[18px]" strokeWidth={1.85} />
    ) : notification === 'none' || notification === 'unsubscribed' ? (
      <BellOff className="w-[18px] h-[18px]" strokeWidth={1.85} />
    ) : (
      <Bell className="w-[18px] h-[18px]" strokeWidth={1.85} />
    );

  const notificationOptions: { id: NotificationLevel; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All', icon: <BellRing className="w-4 h-4" /> },
    { id: 'personalized', label: 'Personalized', icon: <Bell className="w-4 h-4" /> },
    { id: 'none', label: 'None', icon: <BellOff className="w-4 h-4" /> },
    { id: 'unsubscribed', label: 'Unsubscribe', icon: <UserMinus className="w-4 h-4" /> }
  ];

  const baseSurface =
    'bg-[#272727] hover:bg-[#3F3F3F] text-white transition-all duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ea6ff] cursor-pointer';

  return (
    <>
      <div
        role="toolbar"
        aria-label="Video action buttons"
        className={`flex items-center gap-[10px] sm:gap-[12px] overflow-x-auto no-scrollbar py-1 ${className}`}
      >
        {/* 1. Bell + Dropdown Pill */}
        <div
          ref={bellTriggerRef}
          className="inline-flex items-center h-9 sm:h-10 rounded-full bg-[#272727] shrink-0 overflow-hidden"
        >
          <button
            type="button"
            onClick={handleBellIconClick}
            aria-label={`Notifications: ${notification}. Click to toggle`}
            aria-pressed={notification === 'all' || notification === 'personalized'}
            title={`Notifications: ${notification}`}
            className="h-full pl-3.5 pr-1.5 inline-flex items-center justify-center text-white hover:bg-[#3F3F3F] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3ea6ff]"
          >
            {bellIcon}
          </button>
          <button
            type="button"
            onClick={() => toggleMenu('bell')}
            aria-label="Notification preferences"
            aria-haspopup="menu"
            aria-expanded={openMenu === 'bell'}
            className="h-full pl-1 pr-3 inline-flex items-center justify-center text-white hover:bg-[#3F3F3F] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3ea6ff]"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-150 ${
                openMenu === 'bell' ? 'rotate-180' : ''
              }`}
              strokeWidth={1.85}
            />
          </button>
        </div>

        {/* 2. Segmented Like / Dislike Pill */}
        <div
          role="group"
          aria-label="Like or dislike"
          className="inline-flex items-center h-9 sm:h-10 rounded-full bg-[#272727] shrink-0 overflow-hidden"
        >
          <button
            type="button"
            onClick={handleLikeClick}
            aria-label={`Like (${likeCount})`}
            aria-pressed={vote === 'like'}
            className="h-full pl-3.5 pr-3 inline-flex items-center gap-2 text-sm font-medium text-white hover:bg-[#3F3F3F] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3ea6ff]"
          >
            <ThumbsUp
              className={`w-[18px] h-[18px] ${vote === 'like' ? 'fill-white text-white' : ''}`}
              strokeWidth={1.85}
            />
            <span className="tabular-nums leading-none">{formatLikeCount(likeCount)}</span>
          </button>

          <span className="w-px h-5 bg-white/15 shrink-0" aria-hidden="true" />

          <button
            type="button"
            onClick={handleDislikeClick}
            aria-label="Dislike"
            aria-pressed={vote === 'dislike'}
            className="h-full pl-3 pr-3.5 inline-flex items-center justify-center text-white hover:bg-[#3F3F3F] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3ea6ff]"
          >
            <ThumbsDown
              className={`w-[18px] h-[18px] ${vote === 'dislike' ? 'fill-white text-white' : ''}`}
              strokeWidth={1.85}
            />
          </button>
        </div>

        {/* 3. Share Button */}
        <button
          type="button"
          onClick={handleShareClick}
          aria-label="Share"
          title="Share"
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full inline-flex items-center justify-center shrink-0 ${baseSurface}`}
        >
          <ForwardShareIcon className="w-[18px] h-[18px]" />
        </button>

        {/* 4. AI Sparkle Button */}
        <button
          type="button"
          onClick={handleAiButtonClick}
          aria-label="AI summary and actions"
          title="AI insights"
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full inline-flex items-center justify-center shrink-0 ${baseSurface}`}
        >
          <FourPointSparkleIcon className="w-[18px] h-[18px]" />
        </button>

        {/* 5. Save / Bookmark Button */}
        <button
          type="button"
          onClick={handleSaveClick}
          aria-label={isSaved ? 'Remove from saved' : 'Save'}
          aria-pressed={isSaved}
          title={isSaved ? 'Saved' : 'Save'}
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full inline-flex items-center justify-center shrink-0 ${baseSurface}`}
        >
          <Bookmark
            className={`w-[18px] h-[18px] ${isSaved ? 'fill-white text-white' : ''}`}
            strokeWidth={1.85}
          />
        </button>

        {/* 6. Overflow (...) Button */}
        <button
          ref={moreTriggerRef}
          type="button"
          onClick={() => toggleMenu('more')}
          aria-label="More actions"
          aria-haspopup="menu"
          aria-expanded={openMenu === 'more'}
          title="More actions"
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full inline-flex items-center justify-center shrink-0 ${baseSurface}`}
        >
          <MoreHorizontal className="w-[18px] h-[18px]" strokeWidth={2} />
        </button>
      </div>

      {/* Portal Dropdown Menus (avoids clipping inside overflow-x-auto mobile bar) */}
      {openMenu &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuPortalRef}
            role="menu"
            style={{
              top: `${menuCoords.top}px`,
              left: `${menuCoords.left}px`,
              transform: menuCoords.alignRight ? 'translateX(-100%)' : 'none'
            }}
            className="fixed z-[160] min-w-[192px] py-1.5 rounded-[14px] bg-[#212121] border border-white/10 shadow-2xl text-white animate-popover-in"
          >
            {openMenu === 'bell' &&
              notificationOptions.map((opt) => {
                const isActive = notification === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="menuitem"
                    onClick={() => setNotificationLevel(opt.id)}
                    className={`w-full px-3.5 py-2.5 text-left text-xs sm:text-sm inline-flex items-center gap-3 transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-[#3F3F3F] font-semibold text-white'
                        : 'text-[#f1f1f1] hover:bg-[#3F3F3F]/80'
                    } ${opt.id === 'unsubscribed' ? 'border-t border-white/10 mt-1 pt-2.5 text-[#ff8a8a]' : ''}`}
                  >
                    <span className="shrink-0">{opt.icon}</span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}

            {openMenu === 'more' &&
              moreMenuItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => handleMoreItemClick(item.id, item.label)}
                  className={`w-full px-3.5 py-2.5 text-left text-xs sm:text-sm inline-flex items-center gap-3 hover:bg-[#3F3F3F] transition-colors duration-150 cursor-pointer ${
                    item.danger ? 'text-[#ff8a8a]' : 'text-[#f1f1f1]'
                  }`}
                >
                  {item.icon && <span className="shrink-0">{item.icon}</span>}
                  <span>{item.label}</span>
                </button>
              ))}
          </div>,
          document.body
        )}

      {/* Standalone Toast Feedback */}
      {showToast &&
        toast &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[170] px-4 py-2 rounded-full bg-[#272727] border border-white/10 text-white text-xs font-medium shadow-2xl pointer-events-none animate-fade-in">
            {toast}
          </div>,
          document.body
        )}
    </>
  );
};

export default ActionButtonsBar;
