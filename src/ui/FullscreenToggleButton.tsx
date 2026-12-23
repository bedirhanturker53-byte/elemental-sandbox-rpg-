import { useEffect, useState } from 'react';
import { soundEngine } from '../audio/SoundEngine';
import {
  isDocumentFullscreen,
  shouldShowFullscreenButton,
  toggleAppFullscreen,
} from '../core/fullscreenLogic';

interface FullscreenToggleButtonProps {
  readonly compact?: boolean;
  readonly testId?: string;
  readonly className?: string;
}

/**
 * v4.0.2 Compact Fullscreen + Landscape Orientation Lock toggle button.
 * Renders ONLY when the browser supports Fullscreen API and the app is not already
 * running inside an installed standalone/fullscreen PWA shell.
 */
export function FullscreenToggleButton({
  compact = false,
  testId = 'fullscreen-toggle-btn',
  className = '',
}: FullscreenToggleButtonProps) {
  const [visible] = useState<boolean>(() => shouldShowFullscreenButton());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => isDocumentFullscreen());

  useEffect(() => {
    if (!visible || typeof document === 'undefined') {
      return;
    }
    const syncState = () => {
      setIsFullscreen(isDocumentFullscreen());
    };
    document.addEventListener('fullscreenchange', syncState);
    document.addEventListener('webkitfullscreenchange', syncState);
    return () => {
      document.removeEventListener('fullscreenchange', syncState);
      document.removeEventListener('webkitfullscreenchange', syncState);
    };
  }, [visible]);

  if (!visible) {
    return null;
  }

  const handleClick = async () => {
    soundEngine.playSfx('ui_click', { fromUserGesture: true });
    const res = await toggleAppFullscreen();
    setIsFullscreen(res.active);
  };

  return (
    <button
      type="button"
      data-testid={testId}
      onClick={(event) => {
        event.currentTarget.blur();
        void handleClick();
      }}
      className={`cursor-pointer border font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#f2b749] ${
        isFullscreen
          ? 'border-[#f59e0b] bg-[#2c1f0a] text-[#fde68a] hover:border-[#fde68a] hover:bg-[#3d2a0d] hover:text-white'
          : 'border-[#38bdf8]/75 bg-[#0f2438] text-[#bae6fd] hover:border-[#7dd3fc] hover:bg-[#163450] hover:text-white'
      } ${compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs sm:text-sm'} ${className}`}
      title={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran ve yatay görünümü aç'}
    >
      {isFullscreen ? '✕ Tam Ekrandan Çık' : '⛶ Tam Ekran'}
    </button>
  );
}
