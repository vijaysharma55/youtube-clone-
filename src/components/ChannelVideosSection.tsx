import React, { useMemo, useState } from 'react';
import { Upload, Video as VideoIcon } from 'lucide-react';
import { Video } from '../data/mockData';
import { VideoCard } from './VideoCard';
import type { CardMenuActionId } from './CardContextMenu';

export type ChannelVideoSort = 'latest' | 'popular' | 'oldest';

export interface ChannelVideoRecord extends Video {
  /** Optional epoch timestamp used when sorting Latest / Oldest */
  publishedAtMs?: number;
}

export interface ChannelVideosSectionProps {
  /** Video items to display in the grid */
  videos?: ChannelVideoRecord[];
  /** Controlled active sort chip */
  activeSort?: ChannelVideoSort;
  /** Initial sort chip when uncontrolled */
  initialSort?: ChannelVideoSort;
  /** Number of grid columns on desktop (defaults to 3) */
  columns?: 2 | 3 | 4;
  /** IDs currently saved to Watch Later */
  watchLaterIds?: string[];
  /** Extra container classes */
  className?: string;
  /** Callbacks */
  onSortChange?: (sort: ChannelVideoSort) => void;
  onSelectVideo?: (video: ChannelVideoRecord) => void;
  onToggleWatchLater?: (video: ChannelVideoRecord) => void;
  onMenuAction?: (actionId: CardMenuActionId, video: ChannelVideoRecord) => void;
  onOpenUpload?: () => void;
}

const SORT_CHIPS: { id: ChannelVideoSort; label: string }[] = [
  { id: 'latest', label: 'Latest' },
  { id: 'popular', label: 'Popular' },
  { id: 'oldest', label: 'Oldest' }
];

const estimateAgeRank = (uploadedAt: string): number => {
  const s = uploadedAt.toLowerCase();
  const num = parseInt(s, 10) || 1;
  if (s.includes('just') || s.includes('min') || s.includes('hour')) return num;
  if (s.includes('day')) return num * 24;
  if (s.includes('week')) return num * 24 * 7;
  if (s.includes('month')) return num * 24 * 30;
  if (s.includes('year')) return num * 24 * 365;
  return 1000;
};

export const ChannelVideosSection: React.FC<ChannelVideosSectionProps> = ({
  videos = [],
  activeSort: controlledSort,
  initialSort = 'latest',
  columns = 3,
  watchLaterIds = [],
  className = '',
  onSortChange,
  onSelectVideo,
  onToggleWatchLater,
  onMenuAction,
  onOpenUpload
}) => {
  const [internalSort, setInternalSort] = useState<ChannelVideoSort>(initialSort);
  const currentSort = controlledSort ?? internalSort;

  const sortedVideos = useMemo(() => {
    const list = [...videos];
    if (currentSort === 'popular') {
      return list.sort((a, b) => (b.views || 0) - (a.views || 0));
    }
    if (currentSort === 'oldest') {
      return list.sort((a, b) => {
        if (a.publishedAtMs !== undefined && b.publishedAtMs !== undefined) {
          return a.publishedAtMs - b.publishedAtMs;
        }
        return estimateAgeRank(b.uploadedAt) - estimateAgeRank(a.uploadedAt);
      });
    }
    // latest
    return list.sort((a, b) => {
      if (a.publishedAtMs !== undefined && b.publishedAtMs !== undefined) {
        return b.publishedAtMs - a.publishedAtMs;
      }
      return estimateAgeRank(a.uploadedAt) - estimateAgeRank(b.uploadedAt);
    });
  }, [videos, currentSort]);

  const handleChipClick = (sortId: ChannelVideoSort) => {
    if (controlledSort === undefined) {
      setInternalSort(sortId);
    }
    onSortChange?.(sortId);
  };

  const gridColsClass =
    columns === 4
      ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
      : columns === 3
        ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        : 'grid-cols-1 md:grid-cols-2';

  return (
    <section
      aria-label="Channel videos"
      className={`w-full bg-[#0F0F0F] text-white space-y-5 ${className}`}
    >
      {/* Filter Chip Bar */}
      <div
        role="tablist"
        aria-label="Sort channel videos"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar"
      >
        {SORT_CHIPS.map((chip) => {
          const isActive = currentSort === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-pressed={isActive}
              onClick={() => handleChipClick(chip.id)}
              className={`h-8 px-3 rounded-lg text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3ea6ff] ${
                isActive
                  ? 'bg-[#FFFFFF] text-[#0F0F0F]'
                  : 'bg-[#272727] text-white hover:bg-[#3F3F3F]'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Responsive Video Grid */}
      {sortedVideos.length === 0 ? (
        <div className="py-16 px-6 flex flex-col items-center justify-center text-center rounded-xl bg-[#161616] border border-[#272727] space-y-3">
          <div className="w-14 h-14 rounded-full bg-[#272727] flex items-center justify-center text-[#aaaaaa]">
            <VideoIcon className="w-7 h-7" />
          </div>
          <h3 className="text-base font-medium text-white">No videos uploaded yet</h3>
          <p className="text-xs text-[#aaaaaa] max-w-sm">
            Upload a video to populate this channel&apos;s feed.
          </p>
          {onOpenUpload && (
            <button
              type="button"
              onClick={onOpenUpload}
              className="mt-2 h-10 px-5 rounded-full bg-[#ff0033] hover:bg-[#e1002d] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Video</span>
            </button>
          )}
        </div>
      ) : (
        <div className={`grid ${gridColsClass} gap-x-4 gap-y-8`}>
          {sortedVideos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              variant="channel"
              isWatchLater={watchLaterIds.includes(video.id)}
              onSelectVideo={(v) => onSelectVideo?.(v)}
              onToggleWatchLater={(v) => onToggleWatchLater?.(v)}
              onMenuAction={(actionId, v) => onMenuAction?.(actionId, v)}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default ChannelVideosSection;
