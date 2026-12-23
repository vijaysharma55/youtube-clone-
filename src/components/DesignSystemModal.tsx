import React, { useState } from 'react';
import {
  X,
  Copy,
  Check,
  Palette,
  Type,
  Layers,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  Zap
} from 'lucide-react';
import { DESIGN_SYSTEM_TOKENS } from '../data/mockData';

interface DesignSystemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenOriginalUI?: () => void;
}

export const DesignSystemModal: React.FC<DesignSystemModalProps> = ({
  isOpen,
  onClose,
  onOpenOriginalUI
}) => {
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    'colors' | 'typography' | 'components' | 'principles' | 'rules'
  >('colors');

  if (!isOpen) return null;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedToken(label);
    setTimeout(() => setCopiedToken(null), 1800);
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      style={{ zIndex: 200 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ds-modal-title"
    >
      <div
        className="bg-[#0f0f0f] border border-[#878787]/40 rounded-[20px] w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
        style={{
          boxShadow:
            'rgba(0, 0, 0, 0.16) 0px 2px 5px 0px, rgba(0, 0, 0, 0.2) 0px 3px 6px 0px'
        }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#878787]/25 bg-[#0f0f0f]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[12px] bg-[#ff0033] flex items-center justify-center text-white shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 id="ds-modal-title" className="text-base font-medium text-[#f1f1f1]">
                  Wetube Crimson Design System
                </h2>
                <span className="text-xs text-[#878787] font-mono">
                  dark · rounded · colorful · compact
                </span>
              </div>
              <p className="text-xs text-[#878787] truncate">
                Canvas #0f0f0f · Primary #ff0033 · Secondary #e1002d · Surface #c97446 · 8px grid · 4 shadow levels
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenOriginalUI && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOriginalUI();
                }}
                className="btn-accent h-9 px-4 text-xs flex items-center gap-1.5 whitespace-nowrap ds-focus-ring"
              >
                <span>Open UI Showcase</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close design system inspector"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#878787] hover:text-white hover:bg-[#282828] transition-colors ds-active-press ds-focus-ring"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 py-2.5 border-b border-[#878787]/20 bg-[#0f0f0f] overflow-x-auto no-scrollbar">
          {[
            { id: 'colors', label: 'Color Palette', icon: Palette },
            { id: 'typography', label: 'Typography & Scale', icon: Type },
            { id: 'components', label: 'Components & Radii', icon: Layers },
            { id: 'principles', label: '8px Grid, Shadows & Vars', icon: Zap },
            { id: 'rules', label: "Do's & Don'ts", icon: CheckCircle }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2 rounded-[50px] text-xs font-medium whitespace-nowrap shrink-0 transition-colors ds-active-press ds-focus-ring ${
                  isActive
                    ? 'bg-[#ff0033] text-white'
                    : 'bg-[#1f1f1f] text-[#f1f1f1] hover:bg-[#282828]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0f0f0f]">
          {activeTab === 'colors' && (
            <div className="space-y-6">
              <div>
                <h3 className="type-h3 text-[#f1f1f1] uppercase tracking-wider mb-3">
                  Primary Roles
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    { label: 'Primary Accent', hex: '#ff0033', varName: '--color-primary', desc: 'CTAs, links, active highlights' },
                    { label: 'Secondary Accent', hex: '#e1002d', varName: '--color-secondary', desc: 'Hover states, live badges' },
                    { label: 'Canvas Background', hex: '#0f0f0f', varName: '--color-bg', desc: 'Primary dark page surface' },
                    { label: 'Secondary Surface', hex: '#c97446', varName: '--color-bg-secondary', desc: 'Accent cards & terracotta sections' },
                    { label: 'Border & Muted', hex: '#878787', varName: '--color-border', desc: 'Dividers, captions & outlines' },
                    { label: 'Link Accent', hex: '#0000ee', varName: '--palette-8', desc: 'Classic high-contrast link blue' }
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="p-3 bg-[#161616] border border-[#878787]/35 rounded-[18px] flex items-center justify-between gap-3"
                      style={{ boxShadow: 'rgba(0, 0, 0, 0.15) 0px 2px 4px 0px' }}
                    >
                      <div className="min-w-0">
                        <div className="text-xs text-[#878787]">{item.label}</div>
                        <div className="text-sm font-mono font-medium text-[#f1f1f1]">
                          {item.hex}
                        </div>
                        <div className="text-[11px] text-[#878787] truncate">
                          {item.varName} · {item.desc}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(item.hex, item.label)}
                        aria-label={`Copy ${item.hex}`}
                        className="w-9 h-9 rounded-[12px] border border-[#878787]/40 shrink-0 flex items-center justify-center ds-active-press ds-focus-ring"
                        style={{ backgroundColor: item.hex }}
                      >
                        {copiedToken === item.label ? (
                          <Check className="w-3.5 h-3.5 text-white mix-blend-difference" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-white mix-blend-difference opacity-80" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="type-h3 text-[#f1f1f1] uppercase tracking-wider mb-3">
                  Full Extracted Palette (9 Tokens)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {DESIGN_SYSTEM_TOKENS.fullPalette.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => copyToClipboard(item.hex, item.name)}
                      className="flex items-center gap-3 p-3 bg-[#161616] border border-[#878787]/30 rounded-[16px] text-left hover:border-[#878787] transition-colors ds-active-press ds-focus-ring"
                    >
                      <span
                        className="w-8 h-8 rounded-full border border-white/20 shrink-0"
                        style={{ backgroundColor: item.hex }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between text-xs font-mono text-[#f1f1f1]">
                          <span>{item.hex}</span>
                          <span className="text-[10px] text-[#878787]">
                            {copiedToken === item.name ? 'Copied' : item.name}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#878787] truncate">{item.role}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'typography' && (
            <div className="space-y-6">
              <div className="p-4 bg-[#161616] border border-[#878787]/35 rounded-[18px] space-y-2">
                <h3 className="type-h3 text-[#f1f1f1] uppercase tracking-wider">
                  Type Hierarchy (Roboto · Heading Weight 500)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2">
                  {DESIGN_SYSTEM_TOKENS.typography.hierarchy.map((item) => (
                    <div
                      key={item.role}
                      className="p-3 rounded-[12px] bg-[#0f0f0f] border border-[#878787]/25 space-y-1"
                    >
                      <div className="text-xs font-semibold text-[#ff0033]">{item.role}</div>
                      <div className="text-xs text-[#f1f1f1] font-medium">{item.font}</div>
                      <div className="text-[11px] font-mono text-[#878787]">
                        {item.size} · {item.weight} · {item.lineHeight}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="type-h3 text-[#f1f1f1] uppercase tracking-wider mb-3">
                  Extracted Type Scale (Display 20px → Small 10px)
                </h3>
                <div className="space-y-2">
                  {DESIGN_SYSTEM_TOKENS.typography.scales.map((scale) => (
                    <div
                      key={scale.token}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-[#161616] border border-[#878787]/30 rounded-[16px]"
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span className="w-20 font-mono text-xs text-[#ff0033] shrink-0">
                          {scale.token}
                        </span>
                        <span className="font-mono text-xs text-[#878787] shrink-0 tabular-nums">
                          {scale.size} · {scale.weight}
                        </span>
                        <span
                          className="text-[#f1f1f1] truncate"
                          style={{
                            fontSize: scale.size,
                            fontWeight: Number(scale.weight),
                            lineHeight: scale.lineHeight,
                            fontFamily: `var(${scale.font})`
                          }}
                        >
                          Compact Dark Interface
                        </span>
                      </div>
                      <span className="text-xs text-[#878787] shrink-0">{scale.usage}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'components' && (
            <div className="space-y-6">
              <div>
                <h3 className="type-h3 text-[#f1f1f1] uppercase tracking-wider mb-3">
                  Extracted Button & Card Components
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-[#161616] border border-[#878787]/35 rounded-[18px] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#f1f1f1]">Primary & Accent CTAs</span>
                      <span className="text-[10px] font-mono text-[#878787]">20px / 50px+</span>
                    </div>
                    <div className="p-3 bg-[#0f0f0f] border border-[#878787]/25 rounded-[12px] flex flex-wrap items-center gap-2">
                      <button type="button" className="btn-accent ds-focus-ring">
                        Primary CTA (#ff0033)
                      </button>
                      <button type="button" className="btn-primary ds-focus-ring">
                        .btn-primary
                      </button>
                      <button type="button" className="btn-filled ds-focus-ring">
                        .btn-filled
                      </button>
                    </div>
                  </div>

                  <div className="p-4 bg-[#161616] border border-[#878787]/35 rounded-[18px] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#f1f1f1]">Ghost & Pill Variants</span>
                      <span className="text-[10px] font-mono text-[#878787]">50px / 9999px</span>
                    </div>
                    <div className="p-3 bg-[#0f0f0f] border border-[#878787]/25 rounded-[12px] flex flex-wrap items-center gap-3">
                      <button type="button" className="btn-ghost ds-focus-ring">
                        .btn-ghost
                      </button>
                      <button type="button" className="btn-pill ds-focus-ring">
                        .btn-pill (10px)
                      </button>
                      <button type="button" className="btn-ghost-3 ds-focus-ring">
                        .btn-ghost-3
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="type-h3 text-[#f1f1f1] uppercase tracking-wider mb-3">
                  Border Radius Scale
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                  {DESIGN_SYSTEM_TOKENS.radii.map((rad, i) => (
                    <div
                      key={`${rad.token}-${i}`}
                      className="p-3 bg-[#161616] border border-[#878787]/30 rounded-[12px] space-y-1.5"
                    >
                      <div
                        className="h-7 w-full bg-[#0f0f0f] border border-[#878787]/50"
                        style={{ borderRadius: rad.value }}
                      />
                      <div className="text-xs font-mono font-medium text-[#f1f1f1]">{rad.value}</div>
                      <div className="text-[10px] text-[#878787] truncate">{rad.usage}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'principles' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#161616] border border-[#878787]/35 rounded-[18px] space-y-3">
                  <h3 className="type-h3 text-[#f1f1f1] uppercase tracking-wider">
                    8px Base Spacing Scale
                  </h3>
                  <div className="space-y-2">
                    {DESIGN_SYSTEM_TOKENS.spacing.map((sp) => (
                      <div key={sp.token} className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-[#ff0033] w-14 shrink-0">{sp.value}</span>
                          <span className="text-[#878787] truncate">{sp.usage}</span>
                        </div>
                        <span className="text-[10px] font-mono text-[#878787] shrink-0">{sp.cssVar}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-[#161616] border border-[#878787]/35 rounded-[18px] space-y-3">
                  <h3 className="type-h3 text-[#f1f1f1] uppercase tracking-wider">
                    Depth & 4 Elevation Levels
                  </h3>
                  <div className="space-y-2.5">
                    {DESIGN_SYSTEM_TOKENS.shadows.map((sh, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 bg-[#0f0f0f] border border-[#878787]/25 rounded-[12px]"
                        style={{ boxShadow: sh.value }}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#f1f1f1]">{sh.level}</span>
                          <span className="text-[#878787]">{sh.usage}</span>
                        </div>
                        <div className="text-[10px] font-mono text-[#878787] truncate mt-0.5">
                          {sh.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="type-h3 text-[#f1f1f1] uppercase tracking-wider mb-3">
                  Extracted CSS Custom Properties
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {DESIGN_SYSTEM_TOKENS.cssVariables.map((v) => (
                    <button
                      key={v.name}
                      type="button"
                      onClick={() => copyToClipboard(`${v.name}: ${v.value};`, v.name)}
                      className="p-2.5 bg-[#161616] border border-[#878787]/25 rounded-[12px] text-left hover:border-[#878787] ds-active-press ds-focus-ring"
                    >
                      <div className="text-[11px] font-mono text-[#f1f1f1] truncate">{v.name}</div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#878787] mt-0.5">
                        <span>{v.value}</span>
                        <span>{copiedToken === v.name ? 'Copied' : v.group}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-[#161616] border border-[#878787]/35 rounded-[18px] space-y-3">
                <div className="flex items-center gap-2 text-[#2ba640]">
                  <CheckCircle className="w-5 h-5" />
                  <h4 className="text-sm font-medium text-[#f1f1f1]">Design System Do&apos;s</h4>
                </div>
                <ul className="text-xs space-y-2 text-[#f1f1f1]/85">
                  <li>Use #0f0f0f as the primary dark canvas background.</li>
                  <li>Use Roboto for headings (weight 500) and body text across 8px spacing multiples.</li>
                  <li>Use #ff0033 as the dominant CTA accent with #e1002d secondary hover highlights.</li>
                  <li>Apply rounded corners (50px+ pills, 20px buttons, 18px cards) and the 4 extracted elevation shadows.</li>
                  <li>Support responsive Mobile (&lt;640px, min 44x44px targets), Tablet, Desktop, and Wide (&gt;1440px) grids.</li>
                </ul>
              </div>

              <div className="p-4 bg-[#161616] border border-[#878787]/35 rounded-[18px] space-y-3">
                <div className="flex items-center gap-2 text-[#ff0033]">
                  <AlertCircle className="w-5 h-5" />
                  <h4 className="text-sm font-medium text-[#f1f1f1]">Design System Don&apos;ts</h4>
                </div>
                <ul className="text-xs space-y-2 text-[#f1f1f1]/85">
                  <li>Don&apos;t introduce bright white page surfaces that break the dark #0f0f0f palette.</li>
                  <li>Don&apos;t use sharp corners on interactive pills or cards.</li>
                  <li>Don&apos;t use oversized hero text; keep typography restrained and compact.</li>
                  <li>Don&apos;t invent decorative ribbons or banners outside the extracted palette.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between gap-4 px-6 py-3.5 border-t border-[#878787]/25 bg-[#0f0f0f]">
          <div className="text-xs text-[#878787]">
            Wetube Crimson System · #0f0f0f canvas · #ff0033 CTA · 8px base unit · 4 shadow levels
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-accent px-5 h-9 text-xs font-medium ds-focus-ring"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
