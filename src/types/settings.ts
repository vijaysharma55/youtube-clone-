export type SettingsSection =
  | 'account'
  | 'notifications'
  | 'playback'
  | 'downloads'
  | 'privacy'
  | 'connected'
  | 'billing'
  | 'advanced';

export type AppearanceMode = 'dark' | 'light' | 'device';

export interface UserAccount {
  id: string;
  name: string;
  handle: string;
  email: string;
  avatar: string;
  subscribers: string;
  channelId: string;
  userId: string;
  isPremium: boolean;
  bio?: string;
  banner?: string;
  socialLinks?: { id: string; label: string; url: string }[];
}

export interface ConnectedApp {
  id: string;
  name: string;
  description: string;
  connected: boolean;
}

export interface YouTubeSettings {
  activeAccountId: string;
  accounts: UserAccount[];
  appearance: AppearanceMode;
  language: string;
  location: string;
  restrictedMode: boolean;

  // Notifications
  notifications: {
    desktopNotifications: boolean;
    subscriptions: boolean;
    recommendedVideos: boolean;
    activityOnChannel: boolean;
    activityOnComments: boolean;
    mentions: boolean;
    sharedContent: boolean;
    promotionalContent: boolean;
    emailUpdates: boolean;
    digestFrequency: 'instant' | 'daily' | 'weekly';
  };

  // Playback and performance
  playback: {
    infoCards: boolean;
    alwaysShowCaptions: boolean;
    autoIncludeAutoCaptions: boolean;
    av1Setting: 'auto' | 'prefer-sd' | 'prefer-hd';
    defaultAutoplay: boolean;
    inlinePlayback: boolean;
    ambientMode: boolean;
    defaultSpeed: number;
    sleepTimer: 'off' | '15' | '30' | '45' | '60';
  };

  // Downloads
  downloads: {
    quality: '1080p' | '720p' | '360p' | '144p';
    wifiOnly: boolean;
    recommendedDownloads: boolean;
    smartDownloads: boolean;
    usedStorageMb: number;
    totalStorageMb: number;
  };

  // Privacy
  privacy: {
    keepPlaylistsPrivate: boolean;
    keepSubscriptionsPrivate: boolean;
    pauseWatchHistory: boolean;
    pauseSearchHistory: boolean;
    personalizedAds: boolean;
    dataSaverReminders: boolean;
  };

  // Connected apps
  connectedApps: ConnectedApp[];

  // Billing and payments
  billing: {
    quickPurchase: boolean;
    defaultCurrency: 'INR' | 'USD' | 'EUR' | 'GBP';
    familySharing: boolean;
  };

  // Advanced
  advanced: {
    defaultChannel: boolean;
    moveToBrandAccount: boolean;
    keyboardHints: boolean;
    highContrastFocus: boolean;
  };
}

export const SETTINGS_STORAGE_KEY = 'yt_clone_settings_v1';

export const AVAILABLE_LANGUAGES = [
  'English (US)',
  'English (India)',
  'Hindi (हिन्दी)',
  'Spanish (Español)',
  'French (Français)',
  'German (Deutsch)',
  'Japanese (日本語)',
  'Portuguese (Português)',
];

export const AVAILABLE_LOCATIONS = [
  'India',
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Germany',
  'Japan',
  'Singapore',
];

export const DEFAULT_ACCOUNTS: UserAccount[] = [
  {
    id: 'acc-alex',
    name: 'Alex Designer',
    handle: '@alex_ui_engineer',
    email: 'alex.designer@example.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    subscribers: '12.4K',
    channelId: 'UC9xV_AlexUI_82kLmN',
    userId: 'alex_ui_9482710',
    isPremium: true,
  },
  {
    id: 'acc-studio',
    name: 'Design Tokens Lab',
    handle: '@designtokenslab',
    email: 'studio.lab@example.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    subscribers: '48.9K',
    channelId: 'UC3pT_TokensLab_19zQ',
    userId: 'tokens_lab_5521048',
    isPremium: false,
  },
  {
    id: 'acc-dev',
    name: 'Creative Dev Hub',
    handle: '@creativedevhub',
    email: 'dev.hub@example.com',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
    subscribers: '8.2K',
    channelId: 'UC7mR_DevHub_64aKp',
    userId: 'dev_hub_7719302',
    isPremium: false,
  },
];

export const DEFAULT_SETTINGS: YouTubeSettings = {
  activeAccountId: DEFAULT_ACCOUNTS[0].id,
  accounts: DEFAULT_ACCOUNTS,
  appearance: 'dark',
  language: 'English (US)',
  location: 'India',
  restrictedMode: false,
  notifications: {
    desktopNotifications: true,
    subscriptions: true,
    recommendedVideos: true,
    activityOnChannel: true,
    activityOnComments: true,
    mentions: true,
    sharedContent: false,
    promotionalContent: false,
    emailUpdates: true,
    digestFrequency: 'daily',
  },
  playback: {
    infoCards: true,
    alwaysShowCaptions: false,
    autoIncludeAutoCaptions: true,
    av1Setting: 'auto',
    defaultAutoplay: true,
    inlinePlayback: true,
    ambientMode: true,
    defaultSpeed: 1,
    sleepTimer: 'off',
  },
  downloads: {
    quality: '1080p',
    wifiOnly: true,
    recommendedDownloads: true,
    smartDownloads: false,
    usedStorageMb: 420,
    totalStorageMb: 2048,
  },
  privacy: {
    keepPlaylistsPrivate: true,
    keepSubscriptionsPrivate: true,
    pauseWatchHistory: false,
    pauseSearchHistory: false,
    personalizedAds: true,
    dataSaverReminders: false,
  },
  connectedApps: [
    {
      id: 'app-discord',
      name: 'Discord',
      description: 'Connect your account to access channel member roles and live streams.',
      connected: true,
    },
    {
      id: 'app-github',
      name: 'GitHub',
      description: 'Link repositories directly in video descriptions and dev showcases.',
      connected: true,
    },
    {
      id: 'app-figma',
      name: 'Figma',
      description: 'Sync design system previews and share interactive prototypes.',
      connected: false,
    },
    {
      id: 'app-twitch',
      name: 'Twitch',
      description: 'Cross-post live stream alerts and rewards with viewers.',
      connected: false,
    },
    {
      id: 'app-spotify',
      name: 'Spotify',
      description: 'Sync music playlists and creator podcast feeds.',
      connected: false,
    },
  ],
  billing: {
    quickPurchase: false,
    defaultCurrency: 'INR',
    familySharing: false,
  },
  advanced: {
    defaultChannel: true,
    moveToBrandAccount: false,
    keyboardHints: true,
    highContrastFocus: false,
  },
};

export function loadSettings(): YouTubeSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<YouTubeSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      accounts: Array.isArray(parsed.accounts) && parsed.accounts.length > 0 ? parsed.accounts : DEFAULT_SETTINGS.accounts,
      notifications: { ...DEFAULT_SETTINGS.notifications, ...(parsed.notifications ?? {}) },
      playback: { ...DEFAULT_SETTINGS.playback, ...(parsed.playback ?? {}) },
      downloads: { ...DEFAULT_SETTINGS.downloads, ...(parsed.downloads ?? {}) },
      privacy: { ...DEFAULT_SETTINGS.privacy, ...(parsed.privacy ?? {}) },
      connectedApps:
        Array.isArray(parsed.connectedApps) && parsed.connectedApps.length > 0
          ? parsed.connectedApps
          : DEFAULT_SETTINGS.connectedApps,
      billing: { ...DEFAULT_SETTINGS.billing, ...(parsed.billing ?? {}) },
      advanced: { ...DEFAULT_SETTINGS.advanced, ...(parsed.advanced ?? {}) },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function getActiveAccount(settings: YouTubeSettings): UserAccount {
  return settings.accounts.find((a) => a.id === settings.activeAccountId) ?? settings.accounts[0];
}
