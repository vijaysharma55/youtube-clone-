import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, 
  RotateCw, Settings, ThumbsUp, ThumbsDown, Share2, 
  Download, Bookmark, MoreHorizontal, Bell, Check, 
  Send, Sparkles, MessageSquare, Radio, CheckCircle2, ArrowUpDown, Flag, Scale,
  Copy, X, Code, Mail, PictureInPicture2, ChevronLeft, ChevronRight, Tag, ListOrdered, Repeat,
  ExternalLink, Clock, ShieldCheck, Hash
} from 'lucide-react';
import type { ReportTarget } from './admin/ReportModal';
import { Video, Comment, LiveChatMessage, MOCK_COMMENTS, MOCK_LIVE_CHAT } from '../data/mockData';
import { InteractivePlayer } from './InteractivePlayer';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { SubscribeButton } from './SubscribeButton';
import { ActionButtonsBar, MoreMenuItem, NotificationLevel } from './ActionButtonsBar';
import {
  AdFormatToggles,
  InternalAdCampaign,
  AD_FREQUENCY_LIMITS,
  canShowBanner,
  canShowMidRoll,
  canShowPreRoll,
  getVideoMonetizationInfo,
  pickCampaignForSlot,
  recordBannerDismissed,
  recordCampaignImpression,
  recordMidRollShown,
  recordPreRollSkippedOrWatched,
  recordVideoWatchWithoutPreRoll,
  resetVideoMidRollCount
} from '../types/monetization';
import {
  VideoAdSlate,
  PostRollAdOverlay,
  PlayerBannerOverlay,
  CompanionAdCard
} from './ads/PlayerAdsOverlay';
import { PaidPromotionBadge } from './ads/SponsoredBadge';

interface WatchViewProps {
  video: Video;
  onSelectVideo: (video: Video) => void;
  onBackToFeed: () => void;
  onToggleWatchLater: (video: Video) => void;
  isWatchLater: boolean;
  onMinimizeVideo?: (video: Video) => void;
  allVideos?: Video[];
  globalAdsEnabled?: boolean;
  defaultAdFormats?: AdFormatToggles;
  onReport?: (target: ReportTarget) => void;
  onOpenCopyrightClaim?: (target: ReportTarget) => void;
  onSelectChannel?: (channel: Video['channel']) => void;
  onOpenUpload?: () => void;
}

export const WatchView: React.FC<WatchViewProps> = ({
  video,
  onSelectVideo,
  onBackToFeed,
  onToggleWatchLater,
  isWatchLater,
  onMinimizeVideo,
  allVideos,
  globalAdsEnabled = true,
  defaultAdFormats = { preRoll: true, midRoll: true, postRoll: true, banner: true },
  onReport,
  onOpenCopyrightClaim,
  onSelectChannel,
  onOpenUpload
}) => {
  const isExternalSource = video.source === 'external';
  const [forceExternalUnavailable, setForceExternalUnavailable] = useState(false);
  // Video Player state
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video.durationSeconds || 300);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [ambientGlow, setAmbientGlow] = useState(true);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isLooping, setIsLooping] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(false);

  // Internal Ad Engine State (zero external ad networks)
  const [activeAdMode, setActiveAdMode] = useState<'none' | 'pre_roll' | 'mid_roll' | 'post_roll'>('none');
  const [activeAdCampaign, setActiveAdCampaign] = useState<InternalAdCampaign | null>(null);
  const [midRollCueSeconds, setMidRollCueSeconds] = useState<number | null>(null);
  const [bannerCampaign, setBannerCampaign] = useState<InternalAdCampaign | null>(null);
  const [companionCampaign, setCompanionCampaign] = useState<InternalAdCampaign | null>(null);
  const [showAdMenu, setShowAdMenu] = useState(false);
  const [showPaidPromoOverlay, setShowPaidPromoOverlay] = useState(false);
  const resumeTimeRef = useRef<number>(0);
  const triggeredMidRollsRef = useRef<Set<number>>(new Set());

  const monetizationInfo = useMemo(
    () => getVideoMonetizationInfo(video, globalAdsEnabled),
    [video, globalAdsEnabled]
  );
  const canServeAds =
    monetizationInfo.status === 'eligible' || monetizationInfo.status === 'limited';
  const formatEnabled = {
    preRoll: video.monetizationFormats?.preRoll ?? defaultAdFormats.preRoll,
    midRoll: !isExternalSource && (video.monetizationFormats?.midRoll ?? defaultAdFormats.midRoll),
    postRoll: !isExternalSource && (video.monetizationFormats?.postRoll ?? defaultAdFormats.postRoll),
    banner: video.monetizationFormats?.banner ?? defaultAdFormats.banner
  };

  // Social interactions
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [likesCount, setLikesCount] = useState(video.likes);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showNotificationBell, setShowNotificationBell] = useState(false);
  const [notificationLevel, setNotificationLevel] = useState<NotificationLevel>('all');
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Share Modal state
  const [showShareModal, setShowShareModal] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [startAtTime, setStartAtTime] = useState(false);

  const getShareUrl = () => {
    const base = `${window.location.origin}${window.location.pathname}?v=${video.id}`;
    if (startAtTime && currentTime > 0) {
      return `${base}&t=${Math.floor(currentTime)}`;
    }
    return base;
  };

  const copyToClipboard = async (text: string, toastText = 'Link copied to clipboard') => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setIsCopied(true);
      triggerToast(toastText);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      triggerToast('Failed to copy');
    }
  };

  const sharePlatforms = [
    {
      name: 'WhatsApp',
      color: 'bg-[#25D366] hover:bg-[#22bf5b]',
      textColor: 'text-white',
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M12.012 2c-5.506 0-9.989 4.478-9.989 9.984 0 1.758.459 3.469 1.332 4.978l-1.417 5.178 5.302-1.391c1.452.793 3.097 1.219 4.772 1.219 5.507 0 9.99-4.478 9.99-9.984 0-5.506-4.483-9.984-9.99-9.984zm5.823 14.18c-.244.688-1.22 1.31-1.705 1.385-.486.075-1.12.112-3.155-.714-2.451-.996-4.041-3.486-4.164-3.652-.122-.165-1.002-1.332-1.002-2.54 0-1.208.629-1.802.852-2.046.223-.244.486-.305.649-.305.163 0 .325.003.466.01.15.008.351-.057.549.418.203.487.69 1.688.75 1.81.061.122.102.264.02.427-.081.163-.122.264-.244.407-.122.143-.257.32-.367.43-.122.122-.25.255-.108.498.142.244.632 1.042 1.358 1.689.932.832 1.719 1.09 1.963 1.212.244.122.386.102.528-.061.142-.163.609-.712.772-.956.163-.244.325-.203.548-.122.223.081 1.421.67 1.665.792.244.122.406.183.467.285.061.102.061.59-.183 1.278z"/>
        </svg>
      ),
      action: () => {
        const url = encodeURIComponent(getShareUrl());
        const text = encodeURIComponent(`Check out "${video.title}": `);
        window.open(`https://api.whatsapp.com/send?text=${text}${url}`, '_blank');
      }
    },
    {
      name: 'X (Twitter)',
      color: 'bg-black hover:bg-[#111] border border-[#333]',
      textColor: 'text-white',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      ),
      action: () => {
        const url = encodeURIComponent(getShareUrl());
        const text = encodeURIComponent(`Watching "${video.title}" on Wetube`);
        window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
      }
    },
    {
      name: 'Facebook',
      color: 'bg-[#1877F2] hover:bg-[#166fe5]',
      textColor: 'text-white',
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      ),
      action: () => {
        const url = encodeURIComponent(getShareUrl());
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
      }
    },
    {
      name: 'Reddit',
      color: 'bg-[#FF4500] hover:bg-[#e03d00]',
      textColor: 'text-white',
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.196-.491a1.69 1.69 0 0 1 1.692 1.692c0 .656-.378 1.222-.927 1.503.018.193.027.388.027.585 0 2.96-3.52 5.358-7.863 5.358-4.343 0-7.863-2.398-7.863-5.358 0-.197.009-.392.027-.585A1.688 1.688 0 0 1 3.5 11.89c0-.936.756-1.692 1.692-1.692.466 0 .888.182 1.196.491 1.194-.856 2.85-1.418 4.674-1.488l.942-4.41 3.011.633a1.248 1.248 0 0 1 1.995-.68z"/>
        </svg>
      ),
      action: () => {
        const url = encodeURIComponent(getShareUrl());
        const title = encodeURIComponent(video.title);
        window.open(`https://www.reddit.com/submit?url=${url}&title=${title}`, '_blank');
      }
    },
    {
      name: 'LinkedIn',
      color: 'bg-[#0A66C2] hover:bg-[#09519a]',
      textColor: 'text-white',
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
        </svg>
      ),
      action: () => {
        const url = encodeURIComponent(getShareUrl());
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank');
      }
    },
    {
      name: 'Embed',
      color: 'bg-[#272727] hover:bg-[#383838] border border-[#404040]',
      textColor: 'text-white',
      icon: <Code className="w-5 h-5" />,
      action: () => {
        const embedCode = `<iframe width="560" height="315" src="${getShareUrl()}" title="${video.title}" frameborder="0" allowfullscreen></iframe>`;
        copyToClipboard(embedCode, 'HTML Embed Code copied!');
      }
    },
    {
      name: 'Email',
      color: 'bg-[#EA4335] hover:bg-[#d33426]',
      textColor: 'text-white',
      icon: <Mail className="w-5 h-5" />,
      action: () => {
        const url = encodeURIComponent(getShareUrl());
        const subject = encodeURIComponent(`Watch "${video.title}" on Wetube`);
        const body = encodeURIComponent(`Check out this video: ${video.title}\n\n${getShareUrl()}`);
        window.open(`mailto:?subject=${subject}&body=${body}`, '_self');
      }
    }
  ];

  // Comments
  const [comments, setComments] = useState<Comment[]>(MOCK_COMMENTS);
  const [newCommentText, setNewCommentText] = useState('');
  const [isCommentFocused, setIsCommentFocused] = useState(false);
  const [commentSort, setCommentSort] = useState<'top' | 'newest'>('top');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  // Close sort menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) {
        setShowSortDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sorted comments based on selected sort order
  const sortedComments = useMemo(() => {
    const list = [...comments];
    if (commentSort === 'top') {
      return list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    } else {
      // Newest first: newly added comments first, then descending order
      return list.sort((a, b) => {
        if (a.id.startsWith('c-new') && !b.id.startsWith('c-new')) return -1;
        if (!a.id.startsWith('c-new') && b.id.startsWith('c-new')) return 1;
        return 0;
      });
    }
  }, [comments, commentSort]);

  // Live Chat
  const [liveChatMessages, setLiveChatMessages] = useState<LiveChatMessage[]>(MOCK_LIVE_CHAT);
  const [newChatMessage, setNewChatMessage] = useState('');
  const [activeTabLive, setActiveTabLive] = useState<'chat' | 'related'>('chat');

  // Tag-matched related videos carousel state & scroll handler
  const carouselRef = useRef<HTMLDivElement>(null);

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = direction === 'left' ? -220 : 220;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const tagMatchedVideos = useMemo(() => {
    const catalog = allVideos || [];
    const currentTags = video.tags ? video.tags.map(t => t.toLowerCase()) : [];
    return catalog.filter(v => v.id !== video.id && v.visibility !== 'private' && v.isEnabled !== false)
      .map(v => {
        const vTags = v.tags ? v.tags.map(t => t.toLowerCase()) : [];
        const matchingTags = vTags.filter(t => currentTags.includes(t));
        const categoryBonus = v.category === video.category ? 2 : 0;
        return { 
          video: v, 
          score: matchingTags.length + categoryBonus,
          matchingTag: matchingTags[0] || (v.tags && v.tags[0]) || `#${v.category}`
        };
      })
      .sort((a, b) => b.score - a.score);
  }, [video, allVideos]);

  // Video Chapters parser from metadata description
  const chapters = useMemo(() => {
    const lines = video.description.split('\n');
    const parsed: { timeStr: string; seconds: number; title: string }[] = [];
    
    for (const line of lines) {
      const match = line.match(/(\d{1,2}:\d{2}(?::\d{2})?)\s*[-–]?\s*(.+)/);
      if (match) {
        const timeStr = match[1];
        const title = match[2].trim();
        const parts = timeStr.split(':').map(Number);
        let seconds = 0;
        if (parts.length === 3) {
          seconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
        } else if (parts.length === 2) {
          seconds = parts[0] * 60 + parts[1];
        }
        parsed.push({ timeStr, seconds, title });
      }
    }

    if (parsed.length === 0) {
      const totalDur = video.durationSeconds || duration || 300;
      if (totalDur < 1200) {
        const points = [
          { ratio: 0, title: 'Introduction & Overview' },
          { ratio: 0.25, title: 'Core Walkthrough & Setup' },
          { ratio: 0.55, title: 'Key Highlights & Demo' },
          { ratio: 0.8, title: 'Wrap-up & Summary' }
        ];
        return points.map((pt) => {
          const sec = Math.floor(totalDur * pt.ratio);
          const mins = Math.floor(sec / 60);
          const rem = sec % 60;
          return {
            timeStr: `${mins}:${rem.toString().padStart(2, '0')}`,
            seconds: sec,
            title: pt.title
          };
        });
      }
      return [
        { timeStr: '0:00', seconds: 0, title: 'Introduction & Overview' },
        { timeStr: '1:45', seconds: 105, title: 'Core Architecture & Setup' },
        { timeStr: '5:20', seconds: 320, title: 'Component Styling & Tailwind' },
        { timeStr: '10:15', seconds: 615, title: 'Interactive Features & State' },
        { timeStr: '18:40', seconds: 1120, title: 'Testing & Deployment' }
      ];
    }
    return parsed;
  }, [video, duration]);

  const externalLinks = useMemo(() => {
    const matches = video.description.match(/https?:\/\/[^\s)]+/gi) || [];
    const unique = Array.from(new Set(matches));
    if (unique.length > 0) {
      return unique.map((url) => {
        let host = url;
        try {
          host = new URL(url).hostname.replace(/^www\./, '');
        } catch {}
        return { label: host, url };
      });
    }
    const cleanSlug = (video.channel.handle || 'creator').replace(/^@/, '').toLowerCase();
    return [
      { label: `${video.channel.name} Official Page`, url: `https://example.com/@${cleanSlug}` },
      { label: 'Reference Notes & Docs', url: `https://example.org/watch/${video.id}` }
    ];
  }, [video]);

  const parseTimestampToSeconds = (timeStr: string): number => {
    const parts = timeStr.split(':').map(Number);
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return 0;
  };

  const handleJumpToChapter = (seconds: number, title: string) => {
    const targetSeconds = duration > 0 ? Math.min(seconds, Math.max(0, duration - 0.5)) : seconds;
    setCurrentTime(targetSeconds);
    setIsPlaying(true);
    triggerToast(`Jumped to: ${title}`);
    document.getElementById('youtube-player-container')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const renderDescriptionLine = (line: string, lineIdx: number) => {
    if (!line.trim()) {
      return <div key={`empty-${lineIdx}`} className="h-3" />;
    }
    const tokenRegex = /(https?:\/\/[^\s)]+|\b\d{1,2}:\d{2}(?::\d{2})?\b)/gi;
    const parts = line.split(tokenRegex);

    return (
      <p key={`line-${lineIdx}`} className="text-[14px] text-[#f1f1f1] leading-[21px] break-words">
        {parts.map((part, i) => {
          if (!part) return null;
          if (/^https?:\/\//i.test(part)) {
            return (
              <a
                key={i}
                href={part}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-[#3ea6ff] hover:underline inline-flex items-center gap-0.5 break-all"
              >
                <span>{part}</span>
                <ExternalLink className="w-3 h-3 inline shrink-0" />
              </a>
            );
          }
          if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(part)) {
            const secs = parseTimestampToSeconds(part);
            return (
              <button
                key={i}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleJumpToChapter(secs, part);
                }}
                className="text-[#3ea6ff] hover:underline font-mono font-medium cursor-pointer"
              >
                {part}
              </button>
            );
          }
          return <React.Fragment key={i}>{part}</React.Fragment>;
        })}
      </p>
    );
  };

  // Trigger toast
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Autoplay or reset + evaluate internal ad slots when video changes
  useEffect(() => {
    setCurrentTime(0);
    setDuration(video.durationSeconds || 300);
    setLikesCount(video.likes);
    setIsLiked(false);
    setIsDisliked(false);
    setForceExternalUnavailable(false);
    setMidRollCueSeconds(null);
    setShowAdMenu(false);
    triggeredMidRollsRef.current = new Set();
    resetVideoMidRollCount();

    const mInfo = getVideoMonetizationInfo(video, globalAdsEnabled);
    const eligible = mInfo.status === 'eligible' || mInfo.status === 'limited';
    const preEnabled = video.monetizationFormats?.preRoll ?? defaultAdFormats.preRoll;
    const banEnabled = video.monetizationFormats?.banner ?? defaultAdFormats.banner;

    // Companion card on right rail
    if (eligible && banEnabled) {
      const comp = pickCampaignForSlot('companion', video.category, true);
      setCompanionCampaign(comp);
    } else {
      setCompanionCampaign(null);
    }

    // Banner overlay (respects 15-min dismiss cooldown)
    if (eligible && banEnabled && canShowBanner()) {
      const ban = pickCampaignForSlot('banner', video.category);
      if (ban) {
        setBannerCampaign(ban);
        recordCampaignImpression(ban.id);
      } else {
        setBannerCampaign(null);
      }
    } else {
      setBannerCampaign(null);
    }

    // Pre-roll ad (respects session frequency cap; for external embeds runs BEFORE mounting iframe)
    if (eligible && preEnabled && canShowPreRoll()) {
      const pre = pickCampaignForSlot('pre_roll_skippable', video.category);
      if (pre) {
        setActiveAdCampaign(pre);
        setActiveAdMode('pre_roll');
        setIsPlaying(false);
      } else {
        setActiveAdCampaign(null);
        setActiveAdMode('none');
        setIsPlaying(true);
      }
    } else {
      setActiveAdCampaign(null);
      setActiveAdMode('none');
      setIsPlaying(true);
      if (eligible) recordVideoWatchWithoutPreRoll();
    }

    // Show "Includes paid promotion" badge for the first 10 seconds
    if (video.includesPaidPromotion) {
      setShowPaidPromoOverlay(true);
      const t = window.setTimeout(() => setShowPaidPromoOverlay(false), 10000);
      return () => window.clearTimeout(t);
    } else {
      setShowPaidPromoOverlay(false);
    }
  }, [video.id, video.includesPaidPromotion, globalAdsEnabled]);

  // Automatic Mid-roll break check for native videos > 8 minutes (480s)
  useEffect(() => {
    if (
      activeAdMode !== 'none' ||
      isExternalSource ||
      !isPlaying ||
      !canServeAds ||
      !formatEnabled.midRoll ||
      (duration || 0) < AD_FREQUENCY_LIMITS.midRollMinVideoSeconds
    ) {
      return;
    }
    const checkpoints = [Math.floor(duration * 0.3), Math.floor(duration * 0.65)];
    for (const cp of checkpoints) {
      if (
        !triggeredMidRollsRef.current.has(cp) &&
        currentTime >= cp &&
        currentTime < cp + 4 &&
        canShowMidRoll(video)
      ) {
        triggeredMidRollsRef.current.add(cp);
        const cmp = pickCampaignForSlot('mid_roll', video.category, true);
        if (cmp) {
          resumeTimeRef.current = currentTime;
          setMidRollCueSeconds(3);
          const t1 = window.setTimeout(() => setMidRollCueSeconds(2), 1000);
          const t2 = window.setTimeout(() => setMidRollCueSeconds(1), 2000);
          const t3 = window.setTimeout(() => {
            setMidRollCueSeconds(null);
            setIsPlaying(false);
            setActiveAdCampaign(cmp);
            setActiveAdMode('mid_roll');
            recordMidRollShown(cmp.id);
          }, 3000);
          return () => {
            window.clearTimeout(t1);
            window.clearTimeout(t2);
            window.clearTimeout(t3);
          };
        }
      }
    }
  }, [currentTime, duration, activeAdMode, isExternalSource, isPlaying, canServeAds, formatEnabled.midRoll, video]);

  const handleTriggerPreviewAd = (
    kind: 'pre_skippable' | 'pre_bumper' | 'mid_roll' | 'banner' | 'post_roll'
  ) => {
    setShowAdMenu(false);
    if (kind === 'banner') {
      const cmp = pickCampaignForSlot('banner', video.category, true);
      if (cmp) {
        setBannerCampaign(cmp);
        triggerToast('Showing dismissible Sponsored Banner');
      }
      return;
    }
    if (kind === 'mid_roll') {
      if (isExternalSource) {
        triggerToast('Mid-roll is disabled for external YouTube-link videos');
        return;
      }
      const cmp = pickCampaignForSlot('mid_roll', video.category, true);
      if (cmp) {
        resumeTimeRef.current = currentTime;
        setIsPlaying(false);
        setActiveAdCampaign(cmp);
        setActiveAdMode('mid_roll');
        triggerToast('Mid-roll ad preview active');
      }
      return;
    }
    if (kind === 'post_roll') {
      if (isExternalSource) {
        triggerToast('Post-roll is disabled for external YouTube-link videos');
        return;
      }
      const cmp = pickCampaignForSlot('post_roll', video.category, true);
      if (cmp) {
        setIsPlaying(false);
        setActiveAdCampaign(cmp);
        setActiveAdMode('post_roll');
      }
      return;
    }
    const cmp = pickCampaignForSlot(
      kind === 'pre_bumper' ? 'pre_roll_bumper' : 'pre_roll_skippable',
      video.category,
      true
    );
    if (cmp) {
      setIsPlaying(false);
      setActiveAdCampaign(cmp);
      setActiveAdMode('pre_roll');
      triggerToast(kind === 'pre_bumper' ? 'Playing 5s Bumper Ad' : 'Playing Skippable Pre-roll');
    }
  };

  const handleAdFinished = () => {
    if (activeAdMode === 'pre_roll') {
      recordPreRollSkippedOrWatched(activeAdCampaign?.id);
      setActiveAdMode('none');
      setActiveAdCampaign(null);
      setIsPlaying(true);
    } else if (activeAdMode === 'mid_roll') {
      setActiveAdMode('none');
      setActiveAdCampaign(null);
      setCurrentTime(resumeTimeRef.current);
      setIsPlaying(true);
      triggerToast('Resuming video');
    } else {
      setActiveAdMode('none');
      setActiveAdCampaign(null);
    }
  };

  const handleAdCtaClick = (campaign: InternalAdCampaign) => {
    triggerToast(`Opening internal promotion: ${campaign.advertiser} (${campaign.domain})`);
  };

  // Keyboard Shortcuts (t: Theatre Mode, k/Space: Play/Pause, /: Focus Search, f: Fullscreen)
  useKeyboardShortcuts({
    onTheaterMode: () => {
      setIsTheaterMode((prev) => {
        const nextState = !prev;
        triggerToast(nextState ? 'Theatre mode active' : 'Exited Theatre mode');
        return nextState;
      });
    },
    onPlayPause: () => {
      setIsPlaying((prev) => {
        const nextState = !prev;
        triggerToast(nextState ? 'Playing' : 'Paused');
        return nextState;
      });
    },
    onSearch: () => {
      const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement | null;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    },
    onFullscreen: () => {
      toggleFullscreen();
    }
  });

  const handleVideoEnded = () => {
    if (isLooping) {
      setCurrentTime(0);
      setIsPlaying(true);
      triggerToast('Looping video');
      return;
    }
    setIsPlaying(false);
    if (!isExternalSource && canServeAds && formatEnabled.postRoll) {
      const post = pickCampaignForSlot('post_roll', video.category, true);
      if (post) {
        setActiveAdCampaign(post);
        setActiveAdMode('post_roll');
        return;
      }
    }
    if (autoPlay) {
      const catalog = allVideos || [];
      const nextVid = catalog.find((v) => v.id !== video.id && v.visibility !== 'private');
      if (nextVid) {
        onSelectVideo(nextVid);
      }
    }
  };

  const togglePlay = () => {
    setIsPlaying(prev => !prev);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = parseFloat(e.target.value);
    setCurrentTime(targetTime);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
  };

  const toggleMute = () => {
    setIsMuted(prev => !prev);
  };

  const toggleFullscreen = () => {
    const playerEl = document.getElementById('youtube-player-container');
    if (!playerEl) return;
    if (!document.fullscreenElement) {
      playerEl.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleLike = () => {
    if (isLiked) {
      setIsLiked(false);
      setLikesCount(prev => prev - 1);
    } else {
      setIsLiked(true);
      setLikesCount(prev => prev + 1);
      if (isDisliked) setIsDisliked(false);
      triggerToast('Added to Liked Videos');
    }
  };

  const handleDislike = () => {
    if (isDisliked) {
      setIsDisliked(false);
    } else {
      setIsDisliked(true);
      if (isLiked) {
        setIsLiked(false);
        setLikesCount(prev => prev - 1);
      }
    }
  };

  const handleSubscribe = () => {
    if (isSubscribed) {
      setIsSubscribed(false);
      setShowNotificationBell(false);
      setNotificationLevel('unsubscribed');
      triggerToast('Subscription removed');
    } else {
      setIsSubscribed(true);
      setShowNotificationBell(true);
      setNotificationLevel('all');
      triggerToast(`Subscribed to ${video.channel.name}`);
    }
  };

  const handleShare = async () => {
    const videoUrl = `${window.location.origin}${window.location.pathname}?v=${video.id}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(videoUrl);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = videoUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
    } catch {
      // Fallback
    }
    triggerToast('Link copied');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const newComment: Comment = {
      id: `c-new-${Date.now()}`,
      author: "Alex Designer",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
      text: newCommentText.trim(),
      likes: 0,
      timestamp: "Just now"
    };

    setComments([newComment, ...comments]);
    setNewCommentText('');
    setIsCommentFocused(false);
    triggerToast('Comment added');
  };

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatMessage.trim()) return;

    const newMsg: LiveChatMessage = {
      id: `lc-new-${Date.now()}`,
      user: "Alex Designer",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
      message: newChatMessage.trim(),
      badge: "member",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setLiveChatMessages(prev => [...prev, newMsg]);
    setNewChatMessage('');
  };

  const relatedVideos = (allVideos || []).filter(
    (v) => v.id !== video.id && v.visibility !== 'private' && v.isEnabled !== false
  );

  return (
    <div className="w-full bg-[#0f0f0f] text-[#f1f1f1] min-h-[calc(100vh-3.5rem)] px-3 sm:px-4 py-3 sm:py-4 lg:px-8">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-4 right-4 sm:left-6 sm:right-auto z-50 bg-[#212121] border border-[#303030] text-white px-4 py-2.5 rounded-full text-xs font-medium shadow-2xl flex items-center gap-2.5 animate-bounce-in">
          <div className="w-4 h-4 rounded-full bg-[#2d98e1] flex items-center justify-center text-white shrink-0">
            <Check className="w-2.5 h-2.5 stroke-[3]" />
          </div>
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Main Grid: Left Column for Video & Comments, Right Column for Up Next / Live Chat */}
      <div className={`mx-auto w-full transition-all duration-300 ease-in-out ${isTheaterMode ? 'max-w-none' : 'max-w-[1720px]'} grid grid-cols-1 lg:grid-cols-12 gap-6`}>
        {/* Left Column (Player, Info, Channel, Comments) */}
        <div className={`w-full transition-all duration-300 ease-in-out ${isTheaterMode ? 'lg:col-span-12' : 'lg:col-span-8 xl:col-span-8'} space-y-4`}>
          {/* Ambient Lighting Backing */}
          <div className="relative group">
            {ambientGlow && (
              <div 
                className={`absolute -inset-4 bg-gradient-to-tr from-[#2d98e1]/20 via-[#46c992]/10 to-[#5b46c9]/20 blur-2xl opacity-60 rounded-3xl -z-10 transition-all duration-300 ease-in-out ${
                  isTheaterMode ? '-inset-6 blur-3xl opacity-80' : ''
                }`}
              />
            )}

            {/* Custom Interactive HTML5 Player Container */}
            <div 
              id="youtube-player-container"
              className={`relative aspect-video w-full rounded-[16px] overflow-hidden bg-black shadow-2xl border border-[#272727] select-none transition-all duration-300 ease-in-out ${
                isTheaterMode ? 'border-[#383838] shadow-[0_20px_50px_rgba(0,0,0,0.8)]' : ''
              }`}
            >
              {/* Pre-roll (runs BEFORE iframe mounts on external videos!), Mid-roll, Post-roll */}
              {activeAdMode === 'pre_roll' && activeAdCampaign ? (
                <VideoAdSlate
                  campaign={activeAdCampaign}
                  mode="pre_roll"
                  isExternalPreRoll={isExternalSource}
                  onComplete={handleAdFinished}
                  onSkip={handleAdFinished}
                  onCtaClick={handleAdCtaClick}
                />
              ) : activeAdMode === 'mid_roll' && activeAdCampaign ? (
                <VideoAdSlate
                  campaign={activeAdCampaign}
                  mode="mid_roll"
                  onComplete={handleAdFinished}
                  onSkip={handleAdFinished}
                  onCtaClick={handleAdCtaClick}
                />
              ) : activeAdMode === 'post_roll' && activeAdCampaign ? (
                <PostRollAdOverlay
                  campaign={activeAdCampaign}
                  nextVideoTitle={
                    allVideos?.find((v) => v.id !== video.id && v.visibility !== 'private')?.title
                  }
                  onSkipToNext={() => {
                    setActiveAdMode('none');
                    setActiveAdCampaign(null);
                    const catalog = allVideos || [];
                    const nextVid = catalog.find((v) => v.id !== video.id && v.visibility !== 'private');
                    if (nextVid) {
                      onSelectVideo(nextVid);
                    }
                  }}
                  onReplay={() => {
                    setActiveAdMode('none');
                    setActiveAdCampaign(null);
                    setCurrentTime(0);
                    setIsPlaying(true);
                  }}
                  onCtaClick={handleAdCtaClick}
                />
              ) : (
                <InteractivePlayer
                  video={video}
                  isPlaying={isPlaying}
                  currentTime={currentTime}
                  duration={duration}
                  volume={volume}
                  isMuted={isMuted}
                  playbackSpeed={playbackSpeed}
                  onTimeUpdate={(t, d) => {
                    setCurrentTime(t);
                    if (d && d !== duration) setDuration(d);
                  }}
                  onEnded={handleVideoEnded}
                  onClick={togglePlay}
                  aspectRatio="16/9"
                  forceUnavailable={forceExternalUnavailable}
                  onRetryExternal={() => setForceExternalUnavailable(false)}
                  onBackToFeed={onBackToFeed}
                />
              )}

              {/* Paid Promotion Temporary Corner Badge (native videos only inside player; external shown below) */}
              {!isExternalSource && showPaidPromoOverlay && video.includesPaidPromotion && activeAdMode === 'none' && (
                <div className="absolute top-3 left-3 z-25 pointer-events-none">
                  <PaidPromotionBadge brand={video.paidPromotionBrand} variant="overlay" />
                </div>
              )}

              {/* Mid-roll 3-second cue chip */}
              {!isExternalSource && midRollCueSeconds !== null && activeAdMode === 'none' && (
                <div className="absolute top-3 right-3 z-25 px-3 py-1 rounded-full bg-black/85 border border-[#eab308]/40 text-[#eab308] text-xs font-semibold">
                  Ad break in {midRollCueSeconds}…
                </div>
              )}

              {/* Desktop Dismissible Banner Overlay (native videos only inside player frame; never covers controls) */}
              {!isExternalSource && activeAdMode === 'none' && bannerCampaign && (
                <div className="hidden sm:block">
                  <PlayerBannerOverlay
                    campaign={bannerCampaign}
                    placement="inside-player"
                    onClose={() => {
                      setBannerCampaign(null);
                      recordBannerDismissed();
                      triggerToast('Banner closed (hidden for 15 min)');
                    }}
                    onCtaClick={handleAdCtaClick}
                  />
                </div>
              )}

              {/* Closed Captions Subtitles Overlay */}
              {showSubtitles && activeAdMode === 'none' && (
                <div className="absolute inset-x-0 bottom-16 z-20 flex justify-center pointer-events-none">
                  <div className="bg-black/85 text-white px-4 py-1.5 rounded text-sm font-medium tracking-wide border border-white/10 shadow-lg text-center max-w-xl">
                    ♪ [Ambient Music Playing] • Building Modern Web Apps with AI & Tailwind CSS
                  </div>
                </div>
              )}

              {/* Big Center Play Overlay when Paused (native player only) */}
              {!isExternalSource && !isPlaying && activeAdMode === 'none' && (
                <div 
                  onClick={togglePlay}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer backdrop-blur-[1px]"
                >
                  <div className="w-18 h-18 rounded-full bg-black/80 hover:bg-[#2d98e1] flex items-center justify-center text-white transition-all transform hover:scale-110 shadow-2xl border border-white/20">
                    <Play className="w-8 h-8 fill-current ml-1" />
                  </div>
                </div>
              )}

              {/* Custom Dark Control Bar (hidden for external YouTube embeds and during active video ads) */}
              {!isExternalSource && activeAdMode === 'none' && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-6 pb-2 px-2 sm:px-3 transition-opacity duration-200">
                {/* Scrubbing Bar with #2d98e1 Brand Accent */}
                <div className="relative w-full flex items-center mb-1.5 sm:mb-2 group/scrub cursor-pointer">
                  <input
                    type="range"
                    min="0"
                    max={duration || 100}
                    step="0.1"
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full h-1 bg-[#4d4d4d] rounded-lg appearance-none cursor-pointer accent-[#2d98e1] focus:outline-none"
                    style={{
                      background: `linear-gradient(to right, #2d98e1 0%, #2d98e1 ${(currentTime / (duration || 1)) * 100}%, #4d4d4d ${(currentTime / (duration || 1)) * 100}%, #4d4d4d 100%)`
                    }}
                  />
                </div>

                {/* Controls row */}
                <div className="flex items-center justify-between gap-1 text-white text-xs">
                  {/* Left Controls: Play/Pause, 10s skip (sm+), Volume, Time */}
                  <div className="flex items-center gap-1 sm:gap-3 min-w-0">
                    <button 
                      onClick={togglePlay}
                      className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors shrink-0"
                      title={isPlaying ? "Pause (k)" : "Play (k)"}
                    >
                      {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
                    </button>

                    <button 
                      onClick={() => setCurrentTime(prev => Math.max(0, prev - 10))}
                      className="hidden sm:flex w-8 h-8 rounded-full items-center justify-center hover:bg-white/10 transition-colors shrink-0"
                      title="Rewind 10 seconds"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>

                    <button 
                      onClick={() => setCurrentTime(prev => Math.min(duration, prev + 10))}
                      className="hidden sm:flex w-8 h-8 rounded-full items-center justify-center hover:bg-white/10 transition-colors shrink-0"
                      title="Forward 10 seconds"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>

                    {/* Volume Slider with Mute button */}
                    <div className="flex items-center gap-2 group/vol shrink-0">
                      <button 
                        onClick={toggleMute}
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
                        title={isMuted ? "Unmute (m)" : "Mute (m)"}
                      >
                        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeChange}
                        className="w-16 h-1 bg-[#4d4d4d] rounded-lg appearance-none cursor-pointer accent-[#2d98e1] hidden sm:group-hover/vol:inline-block transition-all"
                      />
                    </div>

                    {/* Time Indicator */}
                    <div className="font-mono text-[11px] text-[#cccccc] ml-0.5 sm:ml-1 truncate">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </div>
                  </div>

                  {/* Right Controls: Autoplay, CC, Ad Slots, Ambient, Loop, Settings, Theater, Fullscreen */}
                  <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                    {/* Autoplay Toggle */}
                    <button
                      onClick={() => setAutoPlay(!autoPlay)}
                      className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded hover:bg-white/10 text-[11px] text-[#aaaaaa] hover:text-white transition-colors"
                      title="Autoplay next video"
                    >
                      <span>Autoplay</span>
                      <div className={`w-6 h-3.5 rounded-full p-0.5 transition-colors ${autoPlay ? 'bg-[#2d98e1]' : 'bg-[#4d4d4d]'}`}>
                        <div className={`w-2.5 h-2.5 rounded-full bg-white transition-transform ${autoPlay ? 'translate-x-2.5' : 'translate-x-0'}`} />
                      </div>
                    </button>

                    {/* Subtitles / Closed Captions Toggle [C] */}
                    <button
                      onClick={() => {
                        setShowSubtitles(!showSubtitles);
                        triggerToast(showSubtitles ? 'Subtitles off' : 'Subtitles on (English)');
                      }}
                      className={`h-8 px-2.5 rounded-full flex items-center gap-1.5 transition-colors text-xs font-mono font-bold ${
                        showSubtitles ? 'bg-[#2d98e1] text-white' : 'hover:bg-white/10 text-white'
                      }`}
                      title="Subtitles/closed captions (c)"
                    >
                      <span>CC</span>
                      <span className="text-[10px] font-sans">[C]</span>
                    </button>

                    {/* Internal Ad Slot Preview Menu */}
                    <div className="relative hidden sm:block">
                      <button
                        type="button"
                        onClick={() => setShowAdMenu((p) => !p)}
                        className={`h-8 px-2.5 rounded-full text-[10px] font-semibold transition-all cursor-pointer ${
                          showAdMenu ? 'bg-[#eab308] text-black font-bold' : 'bg-white/10 text-[#cccccc] hover:text-white'
                        }`}
                        title="Preview internal WeTube ad formats"
                      >
                        Ad Slots
                      </button>
                      {showAdMenu && (
                        <div className="absolute right-0 bottom-10 w-48 bg-[#212121] border border-[#353535] rounded-[14px] py-1.5 shadow-2xl z-40 text-xs">
                          <div className="px-3 py-1 text-[10px] font-semibold uppercase text-[#eab308]">
                            Preview Ad Format
                          </div>
                          {[
                            { id: 'pre_skippable', label: 'Pre-roll (Skip 5s)' },
                            { id: 'pre_bumper', label: 'Bumper Ad (5s)' },
                            { id: 'mid_roll', label: 'Mid-roll Break' },
                            { id: 'banner', label: 'Banner Overlay' },
                            { id: 'post_roll', label: 'Post-roll Card' }
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                handleTriggerPreviewAd(
                                  opt.id as 'pre_skippable' | 'pre_bumper' | 'mid_roll' | 'banner' | 'post_roll'
                                )
                              }
                              className="w-full px-3 py-1.5 text-left text-[#f1f1f1] hover:bg-[#303030] cursor-pointer"
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Ambient Glow Toggle */}
                    <button
                      onClick={() => setAmbientGlow(!ambientGlow)}
                      className={`hidden md:flex w-8 h-8 rounded-full items-center justify-center hover:bg-white/10 transition-colors ${
                        ambientGlow ? 'text-[#2d98e1]' : 'text-[#aaaaaa]'
                      }`}
                      title="Toggle Ambient lighting"
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>

                    {/* Loop Toggle */}
                    <button
                      onClick={() => {
                        setIsLooping(!isLooping);
                        triggerToast(isLooping ? 'Loop disabled' : 'Loop enabled');
                      }}
                      className={`hidden sm:flex w-8 h-8 rounded-full items-center justify-center hover:bg-white/10 transition-colors ${
                        isLooping ? 'text-[#2d98e1]' : 'text-white'
                      }`}
                      title={isLooping ? "Disable loop" : "Loop video"}
                    >
                      <Repeat className="w-4 h-4" />
                    </button>

                    {/* Settings Menu Toggle */}
                    <div className="relative">
                      <button
                        onClick={() => setShowSettings(!showSettings)}
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors text-white"
                        title="Settings"
                      >
                        <Settings className="w-4 h-4" />
                      </button>

                      {showSettings && (
                        <div className="absolute right-0 bottom-10 w-44 bg-[#212121] border border-[#303030] rounded-[16px] py-2 shadow-2xl z-40 text-xs">
                          <div className="px-3 py-1 font-semibold text-[#937776] text-[10px] uppercase">
                            Playback Speed
                          </div>
                          {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                            <button
                              key={spd}
                              onClick={() => {
                                setPlaybackSpeed(spd);
                                setShowSettings(false);
                              }}
                              className="w-full px-3 py-1.5 flex items-center justify-between text-left hover:bg-[#2b2b2b] text-[#f1f1f1]"
                            >
                              <span>{spd === 1 ? 'Normal' : `${spd}x`}</span>
                              {playbackSpeed === spd && <Check className="w-3.5 h-3.5 text-[#2d98e1]" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Theatre Mode Toggle */}
                    <button
                      onClick={() => {
                        const nextState = !isTheaterMode;
                        setIsTheaterMode(nextState);
                        triggerToast(nextState ? 'Theatre mode active' : 'Exited Theatre mode');
                      }}
                      className={`hidden md:flex w-8 h-8 rounded-full items-center justify-center transition-colors ${
                        isTheaterMode 
                          ? 'text-[#2d98e1] bg-white/10 hover:bg-white/20' 
                          : 'text-white hover:bg-white/10'
                      }`}
                      title={isTheaterMode ? "Exit theatre mode (t)" : "Theatre mode (t)"}
                    >
                      <div className={`w-4 h-3 border-2 rounded-[2px] transition-colors ${
                        isTheaterMode ? 'border-[#2d98e1] bg-[#2d98e1]/30' : 'border-white'
                      }`} />
                    </button>

                    {/* Mini-Player Toggle */}
                    {onMinimizeVideo && (
                      <button
                        onClick={() => {
                          triggerToast('Miniplayer opened');
                          onMinimizeVideo(video);
                        }}
                        className="hidden sm:flex w-8 h-8 rounded-full items-center justify-center hover:bg-white/10 transition-colors text-white"
                        title="Miniplayer (i)"
                      >
                        <PictureInPicture2 className="w-4 h-4" />
                      </button>
                    )}

                    {/* Fullscreen Button */}
                    <button
                      onClick={toggleFullscreen}
                      className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors text-white"
                      title="Full screen (f)"
                    >
                      <Maximize className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
              )}
            </div>
          </div>

          {/* Outside-Player Banner Dock (always below player on mobile, and always outside iframe for external videos) */}
          {activeAdMode === 'none' && bannerCampaign && (
            <div className={isExternalSource ? 'block' : 'block sm:hidden'}>
              <PlayerBannerOverlay
                campaign={bannerCampaign}
                placement="below-player"
                onClose={() => {
                  setBannerCampaign(null);
                  recordBannerDismissed();
                  triggerToast('Banner closed (hidden for 15 min)');
                }}
                onCtaClick={handleAdCtaClick}
              />
            </div>
          )}

          {/* External Source Disclosure & Outside-Player Paid Promotion Badge */}
          {isExternalSource && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-[12px] bg-[#181818] border border-[#272727]">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#cccccc]">
                <span className="px-2 py-0.5 rounded bg-[#3ea6ff]/15 text-[#3ea6ff] border border-[#3ea6ff]/30 font-semibold text-[11px]">
                  External source
                </span>
                <span>Plays directly from YouTube inside WeTube. WeTube ads appear only outside the iframe.</span>
                {video.includesPaidPromotion && (
                  <PaidPromotionBadge brand={video.paidPromotionBrand} variant="inline" />
                )}
              </div>
              <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => handleTriggerPreviewAd('pre_skippable')}
                  className="text-[11px] font-medium text-[#eab308] hover:underline cursor-pointer"
                >
                  Preview UI Pre-roll
                </button>
                <button
                  type="button"
                  onClick={() => setForceExternalUnavailable((prev) => !prev)}
                  className="text-[11px] font-medium text-[#aaaaaa] hover:text-white underline cursor-pointer"
                >
                  {forceExternalUnavailable ? 'Restore player' : 'Report unavailable'}
                </button>
              </div>
            </div>
          )}

          {/* Video Title */}
          <h1 className="text-lg md:text-xl font-medium text-white leading-snug">
            {video.title}
          </h1>

          {/* Channel Row & Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-[#212121]">
            {/* Channel Info & Subscribe */}
            <div id="top-row" className="flex items-center gap-3">
              <img
                src={video.channel.avatar}
                alt={video.channel.name}
                onClick={() => onSelectChannel?.(video.channel)}
                className="w-10 h-10 rounded-full object-cover border border-[#272727] cursor-pointer hover:opacity-90"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-medium text-sm text-white">
                  <button
                    type="button"
                    onClick={() => onSelectChannel?.(video.channel)}
                    className="hover:underline text-left cursor-pointer"
                  >
                    {video.channel.name}
                  </button>
                  {video.channel.verified && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#aaaaaa] fill-current" />
                  )}
                </div>
                <div className="type-caption-12-400 text-[#937776]">
                  {video.channel.subscribers} subscribers
                </div>
              </div>

              {/* Subscribe Button (Pill 50px+) */}
              <SubscribeButton isSubscribed={isSubscribed} onClick={handleSubscribe} />
            </div>

            {/* Action Bar (Bell dropdown, Like/Dislike, Share, AI, Save, More) */}
            <ActionButtonsBar
              className="max-w-full bg-transparent"
              showToast={false}
              notification={notificationLevel}
              initialLikeCount={video.likes}
              initialVote={isLiked ? 'like' : isDisliked ? 'dislike' : null}
              saved={isWatchLater}
              shareUrl={getShareUrl()}
              moreMenuItems={[
                { id: 'download', label: 'Download', icon: <Download className="w-4 h-4" /> },
                {
                  id: 'theatre',
                  label: isTheaterMode ? 'Exit Theatre mode' : 'Theatre mode',
                  icon: (
                    <div
                      className={`w-3.5 h-2.5 border-2 rounded-[2px] ${
                        isTheaterMode ? 'border-[#3ea6ff]' : 'border-current'
                      }`}
                    />
                  )
                },
                ...(onMinimizeVideo
                  ? [
                      {
                        id: 'miniplayer',
                        label: 'Miniplayer',
                        icon: <PictureInPicture2 className="w-4 h-4" />
                      }
                    ]
                  : []),
                {
                  id: 'clip',
                  label: 'Clip',
                  icon: <span className="text-sm leading-none w-4 text-center">✂</span>
                },
                ...(onReport
                  ? [
                      {
                        id: 'report',
                        label: 'Report video',
                        icon: <Flag className="w-4 h-4" />,
                        danger: true
                      }
                    ]
                  : []),
                ...(onOpenCopyrightClaim
                  ? [
                      {
                        id: 'copyright',
                        label: 'Copyright claim',
                        icon: <Scale className="w-4 h-4" />
                      }
                    ]
                  : [])
              ] as MoreMenuItem[]}
              onNotificationChange={(level) => {
                setNotificationLevel(level);
                if (level === 'unsubscribed') {
                  setIsSubscribed(false);
                  setShowNotificationBell(false);
                  triggerToast('Unsubscribed from channel');
                } else {
                  setIsSubscribed(true);
                  setShowNotificationBell(true);
                  triggerToast(
                    level === 'all'
                      ? 'Notifications set to All'
                      : level === 'personalized'
                        ? 'Notifications set to Personalized'
                        : 'Notifications turned off'
                  );
                }
              }}
              onVoteChange={(vote, nextCount) => {
                setIsLiked(vote === 'like');
                setIsDisliked(vote === 'dislike');
                setLikesCount(nextCount);
                if (vote === 'like') triggerToast('Added to Liked Videos');
              }}
              onShare={() => setShowShareModal(true)}
              onAiClick={() => triggerToast('AI highlights & summary triggered')}
              onSaveToggle={(nextSaved) => {
                onToggleWatchLater(video);
                triggerToast(nextSaved ? 'Saved to Watch Later' : 'Removed from Watch Later');
              }}
              onMoreAction={(actionId) => {
                if (actionId === 'download') {
                  triggerToast('Download feature is currently unavailable in this studio environment');
                } else if (actionId === 'theatre') {
                  const nextState = !isTheaterMode;
                  setIsTheaterMode(nextState);
                  triggerToast(nextState ? 'Theatre mode active' : 'Exited Theatre mode');
                } else if (actionId === 'miniplayer' && onMinimizeVideo) {
                  triggerToast('Miniplayer opened');
                  onMinimizeVideo(video);
                } else if (actionId === 'clip') {
                  triggerToast('Clip tool opened');
                } else if (actionId === 'report' && onReport) {
                  onReport({
                    targetType: 'video',
                    targetId: video.id,
                    targetTitle: video.title,
                    targetChannelHandle: video.channel.handle,
                    targetSource: video.source === 'external' ? 'external' : 'native',
                    targetYoutubeId: video.youtubeId
                  });
                } else if (actionId === 'copyright' && onOpenCopyrightClaim) {
                  onOpenCopyrightClaim({
                    targetType: 'video',
                    targetId: video.id,
                    targetTitle: video.title,
                    targetChannelHandle: video.channel.handle,
                    targetSource: video.source === 'external' ? 'external' : 'native',
                    targetYoutubeId: video.youtubeId
                  });
                }
              }}
            />
          </div>

          {/* Description Box (Expandable YouTube #212121 card) */}
          <div
            onClick={() => {
              if (!isDescExpanded) setIsDescExpanded(true);
            }}
            className={`p-3.5 bg-[#212121] rounded-[12px] transition-colors space-y-2 mt-4 border border-white/[0.05] ${
              isDescExpanded ? '' : 'hover:bg-[#272727] cursor-pointer'
            }`}
          >
            {/* Top Metadata Line: Views, Date & Preview Tags */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold text-white text-[14px]">
              <span>{video.views.toLocaleString()} views</span>
              <span aria-hidden="true">•</span>
              <span>{video.uploadedAt}</span>
              {video.tags && video.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 sm:ml-1">
                  {(isDescExpanded ? video.tags : video.tags.slice(0, 3)).map((tag, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerToast(`Tag: ${tag.startsWith('#') ? tag : `#${tag}`}`);
                      }}
                      className="text-[#3ea6ff] hover:underline font-mono text-[12px] font-medium cursor-pointer"
                    >
                      {tag.startsWith('#') ? tag : `#${tag}`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Collapsed Preview vs Full Formatted Description */}
            {!isDescExpanded ? (
              <p className="text-[14px] text-[#f1f1f1] leading-[20px] whitespace-pre-wrap line-clamp-2">
                {video.description || 'No description provided for this video.'}
              </p>
            ) : (
              <div className="space-y-4 pt-1">
                {/* Paid Promotion Notice */}
                {video.includesPaidPromotion && (
                  <PaidPromotionBadge brand={video.paidPromotionBrand} variant="inline" />
                )}

                {/* Full Description Text with inline clickable timestamps & links */}
                <div className="space-y-1">
                  {(video.description || 'No description provided for this video.')
                    .split('\n')
                    .map((line, idx) => renderDescriptionLine(line, idx))}
                </div>

                {/* Clickable Timestamps / Chapters */}
                {chapters.length > 0 && (
                  <div className="pt-3 border-t border-white/10 space-y-2.5">
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-white">
                      <Clock className="w-4 h-4 text-[#AAAAAA]" />
                      <span>Timestamps</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {chapters.map((ch, idx) => {
                        const nextChap = chapters[idx + 1];
                        const isActiveChapter =
                          currentTime >= ch.seconds &&
                          (!nextChap || currentTime < nextChap.seconds);
                        return (
                          <button
                            key={`${ch.timeStr}-${idx}`}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleJumpToChapter(ch.seconds, ch.title);
                            }}
                            className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                              isActiveChapter
                                ? 'bg-[#3ea6ff]/15 border border-[#3ea6ff]/30'
                                : 'bg-[#181818] hover:bg-[#2a2a2a] border border-white/[0.06]'
                            }`}
                          >
                            <span className="px-2 py-0.5 rounded bg-[#272727] text-[#3ea6ff] font-mono text-[12px] font-semibold shrink-0 tabular-nums">
                              {ch.timeStr}
                            </span>
                            <span className="text-[13px] text-[#f1f1f1] truncate flex-1">
                              {ch.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* External Links Section */}
                {externalLinks.length > 0 && (
                  <div className="pt-3 border-t border-white/10 space-y-2">
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-white">
                      <ExternalLink className="w-4 h-4 text-[#AAAAAA]" />
                      <span>External links</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {externalLinks.map((lnk, idx) => (
                        <a
                          key={idx}
                          href={lnk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#181818] hover:bg-[#2a2a2a] border border-white/10 text-[12px] font-medium text-[#3ea6ff] transition-colors"
                        >
                          <span className="truncate max-w-[220px]">{lnk.label}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Full Tags Section */}
                {video.tags && video.tags.length > 0 && (
                  <div className="pt-3 border-t border-white/10 space-y-2">
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-white">
                      <Hash className="w-4 h-4 text-[#AAAAAA]" />
                      <span>Tags</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {video.tags.map((tag, idx) => {
                        const normalized = tag.startsWith('#') ? tag : `#${tag}`;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(normalized, `Copied tag ${normalized}`);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#181818] hover:bg-[#2a2a2a] border border-white/[0.08] text-[12px] font-mono text-[#3ea6ff] transition-colors cursor-pointer"
                          >
                            {normalized}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Category Label & License Information */}
                <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
                  <div className="p-3 rounded-xl bg-[#181818] border border-white/[0.06] space-y-1.5">
                    <div className="flex items-center gap-1.5 font-semibold text-white">
                      <Tag className="w-3.5 h-3.5 text-[#AAAAAA]" />
                      <span>Category</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerToast(`Category: ${video.category}`);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#272727] hover:bg-[#333333] text-[#3ea6ff] font-medium transition-colors cursor-pointer"
                    >
                      {video.category}
                    </button>
                  </div>

                  <div className="p-3 rounded-xl bg-[#181818] border border-white/[0.06] space-y-1.5">
                    <div className="flex items-center gap-1.5 font-semibold text-white">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#AAAAAA]" />
                      <span>License</span>
                    </div>
                    <div className="text-[#cccccc] leading-snug">
                      Creative Commons Attribution license (reuse allowed)
                    </div>
                  </div>
                </div>

                {/* Copyright Claim Footer */}
                {onOpenCopyrightClaim && (
                  <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#aaaaaa]">
                    <span>
                      {video.source === 'external'
                        ? 'External embed — streams from external servers, not hosted by WeTube.'
                        : 'Believe this upload infringes your copyright?'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCopyrightClaim({
                          targetType: 'video',
                          targetId: video.id,
                          targetTitle: video.title,
                          targetChannelHandle: video.channel.handle,
                          targetSource: video.source === 'external' ? 'external' : 'native',
                          targetYoutubeId: video.youtubeId
                        });
                      }}
                      className="text-[#3ea6ff] hover:underline inline-flex items-center gap-1 font-medium cursor-pointer"
                    >
                      <Scale className="w-3 h-3" />
                      Submit copyright claim
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Show More / Show Less Button */}
            <div className="pt-0.5">
              <button
                type="button"
                aria-expanded={isDescExpanded}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsDescExpanded((prev) => !prev);
                }}
                className="text-[14px] font-bold text-white hover:text-[#cccccc] transition-colors cursor-pointer"
              >
                {isDescExpanded ? 'Show less' : '...more'}
              </button>
            </div>
          </div>

          {/* Comments Section */}
          <div className="pt-4 space-y-4">
            <div className="flex items-center gap-6">
              <h3 className="text-base font-semibold text-white">
                {comments.length} Comments
              </h3>
              
              {/* Dropdown selector to sort comments */}
              <div className="relative" ref={sortMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowSortDropdown(!showSortDropdown)}
                  className="text-xs font-medium text-[#f1f1f1] hover:text-white flex items-center gap-2 py-1.5 px-3 rounded-full hover:bg-[#272727] transition-colors"
                  aria-label="Sort comments"
                >
                  <ArrowUpDown className="w-4 h-4 text-[#aaaaaa]" />
                  <span>Sort by</span>
                </button>

                {showSortDropdown && (
                  <div className="absolute left-0 mt-2 w-48 bg-[#212121] border border-[#303030] rounded-[16px] py-1.5 shadow-2xl z-30 animate-fade-in">
                    <button
                      type="button"
                      onClick={() => {
                        setCommentSort('top');
                        setShowSortDropdown(false);
                      }}
                      className={`w-full px-4 py-2 text-left text-xs flex items-center justify-between hover:bg-[#2f2f2f] transition-colors ${
                        commentSort === 'top' ? 'text-[#2d98e1] font-medium' : 'text-[#f1f1f1]'
                      }`}
                    >
                      <span>Top comments</span>
                      {commentSort === 'top' && <Check className="w-3.5 h-3.5 text-[#2d98e1]" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCommentSort('newest');
                        setShowSortDropdown(false);
                      }}
                      className={`w-full px-4 py-2 text-left text-xs flex items-center justify-between hover:bg-[#2f2f2f] transition-colors ${
                        commentSort === 'newest' ? 'text-[#2d98e1] font-medium' : 'text-[#f1f1f1]'
                      }`}
                    >
                      <span>Newest first</span>
                      {commentSort === 'newest' && <Check className="w-3.5 h-3.5 text-[#2d98e1]" />}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Add Comment Input Form */}
            <form onSubmit={handleAddComment} className="flex gap-3">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80"
                alt="Your avatar"
                className="w-10 h-10 rounded-full object-cover shrink-0"
              />
              <div className="flex-1">
                <input
                  type="text"
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  onFocus={() => setIsCommentFocused(true)}
                  placeholder="Add a comment..."
                  className="w-full bg-transparent text-sm text-[#f1f1f1] placeholder-[#717171] border-b border-[#303030] focus:border-white focus:outline-none pb-1 transition-colors"
                />

                {isCommentFocused && (
                  <div className="flex justify-end gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCommentFocused(false);
                        setNewCommentText('');
                      }}
                      className="btn-ghost h-8 px-3 text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!newCommentText.trim()}
                      className="btn-accent h-8 px-4 text-xs font-medium disabled:opacity-40 disabled:pointer-events-none"
                    >
                      Comment
                    </button>
                  </div>
                )}
              </div>
            </form>

            {/* Comments List */}
            <div className="space-y-4 pt-2">
              {sortedComments.map((comment) => (
                <div key={comment.id} className="flex gap-3 group">
                  <img
                    src={comment.avatar}
                    alt={comment.author}
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">
                        {comment.author}
                      </span>
                      <span className="text-[11px] text-[#937776]">
                        {comment.timestamp}
                      </span>
                    </div>

                    <p className="text-xs text-[#f1f1f1] leading-relaxed">
                      {comment.text}
                    </p>

                    {/* Comment like / reply controls */}
                    <div className="flex items-center gap-3 pt-1 text-xs text-[#aaaaaa]">
                      <button className="flex items-center gap-1 hover:text-white">
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{comment.likes || ''}</span>
                      </button>
                      <button className="hover:text-white">
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                      <button className="hover:text-white font-medium">
                        Reply
                      </button>
                      {onReport && (
                        <button
                          type="button"
                          onClick={() =>
                            onReport({
                              targetType: 'comment',
                              targetId: comment.id,
                              targetTitle: `Comment by ${comment.author}: "${comment.text.slice(0, 80)}"`,
                              targetChannelHandle: `@${comment.author.replace(/\s+/g, '').toLowerCase()}`,
                              targetSource: 'native'
                            })
                          }
                          className="opacity-70 group-hover:opacity-100 hover:text-[#ff6b6b] inline-flex items-center gap-1 cursor-pointer transition-opacity"
                          title="Report comment"
                        >
                          <Flag className="w-3 h-3" />
                          <span>Report</span>
                        </button>
                      )}
                    </div>

                    {/* Replies if any */}
                    {comment.replies && comment.replies.length > 0 && (
                      <div className="pl-4 border-l border-[#303030] mt-3 space-y-3">
                        {comment.replies.map((reply) => (
                          <div key={reply.id} className="flex gap-2.5">
                            <img
                              src={reply.avatar}
                              alt={reply.author}
                              className="w-7 h-7 rounded-full object-cover shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-white">{reply.author}</span>
                                <span className="text-[10px] text-[#937776]">{reply.timestamp}</span>
                              </div>
                              <p className="text-xs text-[#e1e1e1] leading-relaxed">{reply.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Chat Drawer & Up Next Recommendations (Hidden in Theatre Mode) */}
        <div 
          className={`transition-all duration-300 ease-in-out space-y-4 ${
            isTheaterMode 
              ? 'opacity-0 max-h-0 overflow-hidden pointer-events-none scale-95 -translate-y-2 hidden' 
              : 'opacity-100 max-h-[5000px] scale-100 translate-y-0 lg:col-span-4 xl:col-span-4'
          }`}
        >
            {/* Companion Sponsor Card (top of right rail — strictly outside video iframe) */}
            {companionCampaign && canServeAds && formatEnabled.banner && (
              <CompanionAdCard
                campaign={companionCampaign}
                onCtaClick={handleAdCtaClick}
                onDismiss={() => {
                  setCompanionCampaign(null);
                  triggerToast('Sponsor card hidden');
                }}
              />
            )}

            {/* Live Chat Box (if live stream) */}
            {video.isLive && (
              <div className="bg-[#181818] border border-[#272727] rounded-[16px] overflow-hidden flex flex-col h-[460px] shadow-lg">
                {/* Chat Header */}
                <div className="px-4 py-3 border-b border-[#272727] flex items-center justify-between bg-[#1f1f1f]">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#e1002d] animate-pulse" />
                    <span className="text-xs font-semibold text-white">Top Chat Replay</span>
                  </div>
                  <span className="text-[10px] text-[#937776] font-mono">1.2K watching</span>
                </div>

                {/* Chat Messages Stream */}
                <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs">
                  {liveChatMessages.map((msg) => (
                    <div key={msg.id} className="flex items-start gap-2 leading-snug">
                      <img 
                        src={msg.avatar} 
                        alt={msg.user} 
                        className="w-5 h-5 rounded-full object-cover shrink-0 mt-0.5" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <span className="font-semibold text-[#aaaaaa] mr-1.5 hover:text-white cursor-pointer">
                          {msg.user}
                        </span>
                        {msg.badge === 'mod' && (
                          <span className="text-[9px] px-1 py-0.2 rounded bg-[#2d5ce1] text-white font-bold mr-1">
                            MOD
                          </span>
                        )}
                        {msg.badge === 'sponsor' && (
                          <span className="text-[9px] px-1 py-0.2 rounded bg-[#46c992] text-black font-bold mr-1">
                            VIP
                          </span>
                        )}
                        {msg.superChat && (
                          <span className="text-[10px] font-bold text-[#ffd600] mr-1">
                            {msg.superChat.amount}
                          </span>
                        )}
                        <span className="text-[#f1f1f1]">{msg.message}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Chat Input */}
                <form onSubmit={handleSendChatMessage} className="p-2 border-t border-[#272727] bg-[#1a1a1a] flex gap-2">
                  <input
                    type="text"
                    value={newChatMessage}
                    onChange={(e) => setNewChatMessage(e.target.value)}
                    placeholder="Chat as Alex Designer..."
                    className="flex-1 bg-[#121212] border border-[#303030] text-xs px-3 py-2 rounded-full text-white placeholder-[#717171] focus:outline-none focus:border-[#2d98e1]"
                  />
                  <button
                    type="submit"
                    disabled={!newChatMessage.trim()}
                    className="w-8 h-8 rounded-full bg-[#2d98e1] text-white flex items-center justify-center hover:opacity-90 disabled:opacity-40 transition-opacity shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}

            {/* Chapters Sidebar Section */}
            <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-3 space-y-2.5 shadow-md">
              <div className="flex items-center justify-between border-b border-[#272727] pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#46c992]/15 text-[#46c992] flex items-center justify-center">
                    <ListOrdered className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-semibold text-white">Video Chapters</span>
                </div>
                <span className="text-[10px] text-[#937776] font-mono">{chapters.length} sections</span>
              </div>

              <div className="space-y-1 max-h-64 overflow-y-auto no-scrollbar pr-1">
                {chapters.map((ch, idx) => {
                  const isActive = currentTime >= ch.seconds && (idx === chapters.length - 1 || currentTime < chapters[idx + 1].seconds);
                  return (
                    <button
                      key={idx}
                      onClick={() => handleJumpToChapter(ch.seconds, ch.title)}
                      className={`w-full text-left px-2.5 py-2 rounded-[10px] flex items-center justify-between text-xs transition-colors ${
                        isActive 
                          ? 'bg-[#2d98e1]/15 text-[#2d98e1] font-medium border border-[#2d98e1]/30' 
                          : 'text-[#f1f1f1] hover:bg-[#272727]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-[11px] text-[#2d98e1] shrink-0 font-semibold">
                          {ch.timeStr}
                        </span>
                        <span className="truncate text-xs">{ch.title}</span>
                      </div>
                      {isActive && <div className="w-1.5 h-1.5 rounded-full bg-[#2d98e1] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Horizontal 'More like this' Carousel based on matching tags */}
            {tagMatchedVideos.length > 0 && (
            <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-3 space-y-2.5 shadow-md">
              {/* Carousel Header with Navigation Arrows */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#2d98e1]/15 text-[#2d98e1] flex items-center justify-center">
                    <Tag className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-semibold text-white">More like this</span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => scrollCarousel('left')}
                    className="w-6 h-6 rounded-full bg-[#272727] hover:bg-[#383838] text-white flex items-center justify-center transition-colors"
                    title="Scroll left"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => scrollCarousel('right')}
                    className="w-6 h-6 rounded-full bg-[#272727] hover:bg-[#383838] text-white flex items-center justify-center transition-colors"
                    title="Scroll right"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Horizontal Scroll Track */}
              <div 
                ref={carouselRef}
                className="flex gap-3 overflow-x-auto scroll-smooth no-scrollbar pb-1 pt-0.5"
              >
                {tagMatchedVideos.map(({ video: relVid, matchingTag }) => (
                  <div
                    key={`carousel-${relVid.id}`}
                    onClick={() => onSelectVideo(relVid)}
                    className="w-44 shrink-0 group cursor-pointer space-y-1.5"
                  >
                    {/* Thumbnail 16:9 */}
                    <div className="relative aspect-video rounded-[10px] overflow-hidden bg-[#222222] border border-[#272727] group-hover:border-[#2d98e1]/50 transition-colors">
                      <img
                        src={relVid.thumbnail}
                        alt={relVid.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      {/* Tag pill overlay */}
                      <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-sm text-[9px] font-medium text-[#2d98e1] truncate max-w-[85%] border border-[#2d98e1]/30">
                        {matchingTag}
                      </div>
                      <div className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/80 text-[9px] font-mono text-white">
                        {relVid.duration}
                      </div>
                    </div>

                    {/* Meta */}
                    <div className="min-w-0">
                      <h5 className="text-[11px] font-medium text-white line-clamp-2 leading-tight group-hover:text-[#2d98e1] transition-colors">
                        {relVid.title}
                      </h5>
                      <p className="text-[10px] text-[#aaaaaa] mt-0.5 truncate">
                        {relVid.channel.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* Up Next Filter Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {["All", "From this channel", "Design Systems", "Recently uploaded"].map((chip, idx) => (
                <button
                  key={idx}
                  className={`h-7 px-3 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors ${
                    idx === 0 
                      ? 'bg-white text-black' 
                      : 'bg-[#272727] text-white hover:bg-[#383838]'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Related Videos List */}
            <div className="space-y-3">
              {relatedVideos.length === 0 ? (
                <div className="p-6 rounded-[16px] bg-[#181818] border border-[#272727] text-center space-y-3">
                  <p className="text-sm font-semibold text-white">No other videos uploaded yet</p>
                  <p className="text-xs text-[#aaaaaa]">
                    Upload another video to populate Up Next recommendations.
                  </p>
                  {onOpenUpload && (
                    <button
                      type="button"
                      onClick={onOpenUpload}
                      className="px-4 py-2 rounded-full bg-[#ff0033] hover:bg-[#e1002d] text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Upload Video
                    </button>
                  )}
                </div>
              ) : (
                relatedVideos.map((relVid) => (
                  <div
                    key={relVid.id}
                    onClick={() => onSelectVideo(relVid)}
                    className="flex gap-2 group cursor-pointer hover:bg-[#1a1a1a] p-1.5 rounded-[12px] transition-colors"
                  >
                    {/* Thumbnail 16:9 compact */}
                    <div className="relative w-40 aspect-video rounded-[10px] overflow-hidden bg-[#222222] shrink-0 border border-[#272727]">
                      <img
                        src={relVid.thumbnail}
                        alt={relVid.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/80 text-[10px] font-mono text-white">
                        {relVid.duration}
                      </div>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0 pr-1">
                      <h4 className="text-xs font-medium text-white line-clamp-2 leading-snug group-hover:text-[#2d98e1] transition-colors">
                        {relVid.title}
                      </h4>
                      <div className="text-[11px] text-[#aaaaaa] mt-1 truncate">
                        {relVid.channel.name}
                      </div>
                      <div className="text-[10px] text-[#937776]">
                        {relVid.views.toLocaleString()} views • {relVid.uploadedAt}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      {/* YouTube Dark Share Modal Popup */}
      {showShareModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowShareModal(false)}
        >
          <div 
            className="bg-[#212121] border border-[#383838] w-full max-w-[520px] rounded-[24px] p-6 shadow-2xl relative text-white space-y-5 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#303030] pb-3.5">
              <h3 className="text-base font-semibold text-white">Share</h3>
              <button 
                onClick={() => setShowShareModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#aaaaaa] hover:text-white hover:bg-[#333333] transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Social Share Icons Grid */}
            <div className="grid grid-cols-4 gap-3 py-1">
              {sharePlatforms.map((platform, i) => (
                <button
                  key={i}
                  onClick={platform.action}
                  className="flex flex-col items-center gap-2 group p-2 rounded-2xl hover:bg-[#2b2b2b] transition-all cursor-pointer"
                >
                  <div className={`w-12 h-12 rounded-full ${platform.color} ${platform.textColor} flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform`}>
                    {platform.icon}
                  </div>
                  <span className="text-[11px] font-medium text-[#cccccc] group-hover:text-white truncate max-w-full">
                    {platform.name}
                  </span>
                </button>
              ))}
            </div>

            {/* Copy Link Input Bar */}
            <div className="bg-[#121212] border border-[#303030] rounded-[16px] p-3 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={getShareUrl()}
                  className="flex-1 bg-transparent text-xs text-[#e1e1e1] font-mono focus:outline-none select-all px-1.5 py-1"
                />
                <button
                  onClick={() => copyToClipboard(getShareUrl())}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    isCopied 
                      ? 'bg-[#46c992] text-black' 
                      : 'bg-[#2d98e1] hover:bg-[#2680be] text-white'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Start at Timestamp Toggle Option */}
              <label className="flex items-center gap-2 text-xs text-[#aaaaaa] cursor-pointer hover:text-white pt-2 border-t border-[#222222]">
                <input
                  type="checkbox"
                  checked={startAtTime}
                  onChange={(e) => setStartAtTime(e.target.checked)}
                  className="w-4 h-4 rounded bg-[#272727] border-[#444444] text-[#2d98e1] focus:ring-0 cursor-pointer accent-[#2d98e1]"
                />
                <span>Start at <strong className="font-mono text-white">{formatTime(currentTime)}</strong></span>
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
