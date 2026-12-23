import React, { useState, useRef, useEffect } from 'react';
import { Info, ShieldCheck, X, Megaphone } from 'lucide-react';
import type { InternalAdCampaign } from '../../types/monetization';

interface SponsoredBadgeProps {
  campaign: InternalAdCampaign;
  compact?: boolean;
  align?: 'left' | 'right';
}

export const SponsoredBadge: React.FC<SponsoredBadgeProps> = ({
  campaign,
  compact = false,
  align = 'left'
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={`inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/75 backdrop-blur-sm text-white hover:bg-black/90 transition-colors cursor-pointer ${
          compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
        }`}
        aria-expanded={open}
        aria-label="Why am I seeing this sponsored promotion?"
      >
        <span className="font-bold text-[#eab308] tracking-wide">Sponsored</span>
        <span className="text-[#aaaaaa] hidden sm:inline">• {campaign.badgeText}</span>
        <Info className={compact ? 'w-3 h-3 text-[#cccccc]' : 'w-3.5 h-3.5 text-[#cccccc]'} />
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute top-full mt-2 z-50 w-72 sm:w-80 rounded-xl bg-[#212121] border border-[#3a3a3a] shadow-2xl p-3.5 text-left space-y-2.5 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
          role="dialog"
          aria-label="Why am I seeing this?"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-white">Why am I seeing this?</div>
              <div className="text-[11px] text-[#aaaaaa]">{campaign.advertiser}</div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-full hover:bg-[#333333] text-[#aaaaaa] hover:text-white cursor-pointer"
              aria-label="Close disclosure"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-[11px] text-[#e1e1e1] leading-relaxed">{campaign.whyText}</p>

          <div className="pt-2 border-t border-[#333333] flex items-center gap-1.5 text-[10px] text-[#46c992]">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Self-contained WeTube ads • Zero third-party tracking • Session-capped</span>
          </div>
        </div>
      )}
    </div>
  );
};

interface PaidPromotionBadgeProps {
  brand?: string;
  variant?: 'overlay' | 'inline';
}

export const PaidPromotionBadge: React.FC<PaidPromotionBadgeProps> = ({
  brand,
  variant = 'inline'
}) => {
  if (variant === 'overlay') {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/80 backdrop-blur-sm border border-white/15 text-[11px] font-medium text-white shadow-lg">
        <Megaphone className="w-3.5 h-3.5 text-[#3ea6ff]" />
        <span>
          Includes paid promotion{brand ? ` • ${brand}` : ''}
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#3ea6ff]/15 border border-[#3ea6ff]/30 text-[11px] font-medium text-[#3ea6ff]">
      <Megaphone className="w-3.5 h-3.5 shrink-0" />
      <span>
        Includes paid promotion{brand ? ` by ${brand}` : ''}
      </span>
    </div>
  );
};
