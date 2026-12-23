import React, { useState, useMemo } from 'react';
import { Flame, Play, Clock, CheckCircle2, LayoutGrid, List, TrendingUp, Upload } from 'lucide-react';
import { Video } from '../data/mockData';
import { VideoCard } from './VideoCard';

interface TrendingViewProps {
  videos: Video[];
  onSelectVideo: (video: Video) => void;
  onToggleWatchLater: (video: Video) => void;
  watchLaterVideos: Video[];
  onOpenUpload?: () => void;
}

export const TrendingView: React.FC<TrendingViewProps> = ({
  videos,
  onSelectVideo,
  onToggleWatchLater,
  watchLaterVideos,
  onOpenUpload
}) => {
  const [selectedSubTab, setSelectedSubTab] = useState<'Now' | 'Music' | 'Gaming' | 'Tech' | 'Science'>('Now');
  const [layoutMode, setLayoutMode] = useState<'list' | 'grid'>('list');

  // Sort uploaded videos strictly by view count descending
  const trendingVideos = useMemo(() => {
    let list = [...videos].sort((a, b) => b.views - a.views);

    if (selectedSubTab === 'Music') {
      list = list.filter(v => v.category === 'Music' || v.category === 'Live' || v.category === 'Soundtracks');
    } else if (selectedSubTab === 'Gaming') {
      list = list.filter(v => v.category === 'Gaming');
    } else if (selectedSubTab === 'Tech') {
      list = list.filter(v => v.category === 'Coding' || v.category === 'Tech & AI' || v.category === 'Design Systems');
    } else if (selectedSubTab === 'Science') {
      list = list.filter(v => v.category === 'Science & Nature' || v.category === 'Cinematography');
    }

    return list;
  }, [videos, selectedSubTab]);

  const formatViews = (views: number) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M views`;
    if (views >= 1000) return `${(views / 1000).toFixed(0)}K views`;
    return `${views} views`;
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
      {/* Trending Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#212121]">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#ff4e00] to-[#e1002d] text-white flex items-center justify-center shadow-lg shrink-0">
            <Flame className="w-9 h-9 fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-medium text-white tracking-tight">
                Trending
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-[#ff4e00]/20 text-[#ff4e00] border border-[#ff4e00]/30 text-[11px] font-mono font-semibold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Live Ranked
              </span>
            </div>
            <p className="text-xs text-[#937776] mt-1">
              Real-time feed sorted by highest view count across the platform.
            </p>
          </div>
        </div>

        {/* View Layout Switcher */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="bg-[#1f1f1f] p-1 rounded-full border border-[#272727] flex items-center">
            <button
              onClick={() => setLayoutMode('list')}
              title="List view"
              className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors ${
                layoutMode === 'list'
                  ? 'bg-white text-black font-semibold'
                  : 'text-[#aaaaaa] hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <button
              onClick={() => setLayoutMode('grid')}
              title="Grid view"
              className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors ${
                layoutMode === 'grid'
                  ? 'bg-white text-black font-semibold'
                  : 'text-[#aaaaaa] hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sub-Category Filter Tabs (Now, Music, Gaming, Tech, Science) */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'Now', label: 'Now' },
          { id: 'Tech', label: 'Tech & Coding' },
          { id: 'Gaming', label: 'Gaming' },
          { id: 'Music', label: 'Music & Audio' },
          { id: 'Science', label: 'Science & VFX' }
        ].map((tab) => {
          const isActive = selectedSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedSubTab(tab.id as 'Now' | 'Music' | 'Gaming' | 'Tech' | 'Science')}
              className={`h-8 px-4 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-white text-[#0f0f0f] font-semibold shadow-sm'
                  : 'bg-[#272727] text-[#f1f1f1] hover:bg-[#383838]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Empty State */}
      {trendingVideos.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center space-y-3 bg-[#161616] rounded-[20px] border border-[#272727] p-8">
          <Flame className="w-12 h-12 text-[#ff4e00] opacity-80" />
          <h3 className="text-base font-medium text-white">
            {videos.length === 0 ? 'No videos uploaded yet' : 'No trending videos in this category'}
          </h3>
          <p className="text-xs text-[#aaaaaa] max-w-sm">
            {videos.length === 0
              ? 'Upload videos to see trending rankings across WeTube.'
              : 'Switch to "Now" or upload a new video to populate this category.'}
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
      ) : layoutMode === 'grid' ? (
        /* Grid Layout Mode */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
          {trendingVideos.map((video, idx) => (
            <div key={video.id} className="relative group">
              <div className="absolute top-2 left-2 z-20 px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-md text-white text-xs font-mono font-bold border border-white/20">
                #{idx + 1}
              </div>
              <VideoCard
                video={video}
                onSelectVideo={onSelectVideo}
                onToggleWatchLater={onToggleWatchLater}
                isWatchLater={watchLaterVideos.some(v => v.id === video.id)}
              />
            </div>
          ))}
        </div>
      ) : (
        /* Classic List Layout Mode */
        <div className="space-y-4">
          {trendingVideos.map((video, idx) => {
            const isWatchLater = watchLaterVideos.some(v => v.id === video.id);
            const isTopRanked = idx === 0;

            return (
              <div
                key={video.id}
                onClick={() => onSelectVideo(video)}
                className={`group cursor-pointer flex flex-col md:flex-row gap-4 p-3 md:p-4 rounded-[18px] border transition-all ${
                  isTopRanked 
                    ? 'bg-[#181818] border-[#ff4e00]/40 hover:border-[#ff4e00]/70 shadow-lg' 
                    : 'bg-[#141414] hover:bg-[#1a1a1a] border-[#212121]'
                }`}
              >
                {/* Rank Number Badge */}
                <div className="flex md:flex-col items-center justify-center shrink-0 w-8 md:w-12 text-center">
                  <span className={`text-base md:text-xl font-bold font-mono ${
                    idx === 0 ? 'text-[#ff4e00]' : idx === 1 ? 'text-[#2d98e1]' : idx === 2 ? 'text-[#46c992]' : 'text-[#717171]'
                  }`}>
                    #{idx + 1}
                  </span>
                </div>

                {/* Video Thumbnail (16:9) */}
                <div className="relative aspect-video w-full md:w-80 rounded-[14px] overflow-hidden bg-[#222222] shrink-0 border border-[#272727]">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[11px] font-mono text-white">
                    {video.duration}
                  </div>
                  {isTopRanked && (
                    <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#ff4e00] text-white text-[10px] font-bold uppercase tracking-wider shadow">
                      Trending #1
                    </div>
                  )}
                </div>

                {/* Video Info Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                  <div className="space-y-1.5">
                    <h3 className="text-base md:text-lg font-medium text-white group-hover:text-[#2d98e1] transition-colors line-clamp-2 leading-snug">
                      {video.title}
                    </h3>

                    <div className="flex items-center gap-2 text-xs text-[#aaaaaa]">
                      <span className="font-medium text-white hover:underline">{video.channel.name}</span>
                      {video.channel.verified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#aaaaaa] fill-current" />
                      )}
                      <span>•</span>
                      <span className="text-[#2d98e1] font-medium">{formatViews(video.views)}</span>
                      <span>•</span>
                      <span>{video.uploadedAt}</span>
                    </div>

                    <p className="text-xs text-[#937776] line-clamp-2 leading-relaxed pt-1">
                      {video.description}
                    </p>
                  </div>

                  {/* Channel avatar & Quick Action Buttons */}
                  <div className="flex items-center justify-between pt-3 mt-2 border-t border-[#212121]">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={video.channel.avatar}
                        alt={video.channel.name}
                        className="w-7 h-7 rounded-full object-cover border border-[#303030]"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-xs text-[#aaaaaa]">{video.channel.subscribers} subscribers</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWatchLater(video);
                        }}
                        title={isWatchLater ? "Remove from Watch Later" : "Save to Watch Later"}
                        className={`h-8 px-3 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors ${
                          isWatchLater 
                            ? 'bg-[#2d98e1] text-white' 
                            : 'bg-[#272727] text-white hover:bg-[#383838]'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{isWatchLater ? 'Saved' : 'Watch Later'}</span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectVideo(video);
                        }}
                        className="btn-primary h-8 text-xs px-3.5 flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Watch</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
