import React, { useState, useMemo, useEffect } from 'react';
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
import { DesignSystemModal } from './components/DesignSystemModal';
import { MiniPlayer } from './components/MiniPlayer';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { MOCK_VIDEOS, MOCK_SHORTS, Video, Short } from './data/mockData';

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

  // Sync document title with active video or default YouTube title
  useEffect(() => {
    if (selectedVideo) {
      document.title = `${selectedVideo.title} - YouTube`;
    } else {
      document.title = '(1480) Build a Professional Landing Page with Claude AI — No Coding! - YouTube';
    }
  }, [selectedVideo]);
  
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
    let result = MOCK_VIDEOS;

    if (selectedCategory !== 'All') {
      if (selectedCategory === 'Watched') {
        result = result.slice(0, 3);
      } else if (selectedCategory === 'Recently uploaded') {
        result = [...result].sort((a, b) => b.views - a.views);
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
  }, [selectedCategory, searchQuery]);

  const handleSelectCategory = (category: string) => {
    if (category === 'Trending') {
      setActiveNav('trending');
    } else {
      setActiveNav('home');
      setSelectedCategory(category);
    }
  };

  // Navigation router
  const handleNavigate = (destination: string) => {
    setSelectedVideo(null);
    if (destination === 'shorts') {
      setSelectedShort(MOCK_SHORTS[0]);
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
    <div className="min-h-screen bg-[#0f0f0f] text-[#f1f1f1] flex flex-col font-['Roboto',sans-serif]">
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
          ) : activeNav === 'trending' ? (
            /* Dedicated Trending View sorted by highest view count */
            <TrendingView
              videos={MOCK_VIDEOS}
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
              allVideos={MOCK_VIDEOS}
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
    </div>
  );
}
