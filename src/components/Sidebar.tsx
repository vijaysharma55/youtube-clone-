import React, { useState } from 'react';
import { 
  Home, Compass, PlaySquare, Clock, ThumbsUp, History, 
  Flame, Music2, Gamepad2, Newspaper, Trophy, Podcast, 
  Sparkles, Layers, ChevronRight, ChevronUp, ChevronDown,
  UserCheck, Settings, User, ListVideo
} from 'lucide-react';
import { CompactNavRail } from './CompactNavRail';

interface SidebarProps {
  isExpanded: boolean;
  activeNav: string;
  onNavigate: (section: string) => void;
  onOpenDesignSystem: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isExpanded,
  activeNav,
  onNavigate,
  onOpenDesignSystem
}) => {
  const [youOpen, setYouOpen] = useState(true);
  const [subsOpen, setSubsOpen] = useState(true);
  // Mini / Compact Sidebar for desktop when collapsed
  if (!isExpanded) {
    const mappedActive =
      activeNav === 'channel' || activeNav === 'profile'
        ? 'profile'
        : activeNav === 'you' || activeNav === 'library' || activeNav === 'history' || activeNav === 'watch-later' || activeNav === 'liked'
          ? 'library'
          : activeNav;

    return (
      <CompactNavRail
        activeId={mappedActive}
        showHamburger={false}
        className="border-r border-[#212121] h-full z-30"
        onSelectRailItem={(id) => {
          if (id === 'profile') {
            onNavigate('profile');
          } else if (id === 'library') {
            onNavigate('you');
          } else {
            onNavigate(id);
          }
        }}
        onSelectMoreItem={(moreId) => {
          if (moreId === 'live') {
            onNavigate('home');
          } else if (moreId === 'gaming' || moreId === 'podcasts') {
            onNavigate(moreId);
          } else if (moreId === 'labs') {
            onNavigate('ui-kit');
          } else {
            onNavigate(`more:${moreId}`);
          }
        }}
      />
    );
  }

  // Expanded Sidebar
  return (
    <aside className="w-60 shrink-0 bg-[#0f0f0f] border-r border-[#212121] h-full md:h-[calc(100vh-3.5rem)] overflow-y-auto px-3 py-3 space-y-4 select-none z-30">
      {/* Primary section */}
      <div className="space-y-0.5">
        <button
          onClick={() => onNavigate('home')}
          className={`w-full flex items-center gap-5 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-colors ${
            activeNav === 'home'
              ? 'bg-[#272727] text-white font-semibold'
              : 'text-[#f1f1f1] hover:bg-[#272727]'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </button>

        <button
          onClick={() => onNavigate('shorts')}
          className={`w-full flex items-center gap-5 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-colors ${
            activeNav === 'shorts'
              ? 'bg-[#272727] text-white font-semibold'
              : 'text-[#f1f1f1] hover:bg-[#272727]'
          }`}
        >
          <div className="w-5 h-5 rounded-md border-2 border-current flex items-center justify-center">
            <div className="w-0 h-0 border-y-[3px] border-y-transparent border-l-[5px] border-l-current ml-0.5" />
          </div>
          <span>Shorts</span>
        </button>

        <button
          onClick={() => onNavigate('subscriptions')}
          className={`w-full flex items-center gap-5 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-colors ${
            activeNav === 'subscriptions'
              ? 'bg-[#272727] text-white font-semibold'
              : 'text-[#f1f1f1] hover:bg-[#272727]'
          }`}
        >
          <PlaySquare className="w-5 h-5" />
          <span>Subscriptions</span>
        </button>

        <button
          onClick={() => onNavigate('profile')}
          className={`w-full flex items-center gap-5 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-colors ${
            activeNav === 'profile'
              ? 'bg-[#272727] text-white font-semibold'
              : 'text-[#f1f1f1] hover:bg-[#272727]'
          }`}
        >
          <User className="w-5 h-5" />
          <span>Creator Profile</span>
        </button>
      </div>

      <div className="h-px bg-[#272727]" />

      {/* Library / You (Navigates to You / Library & Collapsible Submenu) */}
      <div className="space-y-0.5">
        <div
          className={`w-full flex items-center justify-between rounded-[10px] text-sm font-medium transition-colors ${
            activeNav === 'you'
              ? 'bg-[#272727] text-white'
              : 'text-[#f1f1f1] hover:bg-[#272727]'
          }`}
        >
          <button
            type="button"
            onClick={() => onNavigate('you')}
            className="flex-1 flex items-center gap-4 px-3 py-2 text-left cursor-pointer"
          >
            <User className="w-5 h-5" />
            <span className="font-semibold">You</span>
          </button>
          <button
            type="button"
            onClick={() => setYouOpen((prev) => !prev)}
            aria-label={youOpen ? 'Collapse You section' : 'Expand You section'}
            aria-expanded={youOpen}
            className="p-2 mr-1 rounded-lg text-[#aaaaaa] hover:text-white cursor-pointer"
          >
            {youOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>

        {youOpen && (
          <div className="ml-5 pl-3 border-l border-white/10 space-y-0.5">
            <button
              onClick={() => onNavigate('history')}
              className={`w-full flex items-center gap-4 px-3 py-2 rounded-[10px] text-sm font-normal transition-colors cursor-pointer ${
                activeNav === 'history' ? 'bg-[#272727] text-white' : 'text-[#f1f1f1] hover:bg-[#272727]'
              }`}
            >
              <History className="w-5 h-5 text-[#aaaaaa]" />
              <span>History</span>
            </button>

            <button
              onClick={() => onNavigate('library')}
              className={`w-full flex items-center gap-4 px-3 py-2 rounded-[10px] text-sm font-normal transition-colors cursor-pointer ${
                activeNav === 'library' ? 'bg-[#272727] text-white' : 'text-[#f1f1f1] hover:bg-[#272727]'
              }`}
            >
              <ListVideo className="w-5 h-5 text-[#aaaaaa]" />
              <span>Playlists</span>
            </button>

            <button
              onClick={() => onNavigate('watch-later')}
              className={`w-full flex items-center gap-4 px-3 py-2 rounded-[10px] text-sm font-normal transition-colors cursor-pointer ${
                activeNav === 'watch-later' ? 'bg-[#272727] text-white' : 'text-[#f1f1f1] hover:bg-[#272727]'
              }`}
            >
              <Clock className="w-5 h-5 text-[#aaaaaa]" />
              <span>Watch Later</span>
            </button>

            <button
              onClick={() => onNavigate('liked')}
              className={`w-full flex items-center gap-4 px-3 py-2 rounded-[10px] text-sm font-normal transition-colors cursor-pointer ${
                activeNav === 'liked' ? 'bg-[#272727] text-white' : 'text-[#f1f1f1] hover:bg-[#272727]'
              }`}
            >
              <ThumbsUp className="w-5 h-5 text-[#aaaaaa]" />
              <span>Liked videos</span>
            </button>
          </div>
        )}
      </div>

      <div className="h-px bg-[#272727]" />

      {/* Subscriptions List (Collapsible with blue update dots) */}
      <div>
        <button
          type="button"
          onClick={() => setSubsOpen((prev) => !prev)}
          aria-expanded={subsOpen}
          className="w-full flex items-center justify-between px-3 py-2 mb-0.5 rounded-[10px] text-sm font-medium text-[#f1f1f1] hover:bg-[#272727] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <PlaySquare className="w-5 h-5" />
            <span className="font-semibold">Subscriptions</span>
          </div>
          {subsOpen ? (
            <ChevronUp className="w-4 h-4 text-[#aaaaaa]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#aaaaaa]" />
          )}
        </button>

        {subsOpen && (
          <div className="space-y-0.5">
            {[
              { name: 'UI/UX Engineering Lab', handle: '@uiuxlab', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80', hasNew: true },
              { name: 'Open Cinema Initiative', handle: '@opencinema', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', hasNew: true },
              { name: 'Neon Horizon FM', handle: '@neonhorizon', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80', hasNew: true },
              { name: 'GPU Shadercraft', handle: '@shadercraft', avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&auto=format&fit=crop&q=80', hasNew: false },
              { name: 'Desk Aesthetics', handle: '@deskaesthetics', avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=100&auto=format&fit=crop&q=80', hasNew: true }
            ].map((sub, idx) => (
              <button
                key={idx}
                onClick={() => onNavigate(`channel-${idx}:${sub.name}`)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-[10px] text-xs transition-colors cursor-pointer ${
                  activeNav.startsWith(`channel-${idx}:`)
                    ? 'bg-[#272727] text-white font-semibold'
                    : 'text-[#f1f1f1] hover:bg-[#272727]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img 
                    src={sub.avatar} 
                    alt={sub.name} 
                    className="w-6 h-6 rounded-full object-cover shrink-0" 
                    referrerPolicy="no-referrer"
                  />
                  <span className="truncate">{sub.name}</span>
                </div>
                {sub.hasNew && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3ea6ff] shrink-0" aria-label="New uploads" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="h-px bg-[#272727]" />

      {/* Explore section */}
      <div>
        <h4 className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-[#937776]">
          Explore
        </h4>
        <div className="space-y-0.5">
          {[
            { label: "Trending", icon: Flame },
            { label: "Music", icon: Music2 },
            { label: "Gaming", icon: Gamepad2 },
            { label: "News", icon: Newspaper },
            { label: "Sports", icon: Trophy },
            { label: "Podcasts", icon: Podcast }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                onClick={() => onNavigate(item.label.toLowerCase())}
                className={`w-full flex items-center gap-5 px-3 py-2 rounded-[10px] text-sm transition-colors ${
                  activeNav === item.label.toLowerCase()
                    ? 'bg-[#272727] text-white font-semibold'
                    : 'text-[#f1f1f1] hover:bg-[#272727]'
                }`}
              >
                <Icon className={`w-5 h-5 ${activeNav === item.label.toLowerCase() && item.label === 'Trending' ? 'text-[#ff4e00]' : 'text-[#aaaaaa]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-[#272727]" />

      {/* Settings Link */}
      <div className="space-y-0.5">
        <button
          onClick={() => onNavigate('settings')}
          className={`w-full flex items-center gap-5 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-colors ${
            activeNav === 'settings'
              ? 'bg-[#272727] text-white font-semibold'
              : 'text-[#f1f1f1] hover:bg-[#272727]'
          }`}
        >
          <Settings className="w-5 h-5 text-[#aaaaaa]" />
          <span>Settings</span>
        </button>
      </div>

      <div className="h-px bg-[#272727]" />

      {/* Extracted Design System Promotion Card */}
      <div className="p-3 bg-[#161616] border border-[#878787]/35 rounded-[18px] space-y-2.5">
        <div className="flex items-center gap-2 text-[#f1f1f1]">
          <Sparkles className="w-4 h-4 text-[#ff0033]" />
          <span className="text-xs font-medium">Crimson Token Spec</span>
        </div>
        <p className="text-[11px] text-[#878787] leading-relaxed">
          Palette: <strong className="text-[#f1f1f1]">#0f0f0f</strong> canvas, <strong className="text-[#ff0033]">#ff0033</strong> primary, <strong className="text-[#c97446]">#c97446</strong> surface.
        </p>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate('design-ui')}
            className={`w-full h-8 rounded-[50px] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ds-active-press ${
              activeNav === 'design-ui'
                ? 'bg-[#e1002d] text-white'
                : 'bg-[#ff0033] hover:bg-[#e1002d] text-white'
            }`}
          >
            <span>Open UI Showcase</span>
          </button>
          <button
            type="button"
            onClick={onOpenDesignSystem}
            className="w-full h-8 rounded-[50px] bg-[#0f0f0f] border border-[#878787]/40 hover:border-[#878787] text-[#f1f1f1] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ds-active-press"
          >
            <span>View Tokens &amp; Rules</span>
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="px-3 text-[11px] text-[#717171] space-y-2 pt-2">
        <div className="flex flex-wrap gap-x-2 gap-y-1">
          <a href="#" className="hover:underline">About</a>
          <a href="#" className="hover:underline">Press</a>
          <a href="#" className="hover:underline">Copyright</a>
          <a href="#" className="hover:underline">Creators</a>
          <a href="#" className="hover:underline">Terms</a>
          <a href="#" className="hover:underline">Privacy</a>
        </div>
        <div>© 2026 Wetube LLC (Design System Studio)</div>
      </div>
    </aside>
  );
};
