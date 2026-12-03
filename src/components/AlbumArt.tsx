import React from 'react';
import { Disc3 } from 'lucide-react';

interface AlbumArtProps {
  color: string;
  title: string;
  size?: 'sm' | 'md' | 'lg';
}

export const AlbumArt: React.FC<AlbumArtProps> = ({ color, title, size = 'md' }) => {
  const safeColor = color && /^#[0-9A-Fa-f]{3,8}$/.test(color) ? color : '#1E2942';

  const sizeClasses =
    size === 'sm'
      ? 'w-14 h-14 rounded-xl'
      : size === 'lg'
        ? 'w-56 h-56 sm:w-64 sm:h-64 rounded-3xl shadow-xl shadow-slate-900/15'
        : 'w-20 h-20 rounded-2xl';

  const iconSize = size === 'sm' ? 20 : size === 'lg' ? 56 : 26;

  return (
    <div
      className={`${sizeClasses} relative overflow-hidden shrink-0 flex items-center justify-center select-none`}
      style={{
        background: `radial-gradient(circle at 28% 25%, rgba(255,255,255,0.22), transparent 55%), linear-gradient(145deg, ${safeColor}, #0B1020)`,
      }}
      aria-label={`${title} 앨범 커버`}
    >
      {/* Subtle vinyl groove rings */}
      <div className="absolute inset-2 rounded-full border border-white/10 pointer-events-none" />
      {size === 'lg' && (
        <>
          <div className="absolute inset-7 rounded-full border border-white/10 pointer-events-none" />
          <div className="absolute inset-14 rounded-full border border-white/10 pointer-events-none" />
        </>
      )}

      {/* Subtle acoustic waveform bars */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-2 text-white/90">
        <Disc3 size={iconSize} strokeWidth={1.6} className="opacity-85" />
        {size === 'lg' && (
          <div className="flex items-end gap-1 h-4 mt-1 opacity-75" aria-hidden="true">
            <span className="w-1 h-2 bg-white rounded-full" />
            <span className="w-1 h-4 bg-white rounded-full" />
            <span className="w-1 h-3 bg-indigo-300 rounded-full" />
            <span className="w-1 h-4 bg-white rounded-full" />
            <span className="w-1 h-2 bg-white rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
};
