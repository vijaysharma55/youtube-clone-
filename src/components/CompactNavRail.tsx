import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Clapperboard,
  Disc3,
  FlaskConical,
  Gamepad2,
  Headphones,
  Home,
  LayoutGrid,
  Library,
  Menu,
  MoreHorizontal,
  Podcast,
  Radio,
  Smile,
  User
} from 'lucide-react';

export interface RailNavItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export interface MorePopoverItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface CompactNavRailProps {
  /** Currently active rail destination id */
  activeId?: string;
  /** Optional custom rail items (defaults to Home, Shorts, Profile, Library) */
  railItems?: RailNavItem[];
  /** Optional custom items for the "More" popover */
  moreItems?: MorePopoverItem[];
  /** Optional title for the overflow popover */
  moreTitle?: string;
  /** Show top hamburger button */
  showHamburger?: boolean;
  /** Extra classes for the rail container */
  className?: string;
  /** Callbacks */
  onToggleMenu?: () => void;
  onSelectRailItem?: (id: string) => void;
  onSelectMoreItem?: (id: string) => void;
}

/** Clean Shorts-style vertical play badge SVG */
const ShortsOutlineIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M16.5 4.2 8.2 9a2.3 2.3 0 0 0 0 4l1.1.6-1.1.6a2.3 2.3 0 0 0 0 4l8.3 4.8a2.3 2.3 0 0 0 2.3-4l-1.1-.6 1.1-.6a2.3 2.3 0 0 0 0-4l-1.1-.6 1.1-.6a2.3 2.3 0 0 0-2.3-4Z" />
    <path d="m10.5 9.8 4 2.2-4 2.2V9.8Z" fill="currentColor" stroke="none" />
  </svg>
);

/** Generic Upgrade/Pass colored play-badge icon */
const UpgradePassBadgeIcon: React.FC = () => (
  <span className="w-5 h-5 rounded-md bg-gradient-to-br from-[#ff3b5c] to-[#d92647] inline-flex items-center justify-center shrink-0">
    <svg viewBox="0 0 24 24" className="w-3 h-3 fill-white" aria-hidden="true">
      <path d="M8 6.5v11l9-5.5-9-5.5Z" />
    </svg>
  </span>
);

const DEFAULT_RAIL_ITEMS: RailNavItem[] = [
  { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" strokeWidth={1.85} /> },
  { id: 'shorts', label: 'Shorts', icon: <ShortsOutlineIcon className="w-5 h-5" /> },
  { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" strokeWidth={1.85} /> },
  { id: 'library', label: 'Library', icon: <Library className="w-5 h-5" strokeWidth={1.85} /> }
];

export const DEFAULT_MORE_POPOVER_ITEMS: MorePopoverItem[] = [
  { id: 'upgrade-pass', label: 'Upgrade Pass', icon: <UpgradePassBadgeIcon /> },
  {
    id: 'music-app',
    label: 'Music App',
    icon: (
      <span className="w-5 h-5 rounded-full bg-[#e1002d] inline-flex items-center justify-center shrink-0">
        <Disc3 className="w-3.5 h-3.5 text-white" strokeWidth={2} />
      </span>
    )
  },
  {
    id: 'kids-app',
    label: 'Kids App',
    icon: (
      <span className="w-5 h-5 rounded-md bg-[#ff4d4d] inline-flex items-center justify-center shrink-0">
        <Smile className="w-3.5 h-3.5 text-white" strokeWidth={2} />
      </span>
    )
  },
  {
    id: 'labs',
    label: 'Labs / Experiments',
    icon: <FlaskConical className="w-5 h-5 text-[#aaaaaa]" strokeWidth={1.85} />
  },
  {
    id: 'movies',
    label: 'Movies & Shows',
    icon: <Clapperboard className="w-5 h-5 text-[#aaaaaa]" strokeWidth={1.85} />
  },
  {
    id: 'audio',
    label: 'Audio / Music',
    icon: <Headphones className="w-5 h-5 text-[#aaaaaa]" strokeWidth={1.85} />
  },
  {
    id: 'live',
    label: 'Live',
    icon: <Radio className="w-5 h-5 text-[#aaaaaa]" strokeWidth={1.85} />
  },
  {
    id: 'gaming',
    label: 'Gaming',
    icon: <Gamepad2 className="w-5 h-5 text-[#aaaaaa]" strokeWidth={1.85} />
  },
  {
    id: 'podcasts',
    label: 'Podcasts',
    icon: <Podcast className="w-5 h-5 text-[#aaaaaa]" strokeWidth={1.85} />
  },
  {
    id: 'mini-games',
    label: 'Mini Games',
    icon: <LayoutGrid className="w-5 h-5 text-[#aaaaaa]" strokeWidth={1.85} />
  },
  {
    id: 'memberships',
    label: 'Memberships',
    icon: <Award className="w-5 h-5 text-[#aaaaaa]" strokeWidth={1.85} />
  }
];

export const CompactNavRail: React.FC<CompactNavRailProps> = ({
  activeId = 'home',
  railItems = DEFAULT_RAIL_ITEMS,
  moreItems = DEFAULT_MORE_POPOVER_ITEMS,
  moreTitle = 'More',
  showHamburger = true,
  className = '',
  onToggleMenu,
  onSelectRailItem,
  onSelectMoreItem
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [selectedMoreId, setSelectedMoreId] = useState<string | null>(null);
  const [popoverCoords, setPopoverCoords] = useState({ top: 16, left: 80 });

  const moreBtnRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const updatePopoverPosition = useCallback(() => {
    const anchor = moreBtnRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const estimatedHeight = Math.min(390, moreItems.length * 42 + 56);
    const maxTop = Math.max(12, window.innerHeight - estimatedHeight - 16);
    const top = Math.min(maxTop, Math.max(12, rect.top - estimatedHeight + 44));
    const left = Math.min(window.innerWidth - 252, rect.right + 12);
    setPopoverCoords({ top, left });
  }, [moreItems.length]);

  const handleToggleMore = () => {
    if (moreOpen) {
      setMoreOpen(false);
      return;
    }
    updatePopoverPosition();
    setMoreOpen(true);
  };

  useEffect(() => {
    if (!moreOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        moreBtnRef.current?.contains(target)
      ) {
        return;
      }
      setMoreOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', updatePopoverPosition);
    window.addEventListener('scroll', updatePopoverPosition, true);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', updatePopoverPosition);
      window.removeEventListener('scroll', updatePopoverPosition, true);
    };
  }, [moreOpen, updatePopoverPosition]);

  return (
    <>
      <nav
        aria-label="Compact navigation rail"
        className={`w-[72px] shrink-0 bg-[#0F0F0F] flex flex-col items-center py-3 gap-1.5 select-none ${className}`}
      >
        {showHamburger && (
          <button
            type="button"
            onClick={onToggleMenu}
            aria-label="Toggle navigation menu"
            className="w-10 h-10 mb-2 rounded-full flex items-center justify-center text-white hover:bg-[#3F3F3F] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3ea6ff]"
          >
            <Menu className="w-5 h-5" strokeWidth={1.85} />
          </button>
        )}

        {railItems.map((item) => {
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectRailItem?.(item.id)}
              aria-label={item.label}
              aria-pressed={isActive}
              className={`w-16 py-2.5 px-1 rounded-lg flex flex-col items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3ea6ff] ${
                isActive
                  ? 'bg-[#272727] text-white'
                  : 'text-[#AAAAAA] hover:text-white hover:bg-[#3F3F3F]/60'
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              <span className="text-[10px] font-medium leading-none truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}

        {/* Circular Overflow (...) Trigger */}
        <div className="pt-2">
          <button
            ref={moreBtnRef}
            type="button"
            onClick={handleToggleMore}
            aria-label={moreTitle}
            aria-haspopup="menu"
            aria-expanded={moreOpen}
            title={moreTitle}
            className={`w-10 h-10 rounded-full flex items-center justify-center text-white transition-all duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3ea6ff] ${
              moreOpen ? 'bg-[#3F3F3F]' : 'bg-[#272727] hover:bg-[#3F3F3F]'
            }`}
          >
            <MoreHorizontal className="w-5 h-5" strokeWidth={2} />
          </button>
        </div>
      </nav>

      {moreOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="menu"
            aria-label={moreTitle}
            style={{ top: `${popoverCoords.top}px`, left: `${popoverCoords.left}px` }}
            className="fixed z-[160] w-[240px] bg-[#212121] border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-popover-in"
          >
            <div className="px-4 py-3 border-b border-white/10">
              <h2 className="text-sm font-semibold text-white">{moreTitle}</h2>
            </div>

            <div className="max-h-[340px] overflow-y-auto p-1.5 space-y-0.5">
              {moreItems.map((item) => {
                const isSelected = selectedMoreId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setSelectedMoreId(item.id);
                      setMoreOpen(false);
                      onSelectMoreItem?.(item.id);
                    }}
                    className={`w-full px-3 py-2.5 rounded-lg text-left text-sm flex items-center gap-3.5 transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-[#3F3F3F] text-white font-medium'
                        : 'text-white hover:bg-[#3F3F3F]'
                    }`}
                  >
                    <span className="shrink-0 flex items-center justify-center">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default CompactNavRail;
