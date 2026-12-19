import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';

interface FilterChipsProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export const FilterChips: React.FC<FilterChipsProps> = ({
  selectedCategory,
  onSelectCategory
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftScroll, setShowLeftScroll] = useState(false);
  const [showRightScroll, setShowRightScroll] = useState(true);

  const checkScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setShowLeftScroll(scrollLeft > 10);
    setShowRightScroll(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const handleScroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = 260;
    scrollContainerRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  };

  return (
    <div className="relative sticky top-14 z-30 bg-[#0f0f0f] py-3 px-4 flex items-center border-b border-[#212121]/50">
      {/* Left scroll chevron */}
      {showLeftScroll && (
        <div className="absolute left-2 z-10 flex items-center pr-4 bg-gradient-to-r from-[#0f0f0f] via-[#0f0f0f] to-transparent">
          <button
            onClick={() => handleScroll('left')}
            aria-label="Scroll left"
            className="w-8 h-8 rounded-full bg-[#0f0f0f]/90 hover:bg-[#272727] text-white flex items-center justify-center border border-[#303030] shadow-md transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Chips Container */}
      <div
        ref={scrollContainerRef}
        onScroll={checkScroll}
        className="flex items-center gap-3 overflow-x-auto no-scrollbar scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`h-8 px-3.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                isSelected
                  ? 'bg-white text-[#0f0f0f] font-semibold shadow-sm'
                  : 'bg-[#272727] text-[#f1f1f1] hover:bg-[#383838]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Right scroll chevron */}
      {showRightScroll && (
        <div className="absolute right-2 z-10 flex items-center pl-4 bg-gradient-to-l from-[#0f0f0f] via-[#0f0f0f] to-transparent">
          <button
            onClick={() => handleScroll('right')}
            aria-label="Scroll right"
            className="w-8 h-8 rounded-full bg-[#0f0f0f]/90 hover:bg-[#272727] text-white flex items-center justify-center border border-[#303030] shadow-md transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
