import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Music2 } from 'lucide-react';
import { GentlePianoPlayer } from '../utils/pianoAudio';

interface MusicToggleProps {
  audioUrl: string;
}

export const MusicToggle: React.FC<MusicToggleProps> = ({ audioUrl }) => {
  const playerRef = useRef<GentlePianoPlayer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    playerRef.current = new GentlePianoPlayer(audioUrl);
    return () => {
      playerRef.current?.dispose();
      playerRef.current = null;
    };
  }, [audioUrl]);

  const handleToggle = async () => {
    const player = playerRef.current;
    if (!player) return;
    if (isPlaying) {
      player.pause();
      setIsPlaying(false);
    } else {
      try {
        await player.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      <button
        type="button"
        onClick={handleToggle}
        aria-label={isPlaying ? 'Pause background piano music' : 'Play soft piano music'}
        aria-pressed={isPlaying}
        className="group flex items-center gap-2.5 rounded-full border border-[#C8A96A]/55 bg-[#FFFDF8]/92 px-4 py-2.5 text-xs font-medium tracking-wide text-[#51423F] shadow-[0_10px_28px_-10px_rgba(81,66,63,0.22)] backdrop-blur-md transition-all duration-200 hover:border-[#C98F9B] hover:bg-[#FFFBF4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66A77] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F4DDE2]/80 text-[#51423F] transition-colors group-hover:bg-[#F4DDE2]">
          {isPlaying ? (
            <Pause className="h-3 w-3" strokeWidth={2} />
          ) : (
            <Play className="h-3 w-3 translate-x-[0.5px]" strokeWidth={2} />
          )}
        </span>
        <span className="flex items-center gap-1.5">
          <Music2 className="h-3.5 w-3.5 text-[#A66A77]" strokeWidth={1.75} />
          <span>{isPlaying ? 'Pause Music' : 'Soft Piano'}</span>
        </span>
      </button>
    </div>
  );
};
