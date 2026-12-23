import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, Clock, ListPlus, Play } from 'lucide-react';
import { Video } from '../data/mockData';
import { CardContextMenu, CardMenuActionId } from './CardContextMenu';

interface VideoCardProps {
  video: Video;
  onSelectVideo: (video: Video) => void;
  onToggleWatchLater?: (video: Video) => void;
  isWatchLater?: boolean;
  /** 'feed' includes channel avatar & hover preview; 'channel' matches Channel Videos Grid card anatomy */
  variant?: 'feed' | 'channel';
  onMenuAction?: (actionId: CardMenuActionId, video: Video) => void;
  onSelectChannel?: (channel: Video['channel']) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  onSelectVideo,
  onToggleWatchLater,
  isWatchLater = false,
  variant = 'feed',
  onMenuAction,
  onSelectChannel
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isChannelHovered, setIsChannelHovered] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [previewProgress, setPreviewProgress] = useState(0);

  // Frames to cycle through during hover mini-preview
  const frames = useMemo(() => {
    return [video.thumbnail, ...(video.previewFrames || [])];
  }, [video.thumbnail, video.previewFrames]);

  // Preload preview images
  useEffect(() => {
    if (video.previewFrames && video.previewFrames.length > 0) {
      video.previewFrames.forEach((src) => {
        const img = new Image();
        img.src = src;
      });
    }
  }, [video.previewFrames]);

  // Handle mini-preview gif-like sequence on hover
  useEffect(() => {
    if (!isHovered || frames.length <= 1) {
      setCurrentFrameIndex(0);
      setPreviewProgress(0);
      return;
    }

    // Advance frame every 700ms
    const frameInterval = setInterval(() => {
      setCurrentFrameIndex((prev) => (prev + 1) % frames.length);
    }, 700);

    // Smooth progress bar update
    const progressInterval = setInterval(() => {
      setPreviewProgress((prev) => {
        if (prev >= 100) return 0;
        return prev + 2.5;
      });
    }, 75);

    return () => {
      clearInterval(frameInterval);
      clearInterval(progressInterval);
    };
  }, [isHovered, frames.length]);

  const formatViews = (views: number) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M views`;
    if (views >= 1000) return `${(views / 1000).toFixed(0)}K views`;
    return `${views} views`;
  };

  const formatCompactViews = (views: number) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
    if (views >= 1000) return `${(views / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    return String(views);
  };

  const handleWatchLaterClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleWatchLater) {
      onToggleWatchLater(video);
    }
    setSavedNotice(isWatchLater ? 'Removed' : 'Saved to Watch Later');
    setTimeout(() => setSavedNotice(null), 1500);
  };

  if (variant === 'channel') {
    return (
      <article
        onClick={() => onSelectVideo(video)}
        className="flex flex-col group cursor-pointer"
      >
        {/* 16:9 Thumbnail Container */}
        <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#181818]">
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200 ease-out"
            referrerPolicy="no-referrer"
            loading="lazy"
          />

          {/* Bottom-right Duration Badge */}
          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[12px] font-medium leading-none tabular-nums">
            {video.duration}
          </span>

          {savedNotice && (
            <div className="absolute inset-x-0 bottom-3 flex justify-center z-20 animate-fade-in pointer-events-none">
              <span className="px-3 py-1 rounded-full bg-[#181818]/95 border border-white/15 text-white text-xs font-medium shadow-lg">
                {savedNotice}
              </span>
            </div>
          )}
        </div>

        {/* Below Thumbnail Row */}
        <div className="mt-2.5 flex justify-between items-start gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <h3
              title={video.title}
              className="text-[15px] sm:text-[16px] font-semibold leading-[1.35] text-white line-clamp-2"
            >
              {video.title}
            </h3>
            <div className="flex items-center gap-1.5 text-[13px] sm:text-[14px] font-normal text-[#AAAAAA]">
              <Play className="w-3.5 h-3.5 shrink-0 stroke-[1.75]" aria-hidden="true" />
              <span className="tabular-nums">{formatCompactViews(video.views)}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{video.uploadedAt}</span>
            </div>
          </div>

          <div className="shrink-0 -mr-1.5" onClick={(e) => e.stopPropagation()}>
            <CardContextMenu
              isWatchLater={isWatchLater}
              ariaLabel="More options"
              triggerClassName="bg-transparent hover:bg-[#272727] text-[#AAAAAA] hover:text-white"
              iconClassName="w-5 h-5"
              menuClassName="bg-[#181818]"
              onAction={(actionId) => {
                if (onMenuAction) {
                  onMenuAction(actionId, video);
                  return;
                }
                if (actionId === 'watch-later') {
                  onToggleWatchLater?.(video);
                  setSavedNotice(isWatchLater ? 'Removed from Watch Later' : 'Saved to Watch Later');
                } else if (actionId === 'queue') {
                  setSavedNotice('Added to queue');
                } else if (actionId === 'playlist') {
                  setSavedNotice('Saved to playlist');
                } else if (actionId === 'download') {
                  setSavedNotice('Download queued');
                } else if (actionId === 'share') {
                  navigator.clipboard?.writeText(window.location.href).catch(() => {});
                  setSavedNotice('Link copied');
                }
                setTimeout(() => setSavedNotice(null), 1600);
              }}
            />
          </div>
        </div>
      </article>
    );
  }

  return (
    <div 
      className="flex flex-col group cursor-pointer transition-all duration-200"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setCurrentFrameIndex(0);
        setPreviewProgress(0);
      }}
      onClick={() => onSelectVideo(video)}
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-video w-full rounded-[14px] overflow-hidden bg-[#1f1f1f] border border-[#272727]/40 shadow-sm group-hover:rounded-[4px] transition-all duration-200">
        <img
          src={isHovered && frames.length > 1 ? frames[currentFrameIndex] : video.thumbnail}
          alt={video.title}
          className={`w-full h-full object-cover transition-all duration-300 ${
            isHovered ? 'scale-105' : 'scale-100'
          }`}
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Animated Preview Indicator Tag & Bottom Progress Bar */}
        {isHovered && frames.length > 1 && (
          <>
            <div className="absolute top-2 left-2 z-20 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-md text-white text-[10px] font-medium border border-white/20 animate-fade-in pointer-events-none">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2d98e1] animate-ping" />
              <span>Preview</span>
            </div>

            {/* Moving Progress Line along bottom */}
            <div className="absolute inset-x-0 bottom-0 h-1 bg-black/50 z-20">
              <div 
                className="h-full bg-[#2d98e1] transition-all duration-75 ease-linear"
                style={{ width: `${previewProgress}%` }}
              />
            </div>
          </>
        )}

        {/* Uploaded Visibility / External Source / Premiere Badge */}
        {!isHovered &&
          (video.source === 'external' ||
            video.visibility === 'private' ||
            video.visibility === 'unlisted' ||
            video.isPremiere) && (
          <div className="absolute top-2 left-2 z-10 flex flex-wrap items-center gap-1">
            {video.source === 'external' && video.isEnabled === false && (
              <span className="px-1.5 py-0.5 rounded-[4px] bg-[#e1002d] text-white text-[10px] font-bold uppercase tracking-wide">
                Disabled
              </span>
            )}
            {video.source === 'external' && video.isEnabled !== false && (
              <span className="px-1.5 py-0.5 rounded-[4px] bg-black/80 text-[#3ea6ff] text-[10px] font-semibold border border-[#3ea6ff]/40">
                External
              </span>
            )}
            {video.isPremiere && (
              <span className="px-1.5 py-0.5 rounded-[4px] bg-[#2d98e1] text-white text-[10px] font-bold uppercase tracking-wide">
                Premiere
              </span>
            )}
            {(video.visibility === 'private' || video.visibility === 'unlisted') && (
              <span className="px-1.5 py-0.5 rounded-[4px] bg-black/80 text-white text-[10px] font-medium capitalize border border-white/15">
                {video.visibility}
              </span>
            )}
          </div>
        )}

        {/* Duration / LIVE Badge */}
        <div className="absolute bottom-2 right-2 z-10">
          {video.isLive ? (
            <span className="px-1.5 py-0.5 rounded-[4px] bg-[#e1002d] text-white text-[11px] font-bold tracking-wider flex items-center gap-1 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
              LIVE
            </span>
          ) : (
            <span className="px-1.5 py-0.5 rounded-[4px] bg-black/80 text-white text-[11px] font-medium font-mono">
              {video.duration}
            </span>
          )}
        </div>

        {/* Hover Quick Action Buttons */}
        <div 
          className={`absolute top-2 right-2 flex flex-col gap-1.5 transition-opacity duration-200 z-10 ${
            isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <button
            onClick={handleWatchLaterClick}
            title={isWatchLater ? "Remove from Watch Later" : "Watch later"}
            className="w-8 h-8 rounded-full bg-black/85 hover:bg-[#2d98e1] text-white flex items-center justify-center transition-colors shadow-lg"
          >
            <Clock className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSavedNotice('Added to Queue');
              setTimeout(() => setSavedNotice(null), 1500);
            }}
            title="Add to queue"
            className="w-8 h-8 rounded-full bg-black/85 hover:bg-[#2d98e1] text-white flex items-center justify-center transition-colors shadow-lg"
          >
            <ListPlus className="w-4 h-4" />
          </button>
        </div>

        {/* Notification Pill on action */}
        {savedNotice && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center z-20 animate-fade-in">
            <span className="px-3 py-1 rounded-full bg-[#2d98e1] text-white text-xs font-medium shadow-lg">
              {savedNotice}
            </span>
          </div>
        )}
      </div>

      {/* Video Details */}
      <div className="flex gap-3 pt-3 px-1">
        {/* Channel Avatar */}
        <div
          className="shrink-0"
          onClick={(e) => {
            if (onSelectChannel) {
              e.stopPropagation();
              onSelectChannel(video.channel);
            }
          }}
        >
          <img
            src={video.channel.avatar}
            alt={video.channel.name}
            className="w-9 h-9 rounded-full object-cover border border-[#272727] hover:opacity-90"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Title & Metadata */}
        <div className="flex-1 min-w-0 pr-1">
          <h3 
            className="text-sm font-medium text-[#f1f1f1] group-hover:text-white line-clamp-2 leading-snug mb-1 transition-colors"
            title={video.title}
          >
            {video.title}
          </h3>

          {/* Channel Name with Custom Hover Tooltip */}
          <div className="relative inline-block max-w-full">
            <div 
              onClick={(e) => {
                if (onSelectChannel) {
                  e.stopPropagation();
                  onSelectChannel(video.channel);
                }
              }}
              onMouseEnter={(e) => {
                e.stopPropagation();
                setIsChannelHovered(true);
              }}
              onMouseLeave={(e) => {
                e.stopPropagation();
                setIsChannelHovered(false);
              }}
              className="flex items-center gap-1.5 text-xs text-[#aaaaaa] hover:text-[#f1f1f1] transition-colors cursor-pointer w-fit"
            >
              <span className="truncate hover:underline">{video.channel.name}</span>
              {video.channel.verified && (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#aaaaaa] shrink-0 fill-current" />
              )}
            </div>

            {/* Custom Tooltip */}
            {isChannelHovered && (
              <div 
                className="absolute bottom-full left-0 mb-2.5 z-40 bg-[#212121] border border-[#383838] rounded-[14px] p-2.5 shadow-2xl min-w-[210px] pointer-events-none animate-fade-in"
                style={{ boxShadow: 'rgba(0, 0, 0, 0.5) 0px 8px 24px 0px' }}
              >
                <div className="flex items-center gap-2.5">
                  <img
                    src={video.channel.avatar}
                    alt={video.channel.name}
                    className="w-8 h-8 rounded-full object-cover border border-[#333333] shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-semibold text-white truncate">
                        {video.channel.name}
                      </span>
                      {video.channel.verified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2d98e1] shrink-0 fill-current" />
                      )}
                    </div>
                    <div className="text-[11px] text-[#aaaaaa] font-medium">
                      {video.channel.subscribers} subscribers
                    </div>
                  </div>
                </div>

                {/* Subtle Tooltip Caret */}
                <div className="absolute top-full left-4 -mt-[1px] w-0 h-0 border-x-[5px] border-x-transparent border-t-[5px] border-t-[#212121]" />
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 text-xs text-[#aaaaaa] mt-0.5">
            <span>{formatViews(video.views)}</span>
            <span>•</span>
            <span>{video.uploadedAt}</span>
          </div>
        </div>

        {/* 3-dots Context Menu */}
        <div
          className="relative shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <CardContextMenu
            isWatchLater={isWatchLater}
            triggerClassName="bg-transparent hover:bg-[#3F3F3F] text-[#AAAAAA] hover:text-white"
            onAction={(actionId) => {
              if (actionId === 'queue') {
                setSavedNotice('Added to queue');
              } else if (actionId === 'watch-later') {
                onToggleWatchLater?.(video);
                setSavedNotice(isWatchLater ? 'Removed from Watch Later' : 'Saved to Watch Later');
              } else if (actionId === 'playlist') {
                setSavedNotice('Saved to playlist');
              } else if (actionId === 'download') {
                setSavedNotice('Download queued');
              } else if (actionId === 'share') {
                navigator.clipboard?.writeText(window.location.href).catch(() => {});
                setSavedNotice('Link copied');
              }
              setTimeout(() => setSavedNotice(null), 1600);
            }}
          />
        </div>
      </div>
    </div>
  );
};
