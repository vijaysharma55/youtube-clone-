import React, { useRef, useEffect, useState } from 'react';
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
  aspectRatio = '16/9'
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const thumbnailImgRef = useRef<HTMLImageElement | null>(null);
  const [, setImageLoaded] = useState(false);

  // Resolve authentic YouTube Video ID
  const getYouTubeId = (v: Video): string | null => {
    if (v.youtubeId) return v.youtubeId;
    const thumbMatch = v.thumbnail?.match(/\/vi\/([a-zA-Z0-9_-]{11})\//);
    if (thumbMatch && thumbMatch[1]) return thumbMatch[1];
    const urlMatch = v.videoUrl?.match(/(?:v=|embed\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (urlMatch && urlMatch[1]) return urlMatch[1];
    return null;
  };

  const ytId = getYouTubeId(video);

  // Load thumbnail image for canvas fallback
  useEffect(() => {
    if (ytId) return;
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
  }, [video.thumbnail, ytId]);

  // Main 60fps Canvas Render Loop (Fallback)
  useEffect(() => {
    if (ytId) return;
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
  }, [isPlaying, playbackSpeed, duration, video, onEnded, onTimeUpdate, aspectRatio, ytId, currentTime]);

  // If YouTube Video ID exists, render authentic YouTube Embed Player
  if (ytId) {
    return (
      <div className="relative w-full h-full bg-black overflow-hidden flex items-center justify-center">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1&playsinline=1&loop=1&playlist=${ytId}`}
          title={video.title}
          className="w-full h-full border-0 absolute inset-0 z-10"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  // Fallback Canvas player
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
