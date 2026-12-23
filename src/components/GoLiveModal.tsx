import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Radio,
  Video as VideoIcon,
  VideoOff,
  Mic,
  MicOff,
  Copy,
  Check,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Link2
} from 'lucide-react';
import { CATEGORIES, Video } from '../data/mockData';
import { UserAccount } from '../types/settings';

interface GoLiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeAccount: UserAccount;
  onStartLive: (video: Video) => void;
  onNotify: (message: string) => void;
}

const STREAM_CATEGORIES = CATEGORIES.filter(
  (c) => !['All', 'Trending', 'Recently uploaded', 'Watched', 'Live'].includes(c)
);

export const GoLiveModal: React.FC<GoLiveModalProps> = ({
  isOpen,
  onClose,
  activeAccount,
  onStartLive,
  onNotify
}) => {
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [camEnabled, setCamEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);
  const [camError, setCamError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(STREAM_CATEGORIES[0] || 'Tech & AI');
  const [visibility, setVisibility] = useState<'public' | 'unlisted' | 'private'>('public');
  const [showKey, setShowKey] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [streamKey] = useState('wt-live-8f2a-41c9-b07e-studio');

  const stopMedia = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopMedia();
      return;
    }

    let cancelled = false;
    const initCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCamError('Camera preview is unavailable in this browser environment.');
        return;
      }
      try {
        const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (cancelled) {
          media.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = media;
        setCamError(null);
        if (previewVideoRef.current) {
          previewVideoRef.current.srcObject = media;
        }
      } catch {
        setCamError('Camera/microphone permission not granted. You can still start a live session.');
      }
    };

    initCamera();

    return () => {
      cancelled = true;
      stopMedia();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!streamRef.current) return;
    streamRef.current.getVideoTracks().forEach((t) => {
      t.enabled = camEnabled;
    });
  }, [camEnabled]);

  useEffect(() => {
    if (!streamRef.current) return;
    streamRef.current.getAudioTracks().forEach((t) => {
      t.enabled = micEnabled;
    });
  }, [micEnabled]);

  const handleCopyKey = () => {
    navigator.clipboard?.writeText(streamKey).catch(() => {});
    setCopiedKey(true);
    onNotify('Stream key copied to clipboard');
    window.setTimeout(() => setCopiedKey(false), 1800);
  };

  const handleGoLive = () => {
    if (!title.trim()) {
      onNotify('Enter a title for your live stream.');
      return;
    }

    const liveVideo: Video = {
      id: `live-${Date.now()}`,
      title: title.trim(),
      description:
        description.trim() || `Live stream hosted by ${activeAccount.name} (${activeAccount.handle}).`,
      thumbnail:
        'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=960&auto=format&fit=crop&q=80',
      videoUrl: '',
      duration: 'LIVE',
      durationSeconds: 0,
      views: 1,
      uploadedAt: 'Live now',
      category,
      channel: {
        id: activeAccount.id,
        name: activeAccount.name,
        avatar: activeAccount.avatar,
        subscribers: activeAccount.subscribers,
        verified: true,
        handle: activeAccount.handle
      },
      likes: 0,
      dislikes: 0,
      commentsCount: 0,
      tags: ['live', category.toLowerCase()],
      isLive: true,
      visibility
    };

    stopMedia();
    onStartLive(liveVideo);
    onNotify('You are now LIVE!');
    setTitle('');
    setDescription('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-3 sm:p-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Go live"
    >
      <div className="w-full max-w-[780px] max-h-[90vh] bg-[#282828] border border-[#3e3e3e] rounded-[16px] shadow-[0_24px_80px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden text-[#f1f1f1]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#3e3e3e]">
          <div className="flex items-center gap-2.5">
            <Radio className="w-5 h-5 text-[#ff0000]" />
            <h2 className="text-[18px] font-semibold text-white">Go live</h2>
          </div>
          <button
            onClick={() => {
              stopMedia();
              onClose();
            }}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#aaaaaa] hover:text-white hover:bg-[#3e3e3e] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Camera Preview */}
          <div className="md:col-span-6 space-y-3">
            <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-[#3e3e3e] flex items-center justify-center">
              {!camError ? (
                <video
                  ref={previewVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className={`w-full h-full object-cover ${camEnabled ? '' : 'opacity-0'}`}
                />
              ) : null}

              {(camError || !camEnabled) && (
                <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center gap-2 bg-[#141414]">
                  <VideoOff className="w-9 h-9 text-[#717171]" />
                  <p className="text-xs text-[#aaaaaa]">
                    {camError || 'Camera is turned off'}
                  </p>
                </div>
              )}

              <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#e1002d] text-white text-[10px] font-bold tracking-wide">
                PREVIEW
              </span>

              <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setCamEnabled((p) => !p)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    camEnabled ? 'bg-black/70 text-white hover:bg-black/90' : 'bg-[#e1002d] text-white'
                  }`}
                  title={camEnabled ? 'Turn off camera' : 'Turn on camera'}
                >
                  {camEnabled ? <VideoIcon className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setMicEnabled((p) => !p)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    micEnabled ? 'bg-black/70 text-white hover:bg-black/90' : 'bg-[#e1002d] text-white'
                  }`}
                  title={micEnabled ? 'Mute mic' : 'Unmute mic'}
                >
                  {micEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Stream Key Box */}
            <div className="p-3 rounded-xl bg-[#1f1f1f] border border-[#3e3e3e] space-y-1.5">
              <div className="text-[11px] font-semibold text-[#aaaaaa]">Stream key (encoder)</div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-white truncate">
                  {showKey ? streamKey : '••••-••••-••••-••••-••••'}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowKey((p) => !p)}
                    className="p-1.5 rounded hover:bg-[#333333] text-[#aaaaaa] hover:text-white cursor-pointer"
                    title={showKey ? 'Hide key' : 'Show key'}
                  >
                    {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyKey}
                    className="p-1.5 rounded hover:bg-[#333333] text-[#aaaaaa] hover:text-white cursor-pointer"
                    title="Copy stream key"
                  >
                    {copiedKey ? <Check className="w-3.5 h-3.5 text-[#2ba640]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Stream Settings */}
          <div className="md:col-span-6 space-y-4">
            <div className="bg-[#1f1f1f] border border-[#3e3e3e] focus-within:border-[#3ea6ff] rounded-lg p-3">
              <label className="text-[11px] text-[#aaaaaa] block mb-1">Stream title (required)</label>
              <input
                type="text"
                value={title}
                maxLength={100}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Late night coding & UI design Q&A"
                className="w-full bg-transparent text-sm text-white outline-none"
              />
            </div>

            <div className="bg-[#1f1f1f] border border-[#3e3e3e] focus-within:border-[#3ea6ff] rounded-lg p-3">
              <label className="text-[11px] text-[#aaaaaa] block mb-1">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell viewers what your live stream is about"
                className="w-full bg-transparent text-sm text-white outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] text-[#aaaaaa]">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#1f1f1f] border border-[#3e3e3e] rounded-lg px-2.5 py-2 text-xs text-white outline-none cursor-pointer"
                >
                  {STREAM_CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-[#212121] text-white">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-[#aaaaaa]">Visibility</label>
                <div className="flex rounded-lg overflow-hidden border border-[#3e3e3e] bg-[#1f1f1f]">
                  {([
                    { id: 'public', icon: Globe, label: 'Public' },
                    { id: 'unlisted', icon: Link2, label: 'Unlisted' },
                    { id: 'private', icon: Lock, label: 'Private' }
                  ] as const).map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setVisibility(item.id)}
                        title={item.label}
                        className={`flex-1 py-2 flex items-center justify-center transition-colors cursor-pointer ${
                          visibility === item.id ? 'bg-[#3ea6ff] text-[#0f0f0f]' : 'text-[#aaaaaa] hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#3e3e3e] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              stopMedia();
              onClose();
            }}
            className="px-4 py-2 rounded-full bg-[#3a3a3a] hover:bg-[#4a4a4a] text-white text-sm font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleGoLive}
            className="px-5 py-2 rounded-full bg-[#e1002d] hover:bg-[#cc0028] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Radio className="w-4 h-4" />
            Go live
          </button>
        </div>
      </div>
    </div>
  );
};
