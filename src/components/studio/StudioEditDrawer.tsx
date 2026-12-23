import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  ImagePlus,
  Globe,
  Link2,
  Lock,
  DollarSign,
  Info,
  Save,
  RotateCcw,
  Shield,
  Megaphone,
  CheckCircle2,
  AlertTriangle,
  Ban,
  PowerOff
} from 'lucide-react';
import { CATEGORIES, Video } from '../../data/mockData';
import { ROLE_PERMISSIONS, StudioRole } from '../../types/studio';
import {
  estimateVideoEarnings,
  getVideoMonetizationInfo
} from '../../types/monetization';

const EDIT_CATEGORIES = CATEGORIES.filter(
  (c) => !['All', 'Trending', 'Recently uploaded', 'Watched', 'Live'].includes(c)
);

interface StudioEditDrawerProps {
  video: Video | null;
  role: StudioRole;
  globalAdsEnabled?: boolean;
  onClose: () => void;
  onSave: (videoId: string, patch: Partial<Video>) => void;
  onRequestReview?: (video: Video) => void;
  onNotify: (message: string) => void;
}

export const StudioEditDrawer: React.FC<StudioEditDrawerProps> = ({
  video,
  role,
  globalAdsEnabled = true,
  onClose,
  onSave,
  onRequestReview,
  onNotify
}) => {
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const perms = ROLE_PERMISSIONS[role];

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [category, setCategory] = useState(EDIT_CATEGORIES[0] || 'Tech & AI');
  const [visibility, setVisibility] = useState<'public' | 'unlisted' | 'private'>('public');
  const [monetizationEnabled, setMonetizationEnabled] = useState(true);
  const [preRoll, setPreRoll] = useState(true);
  const [midRoll, setMidRoll] = useState(true);
  const [postRoll, setPostRoll] = useState(true);
  const [banner, setBanner] = useState(true);
  const [includesPaidPromotion, setIncludesPaidPromotion] = useState(false);
  const [paidPromotionBrand, setPaidPromotionBrand] = useState('');

  useEffect(() => {
    if (!video) return;
    setTitle(video.title);
    setDescription(video.description || '');
    setThumbnail(video.thumbnail);
    setCategory(video.category || EDIT_CATEGORIES[0] || 'Tech & AI');
    setVisibility(video.visibility || 'public');
    setMonetizationEnabled(video.monetizationEnabled !== false);
    setPreRoll(video.monetizationFormats?.preRoll !== false);
    setMidRoll(video.monetizationFormats?.midRoll !== false);
    setPostRoll(video.monetizationFormats?.postRoll !== false);
    setBanner(video.monetizationFormats?.banner !== false);
    setIncludesPaidPromotion(Boolean(video.includesPaidPromotion));
    setPaidPromotionBrand(video.paidPromotionBrand || '');
  }, [video]);

  if (!video) return null;

  const isExternal = video.source === 'external';
  const eligibleMidRoll = !isExternal && (video.durationSeconds || 0) >= 480;

  const draftVideo: Video = {
    ...video,
    visibility,
    monetizationEnabled,
    includesPaidPromotion,
    paidPromotionBrand
  };
  const mInfo = getVideoMonetizationInfo(draftVideo, globalAdsEnabled);
  const est = estimateVideoEarnings(draftVideo, globalAdsEnabled);

  const isDirty =
    title !== video.title ||
    description !== (video.description || '') ||
    thumbnail !== video.thumbnail ||
    category !== video.category ||
    visibility !== (video.visibility || 'public') ||
    monetizationEnabled !== (video.monetizationEnabled !== false) ||
    preRoll !== (video.monetizationFormats?.preRoll !== false) ||
    midRoll !== (video.monetizationFormats?.midRoll !== false) ||
    postRoll !== (video.monetizationFormats?.postRoll !== false) ||
    banner !== (video.monetizationFormats?.banner !== false) ||
    includesPaidPromotion !== Boolean(video.includesPaidPromotion) ||
    paidPromotionBrand !== (video.paidPromotionBrand || '');

  const handleThumbChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setThumbnail(reader.result);
        onNotify('Thumbnail preview updated');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDiscard = () => {
    setTitle(video.title);
    setDescription(video.description || '');
    setThumbnail(video.thumbnail);
    setCategory(video.category || EDIT_CATEGORIES[0] || 'Tech & AI');
    setVisibility(video.visibility || 'public');
    setMonetizationEnabled(video.monetizationEnabled !== false);
    setPreRoll(video.monetizationFormats?.preRoll !== false);
    setMidRoll(video.monetizationFormats?.midRoll !== false);
    setPostRoll(video.monetizationFormats?.postRoll !== false);
    setBanner(video.monetizationFormats?.banner !== false);
    setIncludesPaidPromotion(Boolean(video.includesPaidPromotion));
    setPaidPromotionBrand(video.paidPromotionBrand || '');
    onNotify('Changes discarded');
  };

  const handleSave = () => {
    if (!title.trim()) {
      onNotify('Title is required.');
      return;
    }
    if (visibility === 'public' && !perms.canPublishPublic && (video.visibility || 'public') !== 'public') {
      onNotify(`${perms.label} role cannot publish publicly.`);
      return;
    }
    onSave(video.id, {
      title: title.trim(),
      description: description.trim(),
      thumbnail,
      category,
      visibility,
      monetizationEnabled,
      monetizationFormats: { preRoll, midRoll, postRoll, banner },
      includesPaidPromotion,
      paidPromotionBrand: includesPaidPromotion ? paidPromotionBrand.trim() || undefined : undefined
    });
    onNotify('Video details saved');
    onClose();
  };

  const StatusIcon =
    mInfo.status === 'eligible'
      ? CheckCircle2
      : mInfo.status === 'limited'
        ? AlertTriangle
        : mInfo.status === 'ineligible'
          ? Ban
          : PowerOff;

  const statusTone =
    mInfo.status === 'eligible'
      ? 'bg-[#2ba640]/15 text-[#2ba640] border-[#2ba640]/30'
      : mInfo.status === 'limited'
        ? 'bg-[#eab308]/15 text-[#eab308] border-[#eab308]/30'
        : mInfo.status === 'ineligible'
          ? 'bg-[#e1002d]/15 text-[#ff6b6b] border-[#e1002d]/30'
          : 'bg-[#272727] text-[#aaaaaa] border-[#3a3a3a]';

  return (
    <div
      className="fixed inset-0 z-[95] flex justify-end bg-black/70 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Edit video details"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-[540px] h-full bg-[#181818] border-l border-[#2e2e2e] shadow-2xl flex flex-col text-[#f1f1f1]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#2e2e2e] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-white truncate">Edit video details</h3>
            <div className="flex items-center gap-2 text-[11px] text-[#aaaaaa] mt-0.5">
              <span>{isExternal ? 'External (YouTube Embed)' : 'Native WeTube video'}</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-[#3ea6ff]">
                <Shield className="w-3 h-3" /> {perms.label}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#aaaaaa] hover:text-white hover:bg-[#2a2a2a] cursor-pointer"
            aria-label="Close editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hidden Thumbnail Input */}
        <input
          ref={thumbInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleThumbChange}
        />

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Thumbnail Preview & Replace */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#f1f1f1]">Thumbnail</label>
              <button
                type="button"
                onClick={() => thumbInputRef.current?.click()}
                className="text-xs font-medium text-[#3ea6ff] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                Replace thumbnail
              </button>
            </div>

            <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-[#2e2e2e]">
              <img src={thumbnail} alt={title} className="w-full h-full object-cover" />
              {isExternal && (
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 text-[#3ea6ff] text-[10px] font-semibold border border-[#3ea6ff]/40">
                  External Source
                </span>
              )}
              <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono">
                {video.duration}
              </span>
            </div>

            {isExternal && (
              <div className="rounded-lg bg-[#3ea6ff]/10 border border-[#3ea6ff]/30 px-3 py-2 flex items-start gap-2 text-[11px] text-[#cccccc]">
                <Info className="w-3.5 h-3.5 text-[#3ea6ff] shrink-0 mt-0.5" />
                <span>
                  This video streams externally from YouTube. Custom thumbnail updates and WeTube UI
                  ads apply only outside the embedded player.
                </span>
              </div>
            )}
          </div>

          {/* Title */}
          <div className="bg-[#121212] border border-[#2e2e2e] focus-within:border-[#3ea6ff] rounded-xl p-3">
            <label className="text-xs text-[#aaaaaa] block mb-1">Title (required)</label>
            <input
              type="text"
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-transparent text-sm text-white outline-none"
            />
            <div className="text-right text-[11px] text-[#717171] mt-1">{title.length}/100</div>
          </div>

          {/* Description */}
          <div className="bg-[#121212] border border-[#2e2e2e] focus-within:border-[#3ea6ff] rounded-xl p-3">
            <label className="text-xs text-[#aaaaaa] block mb-1">Description</label>
            <textarea
              rows={4}
              maxLength={5000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-transparent text-sm text-white outline-none resize-none leading-relaxed"
            />
            <div className="text-right text-[11px] text-[#717171] mt-1">
              {description.length}/5000
            </div>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#f1f1f1]">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[44px] bg-[#121212] border border-[#2e2e2e] focus:border-[#3ea6ff] rounded-xl px-3 py-2 text-sm text-white outline-none cursor-pointer"
            >
              {EDIT_CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-[#212121] text-white">
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Visibility */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#f1f1f1]">Visibility</label>
            <div className="space-y-2">
              {(
                [
                  {
                    id: 'public',
                    label: 'Public',
                    desc: 'Everyone on WeTube can watch this video.',
                    icon: Globe
                  },
                  {
                    id: 'unlisted',
                    label: 'Unlisted',
                    desc: 'Anyone with the WeTube link can watch.',
                    icon: Link2
                  },
                  {
                    id: 'private',
                    label: 'Private',
                    desc: 'Hidden from the public feed (only you can view).',
                    icon: Lock
                  }
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const locked =
                  item.id === 'public' &&
                  !perms.canPublishPublic &&
                  (video.visibility || 'public') !== 'public';
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                      visibility === item.id
                        ? 'bg-[#252525] border-[#3ea6ff]'
                        : 'bg-[#121212] border-[#2e2e2e]'
                    } ${locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-[#4a4a4a]'}`}
                  >
                    <input
                      type="radio"
                      name="studioVisibility"
                      disabled={locked}
                      checked={visibility === item.id}
                      onChange={() => setVisibility(item.id)}
                      className="mt-1 accent-[#3ea6ff]"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 text-[#aaaaaa]" />
                        <span>{item.label}</span>
                        {locked && (
                          <span className="text-[10px] text-[#eab308]">(Owner/Manager only)</span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#aaaaaa] mt-0.5">{item.desc}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Paid Promotion Disclosure */}
          <div className="p-3.5 rounded-xl bg-[#121212] border border-[#2e2e2e] space-y-2.5">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includesPaidPromotion}
                onChange={(e) => setIncludesPaidPromotion(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#3ea6ff]"
              />
              <div>
                <div className="text-sm font-medium text-white flex items-center gap-1.5">
                  <Megaphone className="w-3.5 h-3.5 text-[#3ea6ff]" />
                  Includes paid promotion
                </div>
                <div className="text-[11px] text-[#aaaaaa]">
                  Shows a disclosure badge on the Watch page for the first 10s and inside the description.
                </div>
              </div>
            </label>
            {includesPaidPromotion && (
              <input
                type="text"
                value={paidPromotionBrand}
                maxLength={60}
                onChange={(e) => setPaidPromotionBrand(e.target.value)}
                placeholder="Sponsor / brand name (optional)"
                className="w-full min-h-[38px] px-3 rounded-lg bg-[#181818] border border-[#2e2e2e] focus:border-[#3ea6ff] text-xs text-white outline-none"
              />
            )}
          </div>

          {/* Monetization Eligibility, Toggle, Formats & Per-Video Estimate */}
          <div className="p-4 rounded-xl bg-[#121212] border border-[#2e2e2e] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <DollarSign className="w-4.5 h-4.5 text-[#2ba640] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-white flex flex-wrap items-center gap-2">
                    <span>WeTube Monetization</span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusTone}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {mInfo.label}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#aaaaaa] mt-0.5">{mInfo.reason}</div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={monetizationEnabled}
                disabled={!perms.canManageMonetization}
                onClick={() => setMonetizationEnabled((prev) => !prev)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                  monetizationEnabled ? 'bg-[#2ba640]' : 'bg-[#3e3e3e]'
                } ${!perms.canManageMonetization ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    monetizationEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {(mInfo.status === 'limited' || mInfo.status === 'ineligible') && onRequestReview && video.monetizationStatus !== 'under_review' && (
              <button
                type="button"
                onClick={() => onRequestReview(video)}
                className="px-3.5 py-1.5 rounded-full bg-[#3ea6ff]/15 hover:bg-[#3ea6ff]/25 text-[#3ea6ff] text-[11px] font-semibold cursor-pointer"
              >
                Request human review
              </button>
            )}

            {/* Format-Level Toggles */}
            {monetizationEnabled && (
              <div className="space-y-2 pt-3 border-t border-[#252525]">
                <div className="text-[11px] font-semibold text-[#cccccc] uppercase tracking-wide">
                  Ad Slot Formats {!perms.canManageMonetization && '(Owner only)'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      label: 'Pre-roll slate',
                      checked: preRoll,
                      disabled: !perms.canManageMonetization,
                      onChange: setPreRoll,
                      note: isExternal ? 'Outside iframe' : 'Before video'
                    },
                    {
                      label: 'Mid-roll breaks',
                      checked: midRoll && eligibleMidRoll,
                      disabled: !perms.canManageMonetization || !eligibleMidRoll,
                      onChange: setMidRoll,
                      note: isExternal ? 'Disabled (external)' : eligibleMidRoll ? 'Video > 8 min' : 'Needs > 8 min'
                    },
                    {
                      label: 'Post-roll card',
                      checked: postRoll && !isExternal,
                      disabled: !perms.canManageMonetization || isExternal,
                      onChange: setPostRoll,
                      note: isExternal ? 'Disabled (external)' : 'After video'
                    },
                    {
                      label: 'Player banner',
                      checked: banner,
                      disabled: !perms.canManageMonetization,
                      onChange: setBanner,
                      note: isExternal ? 'Below player' : 'Dismissible'
                    }
                  ].map((fmt) => (
                    <label
                      key={fmt.label}
                      className={`p-2.5 rounded-lg border flex items-start gap-2 ${
                        fmt.disabled
                          ? 'bg-[#181818] border-[#252525] opacity-50 cursor-not-allowed'
                          : 'bg-[#181818] border-[#2e2e2e] hover:border-[#444] cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={fmt.checked}
                        disabled={fmt.disabled}
                        onChange={(e) => fmt.onChange(e.target.checked)}
                        className="mt-0.5 accent-[#2ba640]"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-white truncate">{fmt.label}</div>
                        <div className="text-[10px] text-[#8a8a8a]">{fmt.note}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Estimated Per-Video Earnings Placeholder */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#252525] text-center">
              <div className="p-2 rounded-lg bg-[#181818]">
                <div className="text-xs font-bold text-white">${est.grossUsd.toFixed(2)}</div>
                <div className="text-[10px] text-[#8a8a8a]">Est. Gross</div>
              </div>
              <div className="p-2 rounded-lg bg-[#181818]">
                <div className="text-xs font-bold text-[#2ba640]">${est.creatorShareUsd.toFixed(2)}</div>
                <div className="text-[10px] text-[#8a8a8a]">Your 55% Share</div>
              </div>
              <div className="p-2 rounded-lg bg-[#181818]">
                <div className="text-xs font-bold text-[#3ea6ff]">${est.rpmUsd.toFixed(2)}</div>
                <div className="text-[10px] text-[#8a8a8a]">Est. RPM</div>
              </div>
            </div>
            <p className="text-[10px] text-[#7a7a7a]">
              Illustrative estimate only (55/45 video split). No external ad networks or live billing active.
            </p>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="px-5 py-3.5 border-t border-[#2e2e2e] bg-[#181818] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            disabled={!isDirty}
            onClick={handleDiscard}
            className="min-h-[42px] px-4 py-2 rounded-full bg-[#272727] hover:bg-[#383838] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-[#f1f1f1] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Discard
          </button>
          <button
            type="button"
            disabled={!isDirty || !title.trim()}
            onClick={handleSave}
            className="min-h-[42px] px-5 py-2 rounded-full bg-white hover:bg-[#e5e5e5] disabled:bg-[#3e3e3e] disabled:text-[#717171] disabled:cursor-not-allowed text-[#0f0f0f] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
};
