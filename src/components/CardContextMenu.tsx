import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookmarkPlus,
  Clock,
  Download,
  ListPlus,
  MoreVertical,
  Share2
} from 'lucide-react';

export type CardMenuActionId =
  | 'queue'
  | 'watch-later'
  | 'playlist'
  | 'download'
  | 'share'
  | string;

export interface CardContextMenuItem {
  id: CardMenuActionId;
  label: string;
  icon: React.ReactNode;
}

export interface CardContextMenuProps {
  /** Whether item is currently saved to Watch Later */
  isWatchLater?: boolean;
  /** Optional custom menu rows */
  items?: CardContextMenuItem[];
  /** Button size classes */
  triggerClassName?: string;
  /** Icon size classes */
  iconClassName?: string;
  /** Popover container extra classes */
  menuClassName?: string;
  /** Accessible label for the vertical 3-dot trigger */
  ariaLabel?: string;
  /** Callback when any menu item is clicked */
  onAction?: (actionId: CardMenuActionId) => void;
}

export const CardContextMenu: React.FC<CardContextMenuProps> = ({
  isWatchLater = false,
  items,
  triggerClassName = '',
  iconClassName = 'w-4 h-4',
  menuClassName = 'bg-[#212121]',
  ariaLabel = 'More options',
  onAction
}) => {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const resolvedItems: CardContextMenuItem[] = items || [
    { id: 'queue', label: 'Add to queue', icon: <ListPlus className="w-4 h-4" strokeWidth={1.85} /> },
    {
      id: 'watch-later',
      label: isWatchLater ? 'Remove from Watch Later' : 'Save to Watch Later',
      icon: <Clock className="w-4 h-4" strokeWidth={1.85} />
    },
    {
      id: 'playlist',
      label: 'Save to playlist',
      icon: <BookmarkPlus className="w-4 h-4" strokeWidth={1.85} />
    },
    { id: 'download', label: 'Download', icon: <Download className="w-4 h-4" strokeWidth={1.85} /> },
    { id: 'share', label: 'Share', icon: <Share2 className="w-4 h-4" strokeWidth={1.85} /> }
  ];

  const updateCoords = useCallback(() => {
    const anchor = triggerRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const menuWidth = 216;
    const menuHeight = resolvedItems.length * 40 + 16;
    const openUp = window.innerHeight - rect.bottom < menuHeight + 12 && rect.top > menuHeight;
    const top = openUp ? Math.max(10, rect.top - menuHeight - 6) : rect.bottom + 6;
    const left = Math.max(12, Math.min(window.innerWidth - menuWidth - 12, rect.right - menuWidth));
    setCoords({ top, left });
  }, [resolvedItems.length]);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (open) {
      setOpen(false);
      return;
    }
    updateCoords();
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', updateCoords);
    window.addEventListener('scroll', updateCoords, true);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', updateCoords);
      window.removeEventListener('scroll', updateCoords, true);
    };
  }, [open, updateCoords]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`w-8 h-8 rounded-full flex items-center justify-center text-white bg-[#272727] hover:bg-[#3F3F3F] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3ea6ff] ${triggerClassName}`}
      >
        <MoreVertical className={iconClassName} />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            onClick={(e) => e.stopPropagation()}
            style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
            className={`fixed z-[165] w-[216px] p-1.5 rounded-xl border border-white/10 shadow-2xl animate-popover-in ${menuClassName}`}
          >
            {resolvedItems.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  onAction?.(item.id);
                }}
                className="w-full px-3 py-2 rounded-lg text-left text-sm text-white hover:bg-[#3F3F3F] flex items-center gap-3 transition-colors duration-150 cursor-pointer"
              >
                <span className="text-[#AAAAAA] shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </div>,
          document.body
        )}
    </>
  );
};

export default CardContextMenu;
