import React, { useState } from 'react';
import { playRetroClick } from '../../utils/audio';

interface DesktopIconProps {
  id: string;
  title: string;
  icon: string | React.ReactNode;
  onOpen: () => void;
  isSelected?: boolean;
  onSelect?: () => void;
}

export const DesktopIcon: React.FC<DesktopIconProps> = ({
  title,
  icon,
  onOpen,
  isSelected = false,
  onSelect,
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    playRetroClick();
    if (onSelect) onSelect();
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    playRetroClick();
    onOpen();
  };

  return (
    <div
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      className={`group flex flex-col items-center justify-center w-24 p-2 rounded cursor-pointer transition-transform duration-75 select-none ${
        isSelected
          ? 'bg-purple-900/40 outline-1 outline-dotted outline-purple-200 backdrop-blur-[2px]'
          : 'hover:bg-purple-800/20'
      }`}
    >
      {/* Icon Graphic */}
      <div className="w-12 h-12 flex items-center justify-center text-3xl drop-shadow-[0_2px_4px_rgba(40,10,60,0.5)] transform group-hover:scale-105 transition-transform">
        {icon}
      </div>

      {/* Label with retro glow/shadow */}
      <span
        className={`mt-1 text-[11px] font-sans font-medium text-center leading-tight tracking-tight px-1 py-0.5 rounded break-words max-w-full ${
          isSelected
            ? 'bg-purple-800 text-white shadow-sm'
            : 'text-white font-semibold drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] text-shadow'
        }`}
      >
        {title}
      </span>
    </div>
  );
};
