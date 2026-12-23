export interface Video {
  id: string;
  youtubeId?: string;
  title: string;
  description: string;
  thumbnail: string;
  previewFrames?: string[];
  videoUrl: string;
  duration: string;
  durationSeconds: number;
  views: number;
  uploadedAt: string;
  category: string;
  channel: {
    id: string;
    name: string;
    avatar: string;
    subscribers: string;
    verified: boolean;
    handle: string;
  };
  likes: number;
  dislikes: number;
  commentsCount: number;
  tags: string[];
  isLive?: boolean;
  isShort?: boolean;
  isLocalUpload?: boolean;
  visibility?: 'public' | 'unlisted' | 'private';
  scheduledAt?: string;
  madeForKids?: boolean;
  playlist?: string;
  originalFileName?: string;
  fileSizeLabel?: string;
  allowComments?: boolean;
  language?: string;
  isPremiere?: boolean;
  hasSubtitles?: boolean;
  hasEndScreen?: boolean;
  hasCards?: boolean;
  source?: 'native' | 'external';
  embedUrl?: string;
  isEnabled?: boolean;
  monetizationEnabled?: boolean;
  monetizationFormats?: {
    preRoll?: boolean;
    midRoll?: boolean;
    postRoll?: boolean;
    banner?: boolean;
  };
  monetizationStatus?: 'eligible' | 'limited' | 'ineligible' | 'under_review';
  monetizationReviewReason?: string;
  includesPaidPromotion?: boolean;
  paidPromotionBrand?: string;
}

export interface Short {
  id: string;
  title: string;
  channel: string;
  avatar: string;
  views: string;
  likes: string;
  commentsCount: string;
  soundTrack: string;
  videoUrl: string;
  thumbnail: string;
  tag: string;
}

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  likes: number;
  timestamp: string;
  isLiked?: boolean;
  replies?: Comment[];
}

export interface LiveChatMessage {
  id: string;
  user: string;
  avatar: string;
  message: string;
  badge?: 'owner' | 'mod' | 'sponsor' | 'member' | 'viewer';
  superChat?: {
    amount: string;
    tierColor: string;
  };
  time: string;
}

export const CATEGORIES = [
  "All",
  "Trending",
  "Gaming",
  "Design Systems",
  "Music",
  "Tech & AI",
  "Podcasts",
  "Live",
  "Coding",
  "Cinematography",
  "Science & Nature",
  "Soundtracks",
  "Recently uploaded",
  "Watched"
];

export const MOCK_VIDEOS: Video[] = [];

export const MOCK_SHORTS: Short[] = [];

export const MOCK_COMMENTS: Comment[] = [
  {
    id: "c-1",
    author: "Elena Rostova",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
    text: "The breakdown of the 50px pill radius and how it matches the tactile affordance on both mobile and desktop is spot on. Love that this app uses the exact extracted YouTube tokens!",
    likes: 428,
    timestamp: "1 day ago",
    replies: [
      {
        id: "c-1-1",
        author: "UI/UX Engineering Lab",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
        text: "Thanks Elena! The #2d98e1 accent color provides just the right level of vivid focus against the #0f0f0f canvas.",
        likes: 89,
        timestamp: "18 hours ago"
      }
    ]
  },
  {
    id: "c-2",
    author: "David Chen",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
    text: "The video player controls are remarkably fluid! Scrubbing, volume slider, theater mode and ambient lighting are so clean.",
    likes: 184,
    timestamp: "2 days ago"
  },
  {
    id: "c-3",
    author: "Sophie Miller",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&auto=format&fit=crop&q=80",
    text: "That 1px grid spacing discipline really shows in the layout consistency. No awkward paddings anywhere.",
    likes: 95,
    timestamp: "3 days ago"
  }
];

export const MOCK_LIVE_CHAT: LiveChatMessage[] = [
  {
    id: "lc-1",
    user: "DevPixel",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80",
    message: "Greetings everyone! Sound quality is pristine today.",
    badge: "member",
    time: "14:02"
  },
  {
    id: "lc-2",
    user: "AuraSynthetics",
    avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80",
    message: "Donated $10: Keep building great UI!",
    badge: "sponsor",
    superChat: {
      amount: "$10.00",
      tierColor: "#ffd600"
    },
    time: "14:03"
  },
  {
    id: "lc-3",
    user: "Moderator_Alex",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
    message: "Welcome to the live session! Check the video description for design system tokens.",
    badge: "mod",
    time: "14:04"
  },
  {
    id: "lc-4",
    user: "CyberNomad",
    avatar: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&auto=format&fit=crop&q=80",
    message: "Can we talk about the custom CSS design tokens in WeTube?",
    badge: "viewer",
    time: "14:05"
  }
];

export const DESIGN_SYSTEM_TOKENS = {
  name: "wetube-crimson-system",
  extractedAt: "2026-12-20",
  vibe: "dark · rounded · colorful · compact · sans-serif",
  rhythm: "8px base unit · 50px+ pills · 4 tinted shadow levels",
  tags: ["dark", "rounded", "colorful", "compact", "sans-serif"],
  colors: {
    primary: "#ff0033",
    secondary: "#e1002d",
    accent: "#e1002d",
    surface: "#0f0f0f",
    surfaceSecondary: "#c97446",
    elevated: "#282828",
    textPrimary: "#f1f1f1",
    textDark: "#000000",
    textMuted: "#878787",
    border: "#878787"
  },
  fullPalette: [
    { hex: "#000000", role: "block · large · text-light", name: "--palette-1" },
    { hex: "#c97446", role: "block · large · text-dark", name: "--palette-2" },
    { hex: "#878787", role: "block · large · text-dark", name: "--palette-3" },
    { hex: "#ff0033", role: "button · large · text-light", name: "--palette-4" },
    { hex: "#0f0f0f", role: "block · large · text-light", name: "--palette-5" },
    { hex: "#ffffff", role: "badge · large · text-dark", name: "--palette-6" },
    { hex: "#e1002d", role: "badge · small · text-light", name: "--palette-7" },
    { hex: "#0000ee", role: "text-accent · small · text-light", name: "--palette-8" },
    { hex: "#f1f1f1", role: "badge · small · text-dark", name: "--palette-9" }
  ],
  alphaTokens: [
    { value: "rgba(255, 255, 255, 0.1)", name: "--t7f4f2c6d54836ce0", role: "Light glass overlay" },
    { value: "rgba(0, 0, 0, 0.05)", name: "--yt-deprecated-black-pure-alpha-5", role: "Subtle scrim wash" },
    { value: "rgba(0, 0, 0, 0.3)", name: "--yt-deprecated-black-pure-alpha-30", role: "Overlay backdrop" }
  ],
  namedFamilies: [
    { id: "crimson", label: "Crimson CTA", base: "#7f0119", mid: "#ff0033", tint: "#ff8983", token: "--palette-4" },
    { id: "terracotta", label: "Terracotta Surface", base: "#882712", mid: "#c97446", tint: "#ffd7ca", token: "--palette-2" },
    { id: "cobalt", label: "Cobalt Link", base: "#1d1f71", mid: "#065fd4", tint: "#3ea6ff", token: "--palette-8" },
    { id: "citron", label: "Amber Gold", base: "#5c7e00", mid: "#fbc02d", tint: "#fbfee6", token: "--yt-deprecated-yellow" },
    { id: "emerald", label: "Signal Green", base: "#00673c", mid: "#2ba640", tint: "#d3ffec", token: "--yt-deprecated-light-green" },
    { id: "plum", label: "Midnight Slate", base: "#252a3a", mid: "#606060", tint: "#f1f1f1", token: "--yt-deprecated-navy-blue" }
  ],
  typography: {
    headingFont: "Roboto, sans-serif",
    bodyFont: "Roboto, sans-serif",
    headingWeight: 500,
    hierarchy: [
      { role: "H1", font: "Roboto", size: "14px", weight: "500", lineHeight: "20px" },
      { role: "H2", font: "YouTube Marquee", size: "20px", weight: "600", lineHeight: "28px" },
      { role: "H3", font: "Roboto", size: "11.7px", weight: "700", lineHeight: "normal" },
      { role: "Body", font: "Roboto", size: "14px", weight: "400", lineHeight: "20px" },
      { role: "Small", font: "YouTube Noto", size: "11px", weight: "400", lineHeight: "14.3px" }
    ],
    scales: [
      { token: "Display", font: "--font-youtube-marquee", size: "20px", weight: "600", lineHeight: "28px", usage: "Headings" },
      { token: "H1", font: "--font-roboto", size: "18px", weight: "500", lineHeight: "24px", usage: "Headings" },
      { token: "H2", font: "--font-roboto", size: "16px", weight: "500", lineHeight: "22px", usage: "Headings" },
      { token: "H3", font: "--font-roboto", size: "14px", weight: "500", lineHeight: "20px", usage: "Headings" },
      { token: "H4", font: "--font-roboto", size: "13.3333px", weight: "500", lineHeight: "normal", usage: "Headings" },
      { token: "Body L", font: "--font-roboto", size: "12px", weight: "400", lineHeight: "18px", usage: "Body / supporting text" },
      { token: "Body", font: "--font-roboto", size: "11.7px", weight: "700", lineHeight: "normal", usage: "Body / supporting text" },
      { token: "Small", font: "--font-roboto", size: "10px", weight: "400", lineHeight: "normal", usage: "Body / supporting text" }
    ]
  },
  radii: [
    { token: "radius-card", value: "50px", usage: "Interactive pill cards & CTAs" },
    { token: "radius-card", value: "20px", usage: "Primary buttons & modal panels" },
    { token: "radius-card", value: "18px", usage: "Media & surface cards" },
    { token: "radius-card", value: "16px", usage: "Containers & shelves" },
    { token: "radius-button", value: "12px", usage: "Compact thumbnails & dialogs" },
    { token: "radius-button", value: "8px", usage: "Filled buttons & filter chips" },
    { token: "radius-subtle", value: "4px", usage: "Duration & micro badges" }
  ],
  spacing: [
    { token: "spacing-1", cssVar: "--spacing-1", value: "8px", usage: "Base spacing unit · element" },
    { token: "spacing-2", cssVar: "--spacing-2", value: "1px", usage: "Hairline separator · element" },
    { token: "spacing-3", cssVar: "--spacing-3", value: "18px", usage: "Cozy inset · element" },
    { token: "spacing-4", cssVar: "--spacing-4", value: "12px", usage: "Compact gap · element" },
    { token: "spacing-5", cssVar: "--spacing-5", value: "24px", usage: "Card & grid padding" },
    { token: "spacing-6", cssVar: "--spacing-6", value: "6px", usage: "Micro icon offset · element" },
    { token: "spacing-7", cssVar: "--spacing-7", value: "16px", usage: "Rich grid gutter & item margin" },
    { token: "spacing-8", cssVar: "--spacing-8", value: "32px", usage: "Rich grid row margin · card" }
  ],
  shadows: [
    { level: "Low (Ring)", value: "rgba(0, 0, 0, 0) 0px 0px 0px 4px", usage: "Cards, subtle elevation" },
    { level: "Mid (Popover)", value: "rgba(0, 0, 0, 0.16) 0px 2px 5px 0px, rgba(0, 0, 0, 0.2) 0px 3px 6px 0px", usage: "Dropdowns, popovers" },
    { level: "Low (Soft)", value: "rgba(0, 0, 0, 0.15) 0px 2px 4px 0px", usage: "Cards, subtle elevation" },
    { level: "Low (Layered)", value: "rgba(0, 0, 0, 0.14) 0px 2px 2px 0px, rgba(0, 0, 0, 0.12) 0px 1px 5px 0px", usage: "Cards, subtle elevation" }
  ],
  breakpoints: [
    { name: "Mobile", width: "< 640px", notes: "Single column, stack sections, min 44x44px touch targets" },
    { name: "Tablet", width: "640–1024px", notes: "2-column where appropriate, maintain 8px spacing ratios" },
    { name: "Desktop", width: "1024–1440px", notes: "Full layout as designed" },
    { name: "Wide", width: "> 1440px", notes: "Max-width container, centered content" }
  ],
  cssVariables: [
    { name: "--yt-deprecated-white-1", value: "#fff", group: "Color" },
    { name: "--yt-deprecated-black-1", value: "#282828", group: "Color" },
    { name: "--yt-deprecated-black-pure", value: "#000", group: "Color" },
    { name: "--yt-deprecated-brand-youtube-red", value: "#f00", group: "Color" },
    { name: "--yt-deprecated-light-blue", value: "#3ea6ff", group: "Color" },
    { name: "--yt-deprecated-yellow", value: "#fbc02d", group: "Color" },
    { name: "--ytd-rich-grid-items-per-row", value: "4", group: "Spacing" },
    { name: "--ytd-rich-grid-posts-per-row", value: "3", group: "Spacing" },
    { name: "--ytd-rich-grid-item-margin", value: "16px", group: "Spacing" },
    { name: "--ytd-rich-grid-row-margin", value: "32px", group: "Spacing" },
    { name: "--ytd-toolbar-height", value: "56px", group: "Spacing" },
    { name: "--ytd-avatar-size", value: "32px", group: "Spacing" },
    { name: "--yt-navbar-title-font-size", value: "1.8rem", group: "Typography" },
    { name: "--ytd-tab-system-font-weight", value: "500", group: "Typography" },
    { name: "--ytd-code-snippet-font-size", value: "1.4rem", group: "Typography" }
  ],
  motion: {
    tooltipDelay: "1ms in / 0ms out",
    durations: "150ms base / 75ms fast",
    liveBanner: "0.35s in / 0.25s out / 1s hold / 0.5s fade",
    activePress: "scale(0.96)",
    focusRing: "2px solid currentcolor (2px offset)"
  },
  zIndex: [
    { layer: "Notification", value: 1 },
    { layer: "Modal", value: 200 },
    { layer: "Tooltip", value: 1003 },
    { layer: "Element", value: 2020 },
    { layer: "Dropdown", value: 2300 },
    { layer: "Navigation", value: 20000 }
  ],
  components: [
    { name: ".btn-accent (CTA)", radius: "50px", bg: "#ff0033", text: "#ffffff", weight: "500", size: "14px" },
    { name: ".btn-primary", radius: "20px", bg: "#ffffff", text: "#0f0f0f", weight: "500", size: "14px" },
    { name: ".btn-filled", radius: "8px", bg: "#ffffff", text: "#0f0f0f", border: "1.11px solid rgb(48,48,48)", weight: "400", size: "13.33px" },
    { name: ".btn-ghost", radius: "50px", bg: "transparent", text: "#f1f1f1", weight: "500", size: "14px" },
    { name: ".btn-pill", radius: "9999px", bg: "transparent", text: "#f1f1f1", weight: "400", size: "10px" },
    { name: ".card", radius: "18px", bg: "#000000", text: "#f1f1f1", padding: "0px" }
  ]
};
