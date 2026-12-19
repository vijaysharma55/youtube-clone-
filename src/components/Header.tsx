import React, { useState, useRef, useEffect } from 'react';
import { 
  Menu, Search, Mic, Video, Bell, Sparkles, X, 
  Upload, Radio, User, Settings, Check, LogOut, Bookmark, PlaySquare
} from 'lucide-react';

interface HeaderProps {
  onToggleSidebar: () => void;
  onOpenDesignSystem: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigateHome: () => void;
  onSelectCategory?: (category: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onOpenDesignSystem,
  searchQuery,
  onSearchChange,
  onNavigateHome
}) => {
  const [isListening, setIsListening] = useState(false);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(3);
  
  const createMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (createMenuRef.current && !createMenuRef.current.contains(e.target as Node)) {
        setShowCreateMenu(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleVoiceSearch = () => {
    setIsListening(true);
    // Voice recognition mock with helpful preset phrases
    const phrases = ["Design Systems", "Tailwind v4", "Synthwave 24/7", "Ray Tracing WebGL"];
    const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
    setTimeout(() => {
      onSearchChange(randomPhrase);
      setIsListening(false);
    }, 1500);
  };

  return (
    <header className="sticky top-0 z-40 h-14 bg-[#0f0f0f] border-b border-[#212121] px-4 flex items-center justify-between gap-4">
      {/* Left zone: Menu Toggle & Brand Wordmark */}
      <div className="flex items-center gap-4 shrink-0">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          className="w-10 h-10 rounded-full flex items-center justify-center text-[#f1f1f1] hover:bg-[#272727] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button 
          onClick={onNavigateHome}
          className="flex items-center gap-1.5 focus:outline-none group"
        >
          {/* YouTube red badge play icon */}
          <div className="relative flex items-center justify-center w-8 h-5.5 bg-[#ff0000] rounded-[6px] shadow-sm group-hover:scale-105 transition-transform">
            <div className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[7px] border-l-white ml-0.5" />
          </div>
          <div className="flex items-center">
            <span className="text-lg font-medium tracking-tighter text-white">YouTube</span>
            <span className="text-[10px] font-normal text-[#937776] ml-1 self-start font-mono">SYS</span>
          </div>
        </button>
      </div>

      {/* Middle zone: Search bar with voice search */}
      <div className="flex-1 max-w-2xl flex items-center justify-center gap-2">
        <div className="flex items-center w-full max-w-lg">
          <div className="relative flex items-center w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search videos, design tokens, or channels..."
              className="w-full h-10 pl-4 pr-9 bg-[#121212] text-[#f1f1f1] placeholder-[#717171] text-sm rounded-l-full border border-[#303030] focus:border-[#2d98e1] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button 
                onClick={() => onSearchChange('')}
                className="absolute right-3 text-[#717171] hover:text-[#f1f1f1]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button 
            onClick={() => { console.log('Searching for:', searchQuery); /* Add actual search logic here */ }}
            className="h-10 px-6 bg-[#222222] hover:bg-[#272727] border border-l-0 border-[#303030] rounded-r-full flex items-center justify-center text-[#f1f1f1] transition-colors"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Voice Search Circle Button */}
        <button
          onClick={handleVoiceSearch}
          title="Search with your voice"
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 ${
            isListening 
              ? 'bg-[#2d98e1] text-white animate-pulse' 
              : 'bg-[#222222] hover:bg-[#272727] text-[#f1f1f1]'
          }`}
        >
          <Mic className="w-4 h-4" />
        </button>
      </div>

      {/* Right zone: Actions, Design System Inspector, Create, Notifs, Profile */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Design System Spec Pill Button */}
        <button
          onClick={onOpenDesignSystem}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#2d98e1] bg-[#2d98e1]/10 hover:bg-[#2d98e1]/20 border border-[#2d98e1]/30 transition-colors"
          title="Open extracted YouTube Design System tokens"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Design Tokens</span>
        </button>

        {/* Create (+) Button */}
        <div className="relative" ref={createMenuRef}>
          <button
            onClick={() => setShowCreateMenu(!showCreateMenu)}
            aria-label="Create content"
            className="h-9 px-3 rounded-full flex items-center gap-1.5 bg-[#222222] hover:bg-[#272727] text-[#f1f1f1] text-xs font-medium transition-colors"
          >
            <Video className="w-4 h-4" />
            <span className="hidden md:inline">Create</span>
          </button>

          {showCreateMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-[#212121] border border-[#303030] rounded-[18px] py-2 shadow-2xl z-50">
              <button 
                onClick={() => { alert('Upload Video feature: Ready to ingest 4K MP4/WebM content!'); setShowCreateMenu(false); }}
                className="w-full px-4 py-2 text-left text-xs text-[#f1f1f1] hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors"
              >
                <Upload className="w-4 h-4 text-[#2d98e1]" />
                <span>Upload video</span>
              </button>
              <button 
                onClick={() => { alert('Go Live: Starting WebRTC streaming studio!'); setShowCreateMenu(false); }}
                className="w-full px-4 py-2 text-left text-xs text-[#f1f1f1] hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors"
              >
                <Radio className="w-4 h-4 text-[#e1002d]" />
                <span>Go live</span>
              </button>
            </div>
          )}
        </div>

        {/* Notifications Bell */}
        <div className="relative" ref={notifMenuRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setUnreadNotifications(0);
            }}
            aria-label="Notifications"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#f1f1f1] hover:bg-[#272727] transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#e1002d] text-white text-[10px] font-bold flex items-center justify-center">
                {unreadNotifications}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#212121] border border-[#303030] rounded-[18px] py-3 shadow-2xl z-50">
              <div className="flex items-center justify-between px-4 pb-2 border-b border-[#303030]">
                <span className="text-sm font-medium text-white">Notifications</span>
                <span className="text-[11px] text-[#2d98e1] cursor-pointer hover:underline">Settings</span>
              </div>
              <div className="divide-y divide-[#303030]/50 max-h-72 overflow-y-auto">
                <div className="p-3 hover:bg-[#2b2b2b] cursor-pointer transition-colors flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#2d98e1]/20 text-[#2d98e1] flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-[#f1f1f1] font-medium leading-snug">
                      Design System v1.0 extracted from YouTube with #2d98e1 primary accent.
                    </p>
                    <span className="text-[10px] text-[#937776]">10 minutes ago</span>
                  </div>
                </div>
                <div className="p-3 hover:bg-[#2b2b2b] cursor-pointer transition-colors flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#46c992]/20 text-[#46c992] flex items-center justify-center shrink-0">
                    <Radio className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-[#f1f1f1] font-medium leading-snug">
                      Neon Horizon FM started streaming "Cyberpunk Synthwave 24/7".
                    </p>
                    <span className="text-[10px] text-[#937776]">4 hours ago</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            aria-label="User Account Menu"
            className="w-8 h-8 rounded-full overflow-hidden border border-[#303030] focus:ring-2 focus:ring-[#2d98e1] transition-all"
          >
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80" 
              alt="User Avatar"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-[#212121] border border-[#303030] rounded-[18px] py-3 shadow-2xl z-50">
              <div className="px-4 pb-3 border-b border-[#303030] flex items-center gap-3">
                <img 
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80" 
                  alt="User"
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-white truncate">Alex Designer</div>
                  <div className="text-xs text-[#937776] truncate">@alex_ui_engineer</div>
                </div>
              </div>

              <div className="py-2 text-xs">
                <button 
                  onClick={() => { onOpenDesignSystem(); setShowUserMenu(false); }}
                  className="w-full px-4 py-2 text-left text-[#f1f1f1] hover:bg-[#2b2b2b] flex items-center gap-3 transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-[#2d98e1]" />
                  <span>Inspect Design System</span>
                </button>
                <button 
                  onClick={() => { alert('YouTube Studio: Managing analytics & video uploads.'); setShowUserMenu(false); }}
                  className="w-full px-4 py-2 text-left text-[#f1f1f1] hover:bg-[#2b2b2b] flex items-center gap-3 transition-colors"
                >
                  <PlaySquare className="w-4 h-4 text-[#aaaaaa]" />
                  <span>YouTube Studio</span>
                </button>
                <button 
                  onClick={() => { setShowUserMenu(false); }}
                  className="w-full px-4 py-2 text-left text-[#f1f1f1] hover:bg-[#2b2b2b] flex items-center gap-3 transition-colors"
                >
                  <Settings className="w-4 h-4 text-[#aaaaaa]" />
                  <span>Settings</span>
                </button>
              </div>

              <div className="pt-2 border-t border-[#303030] text-xs">
                <button 
                  onClick={() => { alert('Account synced with YouTube Design System'); setShowUserMenu(false); }}
                  className="w-full px-4 py-2 text-left text-[#aaaaaa] hover:bg-[#2b2b2b] flex items-center gap-3 transition-colors"
                >
                  <LogOut className="w-4 h-4 text-[#aaaaaa]" />
                  <span>Switch account</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
