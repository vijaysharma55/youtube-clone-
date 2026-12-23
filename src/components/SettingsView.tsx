import React, { useState } from 'react';
import {
  User,
  Bell,
  PlaySquare,
  Download,
  Lock,
  Link2,
  CreditCard,
  SlidersHorizontal,
  ArrowLeft,
  Check,
  Copy,
  Trash2,
  Shield,
  Globe,
  MapPin,
  Moon,
  Sun,
  Monitor,
  ExternalLink,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Pencil,
  Info,
} from 'lucide-react';
import {
  SettingsSection,
  YouTubeSettings,
  UserAccount,
  AppearanceMode,
  AVAILABLE_LANGUAGES,
  AVAILABLE_LOCATIONS,
  DEFAULT_SETTINGS,
  getActiveAccount,
} from '../types/settings';

import { Video } from '../data/mockData';

interface SettingsViewProps {
  settings: YouTubeSettings;
  activeSection: SettingsSection;
  onChangeSection: (section: SettingsSection) => void;
  onUpdateSettings: (updater: (prev: YouTubeSettings) => YouTubeSettings) => void;
  onBack: () => void;
  onNotify: (message: string) => void;
  onOpenDesignSystem: () => void;
  externalVideos?: Video[];
  onToggleExternalVideo?: (videoId: string) => void;
  onRemoveExternalVideo?: (videoId: string) => void;
}

const NAV_ITEMS: { id: SettingsSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'account', label: 'Account', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'playback', label: 'Playback and performance', icon: PlaySquare },
  { id: 'downloads', label: 'Downloads', icon: Download },
  { id: 'privacy', label: 'Privacy', icon: Lock },
  { id: 'connected', label: 'Connected apps', icon: Link2 },
  { id: 'billing', label: 'Billing and payments', icon: CreditCard },
  { id: 'advanced', label: 'Advanced settings', icon: SlidersHorizontal },
];

interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
}

const ToggleSwitch: React.FC<ToggleProps> = ({ checked, onChange, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={() => onChange(!checked)}
    className={`relative w-10 h-5.5 rounded-full transition-colors shrink-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#3ea6ff]/60 ${
      checked ? 'bg-[#3ea6ff]' : 'bg-[#3f3f3f]'
    }`}
  >
    <span
      className={`block w-4 h-4 rounded-full bg-white shadow transition-transform transform ${
        checked ? 'translate-x-5' : 'translate-x-1'
      }`}
    />
  </button>
);

interface SettingRowProps {
  title: string;
  description: string;
  control: React.ReactNode;
}

const SettingRow: React.FC<SettingRowProps> = ({ title, description, control }) => (
  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-6 py-4 border-b border-[#272727] last:border-b-0">
    <div className="min-w-0 space-y-1">
      <div className="text-[14px] font-medium text-[#f1f1f1]">{title}</div>
      <p className="text-[12px] text-[#aaaaaa] leading-relaxed max-w-2xl">{description}</p>
    </div>
    <div className="shrink-0 pt-0.5">{control}</div>
  </div>
);

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  activeSection,
  onChangeSection,
  onUpdateSettings,
  onBack,
  onNotify,
  onOpenDesignSystem,
  externalVideos,
  onToggleExternalVideo,
  onRemoveExternalVideo,
}) => {
  const activeAccount = getActiveAccount(settings);
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(activeAccount.name);
  const [draftHandle, setDraftHandle] = useState(activeAccount.handle);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmClearDownloads, setConfirmClearDownloads] = useState(false);

  const handleSaveProfile = () => {
    const cleanName = draftName.trim() || activeAccount.name;
    const rawHandle = draftHandle.trim() || activeAccount.handle;
    const cleanHandle = rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`;

    onUpdateSettings((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === prev.activeAccountId
          ? { ...acc, name: cleanName, handle: cleanHandle }
          : acc
      ),
    }));
    setEditingProfile(false);
    onNotify('Channel profile updated');
  };

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const area = document.createElement('textarea');
      area.value = value;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopiedKey(label);
    onNotify(`${label} copied to clipboard`);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleToggleAccountPremium = () => {
    onUpdateSettings((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === prev.activeAccountId ? { ...acc, isPremium: !acc.isPremium } : acc
      ),
    }));
    onNotify(activeAccount.isPremium ? 'Wetube Premium paused' : 'Wetube Premium activated');
  };

  const handleSwitchAccount = (account: UserAccount) => {
    onUpdateSettings((prev) => ({ ...prev, activeAccountId: account.id }));
    setDraftName(account.name);
    setDraftHandle(account.handle);
    setEditingProfile(false);
    onNotify(`Switched to ${account.name}`);
  };

  const handleResetAllSettings = () => {
    onUpdateSettings(() => DEFAULT_SETTINGS);
    setDraftName(DEFAULT_SETTINGS.accounts[0].name);
    setDraftHandle(DEFAULT_SETTINGS.accounts[0].handle);
    setEditingProfile(false);
    onNotify('All settings reset to defaults');
  };

  const storagePercent = Math.min(
    100,
    Math.round((settings.downloads.usedStorageMb / settings.downloads.totalStorageMb) * 100)
  );

  return (
    <div className="w-full max-w-none px-4 md:px-6 lg:px-8 py-6 text-[#f1f1f1]">
      {/* Mobile Header / Back */}
      <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-[#272727]">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            aria-label="Back to home"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#212121] hover:bg-[#303030] text-[#f1f1f1] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-[20px] font-bold text-white leading-tight">Settings</h1>
            <p className="text-[12px] text-[#aaaaaa]">
              Manage your account, playback, privacy, and app preferences
            </p>
          </div>
        </div>

        <button
          onClick={onOpenDesignSystem}
          className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-[#3ea6ff] bg-[#3ea6ff]/10 hover:bg-[#3ea6ff]/20 border border-[#3ea6ff]/30 transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Design Tokens</span>
        </button>
      </div>

      {/* Main 2-Column YouTube Settings Layout */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Navigation Rail */}
        <nav
          aria-label="Settings sections"
          className="lg:w-64 shrink-0 flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0 no-scrollbar"
        >
          <div className="hidden lg:block px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#aaaaaa]">
            Settings
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeSection(item.id)}
                className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-[10px] text-[13px] whitespace-nowrap transition-colors cursor-pointer text-left shrink-0 ${
                  isActive
                    ? 'bg-[#272727] text-white font-semibold'
                    : 'text-[#f1f1f1] hover:bg-[#1f1f1f]'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-[#3ea6ff]' : 'text-[#aaaaaa]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Content Area */}
        <div className="flex-1 min-w-0 max-w-none">
          {/* 1. ACCOUNT */}
          {activeSection === 'account' && (
            <section className="space-y-6">
              <div className="space-y-1 border-b border-[#272727] pb-4">
                <div className="text-[12px] font-medium text-[#aaaaaa]">Account</div>
                <h2 className="text-[22px] font-bold text-white">
                  Choose how you appear and what you see on Wetube
                </h2>
                <p className="text-[12px] text-[#aaaaaa]">
                  Signed in as <span className="text-[#f1f1f1] font-medium">{activeAccount.email}</span>
                </p>
              </div>

              {/* Your YouTube Channel Card */}
              <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={activeAccount.avatar}
                      alt={activeAccount.name}
                      className="w-16 h-16 rounded-full object-cover border border-[#383838]"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-[16px] font-semibold text-white truncate">
                          {activeAccount.name}
                        </h3>
                        <CheckCircle2 className="w-4 h-4 text-[#aaaaaa] shrink-0" />
                      </div>
                      <div className="text-[13px] text-[#aaaaaa] truncate">{activeAccount.handle}</div>
                      <div className="text-[11px] text-[#717171] mt-0.5">
                        {activeAccount.subscribers} subscribers
                      </div>
                    </div>
                  </div>

                  {!editingProfile && (
                    <button
                      onClick={() => {
                        setDraftName(activeAccount.name);
                        setDraftHandle(activeAccount.handle);
                        setEditingProfile(true);
                      }}
                      className="px-4 py-2 rounded-full bg-[#272727] hover:bg-[#383838] text-[#f1f1f1] text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit profile</span>
                    </button>
                  )}
                </div>

                {editingProfile && (
                  <div className="pt-4 border-t border-[#272727] space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="space-y-1">
                        <span className="text-[11px] text-[#aaaaaa]">Channel name</span>
                        <input
                          type="text"
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          className="w-full px-3 py-2 rounded-[10px] bg-[#121212] border border-[#383838] text-sm text-white focus:border-[#3ea6ff] focus:outline-none"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[#aaaaaa]">Handle</span>
                        <input
                          type="text"
                          value={draftHandle}
                          onChange={(e) => setDraftHandle(e.target.value)}
                          className="w-full px-3 py-2 rounded-[10px] bg-[#121212] border border-[#383838] text-sm text-white focus:border-[#3ea6ff] focus:outline-none"
                        />
                      </label>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setEditingProfile(false)}
                        className="px-4 py-1.5 rounded-full text-xs text-[#aaaaaa] hover:text-white hover:bg-[#272727] transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveProfile}
                        className="px-4 py-1.5 rounded-full bg-[#3ea6ff] hover:bg-[#65b8ff] text-[#0f0f0f] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Save changes
                      </button>
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-[#272727] flex flex-wrap gap-3 text-xs">
                  <button
                    onClick={() => onNotify('Channel status: Good standing — all features enabled')}
                    className="text-[#3ea6ff] hover:underline cursor-pointer"
                  >
                    Channel status and features
                  </button>
                  <span className="text-[#3f3f3f]">•</span>
                  <button
                    onClick={() => onChangeSection('advanced')}
                    className="text-[#3ea6ff] hover:underline cursor-pointer"
                  >
                    View advanced settings
                  </button>
                </div>
              </div>

              {/* Switch Account Quick Grid */}
              <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-3">
                <div className="text-[14px] font-semibold text-white">Your accounts</div>
                <div className="space-y-1.5">
                  {settings.accounts.map((acc) => {
                    const isCurrent = acc.id === settings.activeAccountId;
                    return (
                      <button
                        key={acc.id}
                        onClick={() => handleSwitchAccount(acc)}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-[12px] transition-colors cursor-pointer text-left ${
                          isCurrent ? 'bg-[#272727] border border-[#3ea6ff]/40' : 'hover:bg-[#222222] border border-transparent'
                        }`}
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
                            <div className="text-[11px] text-[#aaaaaa] truncate">{acc.handle} • {acc.subscribers} subscribers</div>
                          </div>
                        </div>
                        {isCurrent && <Check className="w-4 h-4 text-[#3ea6ff] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Appearance, Language, Location, Restricted Mode */}
              <div className="bg-[#181818] border border-[#272727] rounded-[16px] px-5">
                <SettingRow
                  title="Appearance"
                  description="Choose whether Wetube uses dark theme, light theme, or matches your device setting."
                  control={
                    <div className="flex items-center bg-[#121212] border border-[#303030] rounded-full p-0.5">
                      {(
                        [
                          { id: 'dark', label: 'Dark', icon: Moon },
                          { id: 'light', label: 'Light', icon: Sun },
                          { id: 'device', label: 'Device', icon: Monitor },
                        ] as { id: AppearanceMode; label: string; icon: React.ComponentType<{ className?: string }> }[]
                      ).map((opt) => {
                        const Icon = opt.icon;
                        const active = settings.appearance === opt.id;
                        return (
                          <button
                            key={opt.id}
                            onClick={() => {
                              onUpdateSettings((prev) => ({ ...prev, appearance: opt.id }));
                              onNotify(`Appearance set to ${opt.label}`);
                            }}
                            className={`px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                              active ? 'bg-[#3ea6ff] text-[#0f0f0f] font-semibold' : 'text-[#aaaaaa] hover:text-white'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  }
                />

                <SettingRow
                  title="Language"
                  description="Sets the display language used across menus and controls."
                  control={
                    <div className="relative flex items-center">
                      <Globe className="w-4 h-4 text-[#aaaaaa] absolute left-3 pointer-events-none" />
                      <select
                        value={settings.language}
                        onChange={(e) => {
                          onUpdateSettings((prev) => ({ ...prev, language: e.target.value }));
                          onNotify(`Language updated to ${e.target.value}`);
                        }}
                        className="pl-9 pr-4 py-2 rounded-[10px] bg-[#121212] border border-[#303030] text-xs text-white focus:border-[#3ea6ff] focus:outline-none cursor-pointer"
                      >
                        {AVAILABLE_LANGUAGES.map((lang) => (
                          <option key={lang} value={lang}>
                            {lang}
                          </option>
                        ))}
                      </select>
                    </div>
                  }
                />

                <SettingRow
                  title="Location"
                  description="Choose your region to customize trending videos and recommendations."
                  control={
                    <div className="relative flex items-center">
                      <MapPin className="w-4 h-4 text-[#aaaaaa] absolute left-3 pointer-events-none" />
                      <select
                        value={settings.location}
                        onChange={(e) => {
                          onUpdateSettings((prev) => ({ ...prev, location: e.target.value }));
                          onNotify(`Location set to ${e.target.value}`);
                        }}
                        className="pl-9 pr-4 py-2 rounded-[10px] bg-[#121212] border border-[#303030] text-xs text-white focus:border-[#3ea6ff] focus:outline-none cursor-pointer"
                      >
                        {AVAILABLE_LOCATIONS.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>
                  }
                />

                <SettingRow
                  title="Restricted Mode"
                  description="Helps hide potentially mature videos. No filter is 100% accurate. This setting only applies to this browser."
                  control={
                    <ToggleSwitch
                      checked={settings.restrictedMode}
                      ariaLabel="Toggle Restricted Mode"
                      onChange={(next) => {
                        onUpdateSettings((prev) => ({ ...prev, restrictedMode: next }));
                        onNotify(next ? 'Restricted Mode turned on' : 'Restricted Mode turned off');
                      }}
                    />
                  }
                />
              </div>
            </section>
          )}

          {/* 2. NOTIFICATIONS */}
          {activeSection === 'notifications' && (
            <section className="space-y-6">
              <div className="space-y-1 border-b border-[#272727] pb-4">
                <div className="text-[12px] font-medium text-[#aaaaaa]">Notifications</div>
                <h2 className="text-[22px] font-bold text-white">
                  Choose when and how to be notified
                </h2>
                <p className="text-[12px] text-[#aaaaaa]">
                  Select push and email notifications you&apos;d like to receive
                </p>
              </div>

              <div className="bg-[#181818] border border-[#272727] rounded-[16px] px-5">
                <SettingRow
                  title="Desktop notifications"
                  description="Get notifications in this browser for subscriptions and important updates."
                  control={
                    <ToggleSwitch
                      checked={settings.notifications.desktopNotifications}
                      ariaLabel="Desktop notifications"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          notifications: { ...prev.notifications, desktopNotifications: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Subscriptions"
                  description="Notify me about activity from the channels I'm subscribed to."
                  control={
                    <ToggleSwitch
                      checked={settings.notifications.subscriptions}
                      ariaLabel="Subscriptions notifications"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          notifications: { ...prev.notifications, subscriptions: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Recommended videos"
                  description="Notify me of videos I might like based on what I watch."
                  control={
                    <ToggleSwitch
                      checked={settings.notifications.recommendedVideos}
                      ariaLabel="Recommended videos notifications"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          notifications: { ...prev.notifications, recommendedVideos: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Activity on my channel"
                  description="Notify me about comments and other activity on my channel or videos."
                  control={
                    <ToggleSwitch
                      checked={settings.notifications.activityOnChannel}
                      ariaLabel="Activity on my channel notifications"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          notifications: { ...prev.notifications, activityOnChannel: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Activity on my comments"
                  description="Notify me about replies, likes, and other activity on my comments."
                  control={
                    <ToggleSwitch
                      checked={settings.notifications.activityOnComments}
                      ariaLabel="Activity on my comments notifications"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          notifications: { ...prev.notifications, activityOnComments: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Mentions"
                  description="Notify me when others mention my channel."
                  control={
                    <ToggleSwitch
                      checked={settings.notifications.mentions}
                      ariaLabel="Mentions notifications"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          notifications: { ...prev.notifications, mentions: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Shared content"
                  description="Notify me when others share my content on their channels."
                  control={
                    <ToggleSwitch
                      checked={settings.notifications.sharedContent}
                      ariaLabel="Shared content notifications"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          notifications: { ...prev.notifications, sharedContent: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Promotional content and offerings"
                  description="Notify me of promotional content such as member-only perks."
                  control={
                    <ToggleSwitch
                      checked={settings.notifications.promotionalContent}
                      ariaLabel="Promotional content notifications"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          notifications: { ...prev.notifications, promotionalContent: next },
                        }))
                      }
                    />
                  }
                />
              </div>

              <div className="bg-[#181818] border border-[#272727] rounded-[16px] px-5">
                <SettingRow
                  title="Email notifications"
                  description="Send me emails about my Wetube activity and updates I requested."
                  control={
                    <ToggleSwitch
                      checked={settings.notifications.emailUpdates}
                      ariaLabel="Email notifications"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          notifications: { ...prev.notifications, emailUpdates: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Scheduled digest"
                  description="Bundle notifications together into a single summary."
                  control={
                    <select
                      value={settings.notifications.digestFrequency}
                      onChange={(e) => {
                        const freq = e.target.value as 'instant' | 'daily' | 'weekly';
                        onUpdateSettings((prev) => ({
                          ...prev,
                          notifications: { ...prev.notifications, digestFrequency: freq },
                        }));
                        onNotify(`Digest set to ${freq}`);
                      }}
                      className="px-3 py-2 rounded-[10px] bg-[#121212] border border-[#303030] text-xs text-white focus:border-[#3ea6ff] focus:outline-none cursor-pointer"
                    >
                      <option value="instant">Instant</option>
                      <option value="daily">Daily digest</option>
                      <option value="weekly">Weekly digest</option>
                    </select>
                  }
                />
              </div>
            </section>
          )}

          {/* 3. PLAYBACK AND PERFORMANCE */}
          {activeSection === 'playback' && (
            <section className="space-y-6">
              <div className="space-y-1 border-b border-[#272727] pb-4">
                <div className="text-[12px] font-medium text-[#aaaaaa]">Playback and performance</div>
                <h2 className="text-[22px] font-bold text-white">Control your video viewing experience</h2>
                <p className="text-[12px] text-[#aaaaaa]">
                  Playback settings apply to this browser
                </p>
              </div>

              <div className="bg-[#181818] border border-[#272727] rounded-[16px] px-5">
                <SettingRow
                  title="Show in-video info cards"
                  description="Display interactive cards and chapter markers inside supported videos."
                  control={
                    <ToggleSwitch
                      checked={settings.playback.infoCards}
                      ariaLabel="Show in-video info cards"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          playback: { ...prev.playback, infoCards: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Always show captions"
                  description="Automatically enable subtitles and closed captions on videos."
                  control={
                    <ToggleSwitch
                      checked={settings.playback.alwaysShowCaptions}
                      ariaLabel="Always show captions"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          playback: { ...prev.playback, alwaysShowCaptions: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Include auto-generated captions (when available)"
                  description="Use auto-generated English captions if creator subtitles are unavailable."
                  control={
                    <ToggleSwitch
                      checked={settings.playback.autoIncludeAutoCaptions}
                      ariaLabel="Include auto-generated captions"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          playback: { ...prev.playback, autoIncludeAutoCaptions: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Autoplay next video"
                  description="When you finish watching a video, another plays automatically."
                  control={
                    <ToggleSwitch
                      checked={settings.playback.defaultAutoplay}
                      ariaLabel="Autoplay next video"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          playback: { ...prev.playback, defaultAutoplay: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Video previews (inline playback)"
                  description="Video previews will play when you hover over Shorts and video cards on Home."
                  control={
                    <ToggleSwitch
                      checked={settings.playback.inlinePlayback}
                      ariaLabel="Inline playback"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          playback: { ...prev.playback, inlinePlayback: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Ambient mode"
                  description="Subtle lighting effect behind the video player in dark theme."
                  control={
                    <ToggleSwitch
                      checked={settings.playback.ambientMode}
                      ariaLabel="Ambient mode"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          playback: { ...prev.playback, ambientMode: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Default playback speed"
                  description="Choose the default speed when opening videos."
                  control={
                    <select
                      value={settings.playback.defaultSpeed}
                      onChange={(e) => {
                        const speed = Number(e.target.value);
                        onUpdateSettings((prev) => ({
                          ...prev,
                          playback: { ...prev.playback, defaultSpeed: speed },
                        }));
                        onNotify(`Default speed set to ${speed === 1 ? 'Normal' : `${speed}x`}`);
                      }}
                      className="px-3 py-2 rounded-[10px] bg-[#121212] border border-[#303030] text-xs text-white focus:border-[#3ea6ff] focus:outline-none cursor-pointer"
                    >
                      {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                        <option key={spd} value={spd}>
                          {spd === 1 ? 'Normal (1x)' : `${spd}x`}
                        </option>
                      ))}
                    </select>
                  }
                />
                <SettingRow
                  title="Sleep timer"
                  description="Automatically pause playback after a selected duration."
                  control={
                    <select
                      value={settings.playback.sleepTimer}
                      onChange={(e) => {
                        const val = e.target.value as 'off' | '15' | '30' | '45' | '60';
                        onUpdateSettings((prev) => ({
                          ...prev,
                          playback: { ...prev.playback, sleepTimer: val },
                        }));
                        onNotify(val === 'off' ? 'Sleep timer off' : `Sleep timer set to ${val} min`);
                      }}
                      className="px-3 py-2 rounded-[10px] bg-[#121212] border border-[#303030] text-xs text-white focus:border-[#3ea6ff] focus:outline-none cursor-pointer"
                    >
                      <option value="off">Off</option>
                      <option value="15">15 minutes</option>
                      <option value="30">30 minutes</option>
                      <option value="45">45 minutes</option>
                      <option value="60">1 hour</option>
                    </select>
                  }
                />
              </div>

              <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-3">
                <div className="text-[14px] font-semibold text-white">AV1 settings</div>
                <div className="space-y-2">
                  {(
                    [
                      { id: 'auto', title: 'Auto (recommended)', desc: 'Use AV1 automatically when supported for best balance.' },
                      { id: 'prefer-sd', title: 'Prefer AV1 for SD', desc: 'Use AV1 on standard definition to save bandwidth.' },
                      { id: 'prefer-hd', title: 'Always prefer AV1', desc: 'Use AV1 on all supported resolutions including 4K.' },
                    ] as const
                  ).map((option) => (
                    <label
                      key={option.id}
                      className="flex items-start gap-3 p-2.5 rounded-[10px] hover:bg-[#222222] cursor-pointer transition-colors"
                    >
                      <input
                        type="radio"
                        name="av1Setting"
                        checked={settings.playback.av1Setting === option.id}
                        onChange={() =>
                          onUpdateSettings((prev) => ({
                            ...prev,
                            playback: { ...prev.playback, av1Setting: option.id },
                          }))
                        }
                        className="mt-1 accent-[#3ea6ff] cursor-pointer"
                      />
                      <div>
                        <div className="text-[13px] font-medium text-white">{option.title}</div>
                        <div className="text-[11px] text-[#aaaaaa]">{option.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 4. DOWNLOADS */}
          {activeSection === 'downloads' && (
            <section className="space-y-6">
              <div className="space-y-1 border-b border-[#272727] pb-4">
                <div className="text-[12px] font-medium text-[#aaaaaa]">Downloads</div>
                <h2 className="text-[22px] font-bold text-white">Manage offline download preferences</h2>
                <p className="text-[12px] text-[#aaaaaa]">
                  Downloads settings apply to this browser only
                </p>
              </div>

              <div className="bg-[#181818] border border-[#272727] rounded-[16px] px-5">
                <SettingRow
                  title="Download quality"
                  description="Choose the default resolution when saving videos offline."
                  control={
                    <select
                      value={settings.downloads.quality}
                      onChange={(e) => {
                        const q = e.target.value as '1080p' | '720p' | '360p' | '144p';
                        onUpdateSettings((prev) => ({
                          ...prev,
                          downloads: { ...prev.downloads, quality: q },
                        }));
                        onNotify(`Download quality set to ${q}`);
                      }}
                      className="px-3 py-2 rounded-[10px] bg-[#121212] border border-[#303030] text-xs text-white focus:border-[#3ea6ff] focus:outline-none cursor-pointer"
                    >
                      <option value="1080p">Full HD (1080p)</option>
                      <option value="720p">High (720p)</option>
                      <option value="360p">Medium (360p)</option>
                      <option value="144p">Low (144p)</option>
                    </select>
                  }
                />
                <SettingRow
                  title="Download over Wi-Fi only"
                  description="Prevent downloads from using metered mobile connections."
                  control={
                    <ToggleSwitch
                      checked={settings.downloads.wifiOnly}
                      ariaLabel="Download over Wi-Fi only"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          downloads: { ...prev.downloads, wifiOnly: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Recommended downloads"
                  description="Automatically suggest videos based on your watch history."
                  control={
                    <ToggleSwitch
                      checked={settings.downloads.recommendedDownloads}
                      ariaLabel="Recommended downloads"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          downloads: { ...prev.downloads, recommendedDownloads: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Smart downloads"
                  description="Automatically keep fresh picks saved whenever connected to Wi-Fi."
                  control={
                    <ToggleSwitch
                      checked={settings.downloads.smartDownloads}
                      ariaLabel="Smart downloads"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          downloads: { ...prev.downloads, smartDownloads: next },
                        }))
                      }
                    />
                  }
                />
              </div>

              {/* Storage Card */}
              <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[14px] font-semibold text-white">Storage</div>
                    <div className="text-[12px] text-[#aaaaaa] mt-0.5">
                      {settings.downloads.usedStorageMb} MB used of {settings.downloads.totalStorageMb} MB available
                    </div>
                  </div>
                  <span className="text-xs font-mono text-[#3ea6ff]">{storagePercent}%</span>
                </div>

                <div className="w-full h-2 rounded-full bg-[#303030] overflow-hidden">
                  <div
                    className="h-full bg-[#3ea6ff] rounded-full transition-all duration-300"
                    style={{ width: `${storagePercent}%` }}
                  />
                </div>

                {confirmClearDownloads ? (
                  <div className="flex items-center justify-between gap-4 p-3 rounded-[12px] bg-[#2a1d1d] border border-[#e1002d]/40">
                    <span className="text-xs text-[#f1f1f1]">
                      Delete all offline downloads from this browser?
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setConfirmClearDownloads(false)}
                        className="px-3 py-1 rounded-full text-xs text-[#aaaaaa] hover:text-white hover:bg-white/10 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          onUpdateSettings((prev) => ({
                            ...prev,
                            downloads: { ...prev.downloads, usedStorageMb: 0 },
                          }));
                          setConfirmClearDownloads(false);
                          onNotify('All downloads cleared');
                        }}
                        className="px-3 py-1 rounded-full bg-[#e1002d] hover:bg-[#ff1a45] text-white text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    disabled={settings.downloads.usedStorageMb === 0}
                    onClick={() => setConfirmClearDownloads(true)}
                    className="px-4 py-2 rounded-full bg-[#272727] hover:bg-[#383838] disabled:opacity-40 disabled:pointer-events-none text-[#f1f1f1] text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-[#ff4e45]" />
                    <span>Delete all downloads</span>
                  </button>
                )}
              </div>
            </section>
          )}

          {/* 5. PRIVACY */}
          {activeSection === 'privacy' && (
            <section className="space-y-6">
              <div className="space-y-1 border-b border-[#272727] pb-4">
                <div className="text-[12px] font-medium text-[#aaaaaa]">Privacy</div>
                <h2 className="text-[22px] font-bold text-white">Manage what you share on Wetube</h2>
                <p className="text-[12px] text-[#aaaaaa]">
                  Control visibility of your playlists, subscriptions, and watch history
                </p>
              </div>

              <div className="bg-[#181818] border border-[#272727] rounded-[16px] px-5">
                <SettingRow
                  title="Keep all my saved playlists private"
                  description="Playlists saved by others won't appear on your channel page."
                  control={
                    <ToggleSwitch
                      checked={settings.privacy.keepPlaylistsPrivate}
                      ariaLabel="Keep saved playlists private"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          privacy: { ...prev.privacy, keepPlaylistsPrivate: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Keep all my subscriptions private"
                  description="Your subscriptions won't be visible to others unless you turn this off."
                  control={
                    <ToggleSwitch
                      checked={settings.privacy.keepSubscriptionsPrivate}
                      ariaLabel="Keep subscriptions private"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          privacy: { ...prev.privacy, keepSubscriptionsPrivate: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Pause watch history"
                  description="Stop saving newly watched videos to your history list."
                  control={
                    <ToggleSwitch
                      checked={settings.privacy.pauseWatchHistory}
                      ariaLabel="Pause watch history"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          privacy: { ...prev.privacy, pauseWatchHistory: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Pause search history"
                  description="Stop saving search terms used in the header search bar."
                  control={
                    <ToggleSwitch
                      checked={settings.privacy.pauseSearchHistory}
                      ariaLabel="Pause search history"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          privacy: { ...prev.privacy, pauseSearchHistory: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Personalized ads"
                  description="Allow ads to be tailored based on your viewing activity."
                  control={
                    <ToggleSwitch
                      checked={settings.privacy.personalizedAds}
                      ariaLabel="Personalized ads"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          privacy: { ...prev.privacy, personalizedAds: next },
                        }))
                      }
                    />
                  }
                />
              </div>

              <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 flex flex-wrap gap-3">
                <button
                  onClick={() => onNotify('Watch history cleared')}
                  className="px-4 py-2 rounded-full bg-[#272727] hover:bg-[#383838] text-xs font-medium text-[#f1f1f1] transition-colors cursor-pointer"
                >
                  Clear watch history
                </button>
                <button
                  onClick={() => onNotify('Search history cleared')}
                  className="px-4 py-2 rounded-full bg-[#272727] hover:bg-[#383838] text-xs font-medium text-[#f1f1f1] transition-colors cursor-pointer"
                >
                  Clear search history
                </button>
                <div className="w-full flex items-center gap-2 text-[11px] text-[#aaaaaa] pt-1">
                  <Shield className="w-3.5 h-3.5 text-[#3ea6ff] shrink-0" />
                  <span>Privacy preferences are stored locally in your browser.</span>
                </div>
              </div>
            </section>
          )}

          {/* 6. CONNECTED APPS */}
          {activeSection === 'connected' && (
            <section className="space-y-6">
              <div className="space-y-1 border-b border-[#272727] pb-4">
                <div className="text-[12px] font-medium text-[#aaaaaa]">Connected apps</div>
                <h2 className="text-[22px] font-bold text-white">Expand your experience</h2>
                <p className="text-[12px] text-[#aaaaaa]">
                  Connect Wetube with other apps to unlock rewards and integrations
                </p>
              </div>

              <div className="bg-[#181818] border border-[#272727] rounded-[16px] divide-y divide-[#272727]">
                {settings.connectedApps.map((app) => (
                  <div key={app.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-[12px] flex items-center justify-center font-bold text-sm shrink-0 ${
                          app.connected
                            ? 'bg-[#3ea6ff]/15 text-[#3ea6ff] border border-[#3ea6ff]/30'
                            : 'bg-[#272727] text-[#aaaaaa]'
                        }`}
                      >
                        {app.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-medium text-white">{app.name}</span>
                          {app.connected && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#46c992]/15 text-[#46c992] font-semibold">
                              Connected
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-[#aaaaaa] leading-snug">{app.description}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        onUpdateSettings((prev) => ({
                          ...prev,
                          connectedApps: prev.connectedApps.map((a) =>
                            a.id === app.id ? { ...a, connected: !a.connected } : a
                          ),
                        }));
                        onNotify(
                          app.connected ? `${app.name} disconnected` : `${app.name} connected`
                        );
                      }}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                        app.connected
                          ? 'bg-[#272727] hover:bg-[#383838] text-[#f1f1f1]'
                          : 'bg-[#3ea6ff] hover:bg-[#65b8ff] text-[#0f0f0f]'
                      }`}
                    >
                      {app.connected ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 7. BILLING AND PAYMENTS */}
          {activeSection === 'billing' && (
            <section className="space-y-6">
              <div className="space-y-1 border-b border-[#272727] pb-4">
                <div className="text-[12px] font-medium text-[#aaaaaa]">Billing and payments</div>
                <h2 className="text-[22px] font-bold text-white">Choose how you make purchases</h2>
                <p className="text-[12px] text-[#aaaaaa]">
                  Manage memberships, payment preferences, and currency
                </p>
              </div>

              {/* YouTube Premium Status Card */}
              <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#e1002d] text-white text-[10px] font-bold">
                      PREMIUM
                    </span>
                    <span className="text-[15px] font-semibold text-white">
                      {activeAccount.isPremium ? 'Wetube Premium is active' : 'Try Wetube Premium'}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#aaaaaa]">
                    {activeAccount.isPremium
                      ? 'Ad-free videos, offline downloads, and background play enabled.'
                      : 'Enjoy ad-free playback, background play, and offline video downloads.'}
                  </p>
                </div>

                <button
                  onClick={handleToggleAccountPremium}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    activeAccount.isPremium
                      ? 'bg-[#272727] hover:bg-[#383838] text-[#f1f1f1]'
                      : 'bg-[#3ea6ff] hover:bg-[#65b8ff] text-[#0f0f0f]'
                  }`}
                >
                  {activeAccount.isPremium ? 'Pause membership' : 'Activate membership'}
                </button>
              </div>

              <div className="bg-[#181818] border border-[#272727] rounded-[16px] px-5">
                <SettingRow
                  title="Quick purchase"
                  description="Purchase Super Chat, memberships, and movies without verifying every time."
                  control={
                    <ToggleSwitch
                      checked={settings.billing.quickPurchase}
                      ariaLabel="Quick purchase"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          billing: { ...prev.billing, quickPurchase: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Family sharing"
                  description="Share memberships with up to 5 household members."
                  control={
                    <ToggleSwitch
                      checked={settings.billing.familySharing}
                      ariaLabel="Family sharing"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          billing: { ...prev.billing, familySharing: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Preferred currency"
                  description="Currency used for displaying prices and memberships."
                  control={
                    <select
                      value={settings.billing.defaultCurrency}
                      onChange={(e) => {
                        const currency = e.target.value as 'INR' | 'USD' | 'EUR' | 'GBP';
                        onUpdateSettings((prev) => ({
                          ...prev,
                          billing: { ...prev.billing, defaultCurrency: currency },
                        }));
                        onNotify(`Currency set to ${currency}`);
                      }}
                      className="px-3 py-2 rounded-[10px] bg-[#121212] border border-[#303030] text-xs text-white focus:border-[#3ea6ff] focus:outline-none cursor-pointer"
                    >
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  }
                />
              </div>
            </section>
          )}

          {/* 8. ADVANCED SETTINGS */}
          {activeSection === 'advanced' && (
            <section className="space-y-6">
              <div className="space-y-1 border-b border-[#272727] pb-4">
                <div className="text-[12px] font-medium text-[#aaaaaa]">Advanced settings</div>
                <h2 className="text-[22px] font-bold text-white">Set up Wetube exactly how you want it</h2>
                <p className="text-[12px] text-[#aaaaaa]">
                  Account identifiers, channel defaults, and reset controls
                </p>
              </div>

              <div className="bg-[#181818] border border-[#272727] rounded-[16px] px-5">
                <SettingRow
                  title="User ID"
                  description="Unique identifier for your active account."
                  control={
                    <div className="flex items-center gap-2">
                      <code className="px-2.5 py-1.5 rounded-[8px] bg-[#121212] border border-[#303030] text-xs font-mono text-[#f1f1f1]">
                        {activeAccount.userId}
                      </code>
                      <button
                        onClick={() => handleCopy('User ID', activeAccount.userId)}
                        className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-xs text-white flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedKey === 'User ID' ? <Check className="w-3.5 h-3.5 text-[#46c992]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'User ID' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  }
                />
                <SettingRow
                  title="Channel ID"
                  description="Permanent identifier used for API links and embeds."
                  control={
                    <div className="flex items-center gap-2">
                      <code className="px-2.5 py-1.5 rounded-[8px] bg-[#121212] border border-[#303030] text-xs font-mono text-[#f1f1f1]">
                        {activeAccount.channelId}
                      </code>
                      <button
                        onClick={() => handleCopy('Channel ID', activeAccount.channelId)}
                        className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-xs text-white flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedKey === 'Channel ID' ? <Check className="w-3.5 h-3.5 text-[#46c992]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'Channel ID' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  }
                />
                <SettingRow
                  title="Default channel"
                  description="Use this channel automatically whenever you sign in."
                  control={
                    <ToggleSwitch
                      checked={settings.advanced.defaultChannel}
                      ariaLabel="Default channel"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          advanced: { ...prev.advanced, defaultChannel: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="Keyboard shortcut hints"
                  description="Display shortcut badges in player control tooltips (t, k, i, f, /)."
                  control={
                    <ToggleSwitch
                      checked={settings.advanced.keyboardHints}
                      ariaLabel="Keyboard shortcut hints"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          advanced: { ...prev.advanced, keyboardHints: next },
                        }))
                      }
                    />
                  }
                />
                <SettingRow
                  title="High-contrast focus rings"
                  description="Enhance focus outlines for improved keyboard accessibility."
                  control={
                    <ToggleSwitch
                      checked={settings.advanced.highContrastFocus}
                      ariaLabel="High-contrast focus rings"
                      onChange={(next) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          advanced: { ...prev.advanced, highContrastFocus: next },
                        }))
                      }
                    />
                  }
                />
              </div>

              <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-2.5 text-xs text-[#aaaaaa]">
                  <Info className="w-4 h-4 text-[#3ea6ff] shrink-0 mt-0.5" />
                  <span>Resetting restores all Wetube preferences, toggles, and account selections to their initial defaults.</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleResetAllSettings}
                    className="px-4 py-2 rounded-full bg-[#272727] hover:bg-[#383838] text-xs font-medium text-[#f1f1f1] flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset all settings</span>
                  </button>
                  <button
                    onClick={() => onNotify('Exported settings JSON to clipboard')}
                    className="px-4 py-2 rounded-full bg-[#3ea6ff]/15 hover:bg-[#3ea6ff]/25 text-[#3ea6ff] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View channel page</span>
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
