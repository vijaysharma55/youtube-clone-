import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Maximize2, X, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { Video } from '../data/mockData';

interface MiniPlayerProps {
  video: Video;
  onExpand: (video: Video) => void;
  onClose: () => void;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({
  video,
  onExpand,
  onClose
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  // Helper to extract YouTube ID
  const ytId = video.youtubeId || video.id;

  return (
    <motion.div
      drag
      dragMomentum={false}
      initial={{ opacity: 0, scale: 0.8, y: 50 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: 50 }}
      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
      className="fixed bottom-6 right-6 z-50 w-80 sm:w-96 rounded-[16px] overflow-hidden bg-[#181818] border border-[#303030] shadow-[0_20px_50px_rgba(0,0,0,0.8)] select-none group cursor-grab active:cursor-grabbing"
    >
      {/* Top Drag & Control Bar */}
      <div className="bg-[#212121] px-3 py-1.5 flex items-center justify-between border-b border-[#303030] text-xs text-white">
        <div className="flex items-center gap-2 min-w-0 pr-2">
          <div className="w-2 h-2 rounded-full bg-[#2d98e1] animate-pulse shrink-0" />
          <span className="font-medium truncate text-[11px] text-[#e1e1e1]">
            {video.title}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Mute toggle */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#333] text-[#aaa] hover:text-white transition-colors"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Play/Pause */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#333] text-[#aaa] hover:text-white transition-colors"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          </button>

          {/* Expand / Restore Full WatchView */}
          <button
            onClick={() => onExpand(video)}
            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#383838] text-[#2d98e1] transition-colors"
            title="Expand to Watch View (i)"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          {/* Close Mini-player */}
          <button
            onClick={onClose}
            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#333] text-[#aaa] hover:text-white transition-colors"
            title="Close miniplayer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Embedded Video Area */}
      <div className="relative aspect-video w-full bg-black">
        {ytId ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=${isPlaying ? 1 : 0}&enablejsapi=1&rel=0&modestbranding=1&mute=${isMuted ? 1 : 0}`}
            title={video.title}
            className="w-full h-full border-0 absolute inset-0 pointer-events-auto"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Bottom Info Strip */}
      <div 
        onClick={() => onExpand(video)}
        className="p-2.5 bg-[#181818] flex items-center justify-between hover:bg-[#222222] transition-colors cursor-pointer"
      >
        <div className="min-w-0 pr-2">
          <h4 className="text-xs font-medium text-white truncate leading-snug">
            {video.title}
          </h4>
          <p className="text-[10px] text-[#aaaaaa] truncate mt-0.5">
            {video.channel.name}
          </p>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onExpand(video);
          }}
          className="px-2.5 py-1 rounded-full bg-[#2d98e1]/10 text-[#2d98e1] hover:bg-[#2d98e1]/20 text-[10px] font-semibold transition-colors shrink-0 flex items-center gap-1"
        >
          <Maximize2 className="w-3 h-3" />
          <span>Expand</span>
        </button>
      </div>
    </motion.div>
  );
};
