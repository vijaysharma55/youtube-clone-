import React from 'react';
import { 
  Home, Compass, PlaySquare, Clock, ThumbsUp, History, 
  Flame, Music2, Gamepad2, Newspaper, Trophy, Podcast, 
  Sparkles, Layers, ChevronRight, UserCheck, Settings
} from 'lucide-react';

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
  // Mini / Compact Sidebar for desktop when collapsed
  if (!isExpanded) {
    return (
      <aside className="w-18 shrink-0 bg-[#0f0f0f] border-r border-[#212121] flex flex-col items-center py-2 space-y-1 z-30 select-none">
        <button
          onClick={() => onNavigate('home')}
          className={`w-16 py-3 rounded-lg flex flex-col items-center justify-center gap-1.5 transition-colors ${
            activeNav === 'home' 
              ? 'text-white bg-[#272727]' 
              : 'text-[#aaaaaa] hover:text-white hover:bg-[#272727]/60'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium leading-none">Home</span>
        </button>

        <button
          onClick={() => onNavigate('shorts')}
          className={`w-16 py-3 rounded-lg flex flex-col items-center justify-center gap-1.5 transition-colors ${
            activeNav === 'shorts' 
              ? 'text-white bg-[#272727]' 
              : 'text-[#aaaaaa] hover:text-white hover:bg-[#272727]/60'
          }`}
        >
          {/* Custom Shorts Icon */}
          <div className="w-5 h-5 rounded-md border-2 border-current flex items-center justify-center">
            <div className="w-0 h-0 border-y-[3px] border-y-transparent border-l-[5px] border-l-current ml-0.5" />
          </div>
          <span className="text-[10px] font-medium leading-none">Shorts</span>
        </button>

        <button
          onClick={() => onNavigate('subscriptions')}
          className={`w-16 py-3 rounded-lg flex flex-col items-center justify-center gap-1.5 transition-colors ${
            activeNav === 'subscriptions' 
              ? 'text-white bg-[#272727]' 
              : 'text-[#aaaaaa] hover:text-white hover:bg-[#272727]/60'
          }`}
        >
          <PlaySquare className="w-5 h-5" />
          <span className="text-[10px] font-medium leading-none">Subs</span>
        </button>

        <button
          onClick={() => onNavigate('trending')}
          className={`w-16 py-3 rounded-lg flex flex-col items-center justify-center gap-1.5 transition-colors ${
            activeNav === 'trending' 
              ? 'text-white bg-[#272727]' 
              : 'text-[#aaaaaa] hover:text-white hover:bg-[#272727]/60'
          }`}
        >
          <Flame className={`w-5 h-5 ${activeNav === 'trending' ? 'text-[#ff4e00]' : ''}`} />
          <span className="text-[10px] font-medium leading-none">Trending</span>
        </button>

        <button
          onClick={() => onNavigate('library')}
          className={`w-16 py-3 rounded-lg flex flex-col items-center justify-center gap-1.5 transition-colors ${
            activeNav === 'library' 
              ? 'text-white bg-[#272727]' 
              : 'text-[#aaaaaa] hover:text-white hover:bg-[#272727]/60'
          }`}
        >
          <Layers className="w-5 h-5" />
          <span className="text-[10px] font-medium leading-none">You</span>
        </button>

        <div className="w-8 h-px bg-[#272727] my-2" />

        <button
          onClick={() => onNavigate('settings')}
          title="Settings"
          className={`w-16 py-3 rounded-lg flex flex-col items-center justify-center gap-1.5 transition-colors ${
            activeNav === 'settings'
              ? 'text-white bg-[#272727]'
              : 'text-[#aaaaaa] hover:text-white hover:bg-[#272727]/60'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-[10px] font-medium leading-none">Settings</span>
        </button>

        <button
          onClick={onOpenDesignSystem}
          title="Inspect Design System Tokens"
          className="w-16 py-3 rounded-lg flex flex-col items-center justify-center gap-1.5 text-[#2d98e1] hover:bg-[#2d98e1]/10 transition-colors"
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[9px] font-mono leading-none">Design</span>
        </button>
      </aside>
    );
  }

  // Expanded Sidebar
  return (
    <aside className="w-60 shrink-0 bg-[#0f0f0f] border-r border-[#212121] h-[calc(100vh-3.5rem)] overflow-y-auto px-3 py-3 space-y-4 select-none z-30">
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
      </div>

      <div className="h-px bg-[#272727]" />

      {/* Library / You */}
      <div className="space-y-0.5">
        <button
          onClick={() => onNavigate('library')}
          className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-[#f1f1f1] hover:text-[#2d98e1] transition-colors group"
        >
          <span className="font-semibold">You</span>
          <ChevronRight className="w-4 h-4 text-[#aaaaaa] group-hover:text-[#2d98e1]" />
        </button>

        <button
          onClick={() => onNavigate('history')}
          className={`w-full flex items-center gap-5 px-3 py-2.5 rounded-[10px] text-sm font-normal transition-colors ${
            activeNav === 'history' ? 'bg-[#272727] text-white' : 'text-[#f1f1f1] hover:bg-[#272727]'
          }`}
        >
          <History className="w-5 h-5 text-[#aaaaaa]" />
          <span>History</span>
        </button>

        <button
          onClick={() => onNavigate('watch-later')}
          className={`w-full flex items-center gap-5 px-3 py-2.5 rounded-[10px] text-sm font-normal transition-colors ${
            activeNav === 'watch-later' ? 'bg-[#272727] text-white' : 'text-[#f1f1f1] hover:bg-[#272727]'
          }`}
        >
          <Clock className="w-5 h-5 text-[#aaaaaa]" />
          <span>Watch Later</span>
        </button>

        <button
          onClick={() => onNavigate('liked')}
          className={`w-full flex items-center gap-5 px-3 py-2.5 rounded-[10px] text-sm font-normal transition-colors ${
            activeNav === 'liked' ? 'bg-[#272727] text-white' : 'text-[#f1f1f1] hover:bg-[#272727]'
          }`}
        >
          <ThumbsUp className="w-5 h-5 text-[#aaaaaa]" />
          <span>Liked videos</span>
        </button>
      </div>

      <div className="h-px bg-[#272727]" />

      {/* Subscriptions List */}
      <div>
        <h4 className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-[#937776]">
          Subscriptions
        </h4>
        <div className="space-y-0.5">
          {[
            { name: "UI/UX Engineering Lab", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80", isLive: false },
            { name: "Open Cinema Initiative", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80", isLive: false },
            { name: "Neon Horizon FM", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80", isLive: true },
            { name: "GPU Shadercraft", avatar: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&auto=format&fit=crop&q=80", isLive: false },
            { name: "Desk Aesthetics", avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=100&auto=format&fit=crop&q=80", isLive: false }
          ].map((sub, idx) => (
            <button
              key={idx}
              onClick={() => onNavigate(`channel-${idx}`)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-[10px] hover:bg-[#272727] text-xs text-[#f1f1f1] transition-colors"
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
              {sub.isLive && (
                <div className="w-2 h-2 rounded-full bg-[#e1002d] animate-pulse shrink-0" />
              )}
            </button>
          ))}
        </div>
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
      <div className="p-3 bg-[#181818] border border-[#272727] rounded-[16px] space-y-2">
        <div className="flex items-center gap-2 text-[#2d98e1]">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-semibold">Wetube Token Spec</span>
        </div>
        <p className="text-[11px] text-[#aaaaaa] leading-relaxed">
          Active theme: <strong>#0f0f0f</strong> dark canvas with <strong>#2d98e1</strong> brand accents.
        </p>
        <button
          onClick={onOpenDesignSystem}
          className="w-full btn-accent text-xs h-8 rounded-full flex items-center justify-center gap-1.5"
        >
          <span>View Tokens & Rules</span>
        </button>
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
