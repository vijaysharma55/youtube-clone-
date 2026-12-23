import React, { useEffect, useRef, useState } from 'react';
import { X, SkipForward, ExternalLink, RotateCcw, Clock } from 'lucide-react';
import type { InternalAdCampaign } from '../../types/monetization';
import { AD_FREQUENCY_LIMITS } from '../../types/monetization';
import { SponsoredBadge } from './SponsoredBadge';

/* =========================================================================
   1. PRE-ROLL & MID-ROLL VIDEO SLATE OVERLAY
   - Skippable after 5s OR 5s non-skippable bumper
   - Timer pauses when document tab is hidden or adPaused is true
   - For external YouTube-link videos, pre-roll sits strictly BEFORE the iframe mounts
   ========================================================================= */

interface VideoAdSlateProps {
  campaign: InternalAdCampaign;
  mode: 'pre_roll' | 'mid_roll';
  isExternalPreRoll?: boolean;
  onComplete: () => void;
  onSkip: () => void;
  onCtaClick: (campaign: InternalAdCampaign) => void;
}

export const VideoAdSlate: React.FC<VideoAdSlateProps> = ({
  campaign,
  mode,
  isExternalPreRoll = false,
  onComplete,
  onSkip,
  onCtaClick
}) => {
  const skipDelay = campaign.skippable ? 5 : campaign.durationSeconds;
  const totalSeconds = Math.max(campaign.durationSeconds, campaign.skippable ? 6 : 5);
  const [elapsed, setElapsed] = useState(0);
  const [tabHidden, setTabHidden] = useState(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    setElapsed(0);
    completedRef.current = false;
  }, [campaign.id, mode]);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (tabHidden || completedRef.current) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.25;
        if (next >= totalSeconds) {
          window.clearInterval(id);
          return totalSeconds;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [tabHidden, totalSeconds, campaign.id, mode]);

  useEffect(() => {
    if (elapsed >= totalSeconds && !completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current();
    }
  }, [elapsed, totalSeconds]);

  const canSkip = campaign.skippable && elapsed >= skipDelay;
  const secondsUntilSkip = Math.max(0, Math.ceil(skipDelay - elapsed));
  const secondsRemaining = Math.max(0, Math.ceil(totalSeconds - elapsed));
  const progressPct = Math.min(100, (elapsed / totalSeconds) * 100);

  return (
    <div
      className="relative w-full h-full bg-[#0b0b0b] overflow-hidden flex flex-col justify-between p-3 sm:p-5 select-none"
      role="region"
      aria-label={mode === 'pre_roll' ? 'Pre-roll sponsored message' : 'Mid-roll sponsored break'}
    >
      {/* Background campaign image with dark scrim */}
      <img
        src={campaign.imageUrl}
        alt={campaign.advertiser}
        className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/70 pointer-events-none" />

      {/* Top Row: Sponsored Badge + Mode Chip */}
      <div className="relative z-10 flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <SponsoredBadge campaign={campaign} />
          <span className="px-2 py-0.5 rounded bg-black/60 border border-white/10 text-[10px] font-medium text-[#cccccc] inline-flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#eab308]" />
            {mode === 'pre_roll'
              ? isExternalPreRoll
                ? 'WeTube Pre-roll (outside player)'
                : 'Before video'
              : 'Mid-roll break'}
          </span>
          {tabHidden && (
            <span className="px-2 py-0.5 rounded bg-[#eab308]/20 text-[#eab308] text-[10px] font-medium">
              Paused
            </span>
          )}
        </div>

        <span className="text-[11px] font-mono text-[#e5e5e5] bg-black/65 px-2 py-1 rounded border border-white/10 shrink-0">
          {secondsRemaining}s left
        </span>
      </div>

      {/* Center Campaign Message */}
      <div className="relative z-10 my-auto max-w-xl mx-auto text-center space-y-2 sm:space-y-3 py-2">
        <div
          className="inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold border"
          style={{
            backgroundColor: `${campaign.accentHex}22`,
            color: campaign.accentHex,
            borderColor: `${campaign.accentHex}55`
          }}
        >
          {campaign.advertiser} • {campaign.domain}
        </div>
        <h3 className="text-base sm:text-2xl font-bold text-white leading-tight drop-shadow">
          {campaign.headline}
        </h3>
        <p className="hidden sm:block text-xs sm:text-sm text-[#d4d4d4] max-w-md mx-auto">
          {campaign.description}
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={() => onCtaClick(campaign)}
            className="px-5 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-bold inline-flex items-center gap-1.5 shadow-lg cursor-pointer transition-transform hover:scale-105"
          >
            <span>{campaign.ctaLabel}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Row: Yellow Progress + Skip / Bumper Status */}
      <div className="relative z-10 space-y-2.5">
        <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#eab308] transition-[width] duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] text-[#cccccc] truncate">
            {mode === 'pre_roll' && isExternalPreRoll
              ? 'External YouTube player opens right after this message.'
              : mode === 'mid_roll'
                ? 'Your video will resume at the exact paused timestamp.'
                : 'Internal WeTube campaign • Zero external ad networks'}
          </span>

          {campaign.skippable ? (
            canSkip ? (
              <button
                type="button"
                onClick={onSkip}
                className="shrink-0 px-4 py-1.5 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-bold inline-flex items-center gap-1.5 shadow-xl cursor-pointer transition-transform hover:scale-105"
              >
                <span>Skip Ad</span>
                <SkipForward className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <div className="shrink-0 px-3.5 py-1.5 rounded-full bg-black/80 border border-white/20 text-xs font-semibold text-white">
                Skip in {secondsUntilSkip}s
              </div>
            )
          ) : (
            <div className="shrink-0 px-3.5 py-1.5 rounded-full bg-black/80 border border-white/20 text-xs font-medium text-[#e5e5e5]">
              Ad ends in {secondsRemaining}s
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   2. POST-ROLL END CARD OVERLAY (NATIVE VIDEOS ONLY)
   ========================================================================= */

interface PostRollAdOverlayProps {
  campaign: InternalAdCampaign;
  nextVideoTitle?: string;
  onSkipToNext: () => void;
  onReplay: () => void;
  onCtaClick: (campaign: InternalAdCampaign) => void;
}

export const PostRollAdOverlay: React.FC<PostRollAdOverlayProps> = ({
  campaign,
  nextVideoTitle,
  onSkipToNext,
  onReplay,
  onCtaClick
}) => {
  return (
    <div
      className="relative w-full h-full bg-[#0b0b0b] flex flex-col justify-between p-4 sm:p-6 overflow-hidden"
      role="region"
      aria-label="Post-roll sponsored recommendation"
    >
      <img
        src={campaign.imageUrl}
        alt={campaign.advertiser}
        className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/65 to-black/75 pointer-events-none" />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <SponsoredBadge campaign={campaign} />
        <button
          type="button"
          onClick={onReplay}
          className="px-3 py-1.5 rounded-full bg-black/70 hover:bg-black text-white text-xs font-medium border border-white/15 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Replay
        </button>
      </div>

      <div className="relative z-10 my-auto max-w-lg mx-auto text-center space-y-2.5">
        <div className="text-[11px] uppercase tracking-wider text-[#eab308] font-semibold">
          Up Next Sponsor • {campaign.advertiser}
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
          {campaign.headline}
        </h3>
        <p className="text-xs text-[#d4d4d4]">{campaign.description}</p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => onCtaClick(campaign)}
            className="px-4 py-2 rounded-full bg-[#272727] hover:bg-[#3a3a3a] border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {campaign.ctaLabel}
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onSkipToNext}
            className="px-5 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Skip to Next Video</span>
            <SkipForward className="w-3.5 h-3.5 fill-current" />
          </button>
        </div>
      </div>

      <div className="relative z-10 text-center text-[11px] text-[#aaaaaa] truncate">
        {nextVideoTitle ? `Next: ${nextVideoTitle}` : 'Thanks for watching on WeTube'}
      </div>
    </div>
  );
};

/* =========================================================================
   3. DISMISSIBLE BANNER OVERLAY
   - Desktop inside player sits cleanly above control bar
   - Mobile / External YouTube videos dock OUTSIDE below player frame
   - Visible × close from second zero; auto-dismisses after 12s
   ========================================================================= */

interface PlayerBannerOverlayProps {
  campaign: InternalAdCampaign;
  placement: 'inside-player' | 'below-player';
  onClose: () => void;
  onCtaClick: (campaign: InternalAdCampaign) => void;
}

export const PlayerBannerOverlay: React.FC<PlayerBannerOverlayProps> = ({
  campaign,
  placement,
  onClose,
  onCtaClick
}) => {
  useEffect(() => {
    const timer = window.setTimeout(onClose, AD_FREQUENCY_LIMITS.bannerAutoDismissMs);
    return () => window.clearTimeout(timer);
  }, [campaign.id, onClose]);

  const containerClass =
    placement === 'inside-player'
      ? 'absolute bottom-[74px] left-1/2 -translate-x-1/2 z-25 w-[min(92%,560px)] rounded-xl bg-[#181818]/92 backdrop-blur-md border border-white/15 shadow-2xl px-3.5 py-2.5 flex items-center justify-between gap-3'
      : 'w-full rounded-xl bg-[#181818] border border-[#2e2e2e] px-3.5 py-2.5 flex items-center justify-between gap-3';

  return (
    <div className={containerClass} role="complementary" aria-label="Sponsored banner overlay">
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={campaign.imageUrl}
          alt={campaign.advertiser}
          className="w-11 h-11 rounded-lg object-cover shrink-0 border border-white/10"
        />
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <SponsoredBadge campaign={campaign} compact />
            <span className="text-[11px] font-semibold text-white truncate">
              {campaign.advertiser}
            </span>
          </div>
          <p className="text-xs text-[#dddddd] truncate">{campaign.headline}</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onCtaClick(campaign)}
          className="hidden sm:inline-flex px-3 py-1.5 rounded-full bg-[#3ea6ff] hover:bg-[#5eb6ff] text-[#0f0f0f] text-[11px] font-bold cursor-pointer"
        >
          {campaign.ctaLabel}
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close ad banner"
          title="Close banner"
          className="w-7 h-7 rounded-full bg-[#272727] hover:bg-[#3a3a3a] text-[#e5e5e5] flex items-center justify-center cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

/* =========================================================================
   4. WATCH PAGE COMPANION SPONSOR CARD (RIGHT RAIL)
   ========================================================================= */

interface CompanionAdCardProps {
  campaign: InternalAdCampaign;
  onCtaClick: (campaign: InternalAdCampaign) => void;
  onDismiss: () => void;
}

export const CompanionAdCard: React.FC<CompanionAdCardProps> = ({
  campaign,
  onCtaClick,
  onDismiss
}) => {
  return (
    <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-3 space-y-2.5 shadow-md">
      <div className="flex items-center justify-between gap-2">
        <SponsoredBadge campaign={campaign} compact />
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded-full hover:bg-[#272727] text-[#8a8a8a] hover:text-white cursor-pointer"
          title="Hide sponsor card"
          aria-label="Hide sponsor card"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <img
          src={campaign.imageUrl}
          alt={campaign.advertiser}
          className="w-20 aspect-video rounded-lg object-cover shrink-0 border border-[#2e2e2e]"
        />
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="text-xs font-semibold text-white line-clamp-2 leading-snug">
            {campaign.headline}
          </div>
          <div className="text-[10px] text-[#9a9a9a] truncate">{campaign.domain}</div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onCtaClick(campaign)}
        className="w-full min-h-[34px] rounded-full bg-[#272727] hover:bg-[#383838] text-[#3ea6ff] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
      >
        <span>{campaign.ctaLabel}</span>
        <ExternalLink className="w-3 h-3" />
      </button>
    </div>
  );
};
