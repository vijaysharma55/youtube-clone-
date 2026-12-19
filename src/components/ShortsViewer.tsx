import React, { useState, useEffect } from 'react';
import { 
  X, ThumbsUp, ThumbsDown, MessageSquare, Share2, 
  Music2, Play, Pause, Volume2, VolumeX, ChevronUp, ChevronDown, Check
} from 'lucide-react';
import { Short, MOCK_SHORTS, Video } from '../data/mockData';
import { InteractivePlayer } from './InteractivePlayer';

interface ShortsViewerProps {
  initialShort: Short;
  onClose: () => void;
}

export const ShortsViewer: React.FC<ShortsViewerProps> = ({
  initialShort,
  onClose
}) => {
  const [currentIndex, setCurrentIndex] = useState(() => {
    const idx = MOCK_SHORTS.findIndex(s => s.id === initialShort.id);
    return idx !== -1 ? idx : 0;
  });

  const currentShort = MOCK_SHORTS[currentIndex];
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);

  useEffect(() => {
    setCurrentTime(0);
    setIsPlaying(true);
  }, [currentIndex]);

  const togglePlay = () => {
    setIsPlaying(prev => !prev);
  };

  const nextShort = () => {
    if (currentIndex < MOCK_SHORTS.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const prevShort = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShowShareToast(true);
    setTimeout(() => setShowShareToast(false), 2000);
  };

  const shortAsVideo: Video = {
    id: currentShort.id,
    title: currentShort.title,
    description: currentShort.tag,
    thumbnail: currentShort.thumbnail,
    videoUrl: currentShort.videoUrl,
    duration: "0:30",
    durationSeconds: 30,
    views: 1200000,
    uploadedAt: "Recently",
    category: "Shorts",
    channel: {
      id: currentShort.channel,
      name: currentShort.channel,
      avatar: currentShort.avatar,
      subscribers: "1M",
      verified: true,
      handle: `@${currentShort.channel.replace(/\s+/g, '').toLowerCase()}`
    },
    likes: 100000,
    dislikes: 100,
    commentsCount: 500,
    tags: [currentShort.tag]
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center">
      {/* Top controls: Close & Auto-Advance Toggle */}
      <div className="absolute top-4 left-4 z-50 flex items-center gap-3">
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-black/60 hover:bg-[#272727] text-white flex items-center justify-center transition-colors"
          title="Close Shorts"
        >
          <X className="w-5 h-5" />
        </button>

        <button
          onClick={() => setAutoAdvance(!autoAdvance)}
          className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-lg ${
            autoAdvance 
              ? 'bg-[#2d98e1] text-white' 
              : 'bg-black/70 text-[#aaaaaa] hover:text-white border border-[#383838]'
          }`}
          title={autoAdvance ? "Auto-advancing to next short when ended" : "Loop current short"}
        >
          <div className={`w-2 h-2 rounded-full ${autoAdvance ? 'bg-white animate-pulse' : 'bg-[#aaaaaa]'}`} />
          <span>{autoAdvance ? 'Auto-Advance ON' : 'Loop Mode'}</span>
        </button>
      </div>

      {/* Up / Down Navigation Controls */}
      <div className="hidden md:flex flex-col gap-2 absolute right-8 top-1/2 -translate-y-1/2 z-40">
        <button
          onClick={prevShort}
          disabled={currentIndex === 0}
          className="w-11 h-11 rounded-full bg-[#272727]/80 hover:bg-[#383838] disabled:opacity-30 disabled:pointer-events-none text-white flex items-center justify-center shadow-lg transition-all"
        >
          <ChevronUp className="w-6 h-6" />
        </button>
        <button
          onClick={nextShort}
          disabled={currentIndex === MOCK_SHORTS.length - 1}
          className="w-11 h-11 rounded-full bg-[#272727]/80 hover:bg-[#383838] disabled:opacity-30 disabled:pointer-events-none text-white flex items-center justify-center shadow-lg transition-all"
        >
          <ChevronDown className="w-6 h-6" />
        </button>
      </div>

      {/* Shorts Container: 9:16 aspect ratio box + right action column */}
      <div className="flex items-end md:items-center gap-4 max-h-[92vh] max-w-[460px] w-full px-2">
        {/* Video Screen */}
        <div className="relative aspect-[9/16] w-full max-h-[90vh] bg-[#111111] rounded-[20px] overflow-hidden shadow-2xl border border-[#272727]">
          <InteractivePlayer
            video={shortAsVideo}
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={30}
            volume={1}
            isMuted={isMuted}
            playbackSpeed={1}
            onTimeUpdate={(t) => setCurrentTime(t)}
            onEnded={() => {
              if (autoAdvance) {
                if (currentIndex < MOCK_SHORTS.length - 1) {
                  nextShort();
                } else {
                  setCurrentIndex(0);
                }
              } else {
                setCurrentTime(0);
              }
            }}
            onClick={togglePlay}
            aspectRatio="9/16"
          />

          {/* Play/Pause overlay flash if clicked */}
          {!isPlaying && (
            <div 
              onClick={togglePlay}
              className="absolute inset-0 flex items-center justify-center bg-black/30 cursor-pointer"
            >
              <div className="w-16 h-16 rounded-full bg-black/60 flex items-center justify-center text-white">
                <Play className="w-8 h-8 fill-current ml-1" />
              </div>
            </div>
          )}

          {/* Sound Mute Button */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-sm z-30"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Scrim for readability */}
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none" />

          {/* Short Information at Bottom */}
          <div className="absolute inset-x-0 bottom-0 p-4 space-y-3 z-20">
            {/* Channel row */}
            <div className="flex items-center gap-3">
              <img
                src={currentShort.avatar}
                alt={currentShort.channel}
                className="w-9 h-9 rounded-full border border-white/20 object-cover"
                referrerPolicy="no-referrer"
              />
              <span className="text-sm font-semibold text-white truncate max-w-[150px]">
                {currentShort.channel}
              </span>
              <button
                onClick={() => setIsSubscribed(!isSubscribed)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                  isSubscribed 
                    ? 'bg-[#272727] text-white hover:bg-[#383838]' 
                    : 'bg-white text-black hover:bg-[#e5e5e5]'
                }`}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            </div>

            {/* Title & Tags */}
            <div>
              <p className="text-sm text-white font-medium line-clamp-2 leading-snug">
                {currentShort.title}
              </p>
              <p className="text-xs text-[#2d98e1] font-mono mt-1">
                {currentShort.tag}
              </p>
            </div>

            {/* Sound Track Row */}
            <div className="flex items-center gap-2 text-xs text-[#aaaaaa]">
              <Music2 className="w-3.5 h-3.5 animate-spin-slow" />
              <span className="truncate">{currentShort.soundTrack}</span>
            </div>
          </div>
        </div>

        {/* Action Column on Right */}
        <div className="flex flex-col gap-4 items-center shrink-0 pb-6">
          {/* Like */}
          <button
            onClick={() => setIsLiked(!isLiked)}
            className="flex flex-col items-center gap-1 group"
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
              isLiked ? 'bg-[#2d98e1] text-white' : 'bg-[#272727] text-white hover:bg-[#383838]'
            }`}>
              <ThumbsUp className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            </div>
            <span className="text-xs text-white font-medium">{currentShort.likes}</span>
          </button>

          {/* Dislike */}
          <button className="flex flex-col items-center gap-1 group">
            <div className="w-12 h-12 rounded-full bg-[#272727] text-white hover:bg-[#383838] flex items-center justify-center transition-colors">
              <ThumbsDown className="w-5 h-5" />
            </div>
            <span className="text-xs text-[#aaaaaa]">Dislike</span>
          </button>

          {/* Comments */}
          <button className="flex flex-col items-center gap-1 group">
            <div className="w-12 h-12 rounded-full bg-[#272727] text-white hover:bg-[#383838] flex items-center justify-center transition-colors">
              <MessageSquare className="w-5 h-5" />
            </div>
            <span className="text-xs text-white font-medium">{currentShort.commentsCount}</span>
          </button>

          {/* Share */}
          <button 
            onClick={handleShare}
            className="flex flex-col items-center gap-1 group relative"
          >
            <div className="w-12 h-12 rounded-full bg-[#272727] text-white hover:bg-[#383838] flex items-center justify-center transition-colors">
              <Share2 className="w-5 h-5" />
            </div>
            <span className="text-xs text-white font-medium">Share</span>
            {showShareToast && (
              <span className="absolute -top-8 bg-[#2d98e1] text-white text-[10px] px-2 py-0.5 rounded shadow whitespace-nowrap">
                Copied!
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
