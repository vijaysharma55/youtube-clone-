import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, Clock, ListPlus, MoreVertical, Share2, Bookmark, EyeOff } from 'lucide-react';
import { Video } from '../data/mockData';

interface VideoCardProps {
  video: Video;
  onSelectVideo: (video: Video) => void;
  onToggleWatchLater?: (video: Video) => void;
  isWatchLater?: boolean;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  onSelectVideo,
  onToggleWatchLater,
  isWatchLater = false
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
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

  const handleWatchLaterClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleWatchLater) {
      onToggleWatchLater(video);
    }
    setSavedNotice(isWatchLater ? 'Removed' : 'Saved to Watch Later');
    setTimeout(() => setSavedNotice(null), 1500);
  };

  return (
    <div 
      className="flex flex-col group cursor-pointer transition-all duration-200"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowMenu(false);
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

        {/* Uploaded Visibility / Premiere Badge */}
        {!isHovered && (video.visibility === 'private' || video.visibility === 'unlisted' || video.isPremiere) && (
          <div className="absolute top-2 left-2 z-10 flex items-center gap-1">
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
        <div className="shrink-0">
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
        <div className="relative shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className={`w-7 h-7 rounded-full flex items-center justify-center text-[#aaaaaa] hover:text-white hover:bg-[#272727] transition-all ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <div 
              className="absolute right-0 mt-1 w-48 bg-[#212121] border border-[#303030] rounded-[16px] py-1.5 shadow-2xl z-30"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={handleWatchLaterClick}
                className="w-full px-3 py-2 text-left text-xs text-[#f1f1f1] hover:bg-[#2b2b2b] flex items-center gap-2.5"
              >
                <Clock className="w-3.5 h-3.5 text-[#2d98e1]" />
                <span>{isWatchLater ? 'Remove from Watch Later' : 'Save to Watch Later'}</span>
              </button>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  setShowMenu(false);
                  setSavedNotice('Link Copied');
                  setTimeout(() => setSavedNotice(null), 1500);
                }}
                className="w-full px-3 py-2 text-left text-xs text-[#f1f1f1] hover:bg-[#2b2b2b] flex items-center gap-2.5"
              >
                <Share2 className="w-3.5 h-3.5 text-[#aaaaaa]" />
                <span>Share video</span>
              </button>
              <button 
                onClick={() => setShowMenu(false)}
                className="w-full px-3 py-2 text-left text-xs text-[#f1f1f1] hover:bg-[#2b2b2b] flex items-center gap-2.5"
              >
                <EyeOff className="w-3.5 h-3.5 text-[#aaaaaa]" />
                <span>Not interested</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
