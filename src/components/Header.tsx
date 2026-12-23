import React, { useState, useRef, useEffect } from 'react';
import {
  Menu, Search, Mic, Video, Bell, Sparkles, X,
  Upload, Radio, Settings, Check, LogOut, PlaySquare,
  ChevronRight, ChevronLeft, Moon, Sun, Monitor, Globe,
  MapPin, Shield, ShieldCheck, Keyboard, HelpCircle, MessageSquareWarning,
  Users, User, ArrowLeft
} from 'lucide-react';
import {
  YouTubeSettings,
  SettingsSection,
  AppearanceMode,
  AVAILABLE_LANGUAGES,
  AVAILABLE_LOCATIONS,
  getActiveAccount
} from '../types/settings';

type ProfileSubmenu = 'root' | 'accounts' | 'appearance' | 'language' | 'location' | 'restricted';

interface HeaderProps {
  onToggleSidebar: () => void;
  onOpenDesignSystem: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigateHome: () => void;
  onOpenSettings: (section?: SettingsSection) => void;
  onOpenShortcuts: () => void;
  onNavigateChannel: () => void;
  onOpenUpload: () => void;
  onOpenGoLive: () => void;
  onOpenStudio: () => void;
  onOpenAdmin?: () => void;
  onOpenYouLibrary?: () => void;
  adminOpenReportsCount?: number;
  settings: YouTubeSettings;
  onUpdateSettings: (updater: (prev: YouTubeSettings) => YouTubeSettings) => void;
  onNotify: (message: string) => void;
  onSelectCategory?: (category: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onOpenDesignSystem,
  searchQuery,
  onSearchChange,
  onNavigateHome,
  onOpenSettings,
  onOpenShortcuts,
  onNavigateChannel,
  onOpenUpload,
  onOpenGoLive,
  onOpenStudio,
  onOpenAdmin,
  onOpenYouLibrary,
  adminOpenReportsCount = 0,
  settings,
  onUpdateSettings,
  onNotify
}) => {
  const [isListening, setIsListening] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [profileSubmenu, setProfileSubmenu] = useState<ProfileSubmenu>('root');
  const [unreadNotifications, setUnreadNotifications] = useState(3);

  const createMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  const activeAccount = getActiveAccount(settings);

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
        setProfileSubmenu('root');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeUserMenu = () => {
    setShowUserMenu(false);
    setProfileSubmenu('root');
  };

  const handleVoiceSearch = () => {
    setIsListening(true);
    const phrases = ['Design Systems', 'Tailwind v4', 'Synthwave 24/7', 'Ray Tracing WebGL'];
    const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
    setTimeout(() => {
      onSearchChange(randomPhrase);
      setIsListening(false);
    }, 1500);
  };

  const appearanceLabel =
    settings.appearance === 'dark'
      ? 'Dark'
      : settings.appearance === 'light'
      ? 'Light'
      : 'Device theme';

  useEffect(() => {
    if (mobileSearchOpen) {
      setTimeout(() => mobileSearchInputRef.current?.focus(), 40);
    }
  }, [mobileSearchOpen]);

  return (
    <header className="sticky top-0 z-40 w-full shrink-0 h-14 bg-[#0f0f0f] border-b border-[#212121] px-2.5 md:px-4 flex items-center justify-between gap-2 md:gap-4">
      {/* Mobile Full-Width Search Overlay Bar */}
      {mobileSearchOpen ? (
        <div className="flex md:hidden items-center gap-2 w-full">
          <button
            type="button"
            onClick={() => setMobileSearchOpen(false)}
            aria-label="Close search"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#f1f1f1] hover:bg-[#272727] shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="relative flex-1 min-w-0">
            <input
              ref={mobileSearchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Wetube..."
              className="w-full h-10 pl-4 pr-9 bg-[#121212] text-[#f1f1f1] placeholder-[#717171] text-sm rounded-full border border-[#303030] focus:border-[#2d98e1] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#717171] hover:text-[#f1f1f1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={handleVoiceSearch}
            aria-label="Search with voice"
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
              isListening ? 'bg-[#2d98e1] text-white' : 'bg-[#222222] text-[#f1f1f1]'
            }`}
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <>
      {/* Left zone: Menu Toggle & Brand Wordmark */}
      <div className="flex items-center gap-2 md:gap-4 shrink-0 min-w-0">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          className="w-10 h-10 rounded-full flex items-center justify-center text-[#f1f1f1] hover:bg-[#272727] transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          onClick={onNavigateHome}
          className="flex items-center gap-1.5 focus:outline-none group cursor-pointer shrink-0"
        >
          {/* YouTube red badge play icon */}
          <div className="relative flex items-center justify-center w-8 h-5.5 bg-[#ff0000] rounded-[6px] shadow-sm group-hover:scale-105 transition-transform">
            <div className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[7px] border-l-white ml-0.5" />
          </div>
          <div className="flex items-center">
            <span className="text-lg font-medium tracking-tighter text-white">Wetube</span>
            <span className="text-[10px] font-normal text-[#937776] ml-1 self-start font-mono">
              {settings.location === 'India' ? 'IN' : 'SYS'}
            </span>
          </div>
        </button>
      </div>

      {/* Middle zone: Desktop Search bar with voice search */}
      <div className="hidden md:flex flex-1 max-w-2xl items-center justify-center gap-2">
        <div className="flex items-center w-full max-w-xl lg:max-w-2xl">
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
                className="absolute right-3 text-[#717171] hover:text-[#f1f1f1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => {
              if (searchQuery.trim()) {
                onNotify(`Showing results for "${searchQuery.trim()}"`);
              } else {
                const input = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement | null;
                input?.focus();
              }
            }}
            className="h-10 px-6 bg-[#222222] hover:bg-[#272727] border border-l-0 border-[#303030] rounded-r-full flex items-center justify-center text-[#f1f1f1] transition-colors cursor-pointer"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Voice Search Circle Button */}
        <button
          onClick={handleVoiceSearch}
          title="Search with your voice"
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer ${
            isListening
              ? 'bg-[#2d98e1] text-white'
              : 'bg-[#222222] hover:bg-[#272727] text-[#f1f1f1]'
          }`}
        >
          <Mic className="w-4 h-4" />
        </button>
      </div>

      {/* Right zone: Mobile Search, Design System Inspector, Create, Notifs, Profile */}
      <div className="flex items-center gap-1 md:gap-2 shrink-0">
        {/* Mobile Search Trigger */}
        <button
          type="button"
          onClick={() => setMobileSearchOpen(true)}
          aria-label="Search"
          className="md:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#f1f1f1] hover:bg-[#272727] transition-colors cursor-pointer"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Design System Spec Pill Button */}
        <button
          onClick={onOpenDesignSystem}
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-[50px] text-xs font-medium text-[#f1f1f1] bg-[#1f1f1f] hover:bg-[#282828] border border-[#878787]/40 transition-colors cursor-pointer ds-active-press"
          title="Open Crimson Design System tokens"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#ff0033]" />
          <span>Design Tokens</span>
        </button>

        {/* Create (+) Button */}
        <div className="relative" ref={createMenuRef}>
          <button
            onClick={() => setShowCreateMenu(!showCreateMenu)}
            aria-label="Create content"
            className="w-10 h-10 md:w-auto md:h-9 md:px-3 rounded-full flex items-center justify-center gap-1.5 md:bg-[#222222] hover:bg-[#272727] text-[#f1f1f1] text-xs font-medium transition-colors cursor-pointer"
          >
            <Video className="w-5 h-5 md:w-4 md:h-4" />
            <span className="hidden md:inline">Create</span>
          </button>

          {showCreateMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-[#212121] border border-[#303030] rounded-[18px] py-2 shadow-2xl z-50">
              <button
                onClick={() => {
                  onOpenUpload();
                  setShowCreateMenu(false);
                }}
                className="w-full px-4 py-2 text-left text-xs text-[#f1f1f1] hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#2d98e1]" />
                <span>Upload video</span>
              </button>
              <button
                onClick={() => {
                  onOpenGoLive();
                  setShowCreateMenu(false);
                }}
                className="w-full px-4 py-2 text-left text-xs text-[#f1f1f1] hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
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
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#f1f1f1] hover:bg-[#272727] transition-colors relative cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#e1002d] text-white text-[10px] font-bold flex items-center justify-center">
                {unreadNotifications}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="fixed md:absolute right-2 md:right-0 top-14 md:top-auto md:mt-2 w-[calc(100vw-1rem)] max-w-80 bg-[#212121] border border-[#303030] rounded-[18px] py-3 shadow-2xl z-50">
              <div className="flex items-center justify-between px-4 pb-2 border-b border-[#303030]">
                <span className="text-sm font-medium text-white">Notifications</span>
                <button
                  onClick={() => {
                    onOpenSettings('notifications');
                    setShowNotifications(false);
                  }}
                  className="text-[11px] text-[#3ea6ff] cursor-pointer hover:underline"
                >
                  Settings
                </button>
              </div>
              <div className="divide-y divide-[#303030]/50 max-h-72 overflow-y-auto">
                <div className="p-3 hover:bg-[#2b2b2b] cursor-pointer transition-colors flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#2d98e1]/20 text-[#2d98e1] flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-[#f1f1f1] font-medium leading-snug">
                      Design System v1.0 for Wetube with #2d98e1 primary accent.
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
                      Neon Horizon FM started streaming &quot;Cyberpunk Synthwave 24/7&quot;.
                    </p>
                    <span className="text-[10px] text-[#937776]">4 hours ago</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar & Complete YouTube Menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => {
              setShowUserMenu((prev) => !prev);
              setProfileSubmenu('root');
            }}
            aria-label="User Account Menu"
            className="w-8 h-8 rounded-full overflow-hidden border border-[#303030] focus:ring-2 focus:ring-[#3ea6ff] transition-all cursor-pointer"
          >
            <img
              src={activeAccount.avatar}
              alt={activeAccount.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </button>

          {showUserMenu && (
            <div className="fixed md:absolute right-2 md:right-0 top-14 md:top-auto md:mt-2 w-[calc(100vw-1rem)] max-w-72 bg-[#212121] border border-[#303030] rounded-[18px] py-2 shadow-2xl z-50 text-[#f1f1f1] max-h-[82vh] overflow-y-auto">
              {/* ROOT MENU */}
              {profileSubmenu === 'root' && (
                <>
                  {/* Profile header */}
                  <div className="px-4 py-3 border-b border-[#303030] flex items-start gap-3">
                    <img
                      src={activeAccount.avatar}
                      alt={activeAccount.name}
                      className="w-10 h-10 rounded-full object-cover shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-white truncate">
                        {activeAccount.name}
                      </div>
                      <div className="text-xs text-[#aaaaaa] truncate">{activeAccount.handle}</div>
                      <button
                        onClick={() => {
                          onNavigateChannel();
                          closeUserMenu();
                        }}
                        className="text-xs text-[#3ea6ff] hover:underline mt-1.5 inline-block cursor-pointer"
                      >
                        View your channel
                      </button>
                    </div>
                  </div>

                  {/* Account Actions */}
                  <div className="py-1.5 border-b border-[#303030] text-[13px]">
                    {onOpenYouLibrary && (
                      <button
                        onClick={() => {
                          onOpenYouLibrary();
                          closeUserMenu();
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
                      >
                        <User className="w-4.5 h-4.5 text-[#DEF1F7] shrink-0" />
                        <span>You / Library</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        onOpenDesignSystem();
                        closeUserMenu();
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-4.5 h-4.5 text-[#3ea6ff] shrink-0" />
                      <span>Inspect Design System</span>
                    </button>
                    <button
                      onClick={() => {
                        onOpenStudio();
                        closeUserMenu();
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <PlaySquare className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                      <span>Wetube Studio</span>
                    </button>
                    {onOpenAdmin && (
                      <button
                        onClick={() => {
                          onOpenAdmin();
                          closeUserMenu();
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-3">
                          <ShieldCheck className="w-4.5 h-4.5 text-[#3ea6ff] shrink-0" />
                          <span>Admin Console</span>
                        </span>
                        {adminOpenReportsCount > 0 && (
                          <span className="min-w-[18px] h-4.5 px-1.5 rounded-full bg-[#e1002d] text-white text-[10px] font-bold flex items-center justify-center">
                            {adminOpenReportsCount}
                          </span>
                        )}
                      </button>
                    )}
                    <button
                      onClick={() => setProfileSubmenu('accounts')}
                      className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <Users className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                        <span>Switch account</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#aaaaaa]" />
                    </button>
                    <button
                      onClick={() => {
                        onNotify('Signed out of preview session');
                        closeUserMenu();
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                      <span>Sign out</span>
                    </button>
                  </div>

                  {/* Quick Preferences (Appearance, Language, Restricted, Location, Shortcuts) */}
                  <div className="py-1.5 border-b border-[#303030] text-[13px]">
                    <button
                      onClick={() => setProfileSubmenu('appearance')}
                      className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        {settings.appearance === 'light' ? (
                          <Sun className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                        ) : settings.appearance === 'device' ? (
                          <Monitor className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                        ) : (
                          <Moon className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                        )}
                        <span className="truncate">Appearance: {appearanceLabel}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#aaaaaa] shrink-0" />
                    </button>

                    <button
                      onClick={() => setProfileSubmenu('language')}
                      className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Globe className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                        <span className="truncate">Language: {settings.language}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#aaaaaa] shrink-0" />
                    </button>

                    <button
                      onClick={() => setProfileSubmenu('restricted')}
                      className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Shield className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                        <span className="truncate">
                          Restricted Mode: {settings.restrictedMode ? 'On' : 'Off'}
                        </span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#aaaaaa] shrink-0" />
                    </button>

                    <button
                      onClick={() => setProfileSubmenu('location')}
                      className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <MapPin className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                        <span className="truncate">Location: {settings.location}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#aaaaaa] shrink-0" />
                    </button>

                    <button
                      onClick={() => {
                        onOpenShortcuts();
                        closeUserMenu();
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <Keyboard className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                      <span>Keyboard shortcuts</span>
                    </button>
                  </div>

                  {/* Settings */}
                  <div className="py-1.5 border-b border-[#303030] text-[13px]">
                    <button
                      onClick={() => {
                        onOpenSettings('account');
                        closeUserMenu();
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <Settings className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                      <span>Settings</span>
                    </button>
                  </div>

                  {/* Help & Feedback */}
                  <div className="py-1.5 text-[13px]">
                    <button
                      onClick={() => {
                        onOpenSettings('advanced');
                        closeUserMenu();
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <HelpCircle className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                      <span>Help</span>
                    </button>
                    <button
                      onClick={() => {
                        onNotify('Thanks for your feedback!');
                        closeUserMenu();
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <MessageSquareWarning className="w-4.5 h-4.5 text-[#aaaaaa] shrink-0" />
                      <span>Send feedback</span>
                    </button>
                  </div>
                </>
              )}

              {/* SWITCH ACCOUNT SUBMENU */}
              {profileSubmenu === 'accounts' && (
                <div>
                  <div className="px-3 py-2 border-b border-[#303030] flex items-center gap-2">
                    <button
                      onClick={() => setProfileSubmenu('root')}
                      className="w-8 h-8 rounded-full hover:bg-[#2f2f2f] flex items-center justify-center cursor-pointer"
                      aria-label="Back"
                    >
                      <ChevronLeft className="w-4.5 h-4.5" />
                    </button>
                    <span className="text-sm font-medium text-white">Accounts</span>
                  </div>
                  <div className="py-1.5">
                    {settings.accounts.map((acc) => {
                      const active = acc.id === settings.activeAccountId;
                      return (
                        <button
                          key={acc.id}
                          onClick={() => {
                            onUpdateSettings((prev) => ({ ...prev, activeAccountId: acc.id }));
                            onNotify(`Switched to ${acc.name}`);
                            closeUserMenu();
                          }}
                          className="w-full px-4 py-2.5 text-left hover:bg-[#2f2f2f] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={acc.avatar}
                              alt={acc.name}
                              className="w-9 h-9 rounded-full object-cover shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div className="min-w-0">
                              <div className="text-[13px] font-medium text-white truncate">{acc.name}</div>
                              <div className="text-[11px] text-[#aaaaaa] truncate">{acc.handle}</div>
                              <div className="text-[10px] text-[#717171]">{acc.subscribers} subscribers</div>
                            </div>
                          </div>
                          {active && <Check className="w-4 h-4 text-[#3ea6ff] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* APPEARANCE SUBMENU */}
              {profileSubmenu === 'appearance' && (
                <div>
                  <div className="px-3 py-2 border-b border-[#303030] flex items-center gap-2">
                    <button
                      onClick={() => setProfileSubmenu('root')}
                      className="w-8 h-8 rounded-full hover:bg-[#2f2f2f] flex items-center justify-center cursor-pointer"
                      aria-label="Back"
                    >
                      <ChevronLeft className="w-4.5 h-4.5" />
                    </button>
                    <span className="text-sm font-medium text-white">Appearance</span>
                  </div>
                  <div className="px-4 py-2 text-[11px] text-[#aaaaaa]">
                    Setting applies to this browser only
                  </div>
                  <div className="py-1 text-[13px]">
                    {(
                      [
                        { id: 'device', label: 'Use device theme' },
                        { id: 'dark', label: 'Dark theme' },
                        { id: 'light', label: 'Light theme' },
                      ] as { id: AppearanceMode; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          onUpdateSettings((prev) => ({ ...prev, appearance: opt.id }));
                          onNotify(`Appearance set to ${opt.label}`);
                          closeUserMenu();
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
                      >
                        <span className="w-4 flex items-center justify-center">
                          {settings.appearance === opt.id && (
                            <Check className="w-4 h-4 text-[#3ea6ff]" />
                          )}
                        </span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* LANGUAGE SUBMENU */}
              {profileSubmenu === 'language' && (
                <div>
                  <div className="px-3 py-2 border-b border-[#303030] flex items-center gap-2">
                    <button
                      onClick={() => setProfileSubmenu('root')}
                      className="w-8 h-8 rounded-full hover:bg-[#2f2f2f] flex items-center justify-center cursor-pointer"
                      aria-label="Back"
                    >
                      <ChevronLeft className="w-4.5 h-4.5" />
                    </button>
                    <span className="text-sm font-medium text-white">Choose your language</span>
                  </div>
                  <div className="py-1 text-[13px]">
                    {AVAILABLE_LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        onClick={() => {
                          onUpdateSettings((prev) => ({ ...prev, language: lang }));
                          onNotify(`Language set to ${lang}`);
                          closeUserMenu();
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
                      >
                        <span className="w-4 flex items-center justify-center">
                          {settings.language === lang && (
                            <Check className="w-4 h-4 text-[#3ea6ff]" />
                          )}
                        </span>
                        <span>{lang}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* LOCATION SUBMENU */}
              {profileSubmenu === 'location' && (
                <div>
                  <div className="px-3 py-2 border-b border-[#303030] flex items-center gap-2">
                    <button
                      onClick={() => setProfileSubmenu('root')}
                      className="w-8 h-8 rounded-full hover:bg-[#2f2f2f] flex items-center justify-center cursor-pointer"
                      aria-label="Back"
                    >
                      <ChevronLeft className="w-4.5 h-4.5" />
                    </button>
                    <span className="text-sm font-medium text-white">Choose your location</span>
                  </div>
                  <div className="py-1 text-[13px]">
                    {AVAILABLE_LOCATIONS.map((loc) => (
                      <button
                        key={loc}
                        onClick={() => {
                          onUpdateSettings((prev) => ({ ...prev, location: loc }));
                          onNotify(`Location set to ${loc}`);
                          closeUserMenu();
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-[#2f2f2f] flex items-center gap-3 transition-colors cursor-pointer"
                      >
                        <span className="w-4 flex items-center justify-center">
                          {settings.location === loc && (
                            <Check className="w-4 h-4 text-[#3ea6ff]" />
                          )}
                        </span>
                        <span>{loc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* RESTRICTED MODE SUBMENU */}
              {profileSubmenu === 'restricted' && (
                <div>
                  <div className="px-3 py-2 border-b border-[#303030] flex items-center gap-2">
                    <button
                      onClick={() => setProfileSubmenu('root')}
                      className="w-8 h-8 rounded-full hover:bg-[#2f2f2f] flex items-center justify-center cursor-pointer"
                      aria-label="Back"
                    >
                      <ChevronLeft className="w-4.5 h-4.5" />
                    </button>
                    <span className="text-sm font-medium text-white">Restricted Mode</span>
                  </div>
                  <div className="p-4 space-y-4 text-xs text-[#aaaaaa] leading-relaxed">
                    <p>
                      This helps hide potentially mature videos. No filter is 100% accurate.
                    </p>
                    <p>This setting only applies to this browser.</p>
                    <div className="flex items-center justify-between pt-2 border-t border-[#303030]">
                      <span className="text-[12px] font-semibold uppercase tracking-wide text-white">
                        Activate Restricted Mode
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.restrictedMode}
                        onClick={() => {
                          const next = !settings.restrictedMode;
                          onUpdateSettings((prev) => ({ ...prev, restrictedMode: next }));
                          onNotify(next ? 'Restricted Mode turned on' : 'Restricted Mode turned off');
                        }}
                        className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer ${
                          settings.restrictedMode ? 'bg-[#3ea6ff]' : 'bg-[#3f3f3f]'
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full bg-white shadow transition-transform transform ${
                            settings.restrictedMode ? 'translate-x-5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
        </>
      )}
    </header>
  );
};
