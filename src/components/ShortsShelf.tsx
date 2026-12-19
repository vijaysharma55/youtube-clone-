import React, { useState } from 'react';
import { Play, Sparkles, ChevronRight } from 'lucide-react';
import { Short } from '../data/mockData';

interface ShortsShelfProps {
  shorts: Short[];
  onSelectShort: (short: Short) => void;
  onViewAllShorts: () => void;
}

export const ShortsShelf: React.FC<ShortsShelfProps> = ({
  shorts,
  onSelectShort,
  onViewAllShorts
}) => {
  const [hoveredShortId, setHoveredShortId] = useState<string | null>(null);

  return (
    <div className="py-6 border-y border-[#212121] my-4">
      {/* Shelf Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2.5">
          {/* YouTube Shorts Icon */}
          <div className="w-6 h-6 rounded-lg bg-[#e1002d] flex items-center justify-center text-white shadow-sm">
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          </div>
          <h2 className="text-base font-semibold text-white tracking-tight">Shorts</h2>
        </div>

        <button
          onClick={onViewAllShorts}
          className="text-xs font-medium text-[#2d98e1] hover:text-[#58b2f2] flex items-center gap-1 transition-colors"
        >
          <span>View all</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Shorts 9:16 Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
        {shorts.slice(0, 5).map((short) => {
          const isHovered = hoveredShortId === short.id;
          return (
            <div
              key={short.id}
              onClick={() => onSelectShort(short)}
              onMouseEnter={() => setHoveredShortId(short.id)}
              onMouseLeave={() => setHoveredShortId(null)}
              className="group cursor-pointer flex flex-col"
            >
              {/* 9:16 aspect ratio box */}
              <div className="relative aspect-[9/16] w-full rounded-[16px] overflow-hidden bg-[#181818] border border-[#272727] group-hover:scale-[1.02] transition-all duration-200 shadow-md">
                {/* Static Thumbnail image */}
                <img
                  src={short.thumbnail}
                  alt={short.title}
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                    isHovered ? 'opacity-0' : 'opacity-100'
                  }`}
                  referrerPolicy="no-referrer"
                />

                {/* Inline Video Preview Snippet on Hover */}
                {isHovered && (
                  <video
                    src={short.videoUrl}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover z-10"
                  />
                )}

                {/* Scrim Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent z-20 pointer-events-none" />

                {/* Card content over scrim */}
                <div className="absolute inset-x-0 bottom-0 p-3 space-y-1 z-30 pointer-events-none">
                  <h3 className="text-xs font-medium text-white line-clamp-2 leading-tight group-hover:text-[#2d98e1] transition-colors">
                    {short.title}
                  </h3>
                  <div className="text-[11px] text-[#aaaaaa] font-normal">
                    {short.views} views
                  </div>
                </div>

                {/* Tag chip */}
                <div className="absolute top-2 left-2 z-30 pointer-events-none">
                  <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] text-white/90 font-mono">
                    {isHovered ? 'Playing...' : 'Short'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
