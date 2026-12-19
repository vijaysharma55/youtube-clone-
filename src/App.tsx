import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { FilterChips } from './components/FilterChips';
import { VideoCard } from './components/VideoCard';
import { ShortsShelf } from './components/ShortsShelf';
import { ShortsViewer } from './components/ShortsViewer';
import { WatchView } from './components/WatchView';
import { LibraryView } from './components/LibraryView';
import { TrendingView } from './components/TrendingView';
import { SettingsView } from './components/SettingsView';
import { DesignSystemModal } from './components/DesignSystemModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { UploadVideoModal } from './components/UploadVideoModal';
import { GoLiveModal } from './components/GoLiveModal';
import { MiniPlayer } from './components/MiniPlayer';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { MOCK_VIDEOS, MOCK_SHORTS, Video, Short } from './data/mockData';
import {
  YouTubeSettings,
  SettingsSection,
  loadSettings,
  SETTINGS_STORAGE_KEY,
  getActiveAccount
} from './types/settings';

export default function App() {
  useKeyboardShortcuts({
    onSearch: () => {
      const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement | null;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  // Navigation & View States
  const [activeNav, setActiveNav] = useState<string>('home');
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(MOCK_VIDEOS[0]);
  const [miniPlayerVideo, setMiniPlayerVideo] = useState<Video | null>(null);
  const [selectedShort, setSelectedShort] = useState<Short | null>(null);
  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isDesignSystemOpen, setIsDesignSystemOpen] = useState<boolean>(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [isGoLiveOpen, setIsGoLiveOpen] = useState<boolean>(false);

  // User Uploaded / Live Videos (appear first in feed & remain watchable)
  const [uploadedVideos, setUploadedVideos] = useState<Video[]>(() => {
    try {
      const saved = localStorage.getItem('yt_clone_uploaded_videos_v1');
      if (!saved) return [];
      const parsed = JSON.parse(saved) as Video[];
      // Skip ephemeral blob URLs across reloads to avoid broken video references
      return Array.isArray(parsed)
        ? parsed.filter((v) => v.videoUrl && !v.videoUrl.startsWith('blob:'))
        : [];
    } catch {
      return [];
    }
  });

  // Persisted YouTube Settings State
  const [settings, setSettings] = useState<YouTubeSettings>(() => loadSettings());
  const activeAccount = useMemo(() => getActiveAccount(settings), [settings]);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('account');
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Persist settings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }, [settings]);

  // Persist non-blob uploaded videos to localStorage
  useEffect(() => {
    try {
      const persistable = uploadedVideos.filter(
        (v) => v.videoUrl && !v.videoUrl.startsWith('blob:')
      );
      localStorage.setItem('yt_clone_uploaded_videos_v1', JSON.stringify(persistable));
    } catch {
      // Ignore storage quota errors
    }
  }, [uploadedVideos]);

  const allVideos = useMemo(() => {
    return [...uploadedVideos, ...MOCK_VIDEOS];
  }, [uploadedVideos]);

  const handlePublishUploadedVideo = (video: Video) => {
    setUploadedVideos((prev) => [video, ...prev.filter((v) => v.id !== video.id)]);
  };

  // Listen for OS color-scheme changes when Appearance = 'device'
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  const isLightTheme =
    settings.appearance === 'light' ||
    (settings.appearance === 'device' && !systemPrefersDark);

  // Sync document title with active view
  useEffect(() => {
    if (selectedVideo) {
      document.title = `${selectedVideo.title} - Wetube`;
    } else if (activeNav === 'settings') {
      document.title = 'Settings - Wetube';
    } else {
      document.title = 'Wetube';
    }
  }, [selectedVideo, activeNav]);
  
  // User Saved Data
  const [watchLaterList, setWatchLaterList] = useState<Video[]>([
    MOCK_VIDEOS[0],
    MOCK_VIDEOS[3]
  ]);

  // Toggle Watch Later bookmark
  const handleToggleWatchLater = (video: Video) => {
    setWatchLaterList((prev) => {
      const exists = prev.some((v) => v.id === video.id);
      if (exists) {
        return prev.filter((v) => v.id !== video.id);
      } else {
        return [...prev, video];
      }
    });
  };

  // Filtered video list based on Category and Search Query
  const filteredVideos = useMemo(() => {
    let result = allVideos;

    if (selectedCategory !== 'All') {
      if (selectedCategory === 'Watched') {
        result = result.slice(0, 3);
      } else if (selectedCategory === 'Recently uploaded') {
        result = [...result].sort((a, b) => {
          const aNew = uploadedVideos.some((u) => u.id === a.id) ? 1 : 0;
          const bNew = uploadedVideos.some((u) => u.id === b.id) ? 1 : 0;
          if (aNew !== bNew) return bNew - aNew;
          return b.views - a.views;
        });
      } else if (selectedCategory === 'Live') {
        result = result.filter((v) => v.isLive);
      } else {
        result = result.filter(
          (v) => v.category.toLowerCase() === selectedCategory.toLowerCase()
        );
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.channel.name.toLowerCase().includes(q) ||
          v.tags.some((t) => t.toLowerCase().includes(q)) ||
          v.category.toLowerCase().includes(q)
      );
    }

    return result;
  }, [allVideos, uploadedVideos, selectedCategory, searchQuery]);

  const handleSelectCategory = (category: string) => {
    if (category === 'Trending') {
      setActiveNav('trending');
    } else {
      setActiveNav('home');
      setSelectedCategory(category);
    }
  };

  // Open YouTube Settings view at a specific section
  const handleOpenSettings = (section: SettingsSection = 'account') => {
    setSelectedVideo(null);
    setSettingsSection(section);
    setActiveNav('settings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigation router
  const handleNavigate = (destination: string) => {
    setSelectedVideo(null);
    if (destination === 'shorts') {
      setSelectedShort(MOCK_SHORTS[0]);
    } else if (destination === 'settings') {
      handleOpenSettings('account');
    } else {
      setActiveNav(destination);
    }
  };

  const handleSelectVideo = (video: Video) => {
    setSelectedVideo(video);
    setMiniPlayerVideo(null);
    setSidebarExpanded(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMinimizeVideo = (video: Video) => {
    setMiniPlayerVideo(video);
    setSelectedVideo(null);
  };

  const handleExpandMiniPlayer = (video: Video) => {
    setSelectedVideo(video);
    setMiniPlayerVideo(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className={`min-h-screen bg-[#0f0f0f] text-[#f1f1f1] flex flex-col font-['Roboto',sans-serif] transition-colors ${
        isLightTheme ? 'theme-light' : ''
      } ${settings.advanced.highContrastFocus ? 'high-contrast-focus' : ''}`}
    >
      {/* Top Bar matching YouTube Contract */}
      <Header
        onToggleSidebar={() => setSidebarExpanded(!sidebarExpanded)}
        onOpenDesignSystem={() => setIsDesignSystemOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNavigateHome={() => {
          setSelectedVideo(null);
          setActiveNav('home');
          setSelectedCategory('All');
          setSearchQuery('');
        }}
        onOpenSettings={handleOpenSettings}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onNavigateChannel={() => {
          setSelectedVideo(null);
          setActiveNav('library');
        }}
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenGoLive={() => setIsGoLiveOpen(true)}
        settings={settings}
        onUpdateSettings={setSettings}
        onNotify={notify}
      />

      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar Navigation */}
        {!selectedVideo ? (
          <motion.div
            animate={{ width: sidebarExpanded ? 240 : 72 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="shrink-0 overflow-hidden bg-[#0f0f0f] border-r border-[#212121] z-30"
          >
            <Sidebar
              isExpanded={sidebarExpanded}
              activeNav={activeNav}
              onNavigate={handleNavigate}
              onOpenDesignSystem={() => setIsDesignSystemOpen(true)}
            />
          </motion.div>
        ) : (
          /* Framer Motion Overlay Drawer Sidebar when Watching a Video / Theatre Mode */
          <AnimatePresence>
            {sidebarExpanded && (
              <div className="fixed inset-0 z-50 flex">
                {/* Dark Overlay Backdrop */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 bg-black/75 backdrop-blur-[2px] cursor-pointer"
                  onClick={() => setSidebarExpanded(false)}
                />
                {/* Sliding Drawer Sidebar */}
                <motion.div 
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', stiffness: 360, damping: 36 }}
                  className="relative z-10 w-60 h-full bg-[#0f0f0f] border-r border-[#212121] shadow-2xl overflow-y-auto"
                >
                  <Sidebar
                    isExpanded={true}
                    activeNav={activeNav}
                    onNavigate={(dest) => {
                      handleNavigate(dest);
                      setSidebarExpanded(false);
                    }}
                    onOpenDesignSystem={() => {
                      setIsDesignSystemOpen(true);
                      setSidebarExpanded(false);
                    }}
                  />
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-[#0f0f0f]">
          {selectedVideo ? (
            /* Full Watch View with Custom Player & Comments */
            <WatchView
              video={selectedVideo}
              onSelectVideo={handleSelectVideo}
              onBackToFeed={() => setSelectedVideo(null)}
              onToggleWatchLater={handleToggleWatchLater}
              isWatchLater={watchLaterList.some((v) => v.id === selectedVideo.id)}
              onMinimizeVideo={handleMinimizeVideo}
            />
          ) : activeNav === 'settings' ? (
            /* Complete YouTube Settings View */
            <SettingsView
              settings={settings}
              activeSection={settingsSection}
              onChangeSection={setSettingsSection}
              onUpdateSettings={setSettings}
              onBack={() => setActiveNav('home')}
              onNotify={notify}
              onOpenDesignSystem={() => setIsDesignSystemOpen(true)}
            />
          ) : activeNav === 'trending' ? (
            /* Dedicated Trending View sorted by highest view count */
            <TrendingView
              videos={allVideos}
              onSelectVideo={handleSelectVideo}
              onToggleWatchLater={handleToggleWatchLater}
              watchLaterVideos={watchLaterList}
            />
          ) : activeNav === 'home' ? (
            /* Home Video Feed */
            <div className="pb-12">
              {/* Filter Chips Bar */}
              <FilterChips
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
              />

              {/* Feed Container */}
              <div className="p-4 md:p-6 space-y-6 max-w-[1920px] mx-auto">
                {/* Search result indicator if searching */}
                {searchQuery && (
                  <div className="flex items-center justify-between pb-2 border-b border-[#212121]">
                    <div className="text-sm text-[#aaaaaa]">
                      Showing results for "<span className="text-white font-medium">{searchQuery}</span>" ({filteredVideos.length})
                    </div>
                    <button
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-[#2d98e1] hover:underline"
                    >
                      Clear search
                    </button>
                  </div>
                )}

                {/* Primary Rich Grid (4 per row on desktop as per YouTube spec) */}
                {filteredVideos.length === 0 ? (
                  <div className="py-24 text-center space-y-2">
                    <p className="text-base text-white font-medium">No videos found</p>
                    <p className="text-xs text-[#937776]">Try searching for other topics or resetting category filters.</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
                      {filteredVideos.slice(0, 4).map((video) => (
                        <VideoCard
                          key={video.id}
                          video={video}
                          onSelectVideo={handleSelectVideo}
                          onToggleWatchLater={handleToggleWatchLater}
                          isWatchLater={watchLaterList.some((v) => v.id === video.id)}
                        />
                      ))}
                    </div>

                    {/* YouTube Shorts Shelf after first row */}
                    {!searchQuery && selectedCategory === 'All' && (
                      <ShortsShelf
                        shorts={MOCK_SHORTS}
                        onSelectShort={(s) => setSelectedShort(s)}
                        onViewAllShorts={() => setSelectedShort(MOCK_SHORTS[0])}
                      />
                    )}

                    {/* Second Video Grid Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
                      {filteredVideos.slice(4).map((video) => (
                        <VideoCard
                          key={video.id}
                          video={video}
                          onSelectVideo={handleSelectVideo}
                          onToggleWatchLater={handleToggleWatchLater}
                          isWatchLater={watchLaterList.some((v) => v.id === video.id)}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            /* Library / History / Watch Later / Subscriptions Views */
            <LibraryView
              viewMode={activeNav as any}
              watchLaterVideos={watchLaterList}
              onSelectVideo={handleSelectVideo}
              onToggleWatchLater={handleToggleWatchLater}
              allVideos={allVideos}
            />
          )}
        </main>
      </div>

      {/* Shorts Modal Overlay */}
      {selectedShort && (
        <ShortsViewer
          initialShort={selectedShort}
          onClose={() => setSelectedShort(null)}
        />
      )}

      {/* Extracted Design System Tokens Inspector Modal */}
      <DesignSystemModal
        isOpen={isDesignSystemOpen}
        onClose={() => setIsDesignSystemOpen(false)}
      />

      {/* Keyboard Shortcuts Reference Modal */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      {/* YouTube Studio Upload Video Modal */}
      <UploadVideoModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        activeAccount={activeAccount}
        onPublishVideo={handlePublishUploadedVideo}
        onWatchVideo={(video) => {
          setActiveNav('home');
          handleSelectVideo(video);
        }}
        onNotify={notify}
      />

      {/* YouTube Studio Go Live Modal */}
      <GoLiveModal
        isOpen={isGoLiveOpen}
        onClose={() => setIsGoLiveOpen(false)}
        activeAccount={activeAccount}
        onStartLive={(liveVideo) => {
          handlePublishUploadedVideo(liveVideo);
          setActiveNav('home');
          handleSelectVideo(liveVideo);
        }}
        onNotify={notify}
      />

      {/* Floating Draggable Mini-Player */}
      <AnimatePresence>
        {miniPlayerVideo && !selectedVideo && (
          <MiniPlayer
            video={miniPlayerVideo}
            onExpand={handleExpandMiniPlayer}
            onClose={() => setMiniPlayerVideo(null)}
          />
        )}
      </AnimatePresence>

      {/* Global Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-6 z-[100] px-4 py-3 rounded-lg bg-black/90 text-white text-sm font-medium border border-white/10 shadow-2xl max-w-sm"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
