import React, { useState, useRef } from 'react';
import {
  DollarSign,
  CheckCircle2,
  CreditCard,
  Shield,
  Pin,
  EyeOff,
  Trash2,
  Check,
  Send,
  MessageSquare,
  ImagePlus,
  Plus,
  Globe,
  AlertTriangle,
  Info,
  Bell,
  Users,
  UserPlus,
  Lock
} from 'lucide-react';
import { UserAccount } from '../../types/settings';
import {
  ROLE_PERMISSIONS,
  StudioAlert,
  StudioAlertType,
  StudioComment,
  StudioCommentStatus,
  StudioMonetizationState,
  StudioRole,
  StudioTeamMember
} from '../../types/studio';

import { Video, Short } from '../../data/mockData';
import {
  AdFormatToggles,
  AdSourceMode,
  MONTHLY_PERFORMANCE_ROWS,
  estimateShortsPoolEarnings,
  estimateVideoEarnings,
  getVideoMonetizationInfo
} from '../../types/monetization';

/* =========================================================================
   4. MONETIZATION SECTION (FULL SYSTEM DASHBOARD)
   ========================================================================= */

interface MonetizationSectionProps {
  monetization: StudioMonetizationState;
  role: StudioRole;
  videos: Video[];
  shorts: Short[];
  onEditVideo?: (video: Video) => void;
  onUpdateMonetization: (patch: Partial<StudioMonetizationState>) => void;
  onNotify: (msg: string) => void;
}

export const MonetizationSection: React.FC<MonetizationSectionProps> = ({
  monetization,
  role,
  videos,
  shorts,
  onEditVideo,
  onUpdateMonetization,
  onNotify
}) => {
  const perms = ROLE_PERMISSIONS[role];
  const [monthRange, setMonthRange] = useState<'1m' | '3m' | '6m' | 'ytd'>('3m');

  // Dynamic live placeholder estimates from channel catalog
  const videoTotals = videos.reduce(
    (acc, v) => {
      const e = estimateVideoEarnings(v, monetization.globalAdsEnabled);
      acc.gross += e.grossUsd;
      acc.creator += e.creatorShareUsd;
      acc.platform += e.platformShareUsd;
      acc.playbacks += e.monetizedPlaybacks;
      if (v.includesPaidPromotion) acc.promos += 1;
      return acc;
    },
    { gross: 0, creator: 0, platform: 0, playbacks: 0, promos: 0 }
  );

  const shortsEst = estimateShortsPoolEarnings(shorts, monetization.globalAdsEnabled);
  const preMidCreator = videoTotals.creator * 0.72;
  const postBannerCreator = videoTotals.creator * 0.28;
  const totalViews = videos.reduce((acc, v) => acc + (v.views || 0), 0);
  const avgRpm = totalViews > 0 ? (videoTotals.creator / totalViews) * 1000 : 0;

  const displayMonthlyTotal =
    monetization.globalAdsEnabled
      ? Math.max(monetization.estimatedEarningsUsd, Number((videoTotals.creator + shortsEst.creatorShareUsd).toFixed(2)))
      : 0;

  const progressPct = Math.min(
    100,
    Math.round((displayMonthlyTotal / monetization.payoutThresholdUsd) * 100)
  );

  const filteredMonths =
    monthRange === '1m'
      ? MONTHLY_PERFORMANCE_ROWS.slice(0, 1)
      : monthRange === '3m'
        ? MONTHLY_PERFORMANCE_ROWS.slice(0, 3)
        : MONTHLY_PERFORMANCE_ROWS;

  const formatToggles: AdFormatToggles = monetization.defaultAdFormats || {
    preRoll: true,
    midRoll: true,
    postRoll: true,
    banner: true
  };

  const toggleFormat = (key: keyof AdFormatToggles, label: string) => {
    if (!perms.canManageMonetization) {
      onNotify(`${perms.label} role cannot change monetization settings.`);
      return;
    }
    const next = { ...formatToggles, [key]: !formatToggles[key] };
    onUpdateMonetization({ defaultAdFormats: next });
    onNotify(`${label} ${next[key] ? 'enabled' : 'disabled'} by default`);
  };

  const handleToggleGlobal = () => {
    if (!perms.canManageMonetization) {
      onNotify(`${perms.label} role cannot modify global monetization.`);
      return;
    }
    if (!monetization.globalAdsEnabled && !monetization.agreementAccepted) {
      onNotify('Please accept the Creator Monetization Agreement first.');
      return;
    }
    const next = !monetization.globalAdsEnabled;
    onUpdateMonetization({ globalAdsEnabled: next });
    onNotify(next ? 'Global WeTube UI ads enabled' : 'Global WeTube UI ads disabled');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Monetization & Ads</h1>
          <p className="text-xs text-[#aaaaaa] mt-0.5">
            Self-contained WeTube ads engine • Zero external ad networks • Illustrative placeholder estimates
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#3ea6ff]/15 text-[#3ea6ff] text-[11px] font-semibold">
          55/45 Video • 45/55 Shorts
        </span>
      </div>

      {/* Creator Monetization Agreement Placeholder */}
      <div
        className={`rounded-[16px] p-5 border space-y-3 ${
          monetization.agreementAccepted
            ? 'bg-[#181818] border-[#2ba640]/40'
            : 'bg-[#1c1a12] border-[#eab308]/40'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              {monetization.agreementAccepted ? (
                <CheckCircle2 className="w-4.5 h-4.5 text-[#2ba640]" />
              ) : (
                <Shield className="w-4.5 h-4.5 text-[#eab308]" />
              )}
              Creator Monetization Agreement (Placeholder)
            </div>
            <p className="text-xs text-[#cccccc] leading-relaxed">
              Covers internal revenue-share terms (55% creator / 45% WeTube on video ads, 45% creator /
              55% platform on Shorts pool), required “Includes paid promotion” disclosures, $100 payout
              threshold, and appeal rights. Earnings shown below are non-binding estimates.
            </p>
          </div>
          {monetization.agreementAcceptedAt && (
            <span className="text-[10px] px-2 py-0.5 rounded bg-[#2ba640]/15 text-[#2ba640] font-medium">
              Accepted {monetization.agreementAcceptedAt}
            </span>
          )}
        </div>

        <label
          className={`inline-flex items-center gap-2.5 text-xs ${
            perms.canManageMonetization ? 'cursor-pointer text-white' : 'opacity-50 cursor-not-allowed text-[#aaaaaa]'
          }`}
        >
          <input
            type="checkbox"
            checked={Boolean(monetization.agreementAccepted)}
            disabled={!perms.canManageMonetization}
            onChange={(e) => {
              const accepted = e.target.checked;
              onUpdateMonetization({
                agreementAccepted: accepted,
                agreementAcceptedAt: accepted ? new Date().toLocaleDateString() : undefined,
                globalAdsEnabled: accepted ? monetization.globalAdsEnabled : false
              });
              onNotify(
                accepted
                  ? 'Creator Monetization Agreement accepted'
                  : 'Agreement unchecked — global ads paused'
              );
            }}
            className="w-4 h-4 accent-[#2ba640]"
          />
          <span>
            I acknowledge the WeTube Creator Monetization Agreement and ad transparency policies.
            {!perms.canManageMonetization && ' (Owner role required)'}
          </span>
        </label>
      </div>

      {/* Master Ads Toggle + Default Format Toggles */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#2ba640]" />
              WeTube UI Ads (Global Toggle)
            </div>
            <p className="text-xs text-[#aaaaaa]">
              Controls all internal ad placements across your channel. External YouTube-link videos
              never inject ads inside the embedded YouTube iframe.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={monetization.globalAdsEnabled}
            disabled={!perms.canManageMonetization}
            onClick={handleToggleGlobal}
            className={`w-12 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
              monetization.globalAdsEnabled ? 'bg-[#2ba640]' : 'bg-[#3e3e3e]'
            } ${!perms.canManageMonetization ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                monetization.globalAdsEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Default Format Controls */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-[#272727]">
          {(
            [
              { key: 'preRoll', label: 'Pre-roll ads', note: 'Skippable 5s + bumper' },
              { key: 'midRoll', label: 'Mid-roll ads', note: 'Native videos > 8 min' },
              { key: 'postRoll', label: 'Post-roll ads', note: 'End card + Skip to Next' },
              { key: 'banner', label: 'Banner overlays', note: 'Dismissible UI strip' }
            ] as const
          ).map((fmt) => {
            const on = Boolean(formatToggles[fmt.key]);
            return (
              <button
                key={fmt.key}
                type="button"
                disabled={!perms.canManageMonetization}
                onClick={() => toggleFormat(fmt.key, fmt.label)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-50 ${
                  on
                    ? 'bg-[#121212] border-[#2ba640]/50'
                    : 'bg-[#121212] border-[#272727] opacity-70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{fmt.label}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${on ? 'bg-[#2ba640]' : 'bg-[#555]'}`}
                  />
                </div>
                <div className="text-[10px] text-[#8a8a8a] mt-1">{fmt.note}</div>
              </button>
            );
          })}
        </div>

        {/* Future-Ready Ad Source Switch */}
        <div className="pt-4 border-t border-[#272727] space-y-2">
          <div className="text-xs font-semibold text-[#f1f1f1]">
            Ad source mode (future-ready integration)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(
              [
                { id: 'internal_only', label: 'Internal Only (Active)', desc: 'Direct sponsors & house promos' },
                { id: 'direct_and_internal', label: 'Direct + Internal', desc: 'Advertiser portal ready' },
                { id: 'hybrid_future', label: 'Hybrid (External Optional)', desc: 'Optional AdSense-like adapter' }
              ] as const
            ).map((mode) => {
              const active = (monetization.sourceMode || 'internal_only') === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  disabled={!perms.canManageMonetization}
                  onClick={() => {
                    onUpdateMonetization({ sourceMode: mode.id as AdSourceMode });
                    onNotify(`Ad source mode set to ${mode.label}`);
                  }}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-50 ${
                    active
                      ? 'bg-[#3ea6ff]/15 border-[#3ea6ff]'
                      : 'bg-[#121212] border-[#272727] hover:border-[#444]'
                  }`}
                >
                  <div className="text-xs font-semibold text-white">{mode.label}</div>
                  <div className="text-[10px] text-[#9a9a9a] mt-0.5">{mode.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-1">
          <div className="text-[11px] text-[#aaaaaa]">Estimated earnings (est.)</div>
          <div className="text-xl sm:text-2xl font-bold text-white">
            ${displayMonthlyTotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </div>
          <span className="inline-block text-[10px] px-2 py-0.5 rounded bg-[#eab308]/15 text-[#eab308] font-medium">
            Placeholder
          </span>
        </div>
        <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-1">
          <div className="text-[11px] text-[#aaaaaa]">Effective RPM</div>
          <div className="text-xl sm:text-2xl font-bold text-white">${avgRpm.toFixed(2)}</div>
          <div className="text-[10px] text-[#8a8a8a]">Per 1,000 views</div>
        </div>
        <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-1">
          <div className="text-[11px] text-[#aaaaaa]">Monetized playbacks</div>
          <div className="text-xl sm:text-2xl font-bold text-white">
            {videoTotals.playbacks >= 1000000
              ? `${(videoTotals.playbacks / 1000000).toFixed(1)}M`
              : videoTotals.playbacks >= 1000
                ? `${(videoTotals.playbacks / 1000).toFixed(1)}K`
                : videoTotals.playbacks}
          </div>
          <div className="text-[10px] text-[#8a8a8a]">Eligible video views</div>
        </div>
        <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-1">
          <div className="text-[11px] text-[#aaaaaa]">Active paid promos</div>
          <div className="text-xl sm:text-2xl font-bold text-white">{videoTotals.promos}</div>
          <div className="text-[10px] text-[#8a8a8a]">Videos with disclosure</div>
        </div>
      </div>

      {/* Revenue Breakdown Panel */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">Revenue breakdown & split logic</h2>
            <p className="text-[11px] text-[#8a8a8a]">
              Conceptual net shares: 55/45 video ads • 45/55 Shorts pool • 0% house promos
            </p>
          </div>
        </div>

        {/* Visual Split Bar */}
        <div className="h-3 rounded-full overflow-hidden flex bg-[#272727]">
          <div className="bg-[#2ba640]" style={{ width: '58%' }} title="Pre-roll & Mid-roll" />
          <div className="bg-[#3ea6ff]" style={{ width: '24%' }} title="Post-roll & Banners" />
          <div className="bg-[#c084fc]" style={{ width: '18%' }} title="Shorts Pool" />
        </div>

        <div className="divide-y divide-[#272727] text-xs">
          {[
            {
              dot: 'bg-[#2ba640]',
              label: 'Pre-roll & Mid-roll Video Ads',
              split: '55% Creator / 45% Platform',
              val: preMidCreator
            },
            {
              dot: 'bg-[#3ea6ff]',
              label: 'Post-roll & Banner Overlays',
              split: '55% Creator / 45% Platform',
              val: postBannerCreator
            },
            {
              dot: 'bg-[#c084fc]',
              label: 'Shorts Feed Overlay Pool',
              split: '45% Creator / 55% Platform',
              val: shortsEst.creatorShareUsd
            },
            {
              dot: 'bg-[#eab308]',
              label: 'Branded Sponsorships (Direct)',
              split: '100% Off-platform (90/10 future marketplace)',
              val: 0
            },
            {
              dot: 'bg-[#717171]',
              label: 'WeTube House Promotions',
              split: 'Non-billable fallback fill',
              val: 0
            }
          ].map((row) => (
            <div key={row.label} className="py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${row.dot}`} />
                <div className="min-w-0">
                  <div className="text-[#f1f1f1] font-medium truncate">{row.label}</div>
                  <div className="text-[10px] text-[#8a8a8a]">{row.split}</div>
                </div>
              </div>
              <span className="font-mono font-semibold text-white shrink-0">
                ${row.val.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Performance Summary Table */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-white">Monthly performance summary</h2>
          <div className="flex items-center bg-[#121212] border border-[#272727] rounded-full p-0.5">
            {(
              [
                { id: '1m', label: 'This Month' },
                { id: '3m', label: '3M' },
                { id: '6m', label: '6M' },
                { id: 'ytd', label: 'YTD' }
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setMonthRange(r.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                  monthRange === r.id ? 'bg-white text-[#0f0f0f]' : 'text-[#aaaaaa] hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left min-w-[520px]">
            <thead className="text-[10px] uppercase text-[#8a8a8a] border-b border-[#272727]">
              <tr>
                <th className="py-2 pr-3">Month</th>
                <th className="py-2 px-3 text-right">Gross (est.)</th>
                <th className="py-2 px-3 text-right">Creator Share</th>
                <th className="py-2 px-3 text-right">Platform Share</th>
                <th className="py-2 px-3 text-right">Delta</th>
                <th className="py-2 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272727]">
              {filteredMonths.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 pr-3 font-medium text-white">{m.month}</td>
                  <td className="py-2.5 px-3 text-right text-[#cccccc] font-mono">
                    ${m.grossUsd.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-[#2ba640] font-mono font-semibold">
                    ${m.creatorShareUsd.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-[#aaaaaa] font-mono">
                    ${m.platformShareUsd.toFixed(2)}
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right font-mono ${
                      m.deltaPct.startsWith('+') ? 'text-[#2ba640]' : 'text-[#ff6b6b]'
                    }`}
                  >
                    {m.deltaPct}
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        m.status === 'Paid'
                          ? 'bg-[#2ba640]/15 text-[#2ba640]'
                          : m.status === 'Scheduled'
                            ? 'bg-[#3ea6ff]/15 text-[#3ea6ff]'
                            : 'bg-[#eab308]/15 text-[#eab308]'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Per-Video Estimated Earnings Snapshot */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Per-video earnings & eligibility</h2>
          <span className="text-[11px] text-[#8a8a8a]">{videos.length} videos</span>
        </div>
        <div className="divide-y divide-[#272727]">
          {videos.slice(0, 6).map((v) => {
            const info = getVideoMonetizationInfo(v, monetization.globalAdsEnabled);
            const est = estimateVideoEarnings(v, monetization.globalAdsEnabled);
            const tone =
              info.status === 'eligible'
                ? 'bg-[#2ba640]/15 text-[#2ba640]'
                : info.status === 'limited'
                  ? 'bg-[#eab308]/15 text-[#eab308]'
                  : info.status === 'ineligible'
                    ? 'bg-[#e1002d]/15 text-[#ff6b6b]'
                    : 'bg-[#272727] text-[#8a8a8a]';
            return (
              <div key={v.id} className="py-2.5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onEditVideo?.(v)}
                  className="flex items-center gap-3 min-w-0 text-left hover:text-[#3ea6ff] cursor-pointer"
                >
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    className="w-16 aspect-video rounded object-cover bg-black shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-white truncate">{v.title}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${tone}`}>
                        {info.label}
                      </span>
                      <span className="text-[10px] text-[#8a8a8a]">
                        {v.source === 'external' ? 'External UI only' : 'Native'}
                      </span>
                    </div>
                  </div>
                </button>
                <div className="text-right shrink-0">
                  <div className="text-xs font-bold text-white font-mono">
                    ${est.creatorShareUsd.toFixed(2)}
                  </div>
                  <div className="text-[10px] text-[#8a8a8a]">RPM ${est.rpmUsd.toFixed(2)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payout Readiness & Threshold Tracker */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4.5 h-4.5 text-[#3ea6ff]" />
          <h2 className="text-sm font-semibold text-white">Payout threshold & readiness</h2>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-[#aaaaaa]">
            <span>
              Progress toward ${monetization.payoutThresholdUsd} minimum payout
            </span>
            <span className="font-semibold text-white">{progressPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#272727] overflow-hidden">
            <div className="h-full bg-[#3ea6ff]" style={{ width: `${Math.max(progressPct, 3)}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            disabled={!perms.canManageMonetization}
            onClick={() => {
              onUpdateMonetization({ taxInfoComplete: !monetization.taxInfoComplete });
              onNotify('Tax info status updated (placeholder)');
            }}
            className="p-3.5 rounded-xl bg-[#121212] border border-[#272727] hover:border-[#3ea6ff] flex items-center justify-between text-left cursor-pointer disabled:opacity-50"
          >
            <div>
              <div className="text-xs font-semibold text-white">Tax information</div>
              <div className="text-[11px] text-[#aaaaaa]">
                {monetization.taxInfoComplete ? 'Marked ready' : 'Not configured yet'}
              </div>
            </div>
            <CheckCircle2
              className={`w-4 h-4 ${monetization.taxInfoComplete ? 'text-[#2ba640]' : 'text-[#555]'}`}
            />
          </button>

          <button
            type="button"
            disabled={!perms.canManageMonetization}
            onClick={() => {
              onUpdateMonetization({ payoutMethodLinked: !monetization.payoutMethodLinked });
              onNotify('Payout method status updated (placeholder)');
            }}
            className="p-3.5 rounded-xl bg-[#121212] border border-[#272727] hover:border-[#3ea6ff] flex items-center justify-between text-left cursor-pointer disabled:opacity-50"
          >
            <div>
              <div className="text-xs font-semibold text-white">Payout method (future integration)</div>
              <div className="text-[11px] text-[#aaaaaa]">
                {monetization.payoutMethodLinked ? 'Bank link placeholder active' : 'Connect provider later'}
              </div>
            </div>
            <CheckCircle2
              className={`w-4 h-4 ${monetization.payoutMethodLinked ? 'text-[#2ba640]' : 'text-[#555]'}`}
            />
          </button>
        </div>
      </div>

      {/* Compliance & Ad Policy Summary */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 text-[11px] text-[#aaaaaa] leading-relaxed space-y-1">
        <div className="font-semibold text-white text-xs flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-[#3ea6ff]" />
          Ad Policy & Transparency Notice
        </div>
        <p>
          WeTube enforces clear “Sponsored” labeling, session-only frequency caps, instant close buttons
          on banners, and zero ads injected inside third-party YouTube iframes. No personal third-party
          ad profiling or deceptive buttons are permitted.
        </p>
      </div>
    </div>
  );
};

/* =========================================================================
   5. COMMENTS MANAGEMENT
   ========================================================================= */

interface CommentsSectionProps {
  comments: StudioComment[];
  role: StudioRole;
  activeAccountName: string;
  onUpdateComment: (id: string, patch: Partial<StudioComment>) => void;
  onDeleteComment: (id: string) => void;
  onNotify: (msg: string) => void;
}

export const CommentsSection: React.FC<CommentsSectionProps> = ({
  comments,
  role,
  activeAccountName,
  onUpdateComment,
  onDeleteComment,
  onNotify
}) => {
  const perms = ROLE_PERMISSIONS[role];
  const [filterStatus, setFilterStatus] = useState<StudioCommentStatus>('published');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const visible = comments.filter((c) => c.status === filterStatus);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Channel comments</h1>
        <p className="text-xs text-[#aaaaaa] mt-0.5">
          Pin, hide, approve, delete, or reply to viewer comments inside WeTube
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-4 border-b border-[#272727]">
        {(
          [
            { id: 'published', label: 'Published' },
            { id: 'held', label: 'Held for review' },
            { id: 'spam', label: 'Spam & reported' }
          ] as const
        ).map((tab) => {
          const count = comments.filter((c) => c.status === tab.id).length;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterStatus(tab.id)}
              className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 cursor-pointer transition-colors ${
                filterStatus === tab.id
                  ? 'text-white border-white'
                  : 'text-[#aaaaaa] border-transparent hover:text-white'
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Comments List */}
      <div className="space-y-3">
        {visible.length === 0 ? (
          <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-10 text-center text-xs text-[#8a8a8a]">
            No comments in this tab.
          </div>
        ) : (
          visible.map((c) => (
            <div
              key={c.id}
              className={`bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-3 ${
                c.hidden ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <img
                  src={c.avatar}
                  alt={c.author}
                  className="w-9 h-9 rounded-full object-cover shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-white">{c.author}</span>
                    <span className="text-[#717171]">{c.timestamp}</span>
                    {c.pinned && (
                      <span className="px-1.5 py-0.5 rounded bg-[#3ea6ff]/15 text-[#3ea6ff] text-[10px] font-semibold inline-flex items-center gap-1">
                        <Pin className="w-2.5 h-2.5" /> Pinned
                      </span>
                    )}
                    {c.hidden && (
                      <span className="px-1.5 py-0.5 rounded bg-[#272727] text-[#aaaaaa] text-[10px]">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#f1f1f1]">{c.text}</p>
                  <div className="text-[11px] text-[#8a8a8a] truncate">On: {c.videoTitle}</div>
                </div>
              </div>

              {c.reply && (
                <div className="ml-12 p-2.5 rounded-xl bg-[#121212] border border-[#272727] text-xs space-y-0.5">
                  <div className="font-semibold text-[#3ea6ff]">
                    {c.reply.author} <span className="text-[#717171] font-normal">• {c.reply.timestamp}</span>
                  </div>
                  <p className="text-[#f1f1f1]">{c.reply.text}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 pl-12">
                {c.status !== 'published' && (
                  <button
                    type="button"
                    disabled={!perms.canModerateComments}
                    onClick={() => {
                      onUpdateComment(c.id, { status: 'published', hidden: false });
                      onNotify('Comment approved');
                    }}
                    className="px-3 py-1.5 rounded-full bg-[#2ba640]/15 hover:bg-[#2ba640]/25 disabled:opacity-40 text-[#2ba640] text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    Approve
                  </button>
                )}
                <button
                  type="button"
                  disabled={!perms.canModerateComments}
                  onClick={() => {
                    onUpdateComment(c.id, { pinned: !c.pinned });
                    onNotify(c.pinned ? 'Comment unpinned' : 'Comment pinned');
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-[#f1f1f1] text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Pin className="w-3 h-3" />
                  {c.pinned ? 'Unpin' : 'Pin'}
                </button>
                <button
                  type="button"
                  disabled={!perms.canModerateComments}
                  onClick={() => {
                    onUpdateComment(c.id, { hidden: !c.hidden });
                    onNotify(c.hidden ? 'Comment visible again' : 'Comment hidden');
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-[#f1f1f1] text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <EyeOff className="w-3 h-3" />
                  {c.hidden ? 'Unhide' : 'Hide'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReplyingId(replyingId === c.id ? null : c.id);
                    setReplyDraft('');
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-[#3ea6ff] text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <MessageSquare className="w-3 h-3" />
                  Reply
                </button>
                <button
                  type="button"
                  disabled={!perms.canModerateComments}
                  onClick={() => {
                    onDeleteComment(c.id);
                    onNotify('Comment deleted');
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#e1002d]/15 hover:bg-[#e1002d]/25 disabled:opacity-40 text-[#ff6b6b] text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
              </div>

              {replyingId === c.id && (
                <div className="pl-12 flex gap-2 pt-1">
                  <input
                    type="text"
                    value={replyDraft}
                    onChange={(e) => setReplyDraft(e.target.value)}
                    placeholder={`Reply as ${activeAccountName}...`}
                    className="flex-1 min-h-[38px] px-3 rounded-full bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-xs text-white outline-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && replyDraft.trim()) {
                        onUpdateComment(c.id, {
                          reply: {
                            text: replyDraft.trim(),
                            author: activeAccountName,
                            timestamp: 'Just now'
                          }
                        });
                        setReplyingId(null);
                        setReplyDraft('');
                        onNotify('Reply posted');
                      }
                    }}
                  />
                  <button
                    type="button"
                    disabled={!replyDraft.trim()}
                    onClick={() => {
                      onUpdateComment(c.id, {
                        reply: {
                          text: replyDraft.trim(),
                          author: activeAccountName,
                          timestamp: 'Just now'
                        }
                      });
                      setReplyingId(null);
                      setReplyDraft('');
                      onNotify('Reply posted');
                    }}
                    className="px-4 py-2 rounded-full bg-[#3ea6ff] text-[#0f0f0f] disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   6. CHANNEL CUSTOMIZATION
   ========================================================================= */

interface CustomizationSectionProps {
  account: UserAccount;
  role: StudioRole;
  onSaveAccount: (patch: Partial<UserAccount>) => void;
  onNotify: (msg: string) => void;
}

export const CustomizationSection: React.FC<CustomizationSectionProps> = ({
  account,
  role,
  onSaveAccount,
  onNotify
}) => {
  const perms = ROLE_PERMISSIONS[role];
  const avatarRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(account.name);
  const [handle, setHandle] = useState(account.handle);
  const [bio, setBio] = useState(
    account.bio || 'Creator on WeTube sharing UI tutorials, design systems, and live builds.'
  );
  const [avatar, setAvatar] = useState(account.avatar);
  const [banner, setBanner] = useState(
    account.banner ||
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80'
  );
  const [links, setLinks] = useState<{ id: string; label: string; url: string }[]>(
    account.socialLinks || [
      { id: 'l-1', label: 'Portfolio', url: 'https://wetube.studio' }
    ]
  );

  const readImage = (file: File | undefined, cb: (url: string) => void) => {
    if (!file || !file.type.startsWith('image/')) {
      onNotify('Select a valid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') cb(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handlePublish = () => {
    if (!perms.canCustomizeChannel) {
      onNotify(`${perms.label} role cannot customize channel branding.`);
      return;
    }
    const cleanHandle = handle.trim().startsWith('@') ? handle.trim() : `@${handle.trim()}`;
    onSaveAccount({
      name: name.trim() || account.name,
      handle: cleanHandle || account.handle,
      bio: bio.trim(),
      avatar,
      banner,
      socialLinks: links.filter((l) => l.label.trim() && l.url.trim())
    });
    onNotify('Channel branding published!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Channel customization</h1>
          <p className="text-xs text-[#aaaaaa] mt-0.5">
            Edit your profile photo, banner, channel name, bio, and social links
          </p>
        </div>
        <button
          type="button"
          disabled={!perms.canCustomizeChannel}
          onClick={handlePublish}
          className="px-5 py-2 rounded-full bg-white hover:bg-[#e5e5e5] disabled:opacity-40 text-[#0f0f0f] text-xs font-semibold cursor-pointer"
        >
          Publish changes
        </button>
      </div>

      <input
        ref={avatarRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          readImage(e.target.files?.[0], (url) => {
            setAvatar(url);
            onNotify('Profile photo updated (click Publish)');
          });
          e.target.value = '';
        }}
      />
      <input
        ref={bannerRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          readImage(e.target.files?.[0], (url) => {
            setBanner(url);
            onNotify('Banner preview updated (click Publish)');
          });
          e.target.value = '';
        }}
      />

      {/* Live Banner & Avatar Preview */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] overflow-hidden">
        <div className="relative h-32 sm:h-44 bg-[#121212]">
          <img src={banner} alt="Channel banner" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => bannerRef.current?.click()}
            className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-black/80 hover:bg-black text-white text-xs font-medium inline-flex items-center gap-1.5 border border-white/15 cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            Upload banner
          </button>
        </div>

        <div className="p-5 flex flex-wrap items-center gap-4">
          <div className="relative">
            <img
              src={avatar}
              alt={name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-[#181818]"
            />
            <button
              type="button"
              onClick={() => avatarRef.current?.click()}
              title="Change profile photo"
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#3ea6ff] text-[#0f0f0f] flex items-center justify-center shadow-lg cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold text-white">{name || account.name}</div>
            <div className="text-xs text-[#aaaaaa]">{handle} • {account.subscribers}</div>
          </div>
        </div>
      </div>

      {/* Form Fields */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#f1f1f1]">Channel name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#121212] border border-[#2e2e2e] focus:border-[#3ea6ff] text-sm text-white outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#f1f1f1]">Handle</label>
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#121212] border border-[#2e2e2e] focus:border-[#3ea6ff] text-sm text-white outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#f1f1f1]">About / Bio</label>
          <textarea
            rows={3}
            maxLength={1000}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full p-3 rounded-xl bg-[#121212] border border-[#2e2e2e] focus:border-[#3ea6ff] text-sm text-white outline-none resize-none"
          />
          <div className="text-right text-[11px] text-[#717171]">{bio.length}/1000</div>
        </div>

        {/* Social Links */}
        <div className="space-y-2.5 pt-2 border-t border-[#272727]">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#f1f1f1] flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#3ea6ff]" /> Social links
            </label>
            <button
              type="button"
              onClick={() =>
                setLinks((prev) => [...prev, { id: `l-${Date.now()}`, label: '', url: '' }])
              }
              className="text-xs text-[#3ea6ff] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add link
            </button>
          </div>

          <div className="space-y-2">
            {links.map((link) => (
              <div key={link.id} className="grid grid-cols-12 gap-2">
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) =>
                    setLinks((prev) =>
                      prev.map((l) => (l.id === link.id ? { ...l, label: e.target.value } : l))
                    )
                  }
                  placeholder="Label (e.g. X)"
                  className="col-span-4 min-h-[38px] px-3 rounded-lg bg-[#121212] border border-[#2e2e2e] text-xs text-white outline-none"
                />
                <input
                  type="url"
                  value={link.url}
                  onChange={(e) =>
                    setLinks((prev) =>
                      prev.map((l) => (l.id === link.id ? { ...l, url: e.target.value } : l))
                    )
                  }
                  placeholder="https://..."
                  className="col-span-7 min-h-[38px] px-3 rounded-lg bg-[#121212] border border-[#2e2e2e] text-xs text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => setLinks((prev) => prev.filter((l) => l.id !== link.id))}
                  className="col-span-1 flex items-center justify-center rounded-lg hover:bg-[#e1002d]/20 text-[#aaaaaa] hover:text-[#ff6b6b] cursor-pointer"
                  aria-label="Remove link"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   7. ALERTS & NOTIFICATIONS
   ========================================================================= */

interface AlertsSectionProps {
  alerts: StudioAlert[];
  onUpdateAlert: (id: string, patch: Partial<StudioAlert>) => void;
  onSubmitAppeal?: (alert: StudioAlert, statement: string) => void;
  onNotify: (msg: string) => void;
}

export const AlertsSection: React.FC<AlertsSectionProps> = ({
  alerts,
  onUpdateAlert,
  onSubmitAppeal,
  onNotify
}) => {
  const [filterType, setFilterType] = useState<'all' | StudioAlertType>('all');
  const [appealingId, setAppealingId] = useState<string | null>(null);
  const [appealStatement, setAppealStatement] = useState('');
  const visible = alerts.filter(
    (a) => !a.dismissed && (filterType === 'all' || a.type === filterType)
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Notifications & alerts</h1>
        <p className="text-xs text-[#aaaaaa] mt-0.5">
          Copyright notices, policy alerts, and monetization status updates
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'copyright', label: 'Copyright' },
            { id: 'policy', label: 'Policy' },
            { id: 'monetization', label: 'Monetization' }
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilterType(t.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
              filterType === t.id
                ? 'bg-white text-[#0f0f0f]'
                : 'bg-[#181818] border border-[#272727] text-[#cccccc] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.length === 0 ? (
          <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-10 text-center text-xs text-[#8a8a8a]">
            All clear — no active alerts in this category.
          </div>
        ) : (
          visible.map((al) => {
            const Icon =
              al.severity === 'warning' || al.severity === 'critical'
                ? AlertTriangle
                : al.severity === 'success'
                  ? CheckCircle2
                  : al.type === 'policy'
                    ? Info
                    : Bell;
            const iconColor =
              al.severity === 'warning'
                ? 'text-[#eab308]'
                : al.severity === 'critical'
                  ? 'text-[#ff6b6b]'
                  : al.severity === 'success'
                    ? 'text-[#2ba640]'
                    : 'text-[#3ea6ff]';

            return (
              <div
                key={al.id}
                className={`bg-[#181818] border rounded-[16px] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                  al.read ? 'border-[#272727]' : 'border-[#3ea6ff]/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-white">{al.title}</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#272727] text-[10px] text-[#cccccc] uppercase">
                        {al.type}
                      </span>
                      {al.policyCode && (
                        <span className="px-1.5 py-0.5 rounded bg-[#3ea6ff]/15 text-[10px] font-mono font-semibold text-[#3ea6ff]">
                          {al.policyCode}
                        </span>
                      )}
                      {al.appealStatus && al.appealStatus !== 'none' && (
                        <span className="px-1.5 py-0.5 rounded bg-[#eab308]/15 text-[10px] font-semibold uppercase text-[#eab308]">
                          Appeal: {al.appealStatus}
                        </span>
                      )}
                      {!al.read && (
                        <span className="w-2 h-2 rounded-full bg-[#3ea6ff]" title="Unread" />
                      )}
                    </div>
                    <p className="text-xs text-[#cccccc] leading-relaxed">{al.message}</p>
                    <div className="text-[11px] text-[#717171]">{al.timestamp}</div>
                    {appealingId === al.id && onSubmitAppeal && (
                      <div className="pt-2 space-y-2 max-w-lg">
                        <textarea
                          rows={2}
                          value={appealStatement}
                          onChange={(e) => setAppealStatement(e.target.value)}
                          placeholder="Explain why this enforcement decision should be reviewed..."
                          className="w-full p-2.5 rounded-xl bg-[#121212] border border-[#303030] text-xs text-white outline-none resize-none"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={!appealStatement.trim()}
                            onClick={() => {
                              onSubmitAppeal(al, appealStatement.trim());
                              setAppealingId(null);
                              setAppealStatement('');
                            }}
                            className="px-3.5 py-1.5 rounded-full bg-[#3ea6ff] text-[#0f0f0f] disabled:opacity-40 text-[11px] font-bold cursor-pointer"
                          >
                            Submit appeal
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAppealingId(null);
                              setAppealStatement('');
                            }}
                            className="px-3 py-1.5 rounded-full bg-[#272727] text-[11px] text-[#aaaaaa] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 pl-8 sm:pl-0">
                  {onSubmitAppeal &&
                    (al.type === 'policy' || al.type === 'copyright') &&
                    (!al.appealStatus || al.appealStatus === 'none') && (
                      <button
                        type="button"
                        onClick={() => {
                          setAppealingId(appealingId === al.id ? null : al.id);
                          setAppealStatement('');
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#3ea6ff]/15 hover:bg-[#3ea6ff]/25 text-[11px] font-semibold text-[#3ea6ff] cursor-pointer"
                      >
                        Appeal Decision
                      </button>
                    )}
                  {!al.read && (
                    <button
                      type="button"
                      onClick={() => onUpdateAlert(al.id, { read: true })}
                      className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-[11px] font-medium text-white cursor-pointer"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateAlert(al.id, { dismissed: true });
                      onNotify('Alert dismissed');
                    }}
                    className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-[11px] text-[#aaaaaa] hover:text-white cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   8. PERMISSIONS & ROLES
   ========================================================================= */

interface PermissionsSectionProps {
  activeRole: StudioRole;
  team: StudioTeamMember[];
  onChangeRole: (role: StudioRole) => void;
  onInviteMember: (email: string, role: StudioRole) => void;
  onUpdateMemberRole: (memberId: string, role: StudioRole) => void;
  onNotify: (msg: string) => void;
}

export const PermissionsSection: React.FC<PermissionsSectionProps> = ({
  activeRole,
  team,
  onChangeRole,
  onInviteMember,
  onUpdateMemberRole,
  onNotify
}) => {
  const perms = ROLE_PERMISSIONS[activeRole];
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<StudioRole>('editor');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Permissions & roles</h1>
        <p className="text-xs text-[#aaaaaa] mt-0.5">
          Preview Studio controls as Owner, Manager, or Editor (future-ready team access)
        </p>
      </div>

      {/* Interactive Role Switcher Preview */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Shield className="w-4 h-4 text-[#3ea6ff]" />
          Active role preview
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(['owner', 'manager', 'editor'] as const).map((r) => {
            const info = ROLE_PERMISSIONS[r];
            const active = activeRole === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => {
                  onChangeRole(r);
                  onNotify(`Switched Studio preview to ${info.label}`);
                }}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#3ea6ff]/15 border-[#3ea6ff]'
                    : 'bg-[#121212] border-[#272727] hover:border-[#444]'
                }`}
              >
                <div className="text-sm font-semibold text-white flex items-center justify-between">
                  <span>{info.label}</span>
                  {active && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#3ea6ff] text-[#0f0f0f] font-bold">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#aaaaaa] mt-1 leading-relaxed">{info.summary}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Team Members */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Users className="w-4 h-4 text-[#aaaaaa]" />
          Channel team ({team.length})
        </div>

        <div className="divide-y divide-[#272727]">
          {team.map((m) => (
            <div key={m.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img src={m.avatar} alt={m.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-white truncate">{m.name}</div>
                  <div className="text-[11px] text-[#aaaaaa] truncate">
                    {m.email} • {m.addedAt}
                  </div>
                </div>
              </div>
              <select
                value={m.role}
                disabled={!perms.canManagePermissions || m.id === 'tm-1'}
                onChange={(e) => onUpdateMemberRole(m.id, e.target.value as StudioRole)}
                className="min-h-[36px] px-3 rounded-lg bg-[#121212] border border-[#2e2e2e] text-xs text-white disabled:opacity-50 outline-none cursor-pointer"
              >
                <option value="owner" className="bg-[#212121]">Owner</option>
                <option value="manager" className="bg-[#212121]">Manager</option>
                <option value="editor" className="bg-[#212121]">Editor</option>
              </select>
            </div>
          ))}
        </div>

        {/* Invite Member */}
        <div className="pt-3 border-t border-[#272727] space-y-2">
          <div className="text-xs font-semibold text-[#f1f1f1] flex items-center gap-1.5">
            {perms.canManagePermissions ? (
              <UserPlus className="w-3.5 h-3.5 text-[#3ea6ff]" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#eab308]" />
            )}
            Invite team member {!perms.canManagePermissions && '(Owner only)'}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              value={inviteEmail}
              disabled={!perms.canManagePermissions}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@example.com"
              className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#2e2e2e] text-xs text-white disabled:opacity-50 outline-none"
            />
            <select
              value={inviteRole}
              disabled={!perms.canManagePermissions}
              onChange={(e) => setInviteRole(e.target.value as StudioRole)}
              className="min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#2e2e2e] text-xs text-white disabled:opacity-50 outline-none cursor-pointer"
            >
              <option value="manager" className="bg-[#212121]">Manager</option>
              <option value="editor" className="bg-[#212121]">Editor</option>
            </select>
            <button
              type="button"
              disabled={!perms.canManagePermissions || !inviteEmail.trim()}
              onClick={() => {
                onInviteMember(inviteEmail.trim(), inviteRole);
                setInviteEmail('');
              }}
              className="min-h-[40px] px-5 rounded-full bg-white hover:bg-[#e5e5e5] disabled:opacity-40 text-[#0f0f0f] text-xs font-semibold cursor-pointer"
            >
              Send invite
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
