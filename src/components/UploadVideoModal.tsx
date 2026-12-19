import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Upload,
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  Film,
  Subtitles,
  LayoutTemplate,
  Info,
  ShieldCheck,
  Loader2,
  Globe,
  Lock,
  Link2,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  MessageSquareWarning,
  Play,
  Sparkles,
  Tv,
  ExternalLink
} from 'lucide-react';
import { CATEGORIES, Video } from '../data/mockData';
import { UserAccount, AVAILABLE_LANGUAGES } from '../types/settings';

type UploadStep = 'select' | 'details' | 'elements' | 'checks' | 'visibility' | 'published';

interface UploadVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeAccount: UserAccount;
  onPublishVideo: (video: Video) => void;
  onWatchVideo: (video: Video) => void;
  onNotify: (message: string) => void;
}

const UPLOAD_CATEGORIES = CATEGORIES.filter(
  (c) => !['All', 'Trending', 'Recently uploaded', 'Watched', 'Live'].includes(c)
);

const PLAYLIST_OPTIONS = [
  'None',
  'Watch Later',
  'Tutorials & Guides',
  'Design Showcase',
  'Favorites'
];

const END_SCREEN_TEMPLATES = [
  { id: '1v-1s', label: '1 video, 1 subscribe' },
  { id: '2v', label: '2 videos' },
  { id: 'best-1s', label: 'Best for viewer + subscribe' }
];

const formatDuration = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const formatFileSize = (bytes: number): string => {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
};

const cleanTitleFromFilename = (name: string): string => {
  return name
    .replace(/\.[^/.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
};

const extractYouTubeId = (url: string): string | null => {
  const m = url.match(/(?:v=|embed\/|youtu\.be\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
};

const createFallbackThumbnail = (title: string): string => {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const grad = ctx.createLinearGradient(0, 0, 640, 360);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.5, '#1e293b');
  grad.addColorStop(1, '#09090b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 360);

  ctx.fillStyle = '#2d98e1';
  ctx.beginPath();
  ctx.arc(320, 155, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(310, 138);
  ctx.lineTo(310, 172);
  ctx.lineTo(338, 155);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f1f1f1';
  ctx.font = 'bold 20px Roboto, Arial, sans-serif';
  ctx.textAlign = 'center';
  const snippet = (title || 'Uploaded Video').slice(0, 38);
  ctx.fillText(snippet, 320, 232);
  return canvas.toDataURL('image/jpeg', 0.85);
};

const STEP_LIST: { id: Exclude<UploadStep, 'select' | 'published'>; label: string }[] = [
  { id: 'details', label: 'Details' },
  { id: 'elements', label: 'Video elements' },
  { id: 'checks', label: 'Checks' },
  { id: 'visibility', label: 'Visibility' }
];

export const UploadVideoModal: React.FC<UploadVideoModalProps> = ({
  isOpen,
  onClose,
  activeAccount,
  onPublishVideo,
  onWatchVideo,
  onNotify
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const subtitleInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<UploadStep>('select');
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlImport, setShowUrlImport] = useState(false);
  const [importUrl, setImportUrl] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);

  // Source media info
  const [videoId, setVideoId] = useState('');
  const [videoSrc, setVideoSrc] = useState('');
  const [youtubeId, setYoutubeId] = useState<string | undefined>(undefined);
  const [isLocalFile, setIsLocalFile] = useState(false);
  const [fileName, setFileName] = useState('');
  const [fileSizeLabel, setFileSizeLabel] = useState('');
  const [resolutionLabel, setResolutionLabel] = useState('HD');
  const [durationSeconds, setDurationSeconds] = useState(0);

  // Upload & checks simulation
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingState, setProcessingState] = useState<'uploading' | 'processing' | 'checking' | 'done'>('uploading');

  // Form details
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [autoThumbnails, setAutoThumbnails] = useState<string[]>([]);
  const [customThumbnail, setCustomThumbnail] = useState<string | null>(null);
  const [selectedThumbnail, setSelectedThumbnail] = useState('');
  const [isExtractingFrames, setIsExtractingFrames] = useState(false);
  const [playlist, setPlaylist] = useState('None');
  const [madeForKids, setMadeForKids] = useState<boolean | null>(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [tags, setTags] = useState<string[]>(['youtube', 'upload']);
  const [tagInput, setTagInput] = useState('');
  const [category, setCategory] = useState(UPLOAD_CATEGORIES[0] || 'Tech & AI');
  const [language, setLanguage] = useState('English (US)');
  const [allowComments, setAllowComments] = useState(true);

  // Video elements
  const [subtitlesFile, setSubtitlesFile] = useState<string | null>(null);
  const [hasEndScreen, setHasEndScreen] = useState(false);
  const [endScreenTemplate, setEndScreenTemplate] = useState(END_SCREEN_TEMPLATES[0].id);
  const [hasCards, setHasCards] = useState(false);
  const [cardTeaser, setCardTeaser] = useState('');

  // Visibility
  const [visibilityMode, setVisibilityMode] = useState<'private' | 'unlisted' | 'public' | 'schedule'>('public');
  const [isPremiere, setIsPremiere] = useState(false);
  const [scheduleDate, setScheduleDate] = useState(() => {
    const d = new Date(Date.now() + 86400000);
    return d.toISOString().split('T')[0];
  });
  const [scheduleTime, setScheduleTime] = useState('18:00');

  // Final published video reference
  const [publishedVideo, setPublishedVideo] = useState<Video | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Reset modal state on close (note: do not revoke object URL if video was published!)
  const publishedUrlRef = useRef<string | null>(null);
  const currentBlobUrlRef = useRef<string | null>(null);

  const resetModalState = useCallback(() => {
    if (currentBlobUrlRef.current && currentBlobUrlRef.current !== publishedUrlRef.current) {
      try {
        URL.revokeObjectURL(currentBlobUrlRef.current);
      } catch {}
    }
    currentBlobUrlRef.current = null;
    publishedUrlRef.current = null;

    setStep('select');
    setIsDragging(false);
    setShowUrlImport(false);
    setImportUrl('');
    setUrlError(null);
    setVideoId('');
    setVideoSrc('');
    setYoutubeId(undefined);
    setIsLocalFile(false);
    setFileName('');
    setFileSizeLabel('');
    setResolutionLabel('HD');
    setDurationSeconds(0);
    setUploadProgress(0);
    setProcessingState('uploading');
    setTitle('');
    setDescription('');
    setAutoThumbnails([]);
    setCustomThumbnail(null);
    setSelectedThumbnail('');
    setIsExtractingFrames(false);
    setPlaylist('None');
    setMadeForKids(false);
    setShowMoreOptions(false);
    setTags(['youtube', 'upload']);
    setTagInput('');
    setCategory(UPLOAD_CATEGORIES[0] || 'Tech & AI');
    setLanguage('English (US)');
    setAllowComments(true);
    setSubtitlesFile(null);
    setHasEndScreen(false);
    setHasCards(false);
    setCardTeaser('');
    setVisibilityMode('public');
    setIsPremiere(false);
    setPublishedVideo(null);
    setCopiedLink(false);
  }, []);

  const handleClose = () => {
    resetModalState();
    onClose();
  };

  // Realistic upload / processing / checks progress timer
  useEffect(() => {
    if (!isOpen || step === 'select' || step === 'published') return;
    if (processingState === 'done') return;

    const timer = window.setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          return 100;
        }
        const jump = prev < 55 ? 9 : prev < 85 ? 6 : 5;
        return Math.min(100, prev + jump);
      });
    }, 240);

    return () => window.clearInterval(timer);
  }, [isOpen, step, processingState]);

  useEffect(() => {
    if (!isOpen || step === 'select' || step === 'published') return;
    if (uploadProgress >= 100 && processingState === 'uploading') {
      setProcessingState('processing');
    }
  }, [isOpen, step, uploadProgress, processingState]);

  useEffect(() => {
    if (!isOpen || step === 'select' || step === 'published') return;
    if (processingState === 'processing') {
      const t = window.setTimeout(() => setProcessingState('checking'), 1100);
      return () => window.clearTimeout(t);
    }
    if (processingState === 'checking') {
      const t = window.setTimeout(() => setProcessingState('done'), 1200);
      return () => window.clearTimeout(t);
    }
  }, [isOpen, step, processingState]);

  // Extract 3 real frame thumbnails + duration + resolution from an uploaded video file
  const extractFramesFromVideo = (objectUrl: string, fallbackTitle: string) => {
    setIsExtractingFrames(true);
    const probe = document.createElement('video');
    probe.src = objectUrl;
    probe.muted = true;
    probe.playsInline = true;
    probe.crossOrigin = 'anonymous';

    const captured: string[] = [];

    const finishWithFallback = () => {
      if (captured.length === 0) {
        const fb = createFallbackThumbnail(fallbackTitle);
        if (fb) {
          setAutoThumbnails([fb]);
          setSelectedThumbnail(fb);
        }
      } else {
        setAutoThumbnails([...captured]);
        setSelectedThumbnail((curr) => curr || captured[0]);
      }
      setIsExtractingFrames(false);
    };

    const timeout = window.setTimeout(finishWithFallback, 5000);

    probe.onloadedmetadata = async () => {
      const dur = Number.isFinite(probe.duration) ? probe.duration : 0;
      setDurationSeconds(dur);
      if (probe.videoWidth && probe.videoHeight) {
        if (probe.videoHeight >= 2160) setResolutionLabel('4K');
        else if (probe.videoHeight >= 1440) setResolutionLabel('1440p');
        else if (probe.videoHeight >= 1080) setResolutionLabel('1080p HD');
        else if (probe.videoHeight >= 720) setResolutionLabel('720p HD');
        else setResolutionLabel(`${probe.videoHeight}p SD`);
      }

      const canvas = document.createElement('canvas');
      const targetW = 480;
      const ratio = probe.videoWidth && probe.videoHeight ? probe.videoHeight / probe.videoWidth : 9 / 16;
      canvas.width = targetW;
      canvas.height = Math.round(targetW * ratio);
      const ctx = canvas.getContext('2d');

      const points = dur > 1 ? [dur * 0.15, dur * 0.5, dur * 0.8] : [0];

      for (const time of points) {
        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            probe.removeEventListener('seeked', onSeeked);
            try {
              if (ctx) {
                ctx.drawImage(probe, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
                if (dataUrl.length > 500) {
                  captured.push(dataUrl);
                }
              }
            } catch {}
            resolve();
          };
          probe.addEventListener('seeked', onSeeked);
          try {
            probe.currentTime = time;
          } catch {
            probe.removeEventListener('seeked', onSeeked);
            resolve();
          }
          window.setTimeout(() => {
            probe.removeEventListener('seeked', onSeeked);
            resolve();
          }, 900);
        });
      }

      window.clearTimeout(timeout);
      finishWithFallback();
      probe.src = '';
    };

    probe.onerror = () => {
      window.clearTimeout(timeout);
      finishWithFallback();
    };
  };

  const handleVideoFileSelected = (file: File) => {
    if (!file.type.startsWith('video/') && !/\.(mp4|webm|ogg|mov|m4v|mkv)$/i.test(file.name)) {
      onNotify('Please select a valid video file (MP4, WebM, MOV, OGG).');
      return;
    }

    if (currentBlobUrlRef.current) {
      try {
        URL.revokeObjectURL(currentBlobUrlRef.current);
      } catch {}
    }

    const objectUrl = URL.createObjectURL(file);
    currentBlobUrlRef.current = objectUrl;

    const cleanTitle = cleanTitleFromFilename(file.name) || 'Untitled video';
    const newId = `upload-${Date.now()}`;

    setVideoId(newId);
    setVideoSrc(objectUrl);
    setYoutubeId(undefined);
    setIsLocalFile(true);
    setFileName(file.name);
    setFileSizeLabel(formatFileSize(file.size));
    setTitle(cleanTitle);
    setUploadProgress(8);
    setProcessingState('uploading');
    setStep('details');

    const fb = createFallbackThumbnail(cleanTitle);
    setSelectedThumbnail(fb);
    extractFramesFromVideo(objectUrl, cleanTitle);
  };

  const handleImportUrl = () => {
    const trimmed = importUrl.trim();
    if (!trimmed) {
      setUrlError('Paste a valid YouTube or direct MP4/WebM URL.');
      return;
    }

    const yt = extractYouTubeId(trimmed);
    const isDirect = /^https?:\/\/.+\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(trimmed);

    if (!yt && !isDirect) {
      setUrlError('Enter a valid YouTube link or direct .mp4 / .webm video URL.');
      return;
    }

    setUrlError(null);
    const newId = `import-${Date.now()}`;
    setVideoId(newId);
    setVideoSrc(trimmed);
    setYoutubeId(yt || undefined);
    setIsLocalFile(isDirect);
    setFileName(yt ? `youtube-${yt}.mp4` : trimmed.split('/').pop()?.split('?')[0] || 'linked-video.mp4');
    setFileSizeLabel(yt ? 'YouTube Stream' : 'External Video');
    setResolutionLabel('1080p HD');
    setTitle(yt ? 'My New Imported Video' : cleanTitleFromFilename(trimmed.split('/').pop()?.split('?')[0] || 'My Video'));
    setDurationSeconds(yt ? 240 : 120);

    if (yt) {
      const thumbs = [
        `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`,
        `https://i.ytimg.com/vi/${yt}/mqdefault.jpg`,
        `https://i.ytimg.com/vi/${yt}/sddefault.jpg`
      ];
      setAutoThumbnails(thumbs);
      setSelectedThumbnail(thumbs[0]);
    } else {
      const fb = createFallbackThumbnail('External Video');
      setAutoThumbnails([fb]);
      setSelectedThumbnail(fb);
    }

    setUploadProgress(22);
    setProcessingState('uploading');
    setStep('details');
  };

  const handleCustomThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Please select an image file (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) {
        setCustomThumbnail(result);
        setSelectedThumbnail(result);
        onNotify('Custom thumbnail uploaded');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddTag = (raw?: string) => {
    const val = (raw ?? tagInput).trim().replace(/,$/, '');
    if (!val) return;
    if (tags.includes(val)) {
      setTagInput('');
      return;
    }
    if (tags.join(', ').length + val.length > 500) {
      onNotify('Tag limit reached (500 characters max).');
      return;
    }
    setTags((prev) => [...prev, val]);
    setTagInput('');
  };

  const fakeShareLink = `https://youtu.be/${(youtubeId || videoId.slice(-11)).padEnd(11, 'x')}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(fakeShareLink).catch(() => {});
    setCopiedLink(true);
    onNotify('Video link copied to clipboard');
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePublish = () => {
    if (!title.trim()) {
      setStep('details');
      onNotify('Please enter a title for your video.');
      return;
    }

    const finalVisibility: 'public' | 'unlisted' | 'private' =
      visibilityMode === 'schedule' ? 'private' : visibilityMode;

    const finalThumb = selectedThumbnail || createFallbackThumbnail(title);

    const newVideo: Video = {
      id: videoId || `upload-${Date.now()}`,
      youtubeId,
      title: title.trim(),
      description:
        description.trim() ||
        `Uploaded by ${activeAccount.name} (${activeAccount.handle}) via Wetube Studio.`,
      thumbnail: finalThumb,
      previewFrames: autoThumbnails.length > 0 ? autoThumbnails : [finalThumb],
      videoUrl: videoSrc,
      duration: formatDuration(durationSeconds || 120),
      durationSeconds: Math.round(durationSeconds || 120),
      views: 0,
      uploadedAt: visibilityMode === 'schedule' ? `Scheduled ${scheduleDate}` : 'Just now',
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
      tags: tags.length > 0 ? tags : [category.toLowerCase()],
      isLocalUpload: isLocalFile,
      visibility: finalVisibility,
      scheduledAt: visibilityMode === 'schedule' ? `${scheduleDate} ${scheduleTime}` : undefined,
      madeForKids: Boolean(madeForKids),
      playlist: playlist !== 'None' ? playlist : undefined,
      originalFileName: fileName,
      fileSizeLabel,
      allowComments,
      language,
      isPremiere: visibilityMode === 'public' && isPremiere,
      hasSubtitles: Boolean(subtitlesFile),
      hasEndScreen,
      hasCards
    };

    if (currentBlobUrlRef.current) {
      publishedUrlRef.current = currentBlobUrlRef.current;
    }

    onPublishVideo(newVideo);
    setPublishedVideo(newVideo);
    setStep('published');

    if (visibilityMode === 'schedule') {
      onNotify(`Video scheduled for ${scheduleDate} at ${scheduleTime}`);
    } else if (finalVisibility === 'public') {
      onNotify('Video published! Now live in your feed.');
    } else if (finalVisibility === 'unlisted') {
      onNotify('Video saved as Unlisted.');
    } else {
      onNotify('Video saved as Private.');
    }
  };

  const currentStepIndex = STEP_LIST.findIndex((s) => s.id === step);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-2 sm:p-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Upload videos"
    >
      <div className="w-full max-w-[960px] max-h-[92vh] bg-[#282828] border border-[#3e3e3e] rounded-[16px] shadow-[0_24px_80px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden text-[#f1f1f1]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#3e3e3e] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="text-[20px] font-semibold text-white truncate">
              {step === 'select'
                ? 'Upload videos'
                : step === 'published'
                  ? visibilityMode === 'schedule'
                    ? 'Video scheduled'
                    : 'Video published'
                  : title || 'Untitled video'}
            </h2>
            {step !== 'select' && step !== 'published' && (
              <span className="shrink-0 px-2.5 py-0.5 rounded text-[11px] font-medium bg-[#3e3e3e] text-[#cccccc]">
                {visibilityMode === 'private' ? 'Saved as private' : 'Draft saved'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onNotify('Upload feedback noted — thank you!')}
              title="Send feedback"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#aaaaaa] hover:text-white hover:bg-[#3e3e3e] transition-colors cursor-pointer"
            >
              <MessageSquareWarning className="w-4 h-4" />
            </button>
            <button
              onClick={handleClose}
              title="Close"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#aaaaaa] hover:text-white hover:bg-[#3e3e3e] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*,.mp4,.webm,.mov,.ogg,.m4v,.mkv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleVideoFileSelected(file);
            e.target.value = '';
          }}
        />
        <input
          ref={thumbInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleCustomThumbnailUpload}
        />
        <input
          ref={subtitleInputRef}
          type="file"
          accept=".vtt,.srt,.txt"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              setSubtitlesFile(file.name);
              onNotify(`Subtitles attached: ${file.name}`);
            }
            e.target.value = '';
          }}
        />

        {/* STEP 0: DROPZONE FILE SELECTOR */}
        {step === 'select' && (
          <div
            className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center overflow-y-auto"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragging(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleVideoFileSelected(file);
            }}
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`w-36 h-36 rounded-full flex items-center justify-center transition-all cursor-pointer mb-6 ${
                isDragging
                  ? 'bg-[#3ea6ff]/20 border-2 border-dashed border-[#3ea6ff] scale-105'
                  : 'bg-[#1f1f1f] hover:bg-[#242424] border border-transparent'
              }`}
              aria-label="Select video file"
            >
              <Upload
                className={`w-14 h-14 transition-transform ${
                  isDragging ? 'text-[#3ea6ff] -translate-y-1.5' : 'text-[#909090]'
                }`}
              />
            </button>

            <p className="text-[15px] font-medium text-white">
              Drag and drop video files to upload
            </p>
            <p className="text-[13px] text-[#aaaaaa] mt-1">
              Your videos will be private until you publish them.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-2.5 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-sm font-semibold transition-colors cursor-pointer"
              >
                Select files
              </button>
              <button
                type="button"
                onClick={() => setShowUrlImport((prev) => !prev)}
                className="px-4 py-2.5 rounded-full bg-[#3a3a3a] hover:bg-[#4a4a4a] text-white text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Link2 className="w-4 h-4" />
                <span>Import from URL</span>
              </button>
            </div>

            {showUrlImport && (
              <div className="mt-5 w-full max-w-md bg-[#1f1f1f] border border-[#3e3e3e] rounded-xl p-4 text-left space-y-2.5">
                <label className="text-xs font-medium text-[#cccccc]">
                  YouTube link or direct MP4 / WebM URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={importUrl}
                    onChange={(e) => {
                      setImportUrl(e.target.value);
                      setUrlError(null);
                    }}
                    placeholder="https://youtube.com/watch?v=... or .mp4"
                    className="flex-1 bg-[#121212] border border-[#3e3e3e] focus:border-[#3ea6ff] rounded-lg px-3 py-2 text-xs text-white outline-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleImportUrl();
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleImportUrl}
                    className="px-4 py-2 rounded-lg bg-[#3ea6ff] hover:bg-[#65b8ff] text-[#0f0f0f] text-xs font-semibold cursor-pointer"
                  >
                    Continue
                  </button>
                </div>
                {urlError && (
                  <p className="text-[11px] text-[#ff6b6b] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {urlError}
                  </p>
                )}
              </div>
            )}

            <p className="text-[11px] text-[#8a8a8a] max-w-lg mt-12 leading-relaxed">
              By submitting your videos to Wetube, you acknowledge that you agree to Wetube&apos;s{' '}
              <span className="text-[#3ea6ff]">Terms of Service</span> and{' '}
              <span className="text-[#3ea6ff]">Community Guidelines</span>. Please ensure you do not
              violate others&apos; copyright or privacy rights.
            </p>
          </div>
        )}

        {/* STEPS 1–4: WIZARD */}
        {step !== 'select' && step !== 'published' && (
          <>
            {/* Horizontal Stepper */}
            <div className="px-6 py-4 border-b border-[#3e3e3e] bg-[#282828] shrink-0 overflow-x-auto">
              <div className="flex items-center justify-between max-w-2xl mx-auto min-w-[460px]">
                {STEP_LIST.map((item, idx) => {
                  const isActive = item.id === step;
                  const isDone = idx < currentStepIndex;
                  return (
                    <React.Fragment key={item.id}>
                      <button
                        type="button"
                        onClick={() => setStep(item.id)}
                        className="flex flex-col items-center gap-2 group cursor-pointer"
                      >
                        <span
                          className={`text-xs font-semibold transition-colors ${
                            isActive
                              ? 'text-white'
                              : isDone
                                ? 'text-[#cccccc] group-hover:text-white'
                                : 'text-[#8a8a8a] group-hover:text-[#cccccc]'
                          }`}
                        >
                          {item.label}
                        </span>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all ${
                            isActive
                              ? 'border-white bg-white'
                              : isDone
                                ? 'border-[#3ea6ff] bg-[#3ea6ff]'
                                : 'border-[#717171] bg-transparent'
                          }`}
                        >
                          {isDone ? (
                            <Check className="w-3 h-3 text-[#0f0f0f] stroke-[3]" />
                          ) : isActive ? (
                            <span className="w-2 h-2 rounded-full bg-[#282828]" />
                          ) : null}
                        </span>
                      </button>
                      {idx < STEP_LIST.length - 1 && (
                        <div
                          className={`flex-1 h-[2px] mx-3 mt-5 transition-colors ${
                            idx < currentStepIndex ? 'bg-[#3ea6ff]' : 'bg-[#4f4f4f]'
                          }`}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column — Step Content */}
                <div className="lg:col-span-8 space-y-6">
                  {/* DETAILS */}
                  {step === 'details' && (
                    <>
                      <div className="flex items-center justify-between">
                        <h3 className="text-[22px] font-bold text-white">Details</h3>
                        <button
                          type="button"
                          onClick={() => {
                            setDescription(
                              'In this video, we walk through every step from scratch.\n\n0:00 Introduction\n0:45 Getting started\n2:30 Key highlights & demo\n4:15 Final tips & wrap up'
                            );
                            onNotify('Sample description template inserted');
                          }}
                          className="text-xs font-medium text-[#3ea6ff] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Insert chapters template
                        </button>
                      </div>

                      {/* Title */}
                      <div className="bg-[#1f1f1f] border border-[#3e3e3e] focus-within:border-[#3ea6ff] rounded-lg p-3 transition-colors">
                        <label className="text-xs text-[#aaaaaa] block mb-1">
                          Title (required)
                        </label>
                        <input
                          type="text"
                          value={title}
                          maxLength={100}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="Add a title that describes your video"
                          className="w-full bg-transparent text-sm text-white outline-none"
                        />
                        <div className="text-right text-[11px] text-[#8a8a8a] mt-1">
                          {title.length}/100
                        </div>
                      </div>

                      {/* Description */}
                      <div className="bg-[#1f1f1f] border border-[#3e3e3e] focus-within:border-[#3ea6ff] rounded-lg p-3 transition-colors">
                        <label className="text-xs text-[#aaaaaa] block mb-1">
                          Description
                        </label>
                        <textarea
                          rows={4}
                          value={description}
                          maxLength={5000}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Tell viewers about your video (add timestamps like 0:00 Intro for chapters)"
                          className="w-full bg-transparent text-sm text-white outline-none resize-none leading-relaxed"
                        />
                        <div className="text-right text-[11px] text-[#8a8a8a] mt-1">
                          {description.length}/5000
                        </div>
                      </div>

                      {/* Thumbnail */}
                      <div className="space-y-2.5">
                        <div>
                          <h4 className="text-sm font-semibold text-white">Thumbnail</h4>
                          <p className="text-xs text-[#aaaaaa] mt-0.5">
                            Select or upload a picture that shows what&apos;s in your video.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <button
                            type="button"
                            onClick={() => thumbInputRef.current?.click()}
                            className="aspect-video rounded-md border border-dashed border-[#606060] hover:border-white bg-[#1f1f1f] flex flex-col items-center justify-center gap-1.5 text-[#aaaaaa] hover:text-white transition-colors cursor-pointer"
                          >
                            <ImagePlus className="w-5 h-5" />
                            <span className="text-[11px] font-medium">Upload file</span>
                          </button>

                          {customThumbnail && (
                            <button
                              type="button"
                              onClick={() => setSelectedThumbnail(customThumbnail)}
                              className={`relative aspect-video rounded-md overflow-hidden border-2 transition-all cursor-pointer ${
                                selectedThumbnail === customThumbnail
                                  ? 'border-white ring-2 ring-[#3ea6ff]/60'
                                  : 'border-transparent opacity-80 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={customThumbnail}
                                alt="Custom thumbnail"
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-[9px] text-white font-medium">
                                Custom
                              </span>
                            </button>
                          )}

                          {autoThumbnails.map((thumb, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedThumbnail(thumb)}
                              className={`relative aspect-video rounded-md overflow-hidden border-2 transition-all cursor-pointer ${
                                selectedThumbnail === thumb
                                  ? 'border-white ring-2 ring-[#3ea6ff]/60'
                                  : 'border-transparent opacity-80 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={thumb}
                                alt={`Auto frame ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}

                          {isExtractingFrames && (
                            <div className="aspect-video rounded-md bg-[#1f1f1f] border border-[#3e3e3e] flex flex-col items-center justify-center gap-1 text-[#aaaaaa]">
                              <Loader2 className="w-4 h-4 animate-spin text-[#3ea6ff]" />
                              <span className="text-[10px]">Capturing...</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Playlists */}
                      <div className="space-y-1.5">
                        <h4 className="text-sm font-semibold text-white">Playlists</h4>
                        <p className="text-xs text-[#aaaaaa]">
                          Add your video to one or more playlists to organize your content for viewers.
                        </p>
                        <select
                          value={playlist}
                          onChange={(e) => setPlaylist(e.target.value)}
                          className="w-full sm:w-72 bg-[#1f1f1f] border border-[#3e3e3e] focus:border-[#3ea6ff] rounded-lg px-3 py-2.5 text-sm text-white outline-none cursor-pointer"
                        >
                          {PLAYLIST_OPTIONS.map((p) => (
                            <option key={p} value={p} className="bg-[#212121] text-white">
                              {p === 'None' ? 'Select a playlist' : p}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Audience */}
                      <div className="space-y-2.5">
                        <h4 className="text-sm font-semibold text-white">Audience</h4>
                        <p className="text-xs text-[#aaaaaa]">
                          Is this video made for kids? (required)
                        </p>
                        <div className="space-y-2">
                          <label className="flex items-start gap-3 p-3 rounded-lg bg-[#1f1f1f] border border-[#3e3e3e] hover:border-[#606060] cursor-pointer">
                            <input
                              type="radio"
                              name="madeForKids"
                              checked={madeForKids === true}
                              onChange={() => setMadeForKids(true)}
                              className="mt-1 accent-[#3ea6ff]"
                            />
                            <div>
                              <div className="text-sm font-medium text-white">
                                Yes, it&apos;s made for kids
                              </div>
                              <div className="text-[11px] text-[#aaaaaa]">
                                Features like personalized ads and notifications won&apos;t be available.
                              </div>
                            </div>
                          </label>

                          <label className="flex items-start gap-3 p-3 rounded-lg bg-[#1f1f1f] border border-[#3e3e3e] hover:border-[#606060] cursor-pointer">
                            <input
                              type="radio"
                              name="madeForKids"
                              checked={madeForKids === false}
                              onChange={() => setMadeForKids(false)}
                              className="mt-1 accent-[#3ea6ff]"
                            />
                            <div>
                              <div className="text-sm font-medium text-white">
                                No, it&apos;s not made for kids
                              </div>
                              <div className="text-[11px] text-[#aaaaaa]">
                                Full features including comments and notifications remain enabled.
                              </div>
                            </div>
                          </label>
                        </div>
                      </div>

                      {/* Show more toggle */}
                      <div>
                        <button
                          type="button"
                          onClick={() => setShowMoreOptions((prev) => !prev)}
                          className="px-4 py-2 rounded-full bg-[#3a3a3a] hover:bg-[#4a4a4a] text-xs font-semibold text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {showMoreOptions ? (
                            <>
                              <ChevronUp className="w-4 h-4" />
                              Show less
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-4 h-4" />
                              Show more
                            </>
                          )}
                        </button>
                      </div>

                      {showMoreOptions && (
                        <div className="space-y-5 pt-2 border-t border-[#3e3e3e]">
                          {/* Tags */}
                          <div className="space-y-1.5">
                            <h4 className="text-sm font-semibold text-white">Tags</h4>
                            <p className="text-xs text-[#aaaaaa]">
                              Press Enter or comma to add keywords that help viewers discover your video.
                            </p>
                            <div className="bg-[#1f1f1f] border border-[#3e3e3e] focus-within:border-[#3ea6ff] rounded-lg p-2.5 flex flex-wrap items-center gap-2">
                              {tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2.5 py-1 rounded-full bg-[#383838] text-xs text-white flex items-center gap-1.5"
                                >
                                  {tag}
                                  <button
                                    type="button"
                                    onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                                    className="text-[#aaaaaa] hover:text-white cursor-pointer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </span>
                              ))}
                              <input
                                type="text"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ',') {
                                    e.preventDefault();
                                    handleAddTag();
                                  }
                                }}
                                onBlur={() => handleAddTag()}
                                placeholder="Add tag..."
                                className="flex-1 min-w-[120px] bg-transparent text-xs text-white outline-none"
                              />
                            </div>
                          </div>

                          {/* Category & Language */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-xs font-semibold text-white">Category</label>
                              <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full bg-[#1f1f1f] border border-[#3e3e3e] rounded-lg px-3 py-2 text-sm text-white outline-none cursor-pointer"
                              >
                                {UPLOAD_CATEGORIES.map((c) => (
                                  <option key={c} value={c} className="bg-[#212121] text-white">
                                    {c}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs font-semibold text-white">Video language</label>
                              <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="w-full bg-[#1f1f1f] border border-[#3e3e3e] rounded-lg px-3 py-2 text-sm text-white outline-none cursor-pointer"
                              >
                                {AVAILABLE_LANGUAGES.map((lang) => (
                                  <option key={lang} value={lang} className="bg-[#212121] text-white">
                                    {lang}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* Comments */}
                          <label className="flex items-center justify-between p-3 rounded-lg bg-[#1f1f1f] border border-[#3e3e3e] cursor-pointer">
                            <div>
                              <div className="text-sm font-medium text-white">Allow comments</div>
                              <div className="text-[11px] text-[#aaaaaa]">
                                Let viewers comment on this video in the watch page.
                              </div>
                            </div>
                            <input
                              type="checkbox"
                              checked={allowComments}
                              onChange={(e) => setAllowComments(e.target.checked)}
                              className="w-4 h-4 accent-[#3ea6ff]"
                            />
                          </label>
                        </div>
                      )}
                    </>
                  )}

                  {/* VIDEO ELEMENTS */}
                  {step === 'elements' && (
                    <div className="space-y-5">
                      <div>
                        <h3 className="text-[22px] font-bold text-white">Video elements</h3>
                        <p className="text-xs text-[#aaaaaa] mt-1">
                          Use cards and an end screen to show viewers related videos, websites, and calls to action.
                        </p>
                      </div>

                      {/* Subtitles */}
                      <div className="p-4 rounded-xl bg-[#1f1f1f] border border-[#3e3e3e] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-[#2f2f2f] flex items-center justify-center shrink-0">
                            <Subtitles className="w-5 h-5 text-[#aaaaaa]" />
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-white">Add subtitles</h4>
                            <p className="text-xs text-[#aaaaaa] mt-0.5">
                              {subtitlesFile
                                ? `Attached: ${subtitlesFile}`
                                : 'Reach a broader audience by adding subtitles (.vtt or .srt).'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {subtitlesFile && (
                            <span className="text-xs text-[#2ba640] font-medium flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4" /> Added
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => subtitleInputRef.current?.click()}
                            className="px-4 py-1.5 rounded-full bg-[#3a3a3a] hover:bg-[#4a4a4a] text-xs font-semibold text-white cursor-pointer"
                          >
                            {subtitlesFile ? 'Change' : 'Add'}
                          </button>
                        </div>
                      </div>

                      {/* End Screen */}
                      <div className="p-4 rounded-xl bg-[#1f1f1f] border border-[#3e3e3e] space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-lg bg-[#2f2f2f] flex items-center justify-center shrink-0">
                              <LayoutTemplate className="w-5 h-5 text-[#aaaaaa]" />
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-white">Add an end screen</h4>
                              <p className="text-xs text-[#aaaaaa] mt-0.5">
                                Promote related content at the end of your video.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setHasEndScreen((prev) => !prev)}
                            className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer shrink-0 transition-colors ${
                              hasEndScreen
                                ? 'bg-[#2ba640]/20 text-[#2ba640] border border-[#2ba640]/40'
                                : 'bg-[#3a3a3a] hover:bg-[#4a4a4a] text-white'
                            }`}
                          >
                            {hasEndScreen ? 'Added ✓' : 'Add'}
                          </button>
                        </div>

                        {hasEndScreen && (
                          <div className="pl-13 flex flex-wrap gap-2">
                            {END_SCREEN_TEMPLATES.map((tpl) => (
                              <button
                                key={tpl.id}
                                type="button"
                                onClick={() => setEndScreenTemplate(tpl.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                                  endScreenTemplate === tpl.id
                                    ? 'border-[#3ea6ff] bg-[#3ea6ff]/15 text-[#3ea6ff]'
                                    : 'border-[#3e3e3e] bg-[#282828] text-[#cccccc]'
                                }`}
                              >
                                {tpl.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Info Cards */}
                      <div className="p-4 rounded-xl bg-[#1f1f1f] border border-[#3e3e3e] space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-lg bg-[#2f2f2f] flex items-center justify-center shrink-0">
                              <Info className="w-5 h-5 text-[#aaaaaa]" />
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-white">Add cards</h4>
                              <p className="text-xs text-[#aaaaaa] mt-0.5">
                                Promote related videos or links during playback.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setHasCards((prev) => !prev)}
                            className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer shrink-0 transition-colors ${
                              hasCards
                                ? 'bg-[#2ba640]/20 text-[#2ba640] border border-[#2ba640]/40'
                                : 'bg-[#3a3a3a] hover:bg-[#4a4a4a] text-white'
                            }`}
                          >
                            {hasCards ? 'Added ✓' : 'Add'}
                          </button>
                        </div>

                        {hasCards && (
                          <div className="pl-13">
                            <input
                              type="text"
                              value={cardTeaser}
                              onChange={(e) => setCardTeaser(e.target.value)}
                              maxLength={30}
                              placeholder="Card teaser text (e.g. Watch part 2)"
                              className="w-full sm:w-80 bg-[#121212] border border-[#3e3e3e] focus:border-[#3ea6ff] rounded-lg px-3 py-2 text-xs text-white outline-none"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* CHECKS */}
                  {step === 'checks' && (
                    <div className="space-y-5">
                      <div>
                        <h3 className="text-[22px] font-bold text-white">Checks</h3>
                        <p className="text-xs text-[#aaaaaa] mt-1">
                          We&apos;ll check your video for issues that may restrict its visibility and give you a chance to fix them before publishing.
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-[#1f1f1f] border border-[#3e3e3e] divide-y divide-[#333333]">
                        <div className="pb-4 flex items-center justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <ShieldCheck className="w-5 h-5 text-[#aaaaaa] mt-0.5 shrink-0" />
                            <div>
                              <h4 className="text-sm font-semibold text-white">Copyright</h4>
                              <p className="text-xs text-[#aaaaaa] mt-0.5">
                                {processingState === 'done'
                                  ? 'No issues found. Your video is free of copyright claims.'
                                  : 'Checking for copyrighted content...'}
                              </p>
                            </div>
                          </div>
                          {processingState === 'done' ? (
                            <CheckCircle2 className="w-5 h-5 text-[#2ba640] shrink-0" />
                          ) : (
                            <Loader2 className="w-5 h-5 text-[#3ea6ff] animate-spin shrink-0" />
                          )}
                        </div>

                        <div className="pt-4 flex items-center justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <Tv className="w-5 h-5 text-[#aaaaaa] mt-0.5 shrink-0" />
                            <div>
                              <h4 className="text-sm font-semibold text-white">Ad suitability & format</h4>
                              <p className="text-xs text-[#aaaaaa] mt-0.5">
                                {processingState === 'done'
                                  ? `Ready for playback (${resolutionLabel}) with no restrictions.`
                                  : 'Verifying stream encoding and resolution...'}
                              </p>
                            </div>
                          </div>
                          {processingState === 'done' ? (
                            <CheckCircle2 className="w-5 h-5 text-[#2ba640] shrink-0" />
                          ) : (
                            <Loader2 className="w-5 h-5 text-[#3ea6ff] animate-spin shrink-0" />
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-[#8a8a8a]">
                        Remember: These check results are simulated locally in this studio environment.
                      </p>
                    </div>
                  )}

                  {/* VISIBILITY */}
                  {step === 'visibility' && (
                    <div className="space-y-5">
                      <div>
                        <h3 className="text-[22px] font-bold text-white">Visibility</h3>
                        <p className="text-xs text-[#aaaaaa] mt-1">
                          Choose when to publish and who can see your video.
                        </p>
                      </div>

                      {/* Save or publish card */}
                      <div className="p-4 rounded-xl bg-[#1f1f1f] border border-[#3e3e3e] space-y-3">
                        <div className="text-sm font-semibold text-white">Save or publish</div>
                        <p className="text-xs text-[#aaaaaa]">
                          Make your video <strong className="text-white">public</strong>,{' '}
                          <strong className="text-white">unlisted</strong>, or{' '}
                          <strong className="text-white">private</strong>.
                        </p>

                        <div className="space-y-2.5 pt-1">
                          <label className="flex items-start gap-3 cursor-pointer p-2.5 rounded-lg hover:bg-[#2a2a2a]">
                            <input
                              type="radio"
                              name="visibility"
                              checked={visibilityMode === 'private'}
                              onChange={() => setVisibilityMode('private')}
                              className="mt-1 accent-white"
                            />
                            <div>
                              <div className="text-sm font-medium text-white flex items-center gap-1.5">
                                <Lock className="w-3.5 h-3.5 text-[#aaaaaa]" /> Private
                              </div>
                              <div className="text-xs text-[#aaaaaa]">
                                Only you and people you choose can watch your video.
                              </div>
                            </div>
                          </label>

                          <label className="flex items-start gap-3 cursor-pointer p-2.5 rounded-lg hover:bg-[#2a2a2a]">
                            <input
                              type="radio"
                              name="visibility"
                              checked={visibilityMode === 'unlisted'}
                              onChange={() => setVisibilityMode('unlisted')}
                              className="mt-1 accent-white"
                            />
                            <div>
                              <div className="text-sm font-medium text-white flex items-center gap-1.5">
                                <Link2 className="w-3.5 h-3.5 text-[#aaaaaa]" /> Unlisted
                              </div>
                              <div className="text-xs text-[#aaaaaa]">
                                Anyone with the video link can watch your video.
                              </div>
                            </div>
                          </label>

                          <label className="flex items-start gap-3 cursor-pointer p-2.5 rounded-lg hover:bg-[#2a2a2a]">
                            <input
                              type="radio"
                              name="visibility"
                              checked={visibilityMode === 'public'}
                              onChange={() => setVisibilityMode('public')}
                              className="mt-1 accent-white"
                            />
                            <div className="space-y-2">
                              <div>
                                <div className="text-sm font-medium text-white flex items-center gap-1.5">
                                  <Globe className="w-3.5 h-3.5 text-[#2ba640]" /> Public
                                </div>
                                <div className="text-xs text-[#aaaaaa]">
                                  Everyone can watch your video.
                                </div>
                              </div>
                              {visibilityMode === 'public' && (
                                <label
                                  className="inline-flex items-center gap-2 text-xs text-[#cccccc] cursor-pointer"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isPremiere}
                                    onChange={(e) => setIsPremiere(e.target.checked)}
                                    className="accent-[#3ea6ff]"
                                  />
                                  Set as instant Premiere
                                </label>
                              )}
                            </div>
                          </label>
                        </div>
                      </div>

                      {/* Schedule card */}
                      <div className="p-4 rounded-xl bg-[#1f1f1f] border border-[#3e3e3e] space-y-3">
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="visibility"
                            checked={visibilityMode === 'schedule'}
                            onChange={() => setVisibilityMode('schedule')}
                            className="mt-1 accent-white"
                          />
                          <div>
                            <div className="text-sm font-semibold text-white flex items-center gap-1.5">
                              <CalendarClock className="w-4 h-4 text-[#3ea6ff]" /> Schedule
                            </div>
                            <div className="text-xs text-[#aaaaaa]">
                              Select a date to make your video public.
                            </div>
                          </div>
                        </label>

                        {visibilityMode === 'schedule' && (
                          <div className="pl-7 flex flex-wrap gap-3 pt-1">
                            <input
                              type="date"
                              value={scheduleDate}
                              onChange={(e) => setScheduleDate(e.target.value)}
                              className="bg-[#121212] border border-[#3e3e3e] rounded-lg px-3 py-2 text-xs text-white outline-none"
                            />
                            <input
                              type="time"
                              value={scheduleTime}
                              onChange={(e) => setScheduleTime(e.target.value)}
                              className="bg-[#121212] border border-[#3e3e3e] rounded-lg px-3 py-2 text-xs text-white outline-none"
                            />
                          </div>
                        )}
                      </div>

                      {/* Before you publish box */}
                      <div className="p-4 rounded-xl bg-[#1f1f1f] border border-[#3e3e3e] space-y-1.5">
                        <div className="text-xs font-semibold text-white">
                          Before you publish, check the following:
                        </div>
                        <p className="text-xs text-[#aaaaaa]">
                          Do kids appear in this video? Are you following Community Guidelines and copyright policies?
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column — Persistent Video Preview Card */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="rounded-xl overflow-hidden bg-[#1f1f1f] border border-[#3e3e3e] lg:sticky lg:top-0">
                    <div className="aspect-video bg-black relative">
                      {youtubeId ? (
                        <iframe
                          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`}
                          title="Preview"
                          className="w-full h-full border-0"
                          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : isLocalFile && videoSrc ? (
                        <video
                          src={videoSrc}
                          poster={selectedThumbnail}
                          controls
                          playsInline
                          className="w-full h-full object-contain bg-black"
                        />
                      ) : (
                        <img
                          src={selectedThumbnail}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      )}
                      <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono text-white pointer-events-none">
                        {formatDuration(durationSeconds)}
                      </span>
                    </div>

                    <div className="p-3.5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] text-[#aaaaaa]">Video link</div>
                          <div className="text-xs text-[#3ea6ff] truncate font-medium">
                            {fakeShareLink}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyLink}
                          title="Copy video link"
                          className="p-1.5 rounded-lg hover:bg-[#333333] text-[#aaaaaa] hover:text-white shrink-0 cursor-pointer"
                        >
                          {copiedLink ? <Check className="w-4 h-4 text-[#2ba640]" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>

                      <div className="pt-2 border-t border-[#333333] space-y-1">
                        <div className="text-[11px] text-[#aaaaaa]">Filename</div>
                        <div className="text-xs text-white truncate">{fileName}</div>
                        <div className="flex items-center gap-2 text-[11px] text-[#8a8a8a] pt-0.5">
                          <span>{fileSizeLabel}</span>
                          <span>•</span>
                          <span>{resolutionLabel}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="px-6 py-3.5 border-t border-[#3e3e3e] bg-[#282828] flex flex-wrap items-center justify-between gap-3 shrink-0">
              {/* Live Upload/Processing Indicator */}
              <div className="flex items-center gap-2.5 text-xs text-[#aaaaaa]">
                <div className="flex items-center gap-1.5">
                  <Upload
                    className={`w-4 h-4 ${
                      uploadProgress >= 100 ? 'text-[#3ea6ff]' : 'text-[#aaaaaa] animate-pulse'
                    }`}
                  />
                  <span
                    className={`px-1 py-0.5 rounded text-[9px] font-bold border ${
                      processingState === 'processing' || processingState === 'checking' || processingState === 'done'
                        ? 'border-[#3ea6ff] text-[#3ea6ff]'
                        : 'border-[#666] text-[#888]'
                    }`}
                  >
                    HD
                  </span>
                  {processingState === 'done' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#2ba640]" />
                  ) : (
                    <Loader2 className="w-4 h-4 text-[#3ea6ff] animate-spin" />
                  )}
                </div>

                <span>
                  {processingState === 'uploading' && `Uploading ${uploadProgress}% ...`}
                  {processingState === 'processing' && `Processing ${resolutionLabel} ...`}
                  {processingState === 'checking' && 'Checking copyright & quality ...'}
                  {processingState === 'done' && 'Checks complete. No issues found.'}
                </span>
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center gap-2">
                {currentStepIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep(STEP_LIST[currentStepIndex - 1].id)}
                    className="px-4 py-2 rounded-full bg-[#3a3a3a] hover:bg-[#4a4a4a] text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    Back
                  </button>
                )}

                {currentStepIndex < STEP_LIST.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (step === 'details' && !title.trim()) {
                        onNotify('Please enter a title before continuing.');
                        return;
                      }
                      setStep(STEP_LIST[currentStepIndex + 1].id);
                    }}
                    className="px-5 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePublish}
                    className="px-6 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {visibilityMode === 'schedule'
                      ? 'Schedule'
                      : visibilityMode === 'public'
                        ? 'Publish'
                        : 'Save'}
                  </button>
                )}
              </div>
            </div>
          </>
        )}

        {/* PUBLISHED CONFIRMATION */}
        {step === 'published' && publishedVideo && (
          <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col items-center text-center space-y-6">
            <div className="w-12 h-12 rounded-full bg-[#2ba640]/20 text-[#2ba640] flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-white">
                {visibilityMode === 'schedule'
                  ? `Scheduled for ${scheduleDate} at ${scheduleTime}`
                  : visibilityMode === 'public'
                    ? 'Your video is live on Wetube!'
                    : visibilityMode === 'unlisted'
                      ? 'Your video is saved as Unlisted'
                      : 'Your video is saved as Private'}
              </h3>
              <p className="text-xs text-[#aaaaaa]">
                Added to your channel ({activeAccount.name}) and ready to watch.
              </p>
            </div>

            <div className="w-full max-w-md bg-[#1f1f1f] border border-[#3e3e3e] rounded-xl p-3 flex items-center gap-3 text-left">
              <div className="w-32 aspect-video rounded-md overflow-hidden bg-black relative shrink-0">
                <img
                  src={publishedVideo.thumbnail}
                  alt={publishedVideo.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/80 text-[10px] font-mono text-white">
                  {publishedVideo.duration}
                </span>
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-sm font-semibold text-white line-clamp-2">
                  {publishedVideo.title}
                </div>
                <div className="text-[11px] text-[#aaaaaa] capitalize flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5" />
                  {publishedVideo.visibility} • {publishedVideo.category}
                </div>
              </div>
            </div>

            <div className="w-full max-w-md bg-[#1f1f1f] border border-[#3e3e3e] rounded-lg px-3 py-2.5 flex items-center justify-between gap-2">
              <span className="text-xs text-[#3ea6ff] truncate">{fakeShareLink}</span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="text-xs font-semibold text-white hover:text-[#3ea6ff] flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-[#2ba640]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedLink ? 'Copied' : 'Copy link'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const v = publishedVideo;
                  resetModalState();
                  onClose();
                  onWatchVideo(v);
                }}
                className="px-6 py-2.5 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-sm font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Watch video
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-full bg-[#3a3a3a] hover:bg-[#4a4a4a] text-white text-sm font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                Back to feed
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
