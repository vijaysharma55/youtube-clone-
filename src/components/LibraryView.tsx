import React from 'react';
import {
  Clock,
  History,
  ListVideo,
  Play,
  Sparkles,
  ThumbsUp,
  Upload,
  User
} from 'lucide-react';
import { Video } from '../data/mockData';
import { UserAccount } from '../types/settings';
import { VideoCard } from './VideoCard';

interface LibraryViewProps {
  viewMode: 'library' | 'history' | 'watch-later' | 'liked' | 'subscriptions';
  watchLaterVideos: Video[];
  onSelectVideo: (video: Video) => void;
  onToggleWatchLater: (video: Video) => void;
  allVideos: Video[];
  onOpenUpload?: () => void;
  activeAccount?: UserAccount;
  onNavigate?: (section: string) => void;
  onOpenDesignSystem?: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  viewMode,
  watchLaterVideos,
  onSelectVideo,
  onToggleWatchLater,
  allVideos,
  onOpenUpload,
  activeAccount,
  onNavigate,
  onOpenDesignSystem
}) => {
  const getTitle = () => {
    switch (viewMode) {
      case 'history': return 'Watch History';
      case 'watch-later': return 'Watch Later';
      case 'liked': return 'Liked Videos';
      case 'subscriptions': return 'Subscriptions Feed';
      default: return 'Your Library';
    }
  };

  const getVideos = () => {
    switch (viewMode) {
      case 'watch-later': return watchLaterVideos;
      case 'liked': return allVideos.slice(0, 3);
      case 'history': return allVideos.slice(0, 5);
      case 'subscriptions': return allVideos.filter(v => v.channel.verified);
      default: return watchLaterVideos.length > 0 ? watchLaterVideos : allVideos;
    }
  };

  const displayVideos = getVideos();
  const isLibraryDashboard = viewMode === 'library';

  const quickSections = [
    {
      id: 'history',
      label: 'History',
      count: `${Math.min(allVideos.length, 5)} videos`,
      icon: History
    },
    {
      id: 'library',
      label: 'Playlists',
      count: `${allVideos.length} videos`,
      icon: ListVideo
    },
    {
      id: 'watch-later',
      label: 'Watch Later',
      count: `${watchLaterVideos.length} saved`,
      icon: Clock
    },
    {
      id: 'liked',
      label: 'Liked videos',
      count: `${Math.min(allVideos.length, 3)} videos`,
      icon: ThumbsUp
    }
  ];

  return (
    <div className="w-full max-w-none px-4 md:px-6 lg:px-8 py-6 space-y-8 bg-[#0f0f0f] text-[#f1f1f1]">
      {/* Desktop Profile / Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#212121]">
        <div className="flex items-center gap-4 min-w-0">
          {isLibraryDashboard && activeAccount && (
            <img
              src={activeAccount.avatar}
              alt={activeAccount.name}
              className="w-16 h-16 lg:w-20 lg:h-20 rounded-full object-cover border border-[#c97446]/50 shrink-0"
              referrerPolicy="no-referrer"
            />
          )}
          <div className="min-w-0">
            <h1 className="text-2xl lg:text-3xl font-semibold text-[#f1f1f1] tracking-tight truncate">
              {isLibraryDashboard && activeAccount ? activeAccount.name : getTitle()}
            </h1>
            <p className="text-xs md:text-sm text-[#aaaaaa] mt-1">
              {isLibraryDashboard && activeAccount
                ? `${activeAccount.handle} • ${activeAccount.subscribers} subscribers • ${displayVideos.length} videos`
                : `${displayVideos.length} videos • Updated today`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isLibraryDashboard && onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="h-9 px-4 rounded-full bg-[#272727] hover:bg-[#383838] text-[#f1f1f1] text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <User className="w-4 h-4" />
              <span>Creator Profile</span>
            </button>
          )}
          {isLibraryDashboard && onOpenDesignSystem && (
            <button
              type="button"
              onClick={onOpenDesignSystem}
              className="h-9 px-4 rounded-full bg-[#1f1f1f] hover:bg-[#282828] border border-[#878787]/40 text-[#f1f1f1] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#ff0033]" />
              <span>Design Tokens</span>
            </button>
          )}
          {displayVideos.length > 0 && (
            <button
              type="button"
              onClick={() => onSelectVideo(displayVideos[0])}
              className="h-9 px-4 rounded-full bg-[#ff0033] hover:bg-[#e1002d] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play all</span>
            </button>
          )}
        </div>
      </div>

      {/* Desktop Multi-Column Library Summary Cards (History, Playlists, Watch Later, Liked) */}
      {isLibraryDashboard && onNavigate && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickSections.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="text-left p-5 rounded-[18px] bg-[#161616] hover:bg-[#1f1f1f] border border-[#272727] hover:border-[#c97446]/60 transition-colors cursor-pointer space-y-3 group"
              >
                <div className="w-10 h-10 rounded-full bg-[#ff0033]/15 text-[#ff0033] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-base font-semibold text-[#f1f1f1]">{item.label}</div>
                  <div className="text-xs text-[#aaaaaa] mt-0.5">{item.count}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Videos Grid */}
      <div className="space-y-4">
        {isLibraryDashboard && (
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#f1f1f1]">Saved &amp; Uploaded Videos</h2>
            {onOpenUpload && (
              <button
                type="button"
                onClick={onOpenUpload}
                className="h-9 px-4 rounded-full bg-[#272727] hover:bg-[#383838] text-[#f1f1f1] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Video</span>
              </button>
            )}
          </div>
        )}

        {displayVideos.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-3 bg-[#161616] rounded-[20px] border border-[#272727] p-8">
            <Clock className="w-12 h-12 text-[#c97446]" />
            <h3 className="text-base font-medium text-white">
              {allVideos.length === 0 ? 'No videos uploaded yet' : 'No videos saved yet'}
            </h3>
            <p className="text-xs text-[#aaaaaa] max-w-sm">
              {allVideos.length === 0
                ? 'Upload your first video on WeTube to start building your library.'
                : 'Save videos to watch later by hovering over video thumbnails and clicking the clock icon.'}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {displayVideos.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                onSelectVideo={onSelectVideo}
                onToggleWatchLater={onToggleWatchLater}
                isWatchLater={watchLaterVideos.some(v => v.id === video.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
