import React, { useRef, useEffect, useState } from 'react';
import { ArrowLeft, ShieldOff, VideoOff } from 'lucide-react';
import { Video } from '../data/mockData';

interface InteractivePlayerProps {
  video: Video;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackSpeed: number;
  onTimeUpdate: (currentTime: number, duration: number) => void;
  onEnded: () => void;
  onClick: () => void;
  aspectRatio?: '16/9' | '9/16';
  forceUnavailable?: boolean;
  onRetryExternal?: () => void;
  onBackToFeed?: () => void;
}

export const InteractivePlayer: React.FC<InteractivePlayerProps> = ({
  video,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  playbackSpeed,
  onTimeUpdate,
  onEnded,
  onClick,
  aspectRatio = '16/9',
  forceUnavailable = false,
  onBackToFeed
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const thumbnailImgRef = useRef<HTMLImageElement | null>(null);
  const [, setImageLoaded] = useState(false);

  const isAdminDisabled = video.isEnabled === false;

  const isDirectVideo = Boolean(
    video.videoUrl &&
      (video.isLocalUpload ||
        video.videoUrl.startsWith('blob:') ||
        video.videoUrl.startsWith('data:video/') ||
        /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(video.videoUrl))
  );

  // Sync play/pause for direct HTML5 video
  useEffect(() => {
    if (!isDirectVideo) return;
    const el = videoRef.current;
    if (!el) return;
    if (isPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [isDirectVideo, isPlaying, video.videoUrl]);

  // Sync volume, mute, and playback rate for direct HTML5 video
  useEffect(() => {
    if (!isDirectVideo) return;
    const el = videoRef.current;
    if (!el) return;
    el.volume = Math.max(0, Math.min(1, volume));
    el.muted = isMuted;
    el.playbackRate = playbackSpeed;
  }, [isDirectVideo, volume, isMuted, playbackSpeed]);

  // Sync manual seeks from progress bar / chapters
  useEffect(() => {
    if (!isDirectVideo) return;
    const el = videoRef.current;
    if (!el || !Number.isFinite(currentTime)) return;
    if (Math.abs(el.currentTime - currentTime) > 0.5 || (currentTime === 0 && el.currentTime > 0.25)) {
      el.currentTime = Math.max(0, Math.min(currentTime, el.duration || currentTime));
    }
  }, [isDirectVideo, currentTime]);

  // Load thumbnail image for canvas fallback (e.g. live stream preview)
  useEffect(() => {
    if (isDirectVideo || !video.thumbnail) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = video.thumbnail;
    img.onload = () => {
      thumbnailImgRef.current = img;
      setImageLoaded(true);
    };
    img.onerror = () => {
      thumbnailImgRef.current = null;
      setImageLoaded(true);
    };
  }, [video.thumbnail, isDirectVideo]);

  // Main 60fps Canvas Render Loop (Fallback for live streams without recorded file)
  useEffect(() => {
    if (isDirectVideo || (!video.isLive && !video.thumbnail)) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localCurrentTime = currentTime;
    lastTimeRef.current = performance.now();

    const render = (now: number) => {
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      if (isPlaying) {
        localCurrentTime += dt * playbackSpeed;
        if (duration > 0 && localCurrentTime >= duration) {
          localCurrentTime = duration;
          onEnded();
        } else {
          onTimeUpdate(localCurrentTime, duration);
        }
      }

      const width = canvas.width;
      const height = canvas.height;

      ctx.fillStyle = '#0f0f0f';
      ctx.fillRect(0, 0, width, height);

      if (thumbnailImgRef.current && thumbnailImgRef.current.complete) {
        try {
          ctx.save();
          const scale = 1.05 + Math.sin(localCurrentTime * 0.15) * 0.03;
          const offsetX = Math.cos(localCurrentTime * 0.1) * 15;
          const offsetY = Math.sin(localCurrentTime * 0.1) * 8;

          ctx.translate(width / 2 + offsetX, height / 2 + offsetY);
          ctx.scale(scale, scale);
          ctx.drawImage(
            thumbnailImgRef.current,
            -width / 2,
            -height / 2,
            width,
            height
          );
          ctx.restore();
        } catch {}

        const grad = ctx.createRadialGradient(
          width / 2,
          height / 2,
          width * 0.25,
          width / 2,
          height / 2,
          width * 0.75
        );
        grad.addColorStop(0, 'rgba(15, 15, 15, 0.2)');
        grad.addColorStop(1, 'rgba(15, 15, 15, 0.85)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else {
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#121212');
        grad.addColorStop(0.5, '#1e293b');
        grad.addColorStop(1, '#0f0f0f');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, playbackSpeed, duration, video, onEnded, onTimeUpdate, aspectRatio, isDirectVideo, currentTime]);

  if (isAdminDisabled) {
    return (
      <div className="relative w-full h-full bg-[#121212] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="w-14 h-14 rounded-full bg-[#e1002d]/15 text-[#ff6b6b] flex items-center justify-center">
          <ShieldOff className="w-7 h-7" />
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-white">
          Video disabled
        </h3>
        <p className="text-xs sm:text-sm text-[#aaaaaa] max-w-md">
          This uploaded video has been temporarily disabled by a WeTube administrator.
        </p>
        {onBackToFeed && (
          <button
            type="button"
            onClick={onBackToFeed}
            className="mt-2 px-5 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to WeTube feed
          </button>
        )}
      </div>
    );
  }

  // Real HTML5 Video Player for Uploaded Local Videos
  if (isDirectVideo && !forceUnavailable) {
    return (
      <div
        onClick={onClick}
        className="relative w-full h-full flex items-center justify-center bg-black cursor-pointer overflow-hidden"
      >
        <video
          ref={videoRef}
          src={video.videoUrl}
          poster={video.thumbnail}
          playsInline
          onLoadedMetadata={(e) => {
            const el = e.currentTarget;
            if (el.duration && Number.isFinite(el.duration)) {
              onTimeUpdate(el.currentTime, el.duration);
            }
          }}
          onTimeUpdate={(e) => {
            const el = e.currentTarget;
            onTimeUpdate(el.currentTime, el.duration || duration);
          }}
          onEnded={onEnded}
          className="w-full h-full object-contain bg-black"
        />
      </div>
    );
  }

  if (!video.isLive && !isDirectVideo) {
    return (
      <div className="relative w-full h-full bg-[#121212] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="w-14 h-14 rounded-full bg-[#272727] text-[#aaaaaa] flex items-center justify-center">
          <VideoOff className="w-7 h-7" />
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-white">
          Video source unavailable
        </h3>
        <p className="text-xs sm:text-sm text-[#aaaaaa] max-w-md">
          Upload a local video file to play it directly in WeTube.
        </p>
        {onBackToFeed && (
          <button
            type="button"
            onClick={onBackToFeed}
            className="mt-2 px-5 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to feed
          </button>
        )}
      </div>
    );
  }

  // Fallback Canvas player for user-created live streams
  return (
    <div 
      onClick={onClick}
      className="relative w-full h-full flex items-center justify-center bg-black cursor-pointer overflow-hidden"
    >
      <img
        src={video.thumbnail}
        alt={video.title}
        className="absolute inset-0 w-full h-full object-cover opacity-90 pointer-events-none"
        referrerPolicy="no-referrer"
      />
      <canvas
        ref={canvasRef}
        width={aspectRatio === '9/16' ? 720 : 1280}
        height={aspectRatio === '9/16' ? 1280 : 720}
        className="relative z-10 w-full h-full object-contain"
      />
    </div>
  );
};
