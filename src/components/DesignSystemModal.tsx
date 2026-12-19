import React, { useState } from 'react';
import { X, Copy, Check, Palette, Type, Layers, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { DESIGN_SYSTEM_TOKENS } from '../data/mockData';

interface DesignSystemModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DesignSystemModal: React.FC<DesignSystemModalProps> = ({ isOpen, onClose }) => {
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'colors' | 'typography' | 'components' | 'principles' | 'rules'>('colors');

  if (!isOpen) return null;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedToken(label);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-[#0f0f0f] border border-[#272727] rounded-[24px] w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        style={{ boxShadow: 'rgba(0, 0, 0, 0.4) 0px 10px 30px 0px' }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#272727] bg-[#161616]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#2d98e1]/20 flex items-center justify-center text-[#2d98e1]">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-medium text-[#f1f1f1]">
                  Design System Inspired by (1474) YouTube
                </h2>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-[#2d98e1]/20 text-[#2d98e1] font-semibold">
                  Extracted v1.0
                </span>
              </div>
              <p className="text-xs text-[#937776]">
                Source: <span className="text-[#2d98e1]">https://www.youtube.com/</span> · Canvas: #0f0f0f · Accent: #2d98e1
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#aaaaaa] hover:text-white hover:bg-[#272727] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 py-2 border-b border-[#272727] bg-[#121212] overflow-x-auto">
          {[
            { id: 'colors', label: 'Color Palette', icon: Palette },
            { id: 'typography', label: 'Typography & Hierarchy', icon: Type },
            { id: 'components', label: 'Component Stylings', icon: Layers },
            { id: 'principles', label: 'Layout & Spacing', icon: Layers },
            { id: 'rules', label: "Do's & Don'ts", icon: CheckCircle }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive 
                    ? 'bg-[#ffffff] text-[#0f0f0f]' 
                    : 'text-[#aaaaaa] hover:text-[#f1f1f1] hover:bg-[#272727]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'colors' && (
            <div className="space-y-6">
              {/* Primary Roles */}
              <div>
                <h3 className="text-sm font-medium text-[#f1f1f1] mb-3">Core Role Assignments</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 bg-[#181818] border border-[#272727] rounded-[16px]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-[#aaaaaa]">Primary Accent</span>
                      <div className="w-5 h-5 rounded-full border border-white/20" style={{ backgroundColor: '#2d98e1' }} />
                    </div>
                    <div className="text-sm font-semibold text-white">#2d98e1</div>
                    <div className="text-[11px] text-[#937776]">CTAs, Links, Active Pills</div>
                    <button 
                      onClick={() => copyToClipboard('#2d98e1', 'pri')}
                      className="mt-2 text-[10px] text-[#2d98e1] flex items-center gap-1 hover:underline"
                    >
                      {copiedToken === 'pri' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      Copy Hex
                    </button>
                  </div>

                  <div className="p-3 bg-[#181818] border border-[#272727] rounded-[16px]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-[#aaaaaa]">Secondary Accent</span>
                      <div className="w-5 h-5 rounded-full border border-white/20" style={{ backgroundColor: '#2d5ce1' }} />
                    </div>
                    <div className="text-sm font-semibold text-white">#2d5ce1</div>
                    <div className="text-[11px] text-[#937776]">Hover states, complementary</div>
                    <button 
                      onClick={() => copyToClipboard('#2d5ce1', 'sec')}
                      className="mt-2 text-[10px] text-[#2d98e1] flex items-center gap-1 hover:underline"
                    >
                      {copiedToken === 'sec' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      Copy Hex
                    </button>
                  </div>

                  <div className="p-3 bg-[#181818] border border-[#272727] rounded-[16px]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-[#aaaaaa]">Primary Canvas</span>
                      <div className="w-5 h-5 rounded-full border border-white/20" style={{ backgroundColor: '#0f0f0f' }} />
                    </div>
                    <div className="text-sm font-semibold text-white">#0f0f0f</div>
                    <div className="text-[11px] text-[#937776]">Main page canvas background</div>
                    <button 
                      onClick={() => copyToClipboard('#0f0f0f', 'bg')}
                      className="mt-2 text-[10px] text-[#2d98e1] flex items-center gap-1 hover:underline"
                    >
                      {copiedToken === 'bg' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      Copy Hex
                    </button>
                  </div>

                  <div className="p-3 bg-[#181818] border border-[#272727] rounded-[16px]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-[#aaaaaa]">Background Secondary</span>
                      <div className="w-5 h-5 rounded-full border border-white/20" style={{ backgroundColor: '#46c992' }} />
                    </div>
                    <div className="text-sm font-semibold text-white">#46c992</div>
                    <div className="text-[11px] text-[#937776]">Vibrant block / special tag</div>
                    <button 
                      onClick={() => copyToClipboard('#46c992', 'bg2')}
                      className="mt-2 text-[10px] text-[#2d98e1] flex items-center gap-1 hover:underline"
                    >
                      {copiedToken === 'bg2' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      Copy Hex
                    </button>
                  </div>
                </div>
              </div>

              {/* Full Extracted Palette */}
              <div>
                <h3 className="text-sm font-medium text-[#f1f1f1] mb-3">Full Extracted Palette (12 Tokens)</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {DESIGN_SYSTEM_TOKENS.fullPalette.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="flex items-center gap-3 p-2.5 bg-[#181818] border border-[#272727] rounded-[14px] hover:border-[#383838] transition-colors"
                    >
                      <div 
                        className="w-8 h-8 rounded-full border border-white/20 shrink-0" 
                        style={{ backgroundColor: item.hex }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-mono font-medium text-white flex items-center justify-between">
                          <span>{item.hex}</span>
                          <button 
                            onClick={() => copyToClipboard(item.hex, item.hex)}
                            className="text-[#937776] hover:text-white"
                          >
                            {copiedToken === item.hex ? <Check className="w-3 h-3 text-[#46c992]" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                        <div className="text-[10px] text-[#937776] truncate">{item.name} · {item.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'typography' && (
            <div className="space-y-6">
              <div className="p-4 bg-[#181818] border border-[#272727] rounded-[16px]">
                <h3 className="text-sm font-medium text-[#f1f1f1] mb-1">Typography Voice</h3>
                <p className="text-xs text-[#aaaaaa]">
                  Roboto is used for all headings (font-weight: 500) and running body text. High-contrast, clean sans-serif designed for legibility at compact micro-sizes and 4K viewports alike.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-[#f1f1f1] mb-3">Extracted Type Scale</h3>
                <div className="space-y-2">
                  {DESIGN_SYSTEM_TOKENS.typography.scales.map((scale, idx) => (
                    <div 
                      key={idx}
                      className="flex items-center justify-between p-3 bg-[#181818] border border-[#272727] rounded-[12px]"
                    >
                      <div className="flex items-center gap-4">
                        <span className="w-16 font-mono text-xs text-[#2d98e1]">{scale.token}</span>
                        <span className="font-mono text-xs text-[#aaaaaa]">{scale.size}</span>
                        <span 
                          className="text-[#f1f1f1] font-medium"
                          style={{ fontSize: scale.size }}
                        >
                          YouTube Design System
                        </span>
                      </div>
                      <span className="text-xs text-[#937776]">{scale.usage}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'components' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-[#f1f1f1] mb-3">Extracted Button Specifications</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Primary Button */}
                  <div className="p-4 bg-[#181818] border border-[#272727] rounded-[18px] space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-white">.btn-primary</h4>
                      <span className="text-[10px] font-mono text-[#937776]">radius: 20px</span>
                    </div>
                    <div className="py-2 flex items-center justify-center bg-[#0f0f0f] rounded-lg border border-[#272727]">
                      <button className="btn-primary">
                        Subscribe Now
                      </button>
                    </div>
                    <pre className="text-[11px] font-mono p-2 bg-[#121212] rounded text-[#937776] overflow-x-auto">
{`background: #ffffff;
color: #0f0f0f;
border-radius: 20px;
font-weight: 500;`}
                    </pre>
                  </div>

                  {/* Brand Accent Button */}
                  <div className="p-4 bg-[#181818] border border-[#272727] rounded-[18px] space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-white">.btn-accent (CTA)</h4>
                      <span className="text-[10px] font-mono text-[#937776]">radius: 20px</span>
                    </div>
                    <div className="py-2 flex items-center justify-center bg-[#0f0f0f] rounded-lg border border-[#272727]">
                      <button className="btn-accent">
                        Watch Live Stream
                      </button>
                    </div>
                    <pre className="text-[11px] font-mono p-2 bg-[#121212] rounded text-[#937776] overflow-x-auto">
{`background: #2d98e1;
color: #ffffff;
border-radius: 20px;
font-weight: 500;`}
                    </pre>
                  </div>

                  {/* Ghost Button */}
                  <div className="p-4 bg-[#181818] border border-[#272727] rounded-[18px] space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-white">.btn-ghost</h4>
                      <span className="text-[10px] font-mono text-[#937776]">radius: 50px</span>
                    </div>
                    <div className="py-2 flex items-center justify-center bg-[#0f0f0f] rounded-lg border border-[#272727]">
                      <button className="btn-ghost border border-white/20">
                        Join Channel
                      </button>
                    </div>
                    <pre className="text-[11px] font-mono p-2 bg-[#121212] rounded text-[#937776] overflow-x-auto">
{`background: transparent;
color: #f1f1f1;
border-radius: 50px;`}
                    </pre>
                  </div>

                  {/* Filled Surface Button */}
                  <div className="p-4 bg-[#181818] border border-[#272727] rounded-[18px] space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-white">.btn-filled-2</h4>
                      <span className="text-[10px] font-mono text-[#937776]">radius: 50px</span>
                    </div>
                    <div className="py-2 flex items-center justify-center bg-[#0f0f0f] rounded-lg border border-[#272727]">
                      <button className="btn-filled-2">
                        Share & Download
                      </button>
                    </div>
                    <pre className="text-[11px] font-mono p-2 bg-[#121212] rounded text-[#937776] overflow-x-auto">
{`background: #272727;
color: #ffffff;
border-radius: 50px;`}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'principles' && (
            <div className="space-y-6">
              <div className="p-4 bg-[#181818] border border-[#272727] rounded-[16px] space-y-2">
                <h3 className="text-sm font-medium text-[#f1f1f1]">1px Base Spacing Grid</h3>
                <p className="text-xs text-[#aaaaaa]">
                  All margins, gaps, paddings and gutters are calibrated as integer multiples of 1px: 4px, 8px, 12px, 16px, 18px, 24px, 32px.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-[#f1f1f1] mb-3">Border Radius Scale</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3 bg-[#181818] border border-[#272727] rounded-[14px]">
                    <span className="text-xs text-[#2d98e1] font-mono">50px+</span>
                    <div className="text-sm font-medium text-white">Interactive Pills</div>
                    <div className="text-[11px] text-[#937776]">Buttons, Search, Filter chips</div>
                  </div>
                  <div className="p-3 bg-[#181818] border border-[#272727] rounded-[14px]">
                    <span className="text-xs text-[#2d98e1] font-mono">18px</span>
                    <div className="text-sm font-medium text-white">Cards & Overlays</div>
                    <div className="text-[11px] text-[#937776]">Video cards, dropdowns, panels</div>
                  </div>
                  <div className="p-3 bg-[#181818] border border-[#272727] rounded-[14px]">
                    <span className="text-xs text-[#2d98e1] font-mono">12px / 16px</span>
                    <div className="text-sm font-medium text-white">Thumbnails</div>
                    <div className="text-[11px] text-[#937776]">Video preview aspect ratio</div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-[#f1f1f1] mb-3">Depth & Elevation</h3>
                <div className="space-y-3">
                  <div className="p-3 bg-[#181818] rounded-[14px] border border-[#272727]" style={{ boxShadow: 'rgba(0, 0, 0, 0.15) 0px 2px 4px 0px' }}>
                    <div className="text-xs font-semibold text-white">Low Elevation</div>
                    <code className="text-[11px] text-[#937776] font-mono">rgba(0, 0, 0, 0.15) 0px 2px 4px 0px</code>
                  </div>
                  <div className="p-3 bg-[#181818] rounded-[14px] border border-[#272727]" style={{ boxShadow: 'rgba(0, 0, 0, 0.16) 0px 2px 5px 0px, rgba(0, 0, 0, 0.2) 0px 3px 6px 0px' }}>
                    <div className="text-xs font-semibold text-white">Mid Elevation (Dropdowns & Modals)</div>
                    <code className="text-[11px] text-[#937776] font-mono">rgba(0, 0, 0, 0.16) 0px 2px 5px 0px, rgba(0, 0, 0, 0.2) 0px 3px 6px 0px</code>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-[#181818] border border-[#272727] rounded-[18px] space-y-3">
                <div className="flex items-center gap-2 text-[#46c992]">
                  <CheckCircle className="w-5 h-5" />
                  <h4 className="text-sm font-semibold text-white">Design System Do's</h4>
                </div>
                <ul className="text-xs space-y-2 text-[#aaaaaa]">
                  <li className="flex items-start gap-2">
                    <span className="text-[#46c992] font-bold">✓</span>
                    <span>Use #0f0f0f as the primary canvas background.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#46c992] font-bold">✓</span>
                    <span>Use Roboto for all headings (weight 500) and body prose.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#46c992] font-bold">✓</span>
                    <span>Use #2d98e1 as the dominant accent and CTA color.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#46c992] font-bold">✓</span>
                    <span>Consistently apply rounded corners (50px+ pills).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#46c992] font-bold">✓</span>
                    <span>Rich grid 4 items per row on desktop, 16px margins.</span>
                  </li>
                </ul>
              </div>

              <div className="p-4 bg-[#181818] border border-[#272727] rounded-[18px] space-y-3">
                <div className="flex items-center gap-2 text-[#e1002d]">
                  <AlertCircle className="w-5 h-5" />
                  <h4 className="text-sm font-semibold text-white">Design System Don'ts</h4>
                </div>
                <ul className="text-xs space-y-2 text-[#aaaaaa]">
                  <li className="flex items-start gap-2">
                    <span className="text-[#e1002d] font-bold">✕</span>
                    <span>Don't introduce bright white surfaces that break dark palette.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#e1002d] font-bold">✕</span>
                    <span>Don't use sharp angular corners on interactive buttons.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#e1002d] font-bold">✕</span>
                    <span>Don't use oversized hero typography; keep type restrained.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#e1002d] font-bold">✕</span>
                    <span>Don't use colors outside the extracted palette.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#e1002d] font-bold">✕</span>
                    <span>Don't use irregular spacing — maintain 1px grid multiples.</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-[#272727] bg-[#121212]">
          <div className="text-xs text-[#937776]">
            Active stylesheets: <code className="text-[#2d98e1]">design-youtube-com.md</code> &amp; <code className="text-[#46c992]">youtube.com-styles-2026-10-30_98bd68ef.css</code> (183 Colors · 53 Type styles)
          </div>
          <button 
            onClick={onClose}
            className="btn-accent px-5 py-1.5 text-xs font-medium"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
