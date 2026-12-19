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

export const MOCK_VIDEOS: Video[] = [
  {
    id: "yt-claude-landing",
    youtubeId: "PUAGfmK9kVE",
    title: "(1480) Build a Professional Landing Page with Claude AI — No Coding!",
    description: "Learn how to build a responsive, production-ready landing page using Claude AI without writing a single line of code by hand. In this video, we explore system prompts, interactive component styling, Tailwind CSS integration, and deploying high-converting web landing pages in record time.",
    thumbnail: "https://i.ytimg.com/vi/PUAGfmK9kVE/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCvDJ6Cu4VgmrABnixW5qw06bAM7Q",
    previewFrames: [
      "https://i.ytimg.com/vi/PUAGfmK9kVE/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCvDJ6Cu4VgmrABnixW5qw06bAM7Q",
      "https://i.ytimg.com/vi/gzS51RemO8I/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCYnxIqi3_wmytVIBOWdSZaDc7C4A",
      "https://i.ytimg.com/vi/geLUD3VdZ3c/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLAW2aib20nwcKGBL1OgsvnO_RFepQ"
    ],
    videoUrl: "https://www.youtube.com/watch?v=PUAGfmK9kVE",
    duration: "24:18",
    durationSeconds: 1458,
    views: 1480200,
    uploadedAt: "3 days ago",
    category: "Coding",
    channel: {
      id: "ch-claude-builder",
      name: "AI Web Mastery",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      subscribers: "1.28M",
      verified: true,
      handle: "@aiwebmastery"
    },
    likes: 68400,
    dislikes: 210,
    commentsCount: 1480,
    tags: ["#ClaudeAI", "#NoCode", "#WebDev", "#LandingPage", "#TailwindCSS"]
  },
  {
    id: "yt-saas-48h",
    youtubeId: "gzS51RemO8I",
    title: "I Built an Entire SaaS with AI in 48 Hours — No Code Full Stack Tutorial",
    description: "From idea to paying customers in 48 hours using cutting-edge AI assistance, vector search, Stripe billing, and modern React architectures.",
    thumbnail: "https://i.ytimg.com/vi/gzS51RemO8I/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCYnxIqi3_wmytVIBOWdSZaDc7C4A",
    previewFrames: [
      "https://i.ytimg.com/vi/gzS51RemO8I/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCYnxIqi3_wmytVIBOWdSZaDc7C4A",
      "https://i.ytimg.com/vi/L9sz88b8kdM/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLB6Kn0dhUQ8NNCBXi9aPEd21RL3KA",
      "https://i.ytimg.com/vi/PUAGfmK9kVE/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCvDJ6Cu4VgmrABnixW5qw06bAM7Q"
    ],
    videoUrl: "https://www.youtube.com/watch?v=gzS51RemO8I",
    duration: "31:45",
    durationSeconds: 1905,
    views: 892400,
    uploadedAt: "1 week ago",
    category: "Coding",
    channel: {
      id: "ch-saaslab",
      name: "SaaS Blueprint",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      subscribers: "850K",
      verified: true,
      handle: "@saasblueprint"
    },
    likes: 52100,
    dislikes: 180,
    commentsCount: 924,
    tags: ["#SaaS", "#FullStack", "#AI", "#Startup"]
  },
  {
    id: "yt-claude-masterclass",
    youtubeId: "L9sz88b8kdM",
    title: "Claude 3.7 Sonnet Masterclass: Build Modern Web Apps with Zero Coding",
    description: "A comprehensive deep dive into prompt architecture, code refactoring, and crafting fluid UI experiences directly from design specs.",
    thumbnail: "https://i.ytimg.com/vi/L9sz88b8kdM/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLB6Kn0dhUQ8NNCBXi9aPEd21RL3KA",
    previewFrames: [
      "https://i.ytimg.com/vi/L9sz88b8kdM/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLB6Kn0dhUQ8NNCBXi9aPEd21RL3KA",
      "https://i.ytimg.com/vi/hU4cNW4sJWA/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLDJ3niiIzsf_fUe3W9X9eTrYht3cA",
      "https://i.ytimg.com/vi/gzS51RemO8I/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCYnxIqi3_wmytVIBOWdSZaDc7C4A"
    ],
    videoUrl: "https://www.youtube.com/watch?v=L9sz88b8kdM",
    duration: "42:10",
    durationSeconds: 2530,
    views: 2150000,
    uploadedAt: "4 days ago",
    category: "Coding",
    channel: {
      id: "ch-aicoder",
      name: "Prompt Engineer Pro",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
      subscribers: "2.1M",
      verified: true,
      handle: "@promptengineerpro"
    },
    likes: 114000,
    dislikes: 420,
    commentsCount: 3120,
    tags: ["#Claude37", "#ArtificialIntelligence", "#WebDev", "#Coding"]
  },
  {
    id: "yt-nextjs-tailwind",
    youtubeId: "hU4cNW4sJWA",
    title: "Next.js 15 & Tailwind CSS: Beautiful Dark Mode & Responsive Layouts",
    description: "Explore the dark UI styling patterns: CSS custom variables, glassmorphism surface overlays, 16px/12px/8px rhythm, and subpixel typography rendering.",
    thumbnail: "https://i.ytimg.com/vi/hU4cNW4sJWA/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLDJ3niiIzsf_fUe3W9X9eTrYht3cA",
    previewFrames: [
      "https://i.ytimg.com/vi/hU4cNW4sJWA/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLDJ3niiIzsf_fUe3W9X9eTrYht3cA",
      "https://i.ytimg.com/vi/PmnFHs218ho/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLBNsPN0ufH1f4HQQ8kQOlKa2z8Ifg",
      "https://i.ytimg.com/vi/L9sz88b8kdM/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLB6Kn0dhUQ8NNCBXi9aPEd21RL3KA"
    ],
    videoUrl: "https://www.youtube.com/watch?v=hU4cNW4sJWA",
    duration: "18:36",
    durationSeconds: 1116,
    views: 642300,
    uploadedAt: "2 weeks ago",
    category: "Design Systems",
    channel: {
      id: "ch-designlab",
      name: "UI/UX Engineering Lab",
      avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
      subscribers: "1.42M",
      verified: true,
      handle: "@designlab_hq"
    },
    likes: 47200,
    dislikes: 130,
    commentsCount: 885,
    tags: ["#Nextjs15", "#TailwindCSS", "#Frontend", "#DarkUI"]
  },
  {
    id: "yt-prompts-code",
    youtubeId: "PmnFHs218ho",
    title: "10 Claude AI Prompts That Will Write 90% of Your Production Code",
    description: "Top tested prompts for full-stack architecture, unit testing, schema migrations, and frontend component composition.",
    thumbnail: "https://i.ytimg.com/vi/PmnFHs218ho/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLBNsPN0ufH1f4HQQ8kQOlKa2z8Ifg",
    previewFrames: [
      "https://i.ytimg.com/vi/PmnFHs218ho/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLBNsPN0ufH1f4HQQ8kQOlKa2z8Ifg",
      "https://i.ytimg.com/vi/geLUD3VdZ3c/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLAW2aib20nwcKGBL1OgsvnO_RFepQ",
      "https://i.ytimg.com/vi/hU4cNW4sJWA/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLDJ3niiIzsf_fUe3W9X9eTrYht3cA"
    ],
    videoUrl: "https://www.youtube.com/watch?v=PmnFHs218ho",
    duration: "15:52",
    durationSeconds: 952,
    views: 1240000,
    uploadedAt: "5 days ago",
    category: "Coding",
    channel: {
      id: "ch-devtips",
      name: "Modern Code Craftsman",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
      subscribers: "680K",
      verified: true,
      handle: "@codecrafthq"
    },
    likes: 89400,
    dislikes: 310,
    commentsCount: 1650,
    tags: ["#AIProgramming", "#DeveloperProductivity", "#Claude", "#SoftwareEngineering"]
  },
  {
    id: "yt-figma-workflow",
    youtubeId: "geLUD3VdZ3c",
    title: "Full Landing Page Design Breakdown & Figma to Code Workflow",
    description: "Step-by-step conversion of an ultra modern glassmorphism landing page into React components with ambient gradients and zero layout shift.",
    thumbnail: "https://i.ytimg.com/vi/geLUD3VdZ3c/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLAW2aib20nwcKGBL1OgsvnO_RFepQ",
    previewFrames: [
      "https://i.ytimg.com/vi/geLUD3VdZ3c/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLAW2aib20nwcKGBL1OgsvnO_RFepQ",
      "https://i.ytimg.com/vi/PUAGfmK9kVE/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCvDJ6Cu4VgmrABnixW5qw06bAM7Q",
      "https://i.ytimg.com/vi/gzS51RemO8I/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCYnxIqi3_wmytVIBOWdSZaDc7C4A"
    ],
    videoUrl: "https://www.youtube.com/watch?v=geLUD3VdZ3c",
    duration: "27:04",
    durationSeconds: 1624,
    views: 754000,
    uploadedAt: "6 days ago",
    category: "Design Systems",
    channel: {
      id: "ch-designlab",
      name: "UI/UX Engineering Lab",
      avatar: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=150&auto=format&fit=crop&q=80",
      subscribers: "1.42M",
      verified: true,
      handle: "@designlab_hq"
    },
    likes: 41200,
    dislikes: 120,
    commentsCount: 680,
    tags: ["#Figma", "#DesignToCode", "#WebDesign", "#UIUX"]
  }
];

export const MOCK_SHORTS: Short[] = [
  {
    id: "short-1",
    title: "Cleanest CSS trick you didn't know existed in 2026 🤯",
    channel: "CodeCraft Daily",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    views: "2.4M",
    likes: "185K",
    commentsCount: "1.2K",
    soundTrack: "Original Sound - CodeCraft Beats",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    thumbnail: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600&auto=format&fit=crop&q=80",
    tag: "#css #coding #webdev"
  },
  {
    id: "short-2",
    title: "The secret behind YouTube's 50px pill button radius",
    channel: "UI/UX Engineering Lab",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    views: "980K",
    likes: "74K",
    commentsCount: "432",
    soundTrack: "Lofi Study Session #4",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    thumbnail: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=600&auto=format&fit=crop&q=80",
    tag: "#design #ui #ux"
  },
  {
    id: "short-3",
    title: "Look at this neon jellyfish caught at 2,000m depth ✨",
    channel: "Abyssal Discoveries",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    views: "4.1M",
    likes: "390K",
    commentsCount: "3.4K",
    soundTrack: "Oceanic Ambient Strings",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    thumbnail: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop&q=80",
    tag: "#nature #ocean #animals"
  },
  {
    id: "short-4",
    title: "Insane 1v5 Clutch in tournament semifinals 🔥",
    channel: "Global Pro Circuit",
    avatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80",
    views: "1.7M",
    likes: "128K",
    commentsCount: "940",
    soundTrack: "Hype Arena Beats",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    thumbnail: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80",
    tag: "#gaming #clutch #fps"
  },
  {
    id: "short-5",
    title: "Satisfying switch lubing ASMR sound test 🎧",
    channel: "Desk Aesthetics",
    avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80",
    views: "850K",
    likes: "92K",
    commentsCount: "680",
    soundTrack: "Desk Audio (Binaural)",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    thumbnail: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80",
    tag: "#asmr #mechanicalkeyboard #tech"
  }
];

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
    message: "Can we talk about the custom CSS variables extracted from youtube.com?",
    badge: "viewer",
    time: "14:05"
  }
];

export const DESIGN_SYSTEM_TOKENS = {
  name: "design-youtube-com",
  source: "https://www.youtube.com/",
  extractedAt: "2026-10-30T11:10:42.452Z",
  tags: ["dark", "rounded", "colorful", "compact", "sans-serif"],
  colors: {
    primaryAccent: "#2d98e1",
    secondaryAccent: "#2d5ce1",
    background: "#0f0f0f",
    backgroundSecondary: "#46c992",
    textPrimary: "#f1f1f1",
    textSecondary: "#937776",
    border: "#121212"
  },
  fullPalette: [
    { hex: "#ffffff", role: "badge / text-dark", name: "--palette-1" },
    { hex: "#46c992", role: "block / text-dark", name: "--palette-2" },
    { hex: "#2d98e1", role: "primary brand / CTA", name: "--palette-3" },
    { hex: "#2d5ce1", role: "secondary brand / hover", name: "--palette-4" },
    { hex: "#5b46c9", role: "block / text-light", name: "--palette-5" },
    { hex: "#45a7c9", role: "block / text-dark", name: "--palette-6" },
    { hex: "#000000", role: "surfaces / text-light", name: "--palette-7" },
    { hex: "#937776", role: "muted text / captions", name: "--palette-8" },
    { hex: "#0f0f0f", role: "canvas background", name: "--palette-9" },
    { hex: "#f1f1f1", role: "primary headings & body", name: "--palette-10" },
    { hex: "#0000ee", role: "classic link blue", name: "--palette-11" },
    { hex: "#e1002d", role: "badge / live indicator", name: "--palette-12" }
  ],
  typography: {
    headingFont: "Roboto, sans-serif",
    bodyFont: "Roboto, sans-serif",
    headingWeight: 500,
    scales: [
      { token: "Display", size: "20px", usage: "Headings" },
      { token: "H1", size: "18px", usage: "Video Titles / Main" },
      { token: "H2", size: "16px", usage: "Section Headers" },
      { token: "H3", size: "14px", usage: "Card Titles / Buttons" },
      { token: "H4", size: "13.3px", usage: "Channel Names" },
      { token: "Body L", size: "12px", usage: "Metadata / Views" },
      { token: "Body", size: "11.7px", usage: "Captions / Subtext" },
      { token: "Small", size: "10px", usage: "Timestamps / Badges" }
    ]
  },
  components: [
    { name: "Primary Button", radius: "20px", bg: "#ffffff", text: "#0f0f0f", weight: "500", size: "14px" },
    { name: "Brand Accent Button", radius: "20px", bg: "#2d98e1", text: "#ffffff", weight: "500", size: "14px" },
    { name: "Ghost Button", radius: "50px", bg: "transparent", text: "#f1f1f1", hover: "rgba(255,255,255,0.1)", size: "14px" },
    { name: "Filled Surface Button", radius: "50px", bg: "#272727", text: "#ffffff", weight: "500", size: "14px" },
    { name: "Video Card", radius: "18px", bg: "#0f0f0f", shadow: "Low elevation" }
  ]
};
