import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Film,
  BarChart3,
  MessageSquare,
  Subtitles,
  Palette,
  DollarSign,
  Music2,
  Settings,
  Bell,
  Shield,
  ArrowLeft,
  Upload,
  Menu,
  MoreHorizontal,
  X,
  LogIn,
  LogOut
} from 'lucide-react';
import { Video, Short } from '../data/mockData';
import { UserAccount } from '../types/settings';
import {
  ROLE_PERMISSIONS,
  StudioAlert,
  StudioComment,
  StudioMonetizationState,
  StudioPersistedState,
  StudioRole,
  StudioTab,
  resolveStudioTabFromHash
} from '../types/studio';
import { StudioEditDrawer } from './studio/StudioEditDrawer';
import {
  DashboardSection,
  ContentSection,
  AnalyticsSection
} from './studio/StudioCoreSections';
import {
  MonetizationSection,
  CommentsSection,
  CustomizationSection,
  AlertsSection,
  PermissionsSection
} from './studio/StudioManageSections';
import {
  SubtitlesSection,
  AudioLibrarySection,
  StudioSettingsSection
} from './studio/StudioExtraSections';

interface CreatorStudioProps {
  account: UserAccount;
  videos: Video[];
  shorts: Short[];
  studioState: StudioPersistedState;
  onBackToWeTube: () => void;
  onOpenUpload: () => void;
  onOpenGoLive?: () => void;
  onWatchVideo: (video: Video) => void;
  onEditVideoSave: (videoId: string, patch: Partial<Video>) => void;
  onBulkDeleteVideos: (ids: string[]) => void;
  onBulkHideVideos: (ids: string[]) => void;
  onBulkToggleMonetization: (ids: string[], enabled: boolean) => void;
  onDeleteShort: (shortId: string) => void;
  onUpdateMonetization: (patch: Partial<StudioMonetizationState>) => void;
  onUpdateComment: (id: string, patch: Partial<StudioComment>) => void;
  onDeleteComment: (id: string) => void;
  onSaveAccount: (patch: Partial<UserAccount>) => void;
  onUpdateAlert: (id: string, patch: Partial<StudioAlert>) => void;
  onChangeRole: (role: StudioRole) => void;
  onInviteMember: (email: string, role: StudioRole) => void;
  onUpdateMemberRole: (memberId: string, role: StudioRole) => void;
  onRequestReview?: (video: Video) => void;
  onSubmitAppeal?: (alert: StudioAlert, statement: string) => void;
  onNotify: (msg: string) => void;
}

const STUDIO_NAV: {
  id: StudioTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'content', label: 'Content', shortLabel: 'Content', icon: Film },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Analytics', icon: BarChart3 },
  { id: 'comments', label: 'Comments', shortLabel: 'Comments', icon: MessageSquare },
  { id: 'subtitles', label: 'Subtitles', shortLabel: 'Subtitles', icon: Subtitles },
  { id: 'monetization', label: 'Monetization', shortLabel: 'Earn', icon: DollarSign },
  { id: 'customization', label: 'Customization', shortLabel: 'Brand', icon: Palette },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
  { id: 'audio-library', label: 'Audio Library', shortLabel: 'Audio', icon: Music2 },
  { id: 'alerts', label: 'Alerts', shortLabel: 'Alerts', icon: Bell },
  { id: 'permissions', label: 'Permissions', shortLabel: 'Roles', icon: Shield }
];

const MOBILE_PRIMARY_TABS: StudioTab[] = ['dashboard', 'content', 'analytics', 'comments'];
const MOBILE_MORE_TABS: StudioTab[] = ['subtitles', 'monetization', 'customization', 'settings', 'audio-library', 'alerts', 'permissions'];

export const CreatorStudio: React.FC<CreatorStudioProps> = ({
  account,
  videos,
  shorts,
  studioState,
  onBackToWeTube,
  onOpenUpload,
  onOpenGoLive,
  onWatchVideo,
  onEditVideoSave,
  onBulkDeleteVideos,
  onBulkHideVideos,
  onBulkToggleMonetization,
  onDeleteShort,
  onUpdateMonetization,
  onUpdateComment,
  onDeleteComment,
  onSaveAccount,
  onUpdateAlert,
  onChangeRole,
  onInviteMember,
  onUpdateMemberRole,
  onRequestReview,
  onSubmitAppeal,
  onNotify
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>(
    () => resolveStudioTabFromHash(window.location.hash) || 'dashboard'
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [isCreatorSignedIn, setIsCreatorSignedIn] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('wetube_creator_signed_in_v1');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('wetube_creator_signed_in_v1', String(isCreatorSignedIn));
    } catch {}
  }, [isCreatorSignedIn]);

  const unreadAlertsCount = studioState.alerts.filter((a) => !a.dismissed && !a.read).length;
  const activeRoleInfo = ROLE_PERMISSIONS[studioState.activeRole];

  // Sync Studio views with browser hash-based routing (#dashboard, #content, etc.)
  useEffect(() => {
    const initial = resolveStudioTabFromHash(window.location.hash);
    if (!initial) {
      window.location.hash = `#${activeTab}`;
    }
    const onHashChange = () => {
      const next = resolveStudioTabFromHash(window.location.hash);
      if (next) {
        setActiveTab(next);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectTab = (tab: StudioTab) => {
    setActiveTab(tab);
    setMobileMoreOpen(false);
    if (window.location.hash !== `#${tab}`) {
      window.location.hash = `#${tab}`;
    }
  };

  const handleExitStudio = () => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    onBackToWeTube();
  };

  if (!isCreatorSignedIn) {
    return (
      <div className="min-h-screen w-full bg-[#0f0f0f] text-[#f1f1f1] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#181818] border border-[#272727] rounded-[24px] p-7 text-center space-y-5 shadow-2xl">
          <div className="w-12 h-9 rounded-[8px] bg-[#e1002d] flex items-center justify-center mx-auto">
            <div className="w-0 h-0 border-y-[6px] border-y-transparent border-l-[10px] border-l-white ml-0.5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-white">Creator Studio</h1>
            <p className="text-xs text-[#aaaaaa] leading-relaxed">
              Creator Studio is available only for signed-in creators. This preview simulates creator access using dummy data (no real authentication).
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#121212] border border-[#2a2a2a] flex items-center gap-3 text-left">
            <img
              src={account.avatar}
              alt={account.name}
              className="w-11 h-11 rounded-full object-cover shrink-0 border border-[#303030]"
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">{account.name}</div>
              <div className="text-[11px] text-[#8a8a8a] truncate">
                {account.handle} • {account.subscribers}
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setIsCreatorSignedIn(true);
                onNotify(`Signed in to Studio as ${account.name} (simulated)`);
              }}
              className="w-full min-h-[42px] rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Continue as Demo Creator
            </button>
            <button
              type="button"
              onClick={handleExitStudio}
              className="w-full min-h-[40px] rounded-full bg-[#272727] hover:bg-[#383838] text-xs font-medium text-[#cccccc] cursor-pointer"
            >
              Back to WeTube
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#0f0f0f] text-[#f1f1f1] flex flex-col">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-40 h-14 px-3 sm:px-5 bg-[#181818] border-b border-[#272727] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen((p) => !p)}
            className="hidden md:flex w-9 h-9 rounded-full items-center justify-center hover:bg-[#272727] text-[#f1f1f1] cursor-pointer"
            aria-label="Toggle Studio sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('dashboard')}
            className="flex items-center gap-2 cursor-pointer shrink-0"
          >
            <div className="w-7 h-5 rounded-[5px] bg-[#e1002d] flex items-center justify-center">
              <div className="w-0 h-0 border-y-[3.5px] border-y-transparent border-l-[6px] border-l-white ml-0.5" />
            </div>
            <span className="text-base font-bold tracking-tight text-white">WeTube</span>
            <span className="text-xs font-semibold text-[#aaaaaa] border-l border-[#383838] pl-2">
              Studio
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSelectTab('permissions')}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#3ea6ff]/15 text-[#3ea6ff] text-[11px] font-semibold cursor-pointer"
            title="Switch active role preview"
          >
            <Shield className="w-3 h-3" />
            {activeRoleInfo.label}
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('alerts')}
            aria-label="Studio alerts"
            className="relative w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#272727] text-[#f1f1f1] cursor-pointer"
          >
            <Bell className="w-4.5 h-4.5" />
            {unreadAlertsCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#e1002d] text-white text-[10px] font-bold flex items-center justify-center">
                {unreadAlertsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenUpload}
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#272727] hover:bg-[#383838] text-xs font-medium text-white cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#3ea6ff]" />
            Create
          </button>

          <button
            type="button"
            onClick={() => {
              setIsCreatorSignedIn(false);
              onNotify('Signed out of simulated Creator Studio session');
            }}
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[#272727] hover:bg-[#383838] text-[11px] font-medium text-[#cccccc] hover:text-white cursor-pointer"
            title="Preview Creator-only sign-in gate"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>

          <button
            type="button"
            onClick={handleExitStudio}
            className="h-9 px-3 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to WeTube</span>
            <span className="sm:hidden">Exit</span>
          </button>
        </div>
      </header>

      {/* Main Studio Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Left Sidebar */}
        <aside
          className={`hidden md:flex flex-col shrink-0 bg-[#181818] border-r border-[#272727] transition-all duration-200 ${
            sidebarOpen ? 'w-60' : 'w-18'
          }`}
        >
          {/* Channel Identity */}
          <div className={`p-4 border-b border-[#272727] flex flex-col items-center text-center ${sidebarOpen ? '' : 'px-2 py-3'}`}>
            <img
              src={account.avatar}
              alt={account.name}
              className={`${sidebarOpen ? 'w-20 h-20' : 'w-10 h-10'} rounded-full object-cover border border-[#303030] transition-all`}
            />
            {sidebarOpen && (
              <div className="mt-2.5 min-w-0 w-full">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#8a8a8a]">
                  Your channel
                </div>
                <div className="text-sm font-semibold text-white truncate mt-0.5">
                  {account.name}
                </div>
              </div>
            )}
          </div>

          {/* Nav Links */}
          <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {STUDIO_NAV.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  title={item.label}
                  className={`w-full flex items-center ${
                    sidebarOpen ? 'gap-3 px-3.5' : 'justify-center px-0'
                  } py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer relative ${
                    active
                      ? 'bg-[#272727] text-white'
                      : 'text-[#aaaaaa] hover:text-white hover:bg-[#222222]'
                  }`}
                >
                  <Icon className={`w-4.5 h-4.5 shrink-0 ${active ? 'text-[#e1002d]' : ''}`} />
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                  {item.id === 'alerts' && unreadAlertsCount > 0 && (
                    <span
                      className={`${
                        sidebarOpen ? 'ml-auto' : 'absolute top-1.5 right-1.5'
                      } min-w-[16px] h-4 px-1 rounded-full bg-[#e1002d] text-white text-[10px] font-bold flex items-center justify-center`}
                    >
                      {unreadAlertsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Scrollable Content View */}
        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6 pb-24 md:pb-8 bg-[#0f0f0f]">
          <div className="max-w-[1320px] mx-auto">
            {activeTab === 'dashboard' && (
              <DashboardSection
                videos={videos}
                shorts={shorts}
                subscribersLabel={account.subscribers}
                monetization={studioState.monetization}
                alerts={studioState.alerts}
                comments={studioState.comments}
                onOpenTab={handleSelectTab}
                onEditVideo={(v) => setEditingVideo(v)}
                onWatchVideo={onWatchVideo}
                onOpenUpload={onOpenUpload}
                onOpenGoLive={onOpenGoLive}
              />
            )}

            {activeTab === 'content' && (
              <ContentSection
                videos={videos}
                shorts={shorts}
                role={studioState.activeRole}
                globalAdsEnabled={studioState.monetization.globalAdsEnabled}
                onEditVideo={(v) => setEditingVideo(v)}
                onWatchVideo={onWatchVideo}
                onBulkDeleteVideos={onBulkDeleteVideos}
                onBulkHideVideos={onBulkHideVideos}
                onBulkToggleMonetization={onBulkToggleMonetization}
                onDeleteShort={onDeleteShort}
                onOpenUpload={onOpenUpload}
                onOpenGoLive={onOpenGoLive}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsSection videos={videos} shorts={shorts} />
            )}

            {activeTab === 'monetization' && (
              <MonetizationSection
                monetization={studioState.monetization}
                role={studioState.activeRole}
                videos={videos}
                shorts={shorts}
                onEditVideo={(v) => setEditingVideo(v)}
                onUpdateMonetization={onUpdateMonetization}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'comments' && (
              <CommentsSection
                comments={studioState.comments}
                role={studioState.activeRole}
                activeAccountName={account.name}
                onUpdateComment={onUpdateComment}
                onDeleteComment={onDeleteComment}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'subtitles' && (
              <SubtitlesSection videos={videos} onNotify={onNotify} />
            )}

            {activeTab === 'audio-library' && (
              <AudioLibrarySection onNotify={onNotify} />
            )}

            {activeTab === 'settings' && (
              <StudioSettingsSection onNotify={onNotify} />
            )}

            {activeTab === 'customization' && (
              <CustomizationSection
                account={account}
                role={studioState.activeRole}
                onSaveAccount={onSaveAccount}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'alerts' && (
              <AlertsSection
                alerts={studioState.alerts}
                onUpdateAlert={onUpdateAlert}
                onSubmitAppeal={onSubmitAppeal}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'permissions' && (
              <PermissionsSection
                activeRole={studioState.activeRole}
                team={studioState.team}
                onChangeRole={onChangeRole}
                onInviteMember={onInviteMember}
                onUpdateMemberRole={onUpdateMemberRole}
                onNotify={onNotify}
              />
            )}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed inset-x-0 bottom-0 z-40 h-16 bg-[#181818] border-t border-[#272727] grid grid-cols-5 items-center px-1">
        {MOBILE_PRIMARY_TABS.map((tabId) => {
          const item = STUDIO_NAV.find((n) => n.id === tabId)!;
          const Icon = item.icon;
          const active = activeTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => handleSelectTab(tabId)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 cursor-pointer ${
                active ? 'text-white' : 'text-[#8a8a8a]'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-[#e1002d]' : ''}`} />
              <span className="text-[10px] font-medium">{item.shortLabel}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMoreOpen(true)}
          className={`flex flex-col items-center justify-center gap-1 py-1.5 cursor-pointer relative ${
            MOBILE_MORE_TABS.includes(activeTab) ? 'text-white' : 'text-[#8a8a8a]'
          }`}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[10px] font-medium">More</span>
          {unreadAlertsCount > 0 && (
            <span className="absolute top-1.5 right-4 w-2 h-2 rounded-full bg-[#e1002d]" />
          )}
        </button>
      </nav>

      {/* Mobile More Slide-Up Drawer */}
      {mobileMoreOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/70 flex items-end"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-[20px] bg-[#181818] border-t border-[#2e2e2e] p-4 space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#272727]">
              <span className="text-sm font-semibold text-white">Studio sections</span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#272727] text-[#aaaaaa]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {MOBILE_MORE_TABS.map((tabId) => {
                const item = STUDIO_NAV.find((n) => n.id === tabId)!;
                const Icon = item.icon;
                const active = activeTab === tabId;
                return (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => handleSelectTab(tabId)}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 text-xs font-medium cursor-pointer ${
                      active
                        ? 'bg-[#272727] text-white border border-[#3ea6ff]/40'
                        : 'bg-[#121212] text-[#cccccc] border border-[#272727]'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#3ea6ff]" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMoreOpen(false);
                onOpenUpload();
              }}
              className="w-full min-h-[44px] mt-2 rounded-full bg-white text-[#0f0f0f] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Upload video / YouTube link
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMoreOpen(false);
                setIsCreatorSignedIn(false);
                onNotify('Signed out of simulated Creator Studio session');
              }}
              className="w-full min-h-[40px] rounded-full bg-[#272727] text-[#cccccc] text-xs font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign out of Studio
            </button>
          </div>
        </div>
      )}

      {/* Video Edit Drawer / Mobile Sheet */}
      <StudioEditDrawer
        video={editingVideo}
        role={studioState.activeRole}
        globalAdsEnabled={studioState.monetization.globalAdsEnabled}
        onClose={() => setEditingVideo(null)}
        onSave={onEditVideoSave}
        onRequestReview={onRequestReview}
        onNotify={onNotify}
      />
    </div>
  );
};
