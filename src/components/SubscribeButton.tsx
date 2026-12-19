import React from 'react';
import { Bell } from 'lucide-react';

interface SubscribeButtonProps {
  isSubscribed: boolean;
  onClick: () => void;
}

export const SubscribeButton: React.FC<SubscribeButtonProps> = ({ isSubscribed, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-[20px] text-sm font-medium transition-all ${
        isSubscribed
          ? 'bg-[#272727] text-[#f1f1f1] hover:bg-[#383838]'
          : 'bg-white text-[#0f0f0f] hover:bg-[#e5e5e5]'
      }`}
    >
      {isSubscribed ? (
        <span className="flex items-center gap-1.5">
          <Bell className="w-4 h-4 fill-current" />
          Subscribed
        </span>
      ) : (
        'Subscribe'
      )}
    </button>
  );
};
