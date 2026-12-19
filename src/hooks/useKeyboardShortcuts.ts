import { useEffect, useCallback } from 'react';

export const useKeyboardShortcuts = (handlers: {
  onTheaterMode?: () => void;
  onPlayPause?: () => void;
  onSearch?: () => void;
  onFullscreen?: () => void;
}) => {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const activeElement = document.activeElement as HTMLElement | null;
    const targetTag = activeElement?.tagName?.toUpperCase();
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(targetTag || '')) return;

    switch (e.key.toLowerCase()) {
      case 't':
        e.preventDefault();
        handlers.onTheaterMode?.();
        break;
      case 'k':
      case ' ':
        e.preventDefault();
        handlers.onPlayPause?.();
        break;
      case '/':
        e.preventDefault();
        handlers.onSearch?.();
        break;
      case 'f':
        e.preventDefault();
        handlers.onFullscreen?.();
        break;
      default:
        break;
    }
  }, [handlers]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
};
