import React, { useMemo, useState } from 'react';
import { Upload, Film, ListVideo } from 'lucide-react';
import { Video, Short } from '../data/mockData';
import { UserAccount } from '../types/settings';
import { ChannelProfileHeader } from './ChannelProfileHeader';
import { ChannelVideosSection, ChannelVideoSort } from './ChannelVideosSection';
import { CardContextMenu } from './CardContextMenu';
import { ActionButtonsBar } from './ActionButtonsBar';
import { CompactNavRail } from './CompactNavRail';

export interface SelectedChannelInfo {
  id?: string;
  name: string;
  handle: string;
  avatar?: string;
  subscribers?: string;
  bio?: string;
  banner?: string;
}

interface ChannelProfileViewProps {
  videos: Video[];
  shorts: Short[];
  watchLaterVideos: Video[];
  activeAccount?: UserAccount;
  selectedChannel?: SelectedChannelInfo | null;
  onSelectVideo: (video: Video) => void;
  onSelectShort: (short: Short) => void;
  onToggleWatchLater: (video: Video) => void;
  onNotify: (msg: string) => void;
  onOpenUpload?: () => void;
  initialMode?: 'profile' | 'ui-kit';
}

export const ChannelProfileView: React.FC<ChannelProfileViewProps> = ({
  videos,
  shorts,
  watchLaterVideos,
  activeAccount,
  selectedChannel,
  onSelectVideo,
  onSelectShort,
  onToggleWatchLater,
  onNotify,
  onOpenUpload,
  initialMode = 'profile'
}) => {
  const [activeTab, setActiveTab] = useState('videos');
  const [activeSort, setActiveSort] = useState<ChannelVideoSort>('latest');
  const [channelQuery, setChannelQuery] = useState('');
  const [communityFilter, setCommunityFilter] = useState(false);

  const watchLaterIds = useMemo(() => watchLaterVideos.map((v) => v.id), [watchLaterVideos]);

  const channelProfile = useMemo(() => {
    if (selectedChannel) {
      return {
        title: selectedChannel.name,
        handle: selectedChannel.handle.startsWith('@')
          ? selectedChannel.handle
          : `@${selectedChannel.handle}`,
        avatar: selectedChannel.avatar,
        subscribers: selectedChannel.subscribers || '12.4K',
        bio:
          selectedChannel.bio ||
          'Software engineering, modern UI architecture, and real-world creative builds.',
        banner: selectedChannel.banner
      };
    }
    if (activeAccount) {
      return {
        title: activeAccount.name,
        handle: activeAccount.handle.startsWith('@')
          ? activeAccount.handle
          : `@${activeAccount.handle}`,
        avatar: activeAccount.avatar,
        subscribers: activeAccount.subscribers || '12.4K',
        bio:
          activeAccount.bio ||
          'Software engineering, modern UI architecture, and real-world creative builds.',
        banner: activeAccount.banner
      };
    }
    return {
      title: 'Creator Studio',
      handle: '@creator_handle',
      avatar: undefined,
      subscribers: '12.4K',
      bio: 'Software engineering, modern UI architecture, and real-world creative builds.',
      banner: undefined
    };
  }, [selectedChannel, activeAccount]);

  const channelVideos = useMemo(() => {
    if (selectedChannel) {
      return videos.filter(
        (v) =>
          v.channel.name.toLowerCase() === selectedChannel.name.toLowerCase() ||
          v.channel.handle.toLowerCase() === selectedChannel.handle.toLowerCase()
      );
    }
    return videos;
  }, [videos, selectedChannel]);

  const filteredVideos = useMemo(() => {
    const q = channelQuery.trim().toLowerCase();
    if (!q) return channelVideos;
    return channelVideos.filter(
      (v) =>
        v.title.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
    );
  }, [channelVideos, channelQuery]);

  const filteredShorts = useMemo(() => {
    const base = selectedChannel
      ? shorts.filter(
          (s) =>
            s.channel.toLowerCase() === selectedChannel.name.toLowerCase() ||
            s.channel.toLowerCase() === selectedChannel.handle.toLowerCase()
        )
      : shorts;
    const q = channelQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (s) => s.title.toLowerCase().includes(q) || s.tag.toLowerCase().includes(q)
    );
  }, [shorts, selectedChannel, channelQuery]);

  const channelPlaylists = useMemo(() => {
    const map = new Map<string, { id: string; title: string; videos: Video[]; latestAt: string }>();
    channelVideos.forEach((v) => {
      const playlistName = (v.playlist || '').trim();
      if (!playlistName) return;
      const existing = map.get(playlistName);
      if (existing) {
        existing.videos.push(v);
      } else {
        map.set(playlistName, {
          id: `pl-${playlistName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          title: playlistName,
          videos: [v],
          latestAt: v.uploadedAt
        });
      }
    });
    return Array.from(map.values());
  }, [channelVideos]);

  if (initialMode === 'ui-kit') {
    return (
      <div className="w-full max-w-[1284px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-12 space-y-10 bg-[#0F0F0F] text-white">
        <ChannelProfileHeader
          title={channelProfile.title}
          handle={channelProfile.handle}
          subscribersCount={channelProfile.subscribers}
          videosCount={String(channelVideos.length)}
          activeTab={activeTab}
          communityActive={communityFilter}
          onTabChange={setActiveTab}
          onSearchSubmit={setChannelQuery}
          onCommunityClick={(active) => {
            setCommunityFilter(active);
            onNotify(active ? 'Community tab toggled ON' : 'Community tab toggled OFF');
          }}
          onNotificationChange={(lvl) => onNotify(`Subscription notifications: ${lvl}`)}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-2 flex justify-start">
            <div className="rounded-xl border border-white/10 overflow-hidden">
              <CompactNavRail
                activeId="home"
                onToggleMenu={() => onNotify('Menu toggle clicked')}
                onSelectRailItem={(id) => onNotify(`Rail selected: ${id}`)}
                onSelectMoreItem={(id) => onNotify(`More item selected: ${id}`)}
              />
            </div>
          </div>

          <div className="lg:col-span-10 space-y-8">
            <div className="p-5 rounded-xl bg-[#181818] border border-white/10 space-y-3">
              <div className="text-xs font-medium text-[#AAAAAA]">Video Action Bar</div>
              <ActionButtonsBar
                className="bg-transparent"
                initialLikeCount={120}
                onNotificationChange={(lvl) => onNotify(`Notifications: ${lvl}`)}
                onVoteChange={(vote, count) =>
                  onNotify(vote ? `Marked ${vote} (${count})` : `Cleared vote (${count})`)
                }
                onShare={() => onNotify('Share dialog triggered')}
                onAiClick={() => onNotify('AI summary triggered')}
                onSaveToggle={(saved) => onNotify(saved ? 'Saved' : 'Removed from saved')}
                onMoreAction={(id) => onNotify(`More action: ${id}`)}
              />
            </div>

            <div className="p-5 rounded-xl bg-[#181818] border border-white/10">
              <ChannelVideosSection
                videos={filteredVideos}
                activeSort={activeSort}
                columns={3}
                onSortChange={setActiveSort}
                onSelectVideo={onSelectVideo}
                onOpenUpload={onOpenUpload}
                onMenuAction={(actionId, vid) => onNotify(`${actionId}: ${vid.title}`)}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1284px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-12 space-y-5 bg-[#0F0F0F] text-white">
      <ChannelProfileHeader
        title={channelProfile.title}
        handle={channelProfile.handle}
        subscribersCount={channelProfile.subscribers}
        videosCount={String(channelVideos.length)}
        bio={channelProfile.bio}
        avatarSrc={channelProfile.avatar}
        bannerSrc={channelProfile.banner}
        activeTab={activeTab}
        communityActive={communityFilter}
        onTabChange={(tabId) => setActiveTab(tabId)}
        onSearchSubmit={setChannelQuery}
        onCommunityClick={(active) => {
          setCommunityFilter(active);
          if (active) setActiveTab('posts');
          onNotify(active ? 'Showing community posts' : 'Community filter cleared');
        }}
        onNotificationChange={(level) =>
          onNotify(
            level === 'unsubscribed'
              ? 'Unsubscribed from channel'
              : `Notifications set to ${level}`
          )
        }
      />

      {/* Home / Videos Tabs */}
      {(activeTab === 'home' || activeTab === 'videos') && (
        <ChannelVideosSection
          videos={filteredVideos}
          activeSort={activeSort}
          columns={3}
          onSortChange={setActiveSort}
          watchLaterIds={watchLaterIds}
          onSelectVideo={onSelectVideo}
          onToggleWatchLater={onToggleWatchLater}
          onOpenUpload={onOpenUpload}
          onMenuAction={(actionId, video) => {
            if (actionId === 'watch-later') {
              const saved = watchLaterIds.includes(video.id);
              onToggleWatchLater(video);
              onNotify(saved ? 'Removed from Watch Later' : 'Saved to Watch Later');
            } else if (actionId === 'queue') {
              onNotify('Added to queue');
            } else if (actionId === 'playlist') {
              onNotify('Saved to playlist');
            } else if (actionId === 'download') {
              onNotify('Download queued');
            } else if (actionId === 'share') {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              onNotify('Link copied to clipboard');
            }
          }}
        />
      )}

      {/* Shorts Tab */}
      {activeTab === 'shorts' && (
        filteredShorts.length === 0 ? (
          <div className="py-16 px-6 flex flex-col items-center justify-center text-center rounded-xl bg-[#161616] border border-[#272727] space-y-3">
            <div className="w-14 h-14 rounded-full bg-[#272727] flex items-center justify-center text-[#aaaaaa]">
              <Film className="w-7 h-7" />
            </div>
            <h3 className="text-base font-medium text-white">No Shorts uploaded yet</h3>
            <p className="text-xs text-[#aaaaaa] max-w-sm">
              Upload a vertical video or toggle &quot;Upload as a WeTube Short&quot; to publish a Short here.
            </p>
            {onOpenUpload && (
              <button
                type="button"
                onClick={onOpenUpload}
                className="mt-2 h-10 px-5 rounded-full bg-[#ff0033] hover:bg-[#e1002d] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Video</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 pt-1">
            {filteredShorts.map((short) => (
              <div
                key={short.id}
                onClick={() => onSelectShort(short)}
                className="group cursor-pointer space-y-2"
              >
                <div className="relative aspect-[9/16] rounded-xl overflow-hidden bg-[#181818] border border-white/10">
                  <img
                    src={short.thumbnail}
                    alt={short.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 right-2" onClick={(e) => e.stopPropagation()}>
                    <CardContextMenu onAction={(act) => onNotify(`Short menu: ${act}`)} />
                  </div>
                </div>
                <div className="text-[14px] font-semibold leading-snug text-white line-clamp-2">
                  {short.title}
                </div>
                <div className="text-[12px] text-[#AAAAAA]">{short.views} views</div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Courses / Playlists Tabs */}
      {(activeTab === 'courses' || activeTab === 'playlists') && (
        channelPlaylists.length === 0 ? (
          <div className="py-16 px-6 flex flex-col items-center justify-center text-center rounded-xl bg-[#161616] border border-[#272727] space-y-3">
            <div className="w-14 h-14 rounded-full bg-[#272727] flex items-center justify-center text-[#aaaaaa]">
              <ListVideo className="w-7 h-7" />
            </div>
            <h3 className="text-base font-medium text-white">No playlists created yet</h3>
            <p className="text-xs text-[#aaaaaa] max-w-sm">
              Assign a playlist when uploading a video to organize your channel content here.
            </p>
            {onOpenUpload && (
              <button
                type="button"
                onClick={onOpenUpload}
                className="mt-2 h-10 px-5 rounded-full bg-[#ff0033] hover:bg-[#e1002d] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Video</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
            {channelPlaylists.map((list) => (
              <div
                key={list.id}
                onClick={() => onSelectVideo(list.videos[0])}
                className="p-4 rounded-xl bg-[#181818] border border-white/10 flex items-start justify-between gap-3 cursor-pointer hover:bg-[#222222] transition-colors"
              >
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-white">{list.title}</div>
                  <div className="text-xs text-[#AAAAAA]">
                    {list.videos.length} {list.videos.length === 1 ? 'video' : 'videos'} · Updated {list.latestAt}
                  </div>
                </div>
                <div onClick={(e) => e.stopPropagation()}>
                  <CardContextMenu onAction={(act) => onNotify(`${list.title}: ${act}`)} />
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Posts Tab */}
      {activeTab === 'posts' && (
        <div className="max-w-2xl space-y-4 pt-1">
          {[
            {
              id: 'post-1',
              date: '2 days ago',
              text: 'New UI kit components are live. Which layout pattern should we break down next?',
              likes: '120'
            },
            {
              id: 'post-2',
              date: '1 week ago',
              text: 'Published updated spacing tokens and accessible menu focus behavior across dark surfaces.',
              likes: '84'
            }
          ].map((post) => (
            <div
              key={post.id}
              className="p-4 rounded-xl bg-[#181818] border border-white/10 space-y-3"
            >
              <div className="flex items-center justify-between text-xs text-[#AAAAAA]">
                <span>{channelProfile.handle} · {post.date}</span>
                <CardContextMenu onAction={(act) => onNotify(`Post action: ${act}`)} />
              </div>
              <p className="text-sm text-white leading-relaxed">{post.text}</p>
              <ActionButtonsBar
                className="bg-transparent"
                initialLikeCount={Number(post.likes)}
                showToast={false}
                onNotificationChange={(lvl) => onNotify(`Notifications: ${lvl}`)}
                onVoteChange={(vote, count) =>
                  onNotify(vote ? `Marked ${vote} (${count})` : `Vote cleared`)
                }
                onShare={() => onNotify('Post link copied')}
                onAiClick={() => onNotify('Post summary generated')}
                onSaveToggle={(saved) => onNotify(saved ? 'Post saved' : 'Post unsaved')}
                onMoreAction={(id) => onNotify(`Post action: ${id}`)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChannelProfileView;
