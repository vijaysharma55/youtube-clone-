import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  BellOff,
  BellRing,
  ChevronDown,
  ExternalLink,
  Link2,
  PlaySquare,
  Search,
  UserMinus,
  Users,
  X
} from 'lucide-react';
import type { NotificationLevel } from './ActionButtonsBar';

export interface ProfileTabItem {
  id: string;
  label: string;
}

export interface ProfileLinkItem {
  label: string;
  url: string;
}

export interface ChannelProfileHeaderProps {
  /** Display channel title (never copied from external channels) */
  title?: string;
  /** Channel handle */
  handle?: string;
  /** Follower / subscriber count label */
  subscribersCount?: string;
  /** Video count label */
  videosCount?: string;
  /** Combined fallback stats string if subscribersCount/videosCount not provided */
  stats?: string;
  /** Short bio text */
  bio?: string;
  /** Primary inline link domain label */
  linkLabel?: string;
  /** Primary inline link href */
  linkHref?: string;
  /** Additional links shown inside the links popover */
  extraLinks?: ProfileLinkItem[];
  /** Optional channel banner image URL */
  bannerSrc?: string;
  /** Show top wide rounded channel banner */
  showBanner?: boolean;
  /** Optional avatar image URL; falls back to crisp circular monogram */
  avatarSrc?: string;
  /** Tabs list */
  tabs?: ProfileTabItem[];
  /** Controlled active tab */
  activeTab?: string;
  /** Initial notification state */
  initialNotification?: NotificationLevel;
  /** Controlled community button active state */
  communityActive?: boolean;
  /** Extra wrapper classes */
  className?: string;
  /** Callbacks */
  onTabChange?: (tabId: string) => void;
  onNotificationChange?: (level: NotificationLevel) => void;
  onCommunityClick?: (active: boolean) => void;
  onSearchSubmit?: (query: string) => void;
  onLinkClick?: () => void;
}

const DEFAULT_TABS: ProfileTabItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'videos', label: 'Videos' },
  { id: 'shorts', label: 'Shorts' },
  { id: 'courses', label: 'Courses' },
  { id: 'playlists', label: 'Playlists' },
  { id: 'posts', label: 'Posts' }
];

export const ChannelProfileHeader: React.FC<ChannelProfileHeaderProps> = ({
  title = 'Creator Studio',
  handle = '@creator_handle',
  subscribersCount = '12.4K',
  videosCount = '84',
  stats,
  bio = 'Software engineering, modern UI architecture, and real-world creative builds.',
  linkLabel = 'example.com',
  linkHref = 'https://example.com',
  extraLinks = [
    { label: 'example.com', url: 'https://example.com' },
    { label: 'docs.example.org', url: 'https://example.org' }
  ],
  bannerSrc,
  showBanner = true,
  avatarSrc,
  tabs = DEFAULT_TABS,
  activeTab: controlledTab,
  initialNotification = 'all',
  communityActive: controlledCommunity,
  className = '',
  onTabChange,
  onNotificationChange,
  onCommunityClick,
  onSearchSubmit,
  onLinkClick
}) => {
  const [internalTab, setInternalTab] = useState<string>('videos');
  const [notification, setNotification] = useState<NotificationLevel>(initialNotification);
  const [internalCommunity, setInternalCommunity] = useState(false);
  const [bioExpanded, setBioExpanded] = useState(false);
  const [subMenuOpen, setSubMenuOpen] = useState(false);
  const [linkMenuOpen, setLinkMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [menuCoords, setMenuCoords] = useState({ top: 0, left: 0 });
  const [linkCoords, setLinkCoords] = useState({ top: 0, left: 0 });

  const subTriggerRef = useRef<HTMLButtonElement>(null);
  const subMenuRef = useRef<HTMLDivElement>(null);
  const linkTriggerRef = useRef<HTMLButtonElement>(null);
  const linkMenuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentTab = controlledTab ?? internalTab;
  const isCommunityActive = controlledCommunity ?? internalCommunity;

  const positionDropdown = useCallback(
    (anchor: HTMLElement | null, setter: (coords: { top: number; left: number }) => void) => {
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const left = Math.min(window.innerWidth - 220, Math.max(12, rect.left));
      setter({ top: rect.bottom + 8, left });
    },
    []
  );

  useEffect(() => {
    if (!subMenuOpen && !linkMenuOpen) return;

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        subMenuOpen &&
        !subMenuRef.current?.contains(target) &&
        !subTriggerRef.current?.contains(target)
      ) {
        setSubMenuOpen(false);
      }
      if (
        linkMenuOpen &&
        !linkMenuRef.current?.contains(target) &&
        !linkTriggerRef.current?.contains(target)
      ) {
        setLinkMenuOpen(false);
      }
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSubMenuOpen(false);
        setLinkMenuOpen(false);
      }
    };

    const handleReposition = () => {
      if (subMenuOpen) positionDropdown(subTriggerRef.current, setMenuCoords);
      if (linkMenuOpen) positionDropdown(linkTriggerRef.current, setLinkCoords);
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [subMenuOpen, linkMenuOpen, positionDropdown]);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const handleSelectNotification = (level: NotificationLevel) => {
    setNotification(level);
    setSubMenuOpen(false);
    onNotificationChange?.(level);
  };

  const handleSelectTab = (tabId: string) => {
    if (controlledTab === undefined) {
      setInternalTab(tabId);
    }
    onTabChange?.(tabId);
  };

  const handleToggleCommunity = () => {
    const next = !isCommunityActive;
    if (controlledCommunity === undefined) {
      setInternalCommunity(next);
    }
    onCommunityClick?.(next);
  };

  const notificationOptions: { id: NotificationLevel; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All', icon: <BellRing className="w-4 h-4" /> },
    { id: 'personalized', label: 'Personalized', icon: <Bell className="w-4 h-4" /> },
    { id: 'none', label: 'None', icon: <BellOff className="w-4 h-4" /> },
    { id: 'unsubscribed', label: 'Unsubscribe', icon: <UserMinus className="w-4 h-4" /> }
  ];

  const bellIcon =
    notification === 'all' ? (
      <BellRing className="w-[18px] h-[18px]" strokeWidth={1.85} />
    ) : notification === 'none' || notification === 'unsubscribed' ? (
      <BellOff className="w-[18px] h-[18px]" strokeWidth={1.85} />
    ) : (
      <Bell className="w-[18px] h-[18px]" strokeWidth={1.85} />
    );

  const initials = title
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <section
      aria-label="Channel header"
      className={`w-full bg-[#0F0F0F] text-white ${className}`}
    >
      {/* 1. Wide Rounded Channel Banner */}
      {showBanner && (
        <div className="relative w-full h-[128px] sm:h-[172px] md:h-[204px] rounded-2xl overflow-hidden bg-[#141414] border border-white/10 mb-5">
          {bannerSrc ? (
            <img
              src={bannerSrc}
              alt={`${title} banner`}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="relative w-full h-full bg-gradient-to-r from-[#0d0d0d] via-[#171612] to-[#0d0d0d] flex items-center justify-between px-6 sm:px-14 overflow-hidden">
              {/* Subtle circuit grid SVG backdrop */}
              <svg
                className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
                viewBox="0 0 1200 220"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <path
                  d="M0 40 H260 L300 80 H520 M1200 175 H910 L865 130 H660 M80 185 H210 L245 150 H390 M1120 35 H970 L930 75 H760"
                  fill="none"
                  stroke="#eab308"
                  strokeWidth="1.2"
                />
                <circle cx="520" cy="80" r="3" fill="#eab308" />
                <circle cx="660" cy="130" r="3" fill="#eab308" />
                <circle cx="390" cy="150" r="3" fill="#eab308" />
                <circle cx="760" cy="75" r="3" fill="#eab308" />
              </svg>

              {/* Left generic emblem */}
              <div className="relative z-10 hidden sm:flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#eab308]/10 border border-[#eab308]/30 flex items-center justify-center">
                  <span className="text-xl font-bold text-[#eab308]">{initials}</span>
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#eab308]">
                    WeTube Creator
                  </div>
                  <div className="text-sm text-[#AAAAAA]">Studio Showcase Channel</div>
                </div>
              </div>

              {/* Center / Right banner headline */}
              <div className="relative z-10 mx-auto sm:mx-0 text-center sm:text-right space-y-2">
                <div className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                  CREATE <span className="text-[#eab308]">STUDIO</span>
                </div>
                <div className="text-[10px] sm:text-xs font-semibold tracking-[0.28em] text-[#cccccc] uppercase">
                  Build · Design · Share
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Channel Avatar + Identity Stack */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 pb-4">
        {/* Large Circular Avatar (160px desktop like YouTube) */}
        <div className="w-24 h-24 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-full bg-black border border-white/10 shrink-0 overflow-hidden flex items-center justify-center">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="text-3xl sm:text-5xl font-bold tracking-tight text-white select-none">
              {initials}
            </span>
          )}
        </div>

        {/* Right Info & Action Pills */}
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="text-2xl sm:text-[36px] font-bold tracking-tight text-white leading-tight">
            {title}
          </h1>

          {/* Handle · Subscribers icon + count · Videos icon + count */}
          {stats ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-[#AAAAAA]">
              <span className="font-medium text-white">{handle}</span>
              <span aria-hidden="true">·</span>
              <span>{stats}</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-[#AAAAAA]">
              <span className="font-medium text-white">{handle}</span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Users className="w-3.5 h-3.5 text-[#AAAAAA]" aria-hidden="true" />
                <span>{subscribersCount}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <PlaySquare className="w-3.5 h-3.5 text-[#AAAAAA]" aria-hidden="true" />
                <span>{videosCount}</span>
              </span>
            </div>
          )}

          {/* One-line Bio + ...more */}
          <div className="text-[14px] text-[#AAAAAA] max-w-2xl">
            <span className={bioExpanded ? '' : 'line-clamp-1 inline'}>{bio} </span>
            <button
              type="button"
              onClick={() => setBioExpanded((prev) => !prev)}
              aria-expanded={bioExpanded}
              className="text-white font-semibold hover:underline cursor-pointer"
            >
              {bioExpanded ? 'less' : '...more'}
            </button>
          </div>

          {/* Inline Link Row (chain icon + blue URL + white "and 1 more link") */}
          <div className="flex flex-wrap items-center gap-1.5 text-[14px]">
            <Link2 className="w-4 h-4 text-[#AAAAAA] shrink-0" aria-hidden="true" />
            <a
              href={linkHref}
              target="_blank"
              rel="noreferrer"
              className="text-[#3ea6ff] hover:underline font-medium"
            >
              {linkLabel}
            </a>
            {extraLinks.length > 1 && (
              <button
                ref={linkTriggerRef}
                type="button"
                onClick={() => {
                  if (onLinkClick) {
                    onLinkClick();
                  } else {
                    positionDropdown(linkTriggerRef.current, setLinkCoords);
                    setLinkMenuOpen((prev) => !prev);
                  }
                }}
                aria-expanded={linkMenuOpen}
                aria-haspopup="menu"
                className="text-white font-semibold hover:underline cursor-pointer"
              >
                and {extraLinks.length - 1} more link{extraLinks.length - 1 > 1 ? 's' : ''}
              </button>
            )}
          </div>

          {/* Action Pills: Subscribed + Community */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1.5">
            <button
              ref={subTriggerRef}
              type="button"
              onClick={() => {
                positionDropdown(subTriggerRef.current, setMenuCoords);
                setSubMenuOpen((prev) => !prev);
              }}
              aria-expanded={subMenuOpen}
              aria-haspopup="menu"
              aria-label="Subscription and notification settings"
              className="h-9 px-4 rounded-full bg-[#272727] hover:bg-[#3F3F3F] text-white text-[14px] font-medium inline-flex items-center gap-2 transition-all duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3ea6ff]"
            >
              {bellIcon}
              <span>{notification === 'unsubscribed' ? 'Subscribe' : 'Subscribed'}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  subMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={handleToggleCommunity}
              aria-pressed={isCommunityActive}
              className={`h-9 px-4 rounded-full text-[14px] font-medium inline-flex items-center gap-2 transition-all duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3ea6ff] ${
                isCommunityActive
                  ? 'bg-white text-[#0F0F0F]'
                  : 'bg-[#272727] hover:bg-[#3F3F3F] text-white'
              }`}
            >
              <Users className="w-[18px] h-[18px]" strokeWidth={1.85} />
              <span>Community</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Horizontal Underline Tab Bar + Trailing Search right next to tabs */}
      <div className="border-b border-white/15">
        <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar">
          <div role="tablist" aria-label="Profile sections" className="flex items-center gap-4 sm:gap-6">
            {tabs.map((tab) => {
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-pressed={isActive}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`relative py-3 text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-white border-white'
                      : 'text-[#AAAAAA] border-transparent hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search Icon Button directly following Posts tab (YouTube style) */}
          <div className="flex items-center shrink-0">
            {searchOpen ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSearchSubmit?.(searchText);
                }}
                className="flex items-center border-b border-white/60 pb-1"
              >
                <Search className="w-4 h-4 text-[#AAAAAA] mr-2 shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchText}
                  onChange={(e) => {
                    setSearchText(e.target.value);
                    onSearchSubmit?.(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setSearchText('');
                      onSearchSubmit?.('');
                      setSearchOpen(false);
                    }
                  }}
                  placeholder="Search"
                  className="w-32 sm:w-44 bg-transparent text-sm text-white outline-none placeholder:text-[#AAAAAA]"
                />
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => {
                    setSearchText('');
                    onSearchSubmit?.('');
                    setSearchOpen(false);
                  }}
                  className="text-[#AAAAAA] hover:text-white ml-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search channel content"
                aria-expanded={searchOpen}
                className="w-9 h-9 rounded-full hover:bg-[#272727] text-[#AAAAAA] hover:text-white flex items-center justify-center transition-all duration-150 active:scale-[0.97] cursor-pointer"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Subscribed Bell Dropdown Portal */}
      {subMenuOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={subMenuRef}
            role="menu"
            style={{ top: `${menuCoords.top}px`, left: `${menuCoords.left}px` }}
            className="fixed z-[160] min-w-[196px] p-1.5 rounded-xl bg-[#212121] border border-white/10 shadow-2xl animate-popover-in"
          >
            {notificationOptions.map((opt) => {
              const isSelected = notification === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelectNotification(opt.id)}
                  className={`w-full px-3 py-2 rounded-lg text-left text-sm flex items-center gap-3 transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#3F3F3F] text-white font-medium'
                      : 'text-white hover:bg-[#3F3F3F]'
                  } ${opt.id === 'unsubscribed' ? 'border-t border-white/10 mt-1 pt-2.5 text-[#ff8a8a]' : ''}`}
                >
                  <span className="shrink-0">{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>,
          document.body
        )}

      {/* Links Popover Portal */}
      {linkMenuOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={linkMenuRef}
            role="menu"
            style={{ top: `${linkCoords.top}px`, left: `${linkCoords.left}px` }}
            className="fixed z-[160] min-w-[220px] p-1.5 rounded-xl bg-[#212121] border border-white/10 shadow-2xl animate-popover-in"
          >
            <div className="px-3 py-1.5 text-[11px] font-medium text-[#AAAAAA]">Links</div>
            {extraLinks.map((lnk) => (
              <a
                key={lnk.label}
                href={lnk.url}
                target="_blank"
                rel="noreferrer"
                onClick={() => setLinkMenuOpen(false)}
                className="w-full px-3 py-2 rounded-lg text-sm text-white hover:bg-[#3F3F3F] flex items-center justify-between gap-3 transition-colors"
              >
                <span>{lnk.label}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#AAAAAA]" />
              </a>
            ))}
          </div>,
          document.body
        )}
    </section>
  );
};

export default ChannelProfileHeader;
