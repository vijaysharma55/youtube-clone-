import React from 'react';
import { X, Keyboard } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUT_GROUPS = [
  {
    title: 'Playback',
    items: [
      { label: 'Toggle play/pause', keys: ['k'] },
      { label: 'Toggle play/pause (alt)', keys: ['Space'] },
      { label: 'Rewind 10 seconds', keys: ['j'] },
      { label: 'Fast forward 10 seconds', keys: ['l'] },
      { label: 'Previous video', keys: ['SHIFT', 'P'] },
      { label: 'Next video', keys: ['SHIFT', 'N'] },
    ],
  },
  {
    title: 'General',
    items: [
      { label: 'Toggle full screen', keys: ['f'] },
      { label: 'Toggle theatre mode', keys: ['t'] },
      { label: 'Toggle miniplayer', keys: ['i'] },
      { label: 'Close miniplayer or dialog', keys: ['ESC'] },
      { label: 'Mute/unmute video', keys: ['m'] },
      { label: 'Search', keys: ['/'] },
    ],
  },
  {
    title: 'Subtitles & Chapters',
    items: [
      { label: 'Toggle subtitles/closed captions', keys: ['c'] },
      { label: 'Decrease playback rate', keys: ['SHIFT', '<'] },
      { label: 'Increase playback rate', keys: ['SHIFT', '>'] },
      { label: 'Seek to specific point', keys: ['0', '–', '9'] },
    ],
  },
];

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#212121] border border-[#383838] rounded-[20px] shadow-2xl overflow-hidden text-[#f1f1f1]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#303030]">
          <div className="flex items-center gap-2.5">
            <Keyboard className="w-5 h-5 text-[#3ea6ff]" />
            <h2 id="shortcuts-modal-title" className="text-lg font-semibold text-white">
              Keyboard shortcuts
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#aaaaaa] hover:text-white hover:bg-[#333333] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Grid */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 max-h-[70vh] overflow-y-auto">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#aaaaaa] border-b border-[#303030] pb-1.5">
                {group.title}
              </h3>
              <div className="space-y-2.5">
                {group.items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-4 text-[13px]"
                  >
                    <span className="text-[#f1f1f1]">{item.label}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.keys.map((k, idx) => (
                        <React.Fragment key={`${item.label}-${idx}`}>
                          {k === '–' ? (
                            <span className="text-[#aaaaaa] text-xs">–</span>
                          ) : (
                            <kbd className="px-2 py-1 rounded-[6px] bg-[#121212] border border-[#3f3f3f] text-[11px] font-mono font-medium text-white min-w-[26px] text-center shadow-sm">
                              {k}
                            </kbd>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#303030] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#3ea6ff] hover:bg-[#65b8ff] text-[#0f0f0f] text-xs font-semibold transition-colors cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
