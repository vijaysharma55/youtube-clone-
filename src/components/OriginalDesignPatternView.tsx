import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Columns2,
  Eye,
  Info,
  LayoutGrid,
  Play,
  Radio,
  Search,
  SlidersHorizontal,
  Sparkles,
  X
} from 'lucide-react';
import { DESIGN_SYSTEM_TOKENS } from '../data/mockData';

interface CuratedShowcaseItem {
  id: string;
  title: string;
  summary: string;
  creatorName: string;
  creatorInitials: string;
  familyId: string;
  familyLabel: string;
  baseColor: string;
  midColor: string;
  tintColor: string;
  duration: string;
  publishedAt: string;
  viewsCount: string;
  aspectPattern: 'bars' | 'rings' | 'grid' | 'prism' | 'wave' | 'frames';
}

const CURATED_ITEMS: CuratedShowcaseItem[] = [
  {
    id: 'crimson-01',
    title: 'High-Contrast Dark Canvas Architecture (#0f0f0f & #000000)',
    summary:
      'Structuring compact video surfaces on an 8px base spacing unit with 18px rounded #000000 cards, #878787 borders, and subtle tinted elevation.',
    creatorName: 'Kinetik Form Lab',
    creatorInitials: 'KF',
    familyId: 'crimson',
    familyLabel: 'Crimson CTA',
    baseColor: '#7f0119',
    midColor: '#ff0033',
    tintColor: '#ff8983',
    duration: '14:20',
    publishedAt: '2 days ago',
    viewsCount: '18.4K views',
    aspectPattern: 'prism'
  },
  {
    id: 'terracotta-02',
    title: 'Warm Terracotta (#c97446) Feature Surfaces & Cards',
    summary:
      'Using secondary warm terracotta blocks with 24px padding and restrained Roboto 500 typography for pricing, spotlight, and featured sections.',
    creatorName: 'Studio Meridian',
    creatorInitials: 'SM',
    familyId: 'terracotta',
    familyLabel: 'Terracotta Surface',
    baseColor: '#882712',
    midColor: '#c97446',
    tintColor: '#ffd7ca',
    duration: '09:45',
    publishedAt: '4 days ago',
    viewsCount: '11.2K views',
    aspectPattern: 'frames'
  },
  {
    id: 'cobalt-03',
    title: '50px+ Pill Navigation & Multi-Row Rich Grid Ratios',
    summary:
      'Calibrating 4-per-row rich grids (--ytd-rich-grid-items-per-row: 4) with 16px item margins, 32px row margins, and 56px toolbars.',
    creatorName: 'Northstar Press',
    creatorInitials: 'NP',
    familyId: 'cobalt',
    familyLabel: 'Cobalt Link',
    baseColor: '#1d1f71',
    midColor: '#065fd4',
    tintColor: '#3ea6ff',
    duration: '18:05',
    publishedAt: '1 week ago',
    viewsCount: '24.9K views',
    aspectPattern: 'grid'
  },
  {
    id: 'citron-04',
    title: 'Restrained Roboto Type Scale (20px Display down to 10px)',
    summary:
      'Maintaining readable 14px Roboto body copy (20px line-height) and 11.7px bold H3 headings across compact desktop and mobile viewports.',
    creatorName: 'Atelier Foundry',
    creatorInitials: 'AF',
    familyId: 'citron',
    familyLabel: 'Amber Gold',
    baseColor: '#5c7e00',
    midColor: '#fbc02d',
    tintColor: '#fbfee6',
    duration: '12:30',
    publishedAt: '1 week ago',
    viewsCount: '9.6K views',
    aspectPattern: 'bars'
  },
  {
    id: 'emerald-05',
    title: 'Tactile Button Vocabulary (.btn-primary, .btn-ghost, .btn-pill)',
    summary:
      'Combining 20px primary pills, 50px ghost controls, 9999px micro badges, and scale(0.96) active press feedback across dark toolbars.',
    creatorName: 'Chrono Motion',
    creatorInitials: 'CM',
    familyId: 'emerald',
    familyLabel: 'Signal Green',
    baseColor: '#00673c',
    midColor: '#2ba640',
    tintColor: '#d3ffec',
    duration: '16:12',
    publishedAt: '2 weeks ago',
    viewsCount: '15.1K views',
    aspectPattern: 'wave'
  },
  {
    id: 'plum-06',
    title: 'Four-Tier Shadow Depth & Responsive Breakpoint Rules',
    summary:
      'Applying subtle dark elevation for popovers and cards while enforcing 44x44px minimum touch targets below 640px.',
    creatorName: 'Signal Works',
    creatorInitials: 'SW',
    familyId: 'plum',
    familyLabel: 'Midnight Slate',
    baseColor: '#252a3a',
    midColor: '#606060',
    tintColor: '#f1f1f1',
    duration: '21:08',
    publishedAt: '3 weeks ago',
    viewsCount: '31.7K views',
    aspectPattern: 'rings'
  }
];

interface OriginalDesignPatternViewProps {
  onOpenTokenModal: () => void;
  onNotify: (msg: string) => void;
}

const PatternArtwork: React.FC<{ item: CuratedShowcaseItem }> = ({ item }) => {
  return (
    <div
      className="relative w-full aspect-video rounded-[12px] overflow-hidden border border-[#878787]/35 flex items-center justify-center"
      style={{ backgroundColor: item.baseColor }}
    >
      <svg
        viewBox="0 0 320 180"
        className="w-full h-full"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect width="320" height="180" fill={item.baseColor} />
        {item.aspectPattern === 'grid' && (
          <g>
            <rect x="24" y="24" width="120" height="132" rx="16" fill={item.midColor} />
            <rect x="160" y="24" width="136" height="60" rx="12" fill={item.tintColor} />
            <rect x="160" y="96" width="64" height="60" rx="12" fill={item.midColor} opacity="0.7" />
            <rect x="232" y="96" width="64" height="60" rx="12" fill={item.tintColor} opacity="0.45" />
          </g>
        )}
        {item.aspectPattern === 'bars' && (
          <g>
            <rect x="28" y="36" width="264" height="24" rx="12" fill={item.tintColor} />
            <rect x="28" y="76" width="196" height="24" rx="12" fill={item.midColor} />
            <rect x="28" y="116" width="132" height="24" rx="12" fill={item.tintColor} opacity="0.5" />
          </g>
        )}
        {item.aspectPattern === 'rings' && (
          <g>
            <circle cx="160" cy="90" r="68" fill="none" stroke={item.midColor} strokeWidth="14" />
            <circle cx="160" cy="90" r="42" fill="none" stroke={item.tintColor} strokeWidth="10" />
            <circle cx="160" cy="90" r="18" fill={item.tintColor} />
          </g>
        )}
        {item.aspectPattern === 'frames' && (
          <g>
            <rect x="36" y="24" width="248" height="132" rx="20" fill="none" stroke={item.midColor} strokeWidth="8" />
            <rect x="64" y="46" width="192" height="88" rx="12" fill={item.midColor} />
            <rect x="88" y="66" width="144" height="48" rx="8" fill={item.tintColor} />
          </g>
        )}
        {item.aspectPattern === 'wave' && (
          <g>
            <path d="M0 120 Q80 40 160 100 T320 70 L320 180 L0 180 Z" fill={item.midColor} opacity="0.85" />
            <path d="M0 140 Q90 80 180 130 T320 100 L320 180 L0 180 Z" fill={item.tintColor} opacity="0.75" />
          </g>
        )}
        {item.aspectPattern === 'prism' && (
          <g>
            <polygon points="160,22 252,152 68,152" fill={item.midColor} />
            <polygon points="160,54 218,144 102,144" fill={item.tintColor} />
          </g>
        )}
      </svg>

      <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-[4px] text-[10px] font-mono font-medium text-white tabular-nums bg-black/80">
        {item.duration}
      </span>
    </div>
  );
};

export const OriginalDesignPatternView: React.FC<OriginalDesignPatternViewProps> = ({
  onOpenTokenModal,
  onNotify
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [committedQuery, setCommittedQuery] = useState('');
  const [activeFamily, setActiveFamily] = useState<string>('all');
  const [layoutMode, setLayoutMode] = useState<'wide' | 'editorial'>('wide');
  const [savedIds, setSavedIds] = useState<string[]>(['crimson-01', 'terracotta-02']);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [showLiveBanner, setShowLiveBanner] = useState(true);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<CuratedShowcaseItem | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredItems = useMemo(() => {
    const q = committedQuery.trim().toLowerCase();
    return CURATED_ITEMS.filter((item) => {
      if (activeFamily !== 'all' && item.familyId !== activeFamily) return false;
      if (showSavedOnly && !savedIds.includes(item.id)) return false;
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.creatorName.toLowerCase().includes(q) ||
          item.familyLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeFamily, committedQuery, savedIds, showSavedOnly]);

  const toggleSave = (id: string, title: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      onNotify(exists ? `Removed "${title}" from saved` : `Saved "${title}"`);
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCommittedQuery(searchInput);
  };

  return (
    <div className="min-h-full bg-[#0f0f0f] text-[#f1f1f1] pb-16">
      <div
        className={`mx-auto px-4 sm:px-6 pt-6 transition-[max-width] duration-150 ${
          layoutMode === 'editorial' ? 'max-w-[632px]' : 'max-w-[1280px]'
        }`}
      >
        {/* Announcement Banner (8px unit, #c97446 secondary warm surface) */}
        {showLiveBanner && (
          <div
            role="region"
            aria-label="Design system studio banner"
            className="mb-6 px-4 py-3 rounded-[18px] bg-[#c97446] text-[#000000] border border-[#878787]/40 flex flex-wrap items-center justify-between gap-3"
            style={{ boxShadow: 'rgba(0, 0, 0, 0.15) 0px 2px 4px 0px' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-8 h-8 rounded-[12px] flex items-center justify-center shrink-0 bg-[#000000] text-[#ffffff]">
                <Radio className="w-4 h-4 text-[#ff0033]" />
              </span>
              <div className="min-w-0">
                <h3 className="text-[11.7px] font-bold text-[#000000] uppercase tracking-wider">
                  Crimson &amp; Terracotta System
                </h3>
                <p className="text-xs text-[#000000]/85 truncate font-medium">
                  Dark #0f0f0f canvas paired with #ff0033 CTAs, #c97446 secondary cards, 8px base rhythm, and 50px+ pill controls.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenTokenModal}
                className="h-8 px-4 rounded-[50px] bg-[#000000] text-xs font-medium text-[#ffffff] hover:bg-[#1f1f1f] whitespace-nowrap ds-active-press ds-focus-ring"
              >
                Inspect Tokens
              </button>
              <button
                type="button"
                onClick={() => setShowLiveBanner(false)}
                aria-label="Dismiss announcement"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#000000] hover:bg-black/15 ds-active-press ds-focus-ring"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Hero Section: Restrained Typography (20px Display / 14px Body) */}
        <section className="space-y-6 pb-8 border-b border-[#878787]/25">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-[12px] bg-[#ff0033] flex items-center justify-center text-white shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="type-h3 text-[#f1f1f1] uppercase tracking-wider">
                  Wetube Component Showcase
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLayoutMode((prev) => (prev === 'wide' ? 'editorial' : 'wide'))
                  }
                  className="h-9 px-4 rounded-[50px] bg-[#1f1f1f] border border-[#878787]/40 text-xs font-medium text-[#f1f1f1] hover:border-[#878787] flex items-center gap-2 whitespace-nowrap shrink-0 ds-active-press ds-focus-ring"
                >
                  {layoutMode === 'wide' ? (
                    <>
                      <Columns2 className="w-3.5 h-3.5" />
                      <span>Compact Column</span>
                    </>
                  ) : (
                    <>
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Desktop Grid</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowSavedOnly((prev) => !prev)}
                  className={`h-9 px-4 rounded-[50px] border text-xs font-medium flex items-center gap-2 whitespace-nowrap shrink-0 ds-active-press ds-focus-ring ${
                    showSavedOnly
                      ? 'bg-[#ff0033] border-[#ff0033] text-white'
                      : 'bg-[#1f1f1f] border-[#878787]/40 text-[#f1f1f1] hover:border-[#878787]'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span className="tabular-nums">Saved ({savedIds.length})</span>
                </button>

                {!showLiveBanner && (
                  <button
                    type="button"
                    onClick={() => setShowLiveBanner(true)}
                    className="h-9 px-3 rounded-[50px] bg-[#1f1f1f] border border-[#878787]/40 text-xs text-[#f1f1f1] whitespace-nowrap shrink-0 ds-active-press ds-focus-ring"
                  >
                    Show Banner
                  </button>
                )}
              </div>
            </div>

            <h1 className="text-[20px] font-semibold leading-[28px] text-[#f1f1f1] max-w-2xl text-balance">
              Compact dark-mode streaming patterns built on an 8px spacing rhythm.
            </h1>

            <p className="text-[14px] leading-[20px] text-[#878787] max-w-[632px]">
              High-contrast #0f0f0f canvas, #ff0033 primary CTAs, #e1002d hover highlights, #c97446 secondary surfaces, and 18px rounded #000000 cards with tinted elevation.
            </p>
          </div>

          {/* Search Bar + Tooltip */}
          <div className="flex flex-wrap items-center gap-3">
            <form
              onSubmit={handleSearchSubmit}
              className="flex-1 min-w-[260px] max-w-[632px] flex items-center bg-[#000000] border border-[#878787]/50 rounded-r-[40px] rounded-l-[50px] overflow-hidden focus-within:border-[#ff0033]"
            >
              <div className="flex items-center flex-1 pl-4 pr-2 gap-2">
                <Search className="w-4 h-4 text-[#878787] shrink-0" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setCommittedQuery(e.target.value);
                  }}
                  placeholder="Filter patterns, components, or color tokens..."
                  aria-label="Filter patterns"
                  className="w-full bg-transparent text-[#f1f1f1] placeholder-[#878787] text-sm py-2 outline-none"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setCommittedQuery('');
                    }}
                    aria-label="Clear filter"
                    className="text-[#878787] hover:text-white p-1 ds-focus-ring"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button type="submit" className="btn-split-pill ds-focus-ring">
                Filter
              </button>
            </form>

            <div className="relative">
              <button
                type="button"
                onMouseEnter={() => setTooltipVisible(true)}
                onMouseLeave={() => setTooltipVisible(false)}
                onFocus={() => setTooltipVisible(true)}
                onBlur={() => setTooltipVisible(false)}
                onClick={onOpenTokenModal}
                className="h-10 px-4 rounded-[50px] bg-[#1f1f1f] border border-[#878787]/40 text-xs font-medium text-[#f1f1f1] hover:border-[#878787] flex items-center gap-2 whitespace-nowrap ds-active-press ds-focus-ring"
              >
                <Info className="w-4 h-4 text-[#ff0033]" />
                <span>Spec Rules</span>
              </button>
              <div
                role="tooltip"
                data-open={tooltipVisible}
                className={`ds-tooltip pointer-events-none absolute left-0 sm:left-auto sm:right-0 top-12 w-64 p-3 rounded-[16px] bg-[#1f1f1f] border border-[#878787]/50 text-xs text-[#f1f1f1] ${
                  tooltipVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'
                }`}
                style={{
                  zIndex: 1003,
                  boxShadow:
                    'rgba(0, 0, 0, 0.16) 0px 2px 5px 0px, rgba(0, 0, 0, 0.2) 0px 3px 6px 0px'
                }}
              >
                <div className="font-bold text-[11.7px] mb-1">8px Grid &amp; Tinted Elevation</div>
                <div className="text-[#878787]">
                  Uses 4 shadow levels, 50px+ pill controls, and restrained Roboto typography.
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Palette Filter Pills */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="type-h3 text-[#878787] uppercase tracking-wider flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Color System Filters</span>
              </h3>
              <span className="text-[10px] font-mono text-[#878787] tabular-nums">
                {filteredItems.length} of {CURATED_ITEMS.length} items
              </span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setActiveFamily('all')}
                className={`h-8 px-4 rounded-[50px] text-xs font-medium whitespace-nowrap shrink-0 transition-colors ds-active-press ds-focus-ring ${
                  activeFamily === 'all'
                    ? 'bg-[#ff0033] text-white'
                    : 'bg-[#1f1f1f] text-[#f1f1f1] border border-[#878787]/35 hover:border-[#878787]'
                }`}
              >
                All Patterns
              </button>

              {DESIGN_SYSTEM_TOKENS.namedFamilies.map((fam) => {
                const isSelected = activeFamily === fam.id;
                return (
                  <button
                    key={fam.id}
                    type="button"
                    onClick={() => setActiveFamily(isSelected ? 'all' : fam.id)}
                    className="h-8 px-3.5 rounded-[50px] text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors ds-active-press ds-focus-ring border"
                    style={{
                      backgroundColor: isSelected ? fam.base : '#1f1f1f',
                      borderColor: isSelected ? fam.tint : 'rgba(135,135,135,0.35)',
                      color: '#f1f1f1'
                    }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: fam.mid }}
                    />
                    <span>{fam.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Main Card Grid (24px gap, 18px #000000 cards) */}
        <section className="pt-8">
          {filteredItems.length === 0 ? (
            <div className="p-12 rounded-[18px] bg-[#000000] border border-[#878787]/35 text-center space-y-3">
              <p className="text-[18px] font-medium text-[#f1f1f1]">No matching patterns</p>
              <p className="text-xs text-[#878787]">
                Reset filters to view all showcase components.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFamily('all');
                  setSearchInput('');
                  setCommittedQuery('');
                  setShowSavedOnly(false);
                }}
                className="btn-accent h-9 px-5 text-xs ds-focus-ring"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div
              className={`grid gap-6 ${
                layoutMode === 'editorial'
                  ? 'grid-cols-1'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {filteredItems.map((item) => {
                const isSaved = savedIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className="ds-card-surface p-4 flex flex-col gap-3 transition-colors hover:border-[#878787]"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="text-left group focus:outline-none ds-focus-ring rounded-[12px]"
                    >
                      <PatternArtwork item={item} />
                    </button>

                    <div className="flex items-start gap-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border border-white/20"
                        style={{
                          backgroundColor: item.baseColor,
                          color: item.tintColor
                        }}
                      >
                        {item.creatorInitials}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          className="text-left w-full ds-focus-ring rounded-[4px]"
                        >
                          <h2 className="text-[14px] font-medium text-[#f1f1f1] leading-[20px] line-clamp-2 hover:text-white">
                            {item.title}
                          </h2>
                        </button>

                        <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#878787] tabular-nums">
                          <span className="text-[#f1f1f1]/90">{item.creatorName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.familyLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.viewsCount}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.publishedAt}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[#878787] leading-relaxed line-clamp-2">
                      {item.summary}
                    </p>

                    <div className="pt-2 mt-auto border-t border-[#878787]/20 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="h-9 px-4 rounded-[50px] bg-[#1f1f1f] border border-[#878787]/35 text-xs font-medium text-[#f1f1f1] hover:border-[#878787] flex items-center gap-1.5 whitespace-nowrap ds-active-press ds-focus-ring"
                      >
                        <Play className="w-3.5 h-3.5 text-[#ff0033]" />
                        <span>Open Study</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSave(item.id, item.title)}
                        aria-pressed={isSaved}
                        className={`h-9 px-4 rounded-[50px] text-xs font-medium flex items-center gap-1.5 whitespace-nowrap ds-active-press ds-focus-ring ${
                          isSaved
                            ? 'bg-[#ff0033] text-white'
                            : 'bg-[#1f1f1f] border border-[#878787]/35 text-[#f1f1f1] hover:border-[#878787]'
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Saved</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-3.5 h-3.5" />
                            <span>Save</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Reference Strip: Spacing, Secondary #c97446 Surface, and Inspector CTA */}
        <section className="mt-10 pt-8 border-t border-[#878787]/25 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="ds-card-surface p-6 space-y-2">
            <h3 className="type-h3 text-[#f1f1f1] uppercase tracking-wider">
              Type Scale (20px → 10px)
            </h3>
            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-[20px] font-semibold text-[#f1f1f1]">20px</span>
              <span className="text-[14px] font-medium text-[#ff0033]">14px</span>
              <span className="text-[11.7px] font-bold text-[#878787]">11.7px</span>
              <span className="text-[10px] text-[#878787]">10px</span>
            </div>
            <p className="text-xs text-[#878787]">
              Roboto heading weight 500 and restrained compact hierarchy across all viewports.
            </p>
          </div>

          <div className="p-6 rounded-[18px] bg-[#c97446] text-[#000000] border border-[#878787]/40 space-y-2">
            <h3 className="text-[11.7px] font-bold text-[#000000] uppercase tracking-wider">
              Secondary Terracotta (#c97446)
            </h3>
            <p className="text-xs text-[#000000]/85 leading-relaxed font-medium">
              Alternating sections and featured cards use #c97446 with #000000 ink and 24px padding.
            </p>
          </div>

          <div className="ds-card-surface p-6 space-y-2 flex flex-col justify-between">
            <div>
              <h3 className="type-h3 text-[#f1f1f1] uppercase tracking-wider mb-1">
                Full Token Inspector
              </h3>
              <p className="text-xs text-[#878787]">
                Browse all 9 palette colors, 4 shadow levels, 8px spacing tokens, and CSS variables.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenTokenModal}
              className="btn-accent h-9 px-4 text-xs w-fit flex items-center gap-1.5 ds-focus-ring"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Open Inspector</span>
            </button>
          </div>
        </section>
      </div>

      {/* Item Study Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 flex items-center justify-center p-4 bg-black/80"
          style={{ zIndex: 200 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="study-modal-title"
          onClick={() => setSelectedItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[632px] bg-[#0f0f0f] border border-[#878787]/50 rounded-[20px] overflow-hidden"
            style={{
              boxShadow:
                'rgba(0, 0, 0, 0.16) 0px 2px 5px 0px, rgba(0, 0, 0, 0.2) 0px 3px 6px 0px'
            }}
          >
            <div className="p-4 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="type-h3 text-[#878787] uppercase tracking-wider mb-1">
                    {selectedItem.familyLabel} · {selectedItem.duration}
                  </h3>
                  <h2
                    id="study-modal-title"
                    className="text-[20px] font-semibold leading-[28px] text-[#f1f1f1]"
                  >
                    {selectedItem.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Close study modal"
                  className="w-9 h-9 rounded-full bg-[#1f1f1f] border border-[#878787]/35 flex items-center justify-center text-[#f1f1f1] hover:border-[#878787] shrink-0 ds-active-press ds-focus-ring"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <PatternArtwork item={selectedItem} />

              <p className="text-sm text-[#f1f1f1]/90 leading-relaxed">
                {selectedItem.summary}
              </p>

              <div className="p-3 rounded-[12px] bg-[#161616] border border-[#878787]/30 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border border-white/20"
                    style={{
                      backgroundColor: selectedItem.baseColor,
                      color: selectedItem.tintColor
                    }}
                  >
                    {selectedItem.creatorInitials}
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[#f1f1f1]">
                      {selectedItem.creatorName}
                    </div>
                    <div className="text-[11px] text-[#878787] tabular-nums">
                      {selectedItem.viewsCount} · {selectedItem.publishedAt}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-mono text-[11px] text-[#878787]">
                  <span
                    className="w-4 h-4 rounded-[4px] border border-white/20"
                    style={{ backgroundColor: selectedItem.baseColor }}
                  />
                  <span>{selectedItem.baseColor}</span>
                  <span>/</span>
                  <span
                    className="w-4 h-4 rounded-[4px] border border-white/20"
                    style={{ backgroundColor: selectedItem.tintColor }}
                  />
                  <span>{selectedItem.tintColor}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
