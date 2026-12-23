import React, { useState, useEffect, useMemo } from 'react';
import {
  X, ThumbsUp, ThumbsDown, MessageSquare, Share2, Flag,
  Music2, Play, Volume2, VolumeX, ChevronUp, ChevronDown, ExternalLink, SkipForward, Upload, Film
} from 'lucide-react';
import type { ReportTarget } from './admin/ReportModal';
import { Short, Video } from '../data/mockData';
import { InteractivePlayer } from './InteractivePlayer';
import {
  InternalAdCampaign,
  pickCampaignForSlot,
  recordCampaignImpression
} from '../types/monetization';
import { SponsoredBadge } from './ads/SponsoredBadge';

type FeedItem =
  | { kind: 'short'; short: Short }
  | { kind: 'ad'; id: string; campaign: InternalAdCampaign };

interface ShortsViewerProps {
  initialShort?: Short | null;
  onClose: () => void;
  shortsList?: Short[];
  globalAdsEnabled?: boolean;
  onReport?: (target: ReportTarget) => void;
  onOpenUpload?: () => void;
}

export const ShortsViewer: React.FC<ShortsViewerProps> = ({
  initialShort,
  onClose,
  shortsList,
  globalAdsEnabled = true,
  onReport,
  onOpenUpload
}) => {
  const sourceShorts = shortsList || [];

  const feedItems = useMemo<FeedItem[]>(() => {
    const items: FeedItem[] = [];
    sourceShorts.forEach((short, idx) => {
      items.push({ kind: 'short', short });
      // Insert a swipeable Sponsored Short card after every 3rd/4th Short (never back-to-back)
      if (globalAdsEnabled && idx === Math.min(2, sourceShorts.length - 1) && sourceShorts.length > 1) {
        const cmp = pickCampaignForSlot('shorts_card', 'All', true);
        if (cmp) {
          items.push({ kind: 'ad', id: `short-ad-${idx}-${cmp.id}`, campaign: cmp });
        }
      }
    });
    return items;
  }, [sourceShorts, globalAdsEnabled]);

  const [currentIndex, setCurrentIndex] = useState(() => {
    if (!initialShort) return 0;
    const idx = feedItems.findIndex((it) => it.kind === 'short' && it.short.id === initialShort.id);
    return idx !== -1 ? idx : 0;
  });

  const activeItem = feedItems[currentIndex] || feedItems[0];
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  const [stripDismissed, setStripDismissed] = useState(false);
  const [adToast, setAdToast] = useState<string | null>(null);

  const stripCampaign = useMemo(
    () => (globalAdsEnabled ? pickCampaignForSlot('shorts_strip', 'All', true) : null),
    [globalAdsEnabled, currentIndex]
  );

  useEffect(() => {
    setCurrentTime(0);
    setIsPlaying(true);
    setStripDismissed(false);
    if (activeItem?.kind === 'ad') {
      recordCampaignImpression(activeItem.campaign.id);
    }
  }, [currentIndex, activeItem]);

  const notifyAd = (msg: string) => {
    setAdToast(msg);
    window.setTimeout(() => setAdToast(null), 2200);
  };

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const nextItem = () => {
    if (currentIndex < feedItems.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const prevItem = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setShowShareToast(true);
    setTimeout(() => setShowShareToast(false), 2000);
  };

  if (!activeItem || sourceShorts.length === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 left-4 w-10 h-10 rounded-full bg-[#212121] hover:bg-[#303030] text-white flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close Shorts"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-full max-w-sm bg-[#161616] border border-[#282828] rounded-[20px] p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#282828] text-[#aaaaaa] flex items-center justify-center mx-auto">
            <Film className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-semibold text-white">No Shorts uploaded yet</h2>
            <p className="text-xs text-[#aaaaaa] leading-relaxed">
              Upload a vertical video or mark an upload as a Short to watch it here.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
            {onOpenUpload && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUpload();
                }}
                className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#ff0033] hover:bg-[#e1002d] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4" />
                Upload Video
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#282828] hover:bg-[#383838] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isAdCard = activeItem.kind === 'ad';
  const currentShort = activeItem.kind === 'short' ? activeItem.short : sourceShorts[0];

  const shortAsVideo: Video = {
    id: currentShort.id,
    title: currentShort.title,
    description: currentShort.tag,
    thumbnail: currentShort.thumbnail,
    videoUrl: currentShort.videoUrl,
    duration: '0:30',
    durationSeconds: 30,
    views: 1200000,
    uploadedAt: 'Recently',
    category: 'Shorts',
    channel: {
      id: currentShort.channel,
      name: currentShort.channel,
      avatar: currentShort.avatar,
      subscribers: '1M',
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
      {adToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full bg-[#212121] border border-white/15 text-xs text-white shadow-2xl">
          {adToast}
        </div>
      )}

      {/* Top controls: Close & Auto-Advance Toggle */}
      <div className="absolute top-4 left-4 z-50 flex items-center gap-3">
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-black/60 hover:bg-[#272727] text-white flex items-center justify-center transition-colors cursor-pointer"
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
          title={autoAdvance ? 'Auto-advancing to next short when ended' : 'Loop current short'}
        >
          <div className={`w-2 h-2 rounded-full ${autoAdvance ? 'bg-white animate-pulse' : 'bg-[#aaaaaa]'}`} />
          <span>{autoAdvance ? 'Auto-Advance ON' : 'Loop Mode'}</span>
        </button>
      </div>

      {/* Up / Down Navigation Controls */}
      <div className="hidden md:flex flex-col gap-2 absolute right-8 top-1/2 -translate-y-1/2 z-40">
        <button
          onClick={prevItem}
          disabled={currentIndex === 0}
          className="w-11 h-11 rounded-full bg-[#272727]/80 hover:bg-[#383838] disabled:opacity-30 disabled:pointer-events-none text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
        >
          <ChevronUp className="w-6 h-6" />
        </button>
        <button
          onClick={nextItem}
          disabled={currentIndex === feedItems.length - 1}
          className="w-11 h-11 rounded-full bg-[#272727]/80 hover:bg-[#383838] disabled:opacity-30 disabled:pointer-events-none text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
        >
          <ChevronDown className="w-6 h-6" />
        </button>
      </div>

      {/* Shorts Container: 9:16 aspect ratio box + right action column */}
      <div className="flex items-end md:items-center gap-4 max-h-[92vh] max-w-[460px] w-full px-2">
        {/* Video / Sponsored Card Screen */}
        <div className="relative aspect-[9/16] w-full max-h-[90vh] bg-[#111111] rounded-[20px] overflow-hidden shadow-2xl border border-[#272727]">
          {isAdCard && activeItem.kind === 'ad' ? (
            <div className="relative w-full h-full flex flex-col justify-between p-5 bg-[#0b0b0b]">
              <img
                src={activeItem.campaign.imageUrl}
                alt={activeItem.campaign.advertiser}
                className="absolute inset-0 w-full h-full object-cover opacity-45"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/75" />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <SponsoredBadge campaign={activeItem.campaign} />
                <button
                  type="button"
                  onClick={nextItem}
                  className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Swipe past</span>
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="relative z-10 mt-auto space-y-3 pb-2">
                <div
                  className="inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold border"
                  style={{
                    backgroundColor: `${activeItem.campaign.accentHex}22`,
                    color: activeItem.campaign.accentHex,
                    borderColor: `${activeItem.campaign.accentHex}55`
                  }}
                >
                  {activeItem.campaign.advertiser}
                </div>
                <h3 className="text-xl font-bold text-white leading-snug">
                  {activeItem.campaign.headline}
                </h3>
                <p className="text-xs text-[#e1e1e1] leading-relaxed">
                  {activeItem.campaign.description}
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => notifyAd(`Opened ${activeItem.campaign.advertiser} (${activeItem.campaign.domain})`)}
                    className="flex-1 min-h-[42px] rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>{activeItem.campaign.ctaLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextItem}
                    className="min-h-[42px] px-4 rounded-full bg-[#272727] hover:bg-[#3a3a3a] text-white text-xs font-semibold cursor-pointer"
                  >
                    Skip
                  </button>
                </div>
                <div className="text-[10px] text-[#aaaaaa] text-center">
                  Instant swipe-past • Zero forced wait time
                </div>
              </div>
            </div>
          ) : (
            <>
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
                    if (currentIndex < feedItems.length - 1) {
                      nextItem();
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
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-sm z-30 cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {/* Scrim for readability */}
              <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/95 via-black/45 to-transparent pointer-events-none" />

              {/* Short Information + Compact Dismissible Lower-Third Sponsored Strip */}
              <div className="absolute inset-x-0 bottom-0 p-4 space-y-2.5 z-20">
                {stripCampaign && !stripDismissed && (
                  <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-black/75 backdrop-blur-md border border-white/15">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <SponsoredBadge campaign={stripCampaign} compact />
                        <span className="text-[10px] font-semibold text-white truncate">
                          {stripCampaign.advertiser}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#e1e1e1] truncate">{stripCampaign.headline}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStripDismissed(true)}
                      aria-label="Dismiss sponsored strip"
                      className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}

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
                    className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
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
                  <p className="text-xs text-[#2d98e1] font-mono mt-1">{currentShort.tag}</p>
                </div>

                {/* Sound Track Row */}
                <div className="flex items-center gap-2 text-xs text-[#aaaaaa]">
                  <Music2 className="w-3.5 h-3.5 animate-spin-slow" />
                  <span className="truncate">{currentShort.soundTrack}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Action Column on Right (hidden for Sponsored Short card except mobile swipe up/down) */}
        <div className="flex flex-col gap-4 items-center shrink-0 pb-6">
          {!isAdCard ? (
            <>
              <button onClick={() => setIsLiked(!isLiked)} className="flex flex-col items-center gap-1 group cursor-pointer">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${isLiked ? 'bg-[#2d98e1] text-white' : 'bg-[#272727] text-white hover:bg-[#383838]'}`}>
                  <ThumbsUp className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                </div>
                <span className="text-xs text-white font-medium">{currentShort.likes}</span>
              </button>

              <button className="flex flex-col items-center gap-1 group cursor-pointer">
                <div className="w-12 h-12 rounded-full bg-[#272727] text-white hover:bg-[#383838] flex items-center justify-center transition-colors">
                  <ThumbsDown className="w-5 h-5" />
                </div>
                <span className="text-xs text-[#aaaaaa]">Dislike</span>
              </button>

              <button className="flex flex-col items-center gap-1 group cursor-pointer">
                <div className="w-12 h-12 rounded-full bg-[#272727] text-white hover:bg-[#383838] flex items-center justify-center transition-colors">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <span className="text-xs text-white font-medium">{currentShort.commentsCount}</span>
              </button>

              <button onClick={handleShare} className="flex flex-col items-center gap-1 group relative cursor-pointer">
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

              {onReport && (
                <button
                  onClick={() =>
                    onReport({
                      targetType: 'short',
                      targetId: currentShort.id,
                      targetTitle: currentShort.title,
                      targetChannelHandle: `@${currentShort.channel.replace(/\s+/g, '').toLowerCase()}`,
                      targetSource: 'native'
                    })
                  }
                  className="flex flex-col items-center gap-1 group cursor-pointer"
                  title="Report Short"
                >
                  <div className="w-12 h-12 rounded-full bg-[#272727] text-white hover:bg-[#e1002d]/25 hover:text-[#ff6b6b] flex items-center justify-center transition-colors">
                    <Flag className="w-5 h-5" />
                  </div>
                  <span className="text-xs text-[#aaaaaa]">Report</span>
                </button>
              )}
            </>
          ) : (
            <button
              onClick={nextItem}
              className="flex flex-col items-center gap-1 cursor-pointer"
              title="Next Short"
            >
              <div className="w-12 h-12 rounded-full bg-white text-[#0f0f0f] flex items-center justify-center">
                <ChevronDown className="w-6 h-6" />
              </div>
              <span className="text-xs text-white font-medium">Next</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
