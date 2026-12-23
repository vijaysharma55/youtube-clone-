import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Subtitles,
  Plus,
  Trash2,
  Download,
  CheckCircle2,
  Music2,
  Play,
  Pause,
  Star,
  Search,
  Settings,
  Globe,
  Save,
  Copy,
  Sparkles,
  Volume2,
  VolumeX
} from 'lucide-react';
import { Video } from '../../data/mockData';

const SUBTITLES_STORAGE_KEY = 'wetube_studio_subtitles_v1';
const AUDIO_FAVS_STORAGE_KEY = 'wetube_studio_audio_favs_v1';
const STUDIO_SETTINGS_STORAGE_KEY = 'wetube_studio_settings_v1';

/* =========================================================================
   1. SUBTITLES & CAPTIONS SECTION (Persisted in localStorage)
   ========================================================================= */

interface SubtitleCue {
  id: string;
  start: string;
  end: string;
  text: string;
}

interface SubtitleTrack {
  id: string;
  videoId: string;
  language: string;
  status: 'published' | 'draft' | 'auto';
  updatedAt: string;
  cues: SubtitleCue[];
}

interface SubtitlesSectionProps {
  videos: Video[];
  onNotify: (msg: string) => void;
}

const INITIAL_TRACKS: SubtitleTrack[] = [];

function loadTracks(): SubtitleTrack[] {
  try {
    const raw = localStorage.getItem(SUBTITLES_STORAGE_KEY);
    if (!raw) return INITIAL_TRACKS;
    const parsed = JSON.parse(raw) as SubtitleTrack[];
    return Array.isArray(parsed)
      ? parsed.filter((t) => t.videoId && !t.videoId.startsWith('yt-'))
      : INITIAL_TRACKS;
  } catch {
    return INITIAL_TRACKS;
  }
}

export const SubtitlesSection: React.FC<SubtitlesSectionProps> = ({ videos, onNotify }) => {
  const [tracks, setTracks] = useState<SubtitleTrack[]>(() => loadTracks());
  const [selectedVideoId, setSelectedVideoId] = useState<string>(videos[0]?.id || '');
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(() => loadTracks()[0]?.id || null);
  const [newLang, setNewLang] = useState('Spanish');
  const [newCueStart, setNewCueStart] = useState('00:00:18');
  const [newCueEnd, setNewCueEnd] = useState('00:00:23');
  const [newCueText, setNewCueText] = useState('');

  useEffect(() => {
    if (videos.length > 0 && (!selectedVideoId || !videos.some((v) => v.id === selectedVideoId))) {
      setSelectedVideoId(videos[0].id);
    } else if (videos.length === 0 && selectedVideoId) {
      setSelectedVideoId('');
    }
  }, [videos, selectedVideoId]);

  useEffect(() => {
    try {
      localStorage.setItem(SUBTITLES_STORAGE_KEY, JSON.stringify(tracks));
    } catch {}
  }, [tracks]);

  const videoTracks = useMemo(
    () => (selectedVideoId ? tracks.filter((t) => t.videoId === selectedVideoId) : []),
    [tracks, selectedVideoId]
  );

  const activeTrack =
    videoTracks.find((t) => t.id === selectedTrackId) || videoTracks[0] || null;

  const selectedVideo = videos.find((v) => v.id === selectedVideoId);

  const handleAddLanguage = () => {
    if (!selectedVideoId) {
      onNotify('Upload a video first to add subtitles.');
      return;
    }
    const clean = newLang.trim();
    if (!clean) return;
    if (videoTracks.some((t) => t.language.toLowerCase() === clean.toLowerCase())) {
      onNotify(`${clean} subtitles already exist for this video.`);
      return;
    }
    const created: SubtitleTrack = {
      id: `sub-${Date.now()}`,
      videoId: selectedVideoId,
      language: clean,
      status: 'draft',
      updatedAt: 'Just now',
      cues: [{ id: `cue-${Date.now()}`, start: '00:00:00', end: '00:00:04', text: '' }]
    };
    setTracks((prev) => [created, ...prev]);
    setSelectedTrackId(created.id);
    onNotify(`Added ${clean} subtitle track`);
  };

  const handleAutoGenerate = () => {
    if (!selectedVideoId) {
      onNotify('Upload a video first to generate captions.');
      return;
    }
    const existing = videoTracks.find((t) => t.status === 'auto');
    if (existing) {
      setSelectedTrackId(existing.id);
      onNotify('Auto-caption track already exists for this video.');
      return;
    }
    const title = selectedVideo?.title || 'this video';
    const created: SubtitleTrack = {
      id: `sub-auto-${Date.now()}`,
      videoId: selectedVideoId,
      language: 'English (Auto-generated)',
      status: 'auto',
      updatedAt: 'Just now',
      cues: [
        { id: `ac-1-${Date.now()}`, start: '00:00:00', end: '00:00:05', text: `Hey everyone, welcome to ${title.slice(0, 48)}.` },
        { id: `ac-2-${Date.now()}`, start: '00:00:05', end: '00:00:11', text: 'In this walkthrough we cover the key highlights step by step.' },
        { id: `ac-3-${Date.now()}`, start: '00:00:12', end: '00:00:18', text: 'Drop your questions in the comments and subscribe for more!' }
      ]
    };
    setTracks((prev) => [created, ...prev]);
    setSelectedTrackId(created.id);
    onNotify('Generated draft auto-captions');
  };

  const handleDeleteTrack = (trackId: string) => {
    setTracks((prev) => prev.filter((t) => t.id !== trackId));
    if (selectedTrackId === trackId) setSelectedTrackId(null);
    onNotify('Subtitle track deleted');
  };

  const handleUpdateCue = (cueId: string, patch: Partial<SubtitleCue>) => {
    if (!activeTrack) return;
    setTracks((prev) =>
      prev.map((t) =>
        t.id === activeTrack.id
          ? {
              ...t,
              updatedAt: 'Just now',
              cues: t.cues.map((c) => (c.id === cueId ? { ...c, ...patch } : c))
            }
          : t
      )
    );
  };

  const handleAddCue = () => {
    if (!activeTrack || !newCueText.trim()) return;
    setTracks((prev) =>
      prev.map((t) =>
        t.id === activeTrack.id
          ? {
              ...t,
              updatedAt: 'Just now',
              cues: [
                ...t.cues,
                {
                  id: `cue-${Date.now()}`,
                  start: newCueStart.trim() || '00:00:00',
                  end: newCueEnd.trim() || '00:00:04',
                  text: newCueText.trim()
                }
              ]
            }
          : t
      )
    );
    setNewCueText('');
    onNotify('Caption line added');
  };

  const handleDeleteCue = (cueId: string) => {
    if (!activeTrack) return;
    setTracks((prev) =>
      prev.map((t) =>
        t.id === activeTrack.id
          ? { ...t, cues: t.cues.filter((c) => c.id !== cueId) }
          : t
      )
    );
  };

  const handleTogglePublish = () => {
    if (!activeTrack) return;
    const nextStatus = activeTrack.status === 'published' ? 'draft' : 'published';
    setTracks((prev) =>
      prev.map((t) =>
        t.id === activeTrack.id ? { ...t, status: nextStatus, updatedAt: 'Just now' } : t
      )
    );
    onNotify(nextStatus === 'published' ? 'Subtitles published!' : 'Subtitles moved to draft');
  };

  const handleDownloadSrt = () => {
    if (!activeTrack) return;
    const srt = activeTrack.cues
      .map((c, idx) => `${idx + 1}\n${c.start},000 --> ${c.end},000\n${c.text}\n`)
      .join('\n');
    const blob = new Blob([srt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTrack.videoId}-${activeTrack.language.toLowerCase().replace(/\s+/g, '-')}.srt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Downloaded .srt subtitle file');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Subtitles</h1>
          <p className="text-xs text-[#aaaaaa] mt-0.5">
            Manage multi-language captions, auto-drafts, timestamped cues, and .SRT exports (auto-saved)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleAutoGenerate}
            disabled={videos.length === 0}
            className="min-h-[38px] px-3.5 rounded-full bg-[#3ea6ff]/15 hover:bg-[#3ea6ff]/25 disabled:opacity-40 text-[#3ea6ff] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Auto-generate draft
          </button>
          <select
            value={selectedVideoId}
            disabled={videos.length === 0}
            onChange={(e) => {
              setSelectedVideoId(e.target.value);
              setSelectedTrackId(null);
            }}
            className="min-h-[38px] max-w-xs px-3 rounded-xl bg-[#181818] border border-[#2e2e2e] text-xs text-white outline-none disabled:opacity-50"
          >
            {videos.length === 0 ? (
              <option value="" className="bg-[#212121]">No videos uploaded yet</option>
            ) : (
              videos.map((v) => (
                <option key={v.id} value={v.id} className="bg-[#212121]">
                  {v.title}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {videos.length === 0 ? (
        <div className="bg-[#181818] border border-[#272727] rounded-[16px] py-16 px-6 text-center space-y-2">
          <Subtitles className="w-9 h-9 text-[#3ea6ff] mx-auto opacity-80" />
          <p className="text-sm font-medium text-white">No videos uploaded yet</p>
          <p className="text-xs text-[#8a8a8a] max-w-sm mx-auto">
            Upload a video in WeTube Studio to create, edit, or export multi-language subtitle tracks.
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Language Track List */}
        <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Globe className="w-4 h-4 text-[#3ea6ff]" />
            Language tracks ({videoTracks.length})
          </div>
          {selectedVideo && (
            <div className="text-[11px] text-[#8a8a8a] truncate">
              Video: <span className="text-[#cccccc]">{selectedVideo.title}</span>
            </div>
          )}

          <div className="space-y-2">
            {videoTracks.length === 0 ? (
              <div className="p-3 rounded-xl bg-[#121212] text-[11px] text-[#8a8a8a]">
                No subtitle tracks yet. Add one below or click Auto-generate draft.
              </div>
            ) : (
              videoTracks.map((t) => {
                const active = activeTrack?.id === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTrackId(t.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#272727] border-[#3ea6ff]/60'
                        : 'bg-[#121212] border-[#262626] hover:border-[#3a3a3a]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white truncate">{t.language}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            t.status === 'published'
                              ? 'bg-[#2ba640]/15 text-[#2ba640]'
                              : t.status === 'auto'
                                ? 'bg-[#3ea6ff]/15 text-[#3ea6ff]'
                                : 'bg-[#eab308]/15 text-[#eab308]'
                          }`}
                        >
                          {t.status}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTrack(t.id);
                          }}
                          className="p-1 rounded hover:bg-[#e1002d]/20 text-[#717171] hover:text-[#ff6b6b] cursor-pointer"
                          title="Delete language track"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="text-[10px] text-[#717171] mt-1">
                      {t.cues.length} lines • Updated {t.updatedAt}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="pt-2 border-t border-[#272727] flex gap-2">
            <select
              value={newLang}
              onChange={(e) => setNewLang(e.target.value)}
              className="flex-1 min-h-[36px] px-2.5 rounded-lg bg-[#121212] border border-[#2e2e2e] text-xs text-white outline-none"
            >
              {['English (United States)', 'Hindi', 'Spanish', 'French', 'German', 'Japanese', 'Portuguese'].map(
                (lang) => (
                  <option key={lang} value={lang} className="bg-[#212121]">
                    {lang}
                  </option>
                )
              )}
            </select>
            <button
              type="button"
              onClick={handleAddLanguage}
              className="px-3 py-1.5 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </div>

        {/* Right: Timestamped Cue Editor */}
        <div className="lg:col-span-2 bg-[#181818] border border-[#272727] rounded-[16px] p-4 sm:p-5 space-y-4">
          {!activeTrack ? (
            <div className="py-16 text-center space-y-2 text-xs text-[#8a8a8a]">
              <Subtitles className="w-8 h-8 mx-auto text-[#555]" />
              <p>Select or add a language track to edit timestamped captions.</p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#272727]">
                <div>
                  <h2 className="text-sm font-bold text-white">{activeTrack.language}</h2>
                  <p className="text-[11px] text-[#8a8a8a]">
                    Status: <span className="capitalize text-[#cccccc]">{activeTrack.status}</span> • {activeTrack.cues.length} caption cues
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadSrt}
                    className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    .SRT
                  </button>
                  <button
                    type="button"
                    onClick={handleTogglePublish}
                    className="px-3.5 py-1.5 rounded-full bg-[#3ea6ff] hover:bg-[#5eb6ff] text-[#0f0f0f] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activeTrack.status === 'published' ? 'Move to draft' : 'Publish'}
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {activeTrack.cues.map((cue) => (
                  <div
                    key={cue.id}
                    className="p-3 rounded-xl bg-[#121212] border border-[#262626] flex flex-col sm:flex-row gap-2.5 items-start"
                  >
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="text"
                        value={cue.start}
                        onChange={(e) => handleUpdateCue(cue.id, { start: e.target.value })}
                        className="w-20 px-2 py-1 rounded bg-[#1d1d1d] border border-[#303030] font-mono text-[11px] text-[#3ea6ff] outline-none"
                        aria-label="Start timestamp"
                      />
                      <span className="text-[10px] text-[#717171]">→</span>
                      <input
                        type="text"
                        value={cue.end}
                        onChange={(e) => handleUpdateCue(cue.id, { end: e.target.value })}
                        className="w-20 px-2 py-1 rounded bg-[#1d1d1d] border border-[#303030] font-mono text-[11px] text-[#3ea6ff] outline-none"
                        aria-label="End timestamp"
                      />
                    </div>
                    <input
                      type="text"
                      value={cue.text}
                      onChange={(e) => handleUpdateCue(cue.id, { text: e.target.value })}
                      placeholder="Enter subtitle text..."
                      className="flex-1 w-full px-2.5 py-1 rounded bg-[#1d1d1d] border border-[#303030] text-xs text-white outline-none focus:border-[#3ea6ff]"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteCue(cue.id)}
                      className="p-1.5 rounded-lg hover:bg-[#e1002d]/20 text-[#8a8a8a] hover:text-[#ff6b6b] cursor-pointer"
                      aria-label="Delete caption cue"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add New Cue */}
              <div className="pt-3 border-t border-[#272727] flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newCueStart}
                  onChange={(e) => setNewCueStart(e.target.value)}
                  className="w-24 min-h-[38px] px-2.5 rounded-xl bg-[#121212] border border-[#303030] font-mono text-[11px] text-white outline-none"
                />
                <input
                  type="text"
                  value={newCueEnd}
                  onChange={(e) => setNewCueEnd(e.target.value)}
                  className="w-24 min-h-[38px] px-2.5 rounded-xl bg-[#121212] border border-[#303030] font-mono text-[11px] text-white outline-none"
                />
                <input
                  type="text"
                  value={newCueText}
                  onChange={(e) => setNewCueText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddCue();
                  }}
                  placeholder="Add caption line..."
                  className="flex-1 min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-xs text-white outline-none focus:border-[#3ea6ff]"
                />
                <button
                  type="button"
                  disabled={!newCueText.trim()}
                  onClick={handleAddCue}
                  className="min-h-[38px] px-4 rounded-full bg-white hover:bg-[#e5e5e5] disabled:opacity-40 text-[#0f0f0f] text-xs font-semibold cursor-pointer"
                >
                  Add line
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      )}
    </div>
  );
};

/* =========================================================================
   2. AUDIO LIBRARY (Persisted Favorites + Visual & Synth Preview Player)
   ========================================================================= */

interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  genre: string;
  mood: string;
  duration: string;
  bpm: number;
  freqHz: number;
  attributionRequired: boolean;
}

const AUDIO_TRACKS: AudioTrack[] = [
  { id: 'tr-1', title: 'Midnight Grid Drive', artist: 'WeTube Sound Lab', genre: 'Synthwave', mood: 'Energetic', duration: '2:48', bpm: 118, freqHz: 220, attributionRequired: false },
  { id: 'tr-2', title: 'Warm Paper Lo-Fi', artist: 'Quiet Studio', genre: 'Lo-Fi', mood: 'Calm', duration: '3:15', bpm: 84, freqHz: 196, attributionRequired: false },
  { id: 'tr-3', title: 'City Horizon Pulse', artist: 'Echo Drift', genre: 'Electronic', mood: 'Inspiring', duration: '2:22', bpm: 124, freqHz: 261.6, attributionRequired: true },
  { id: 'tr-4', title: 'Clean Code Coffee', artist: 'Desk Beats', genre: 'Ambient', mood: 'Focused', duration: '4:02', bpm: 92, freqHz: 174.6, attributionRequired: false },
  { id: 'tr-5', title: 'Sunset Film Intro', artist: 'Nova Strings', genre: 'Cinematic', mood: 'Dramatic', duration: '1:54', bpm: 96, freqHz: 246.9, attributionRequired: true },
  { id: 'tr-6', title: 'Pop Launch Stinger', artist: 'Spark Collective', genre: 'Pop', mood: 'Happy', duration: '2:09', bpm: 112, freqHz: 293.7, attributionRequired: false }
];

export const AudioLibrarySection: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('All');
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [starredIds, setStarredIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(AUDIO_FAVS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['tr-1'];
    } catch {
      return ['tr-1'];
    }
  });
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(AUDIO_FAVS_STORAGE_KEY, JSON.stringify(starredIds));
    } catch {}
  }, [starredIds]);

  const stopAudio = () => {
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  useEffect(() => {
    if (!playingId) {
      stopAudio();
      return;
    }
    const id = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 300);

    const track = AUDIO_TRACKS.find((t) => t.id === playingId);
    if (track && !muted && typeof window !== 'undefined' && 'AudioContext' in window) {
      stopAudio();
      try {
        const ctx = new window.AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = track.freqHz;
        gain.gain.value = 0.025;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        audioCtxRef.current = ctx;
      } catch {}
    }

    return () => {
      window.clearInterval(id);
      stopAudio();
    };
  }, [playingId, muted]);

  const genres = ['All', 'Synthwave', 'Lo-Fi', 'Electronic', 'Ambient', 'Cinematic', 'Pop'];

  const filtered = useMemo(() => {
    return AUDIO_TRACKS.filter((t) => {
      if (genreFilter !== 'All' && t.genre !== genreFilter) return false;
      if (onlyStarred && !starredIds.includes(t.id)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.mood.toLowerCase().includes(q) ||
          t.genre.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [search, genreFilter, onlyStarred, starredIds]);

  const toggleStar = (id: string) => {
    setStarredIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Audio Library</h1>
          <p className="text-xs text-[#aaaaaa] mt-0.5">
            Free-to-use creator tracks with mood filtering, saved favorites, and live preview
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          className="px-3.5 py-2 rounded-full bg-[#181818] border border-[#2d2d2d] text-xs text-[#cccccc] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#3ea6ff]" />}
          {muted ? 'Preview muted' : 'Tone preview ON'}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#717171] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tracks, moods, or artists..."
            className="w-full min-h-[38px] pl-9 pr-3 rounded-xl bg-[#181818] border border-[#2d2d2d] text-xs text-white outline-none focus:border-[#3ea6ff]"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyStarred((p) => !p)}
          className={`px-4 min-h-[38px] rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
            onlyStarred
              ? 'bg-[#eab308]/20 border-[#eab308]/50 text-[#eab308]'
              : 'bg-[#181818] border-[#2d2d2d] text-[#cccccc]'
          }`}
        >
          <Star className={`w-3.5 h-3.5 ${onlyStarred ? 'fill-current' : ''}`} />
          Starred ({starredIds.length})
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {genres.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGenreFilter(g)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              genreFilter === g
                ? 'bg-white text-[#0f0f0f]'
                : 'bg-[#181818] border border-[#272727] text-[#cccccc] hover:text-white'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="bg-[#181818] border border-[#272727] rounded-[16px] overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[680px]">
          <thead className="border-b border-[#272727] text-[#8a8a8a] text-[11px] uppercase">
            <tr>
              <th className="p-3 w-12"></th>
              <th className="p-3">Track</th>
              <th className="p-3">Genre / Mood</th>
              <th className="p-3">Duration</th>
              <th className="p-3">License</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#242424]">
            {filtered.map((tr) => {
              const isPlaying = playingId === tr.id;
              const isStarred = starredIds.includes(tr.id);
              return (
                <tr key={tr.id} className="hover:bg-[#1f1f1f]">
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (isPlaying) {
                          setPlayingId(null);
                        } else {
                          setPlayingId(tr.id);
                          setProgress(0);
                        }
                      }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                        isPlaying
                          ? 'bg-[#3ea6ff] text-[#0f0f0f]'
                          : 'bg-[#272727] hover:bg-[#3ea6ff] hover:text-[#0f0f0f] text-white'
                      }`}
                      aria-label={isPlaying ? `Pause ${tr.title}` : `Preview ${tr.title}`}
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                    </button>
                  </td>
                  <td className="p-3">
                    <div className="font-semibold text-white flex items-center gap-2">
                      <Music2 className={`w-3.5 h-3.5 ${isPlaying ? 'text-[#2ba640]' : 'text-[#3ea6ff]'}`} />
                      {tr.title}
                    </div>
                    <div className="text-[11px] text-[#8a8a8a]">{tr.artist} • {tr.bpm} BPM</div>
                    {isPlaying && (
                      <div className="w-40 h-1 rounded-full bg-[#272727] mt-1.5 overflow-hidden">
                        <div className="h-full bg-[#3ea6ff] transition-all" style={{ width: `${progress}%` }} />
                      </div>
                    )}
                  </td>
                  <td className="p-3 text-[#cccccc]">{tr.genre} • {tr.mood}</td>
                  <td className="p-3 font-mono text-[#aaaaaa]">{tr.duration}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${tr.attributionRequired ? 'bg-[#eab308]/15 text-[#eab308]' : 'bg-[#2ba640]/15 text-[#2ba640]'}`}>
                      {tr.attributionRequired ? 'Credit required' : 'No attribution'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleStar(tr.id)}
                        className={`p-1.5 rounded-full hover:bg-[#272727] cursor-pointer ${isStarred ? 'text-[#eab308]' : 'text-[#717171]'}`}
                        title="Star track"
                      >
                        <Star className={`w-4 h-4 ${isStarred ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(`${tr.title} by ${tr.artist} — WeTube Audio Library`).catch(() => {});
                          onNotify(`Copied track info for "${tr.title}"`);
                        }}
                        className="px-2.5 py-1 rounded-full bg-[#272727] hover:bg-[#383838] text-[11px] text-white inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Credit
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* =========================================================================
   3. STUDIO SETTINGS SECTION (Persisted in localStorage)
   ========================================================================= */

interface StudioSettingsState {
  currency: string;
  defaultVisibility: 'public' | 'unlisted' | 'private';
  defaultCategory: string;
  commentsPolicy: 'allow_all' | 'hold_potentially_inappropriate' | 'hold_all';
  autoCaptionsDefault: boolean;
  emailDigest: boolean;
  channelKeywords: string;
  savedAt?: string;
}

const DEFAULT_STUDIO_SETTINGS: StudioSettingsState = {
  currency: 'USD — US Dollar ($)',
  defaultVisibility: 'public',
  defaultCategory: 'Design Systems',
  commentsPolicy: 'hold_potentially_inappropriate',
  autoCaptionsDefault: true,
  emailDigest: true,
  channelKeywords: 'wetube, design systems, react, ui engineering, tutorials'
};

export const StudioSettingsSection: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const [form, setForm] = useState<StudioSettingsState>(() => {
    try {
      const raw = localStorage.getItem(STUDIO_SETTINGS_STORAGE_KEY);
      return raw ? { ...DEFAULT_STUDIO_SETTINGS, ...(JSON.parse(raw) as Partial<StudioSettingsState>) } : DEFAULT_STUDIO_SETTINGS;
    } catch {
      return DEFAULT_STUDIO_SETTINGS;
    }
  });

  const handleSave = () => {
    const savedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const next = { ...form, savedAt };
    setForm(next);
    try {
      localStorage.setItem(STUDIO_SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
    onNotify('Studio settings saved');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#3ea6ff]" />
            Studio settings
          </h1>
          <p className="text-xs text-[#aaaaaa] mt-0.5">
            Upload defaults, moderation preferences, and display currency
            {form.savedAt ? ` • Last saved at ${form.savedAt}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="px-5 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Save settings
        </button>
      </div>

      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="font-semibold text-white">Default currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
              className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#2e2e2e] text-white outline-none"
            >
              <option className="bg-[#212121]">USD — US Dollar ($)</option>
              <option className="bg-[#212121]">INR — Indian Rupee (₹)</option>
              <option className="bg-[#212121]">EUR — Euro (€)</option>
              <option className="bg-[#212121]">GBP — British Pound (£)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-white">Default upload visibility</label>
            <select
              value={form.defaultVisibility}
              onChange={(e) => setForm((p) => ({ ...p, defaultVisibility: e.target.value as StudioSettingsState['defaultVisibility'] }))}
              className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#2e2e2e] text-white outline-none"
            >
              <option value="public" className="bg-[#212121]">Public</option>
              <option value="unlisted" className="bg-[#212121]">Unlisted</option>
              <option value="private" className="bg-[#212121]">Private</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-white">Default category</label>
            <select
              value={form.defaultCategory}
              onChange={(e) => setForm((p) => ({ ...p, defaultCategory: e.target.value }))}
              className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#2e2e2e] text-white outline-none"
            >
              {['Design Systems', 'Coding', 'Tech & AI', 'Gaming', 'Music', 'Podcasts', 'Cinematography'].map((c) => (
                <option key={c} value={c} className="bg-[#212121]">{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-white">Default comment moderation</label>
            <select
              value={form.commentsPolicy}
              onChange={(e) => setForm((p) => ({ ...p, commentsPolicy: e.target.value as StudioSettingsState['commentsPolicy'] }))}
              className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#2e2e2e] text-white outline-none"
            >
              <option value="allow_all" className="bg-[#212121]">Allow all comments</option>
              <option value="hold_potentially_inappropriate" className="bg-[#212121]">Hold potentially inappropriate comments</option>
              <option value="hold_all" className="bg-[#212121]">Hold all comments for review</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="font-semibold text-white">Channel keywords</label>
          <input
            type="text"
            value={form.channelKeywords}
            onChange={(e) => setForm((p) => ({ ...p, channelKeywords: e.target.value }))}
            className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-[#2e2e2e] text-white outline-none focus:border-[#3ea6ff]"
          />
        </div>

        <div className="pt-2 border-t border-[#272727] space-y-3">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="font-semibold text-white">Auto-generate draft subtitles</div>
              <div className="text-[11px] text-[#8a8a8a]">Prepare a draft English cue track for new uploads</div>
            </div>
            <input
              type="checkbox"
              checked={form.autoCaptionsDefault}
              onChange={(e) => setForm((p) => ({ ...p, autoCaptionsDefault: e.target.checked }))}
              className="w-4 h-4 accent-[#3ea6ff]"
            />
          </label>
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="font-semibold text-white">Weekly creator summary digest</div>
              <div className="text-[11px] text-[#8a8a8a]">Highlight top videos, retention spikes, and alerts</div>
            </div>
            <input
              type="checkbox"
              checked={form.emailDigest}
              onChange={(e) => setForm((p) => ({ ...p, emailDigest: e.target.checked }))}
              className="w-4 h-4 accent-[#3ea6ff]"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
