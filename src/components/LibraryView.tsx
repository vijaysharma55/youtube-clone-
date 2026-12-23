import React from 'react';
import { Clock, Play, Upload } from 'lucide-react';
import { Video } from '../data/mockData';
import { VideoCard } from './VideoCard';

interface LibraryViewProps {
  viewMode: 'library' | 'history' | 'watch-later' | 'liked' | 'subscriptions';
  watchLaterVideos: Video[];
  onSelectVideo: (video: Video) => void;
  onToggleWatchLater: (video: Video) => void;
  allVideos: Video[];
  onOpenUpload?: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  viewMode,
  watchLaterVideos,
  onSelectVideo,
  onToggleWatchLater,
  allVideos,
  onOpenUpload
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
      default: return watchLaterVideos.length > 0 ? watchLaterVideos : allVideos.slice(0, 4);
    }
  };

  const displayVideos = getVideos();

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#212121]">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold text-white">
            {getTitle()}
          </h1>
          <p className="text-xs text-[#937776] mt-1">
            {displayVideos.length} videos • Updated today
          </p>
        </div>

        {displayVideos.length > 0 && (
          <button
            onClick={() => onSelectVideo(displayVideos[0])}
            className="btn-primary flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Play all</span>
          </button>
        )}
      </div>

      {/* Videos Grid */}
      {displayVideos.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center space-y-3 bg-[#161616] rounded-[20px] border border-[#272727] p-8">
          <Clock className="w-12 h-12 text-[#2d98e1]" />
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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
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
  );
};
