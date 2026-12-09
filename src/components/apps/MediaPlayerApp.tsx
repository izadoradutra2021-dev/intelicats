import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, SkipBack, SkipForward, Volume2, VolumeX, ListMusic, Radio, Music } from 'lucide-react';
import { musicEngine, STUDY_TRACKS, AmbientTrack, playRetroClick } from '../../utils/audio';

interface MediaPlayerAppProps {
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
}

export const MediaPlayerApp: React.FC<MediaPlayerAppProps> = ({ isMusicPlaying, onToggleMusic }) => {
  const [currentTrack, setCurrentTrack] = useState<AmbientTrack>(STUDY_TRACKS[0]);
  const [volume, setVolume] = useState(60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [visualizerBars, setVisualizerBars] = useState<number[]>([15, 30, 45, 60, 40, 25, 70, 50, 35, 20]);
  const [showPlaylist, setShowPlaylist] = useState(true);
  const animFrameId = useRef<number | null>(null);

  // Sync with engine
  useEffect(() => {
    const unsub = musicEngine.subscribe(() => {
      const status = musicEngine.getStatus();
      setCurrentTrack(status.currentTrack);
      setVolume(Math.round(status.volume * 100));
    });
    return unsub;
  }, []);

  // Time elapsed counter
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isMusicPlaying) {
      timer = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isMusicPlaying]);

  // Real-time Visualizer bars animation
  useEffect(() => {
    const updateVisualizer = () => {
      if (isMusicPlaying) {
        if (musicEngine.analyser) {
          const freqData = new Uint8Array(musicEngine.analyser.frequencyBinCount);
          musicEngine.analyser.getByteFrequencyData(freqData);
          // Sample 12 frequency bands
          const step = Math.floor(freqData.length / 12);
          const bars: number[] = [];
          for (let i = 0; i < 12; i++) {
            const val = freqData[i * step] || 0;
            // Normalize to 10-100%
            bars.push(Math.max(10, Math.min(100, Math.round((val / 255) * 100) + Math.random() * 8)));
          }
          setVisualizerBars(bars);
        } else {
          // Synthetic lively bars
          setVisualizerBars((prev) =>
            prev.map(() => Math.floor(Math.random() * 75) + 15)
          );
        }
      } else {
        setVisualizerBars([5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]);
      }
      animFrameId.current = requestAnimationFrame(updateVisualizer);
    };

    animFrameId.current = requestAnimationFrame(updateVisualizer);
    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [isMusicPlaying]);

  const handleTrackChange = (track: AmbientTrack) => {
    playRetroClick();
    musicEngine.setTrack(track);
    setElapsedSeconds(0);
  };

  const handlePrev = () => {
    playRetroClick();
    musicEngine.prevTrack();
    setElapsedSeconds(0);
  };

  const handleNext = () => {
    playRetroClick();
    musicEngine.nextTrack();
    setElapsedSeconds(0);
  };

  const handleStop = () => {
    playRetroClick();
    musicEngine.stop();
    setElapsedSeconds(0);
  };

  const formatSecs = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full gap-2.5 font-sans select-none">
      {/* Player Top Chassis (Vintage Winamp/Cassette Look) */}
      <div className="y2k-bevel-raised bg-gradient-to-b from-[#e3d0f7] to-[#c7a7e8] p-3 rounded-xs border border-purple-300">
        {/* LCD Display */}
        <div className="y2k-bevel-sunken bg-[#150a24] p-3 rounded-xs flex flex-col gap-1.5 shadow-inner border border-purple-900">
          {/* Top meta strip */}
          <div className="flex items-center justify-between text-[10px] font-mono text-purple-300/80 tracking-wider">
            <div className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${isMusicPlaying ? 'bg-emerald-400 animate-ping' : 'bg-rose-500'}`} />
              <span>{isMusicPlaying ? 'TOCANDO' : 'PAUSADO'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span>KBPS: 128</span>
              <span>KHZ: 44.1</span>
              <span>STEREO</span>
            </div>
          </div>

          {/* Marquee Track Title */}
          <div className="overflow-hidden whitespace-nowrap py-1">
            <div className="font-pixel text-sm text-[#e9d5ff] tracking-wide animate-pulse">
              {currentTrack.name}
            </div>
            <div className="font-sans text-[11px] text-purple-300">
              {currentTrack.artist}
            </div>
          </div>

          {/* Bottom LCD Row: Time & Equalizer Bars */}
          <div className="flex items-end justify-between pt-1 border-t border-purple-900/60">
            {/* Digital Timer */}
            <div className="font-retro text-3xl font-bold tracking-widest text-[#d8b4fe] drop-shadow-[0_0_8px_rgba(216,180,254,0.6)]">
              {formatSecs(elapsedSeconds)}
            </div>

            {/* Retro 12-Band Equalizer Visualizer */}
            <div className="flex items-end gap-1 h-8 px-2 py-0.5 bg-black/40 rounded-xs border border-purple-900/60">
              {visualizerBars.map((height, i) => (
                <div
                  key={i}
                  className="w-1.5 bg-gradient-to-t from-purple-600 via-fuchsia-400 to-amber-300 rounded-t-xs transition-all duration-75"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Playback Controls & Volume */}
        <div className="flex items-center justify-between mt-3 px-1">
          {/* Main Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrev}
              title="Faixa Anterior"
              className="w-7 h-7 y2k-button flex items-center justify-center rounded-xs"
            >
              <SkipBack size={12} />
            </button>

            <button
              onClick={() => {
                playRetroClick();
                onToggleMusic();
              }}
              title={isMusicPlaying ? 'Pausar' : 'Tocar'}
              className="px-3 h-7 y2k-button flex items-center gap-1 font-bold text-xs rounded-xs bg-purple-200"
            >
              {isMusicPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isMusicPlaying ? 'PAUSE' : 'PLAY'}</span>
            </button>

            <button
              onClick={handleStop}
              title="Parar"
              className="w-7 h-7 y2k-button flex items-center justify-center rounded-xs"
            >
              <Square size={11} />
            </button>

            <button
              onClick={handleNext}
              title="Próxima Faixa"
              className="w-7 h-7 y2k-button flex items-center justify-center rounded-xs"
            >
              <SkipForward size={12} />
            </button>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-1.5 y2k-bevel-sunken px-2 py-1 bg-purple-100/70 rounded-xs">
            <Volume2 size={13} className="text-purple-800" />
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => {
                const val = Number(e.target.value);
                setVolume(val);
                musicEngine.setVolume(val / 100);
              }}
              className="w-16 accent-purple-700 cursor-pointer h-1.5"
            />
            <span className="text-[10px] font-mono font-bold text-purple-950 w-7 text-right">
              {volume}%
            </span>
          </div>
        </div>
      </div>

      {/* Playlist Manager */}
      <div className="flex-1 flex flex-col y2k-bevel-sunken bg-white p-2 rounded-xs overflow-hidden">
        <div className="flex items-center justify-between pb-1.5 border-b border-purple-200">
          <div className="flex items-center gap-1.5 text-xs font-bold text-purple-950 font-pixel">
            <ListMusic size={13} />
            <span>PLAYLIST DE ESTUDOS</span>
          </div>
          <span className="text-[10px] text-purple-600 font-mono">
            {STUDY_TRACKS.length} faixas ativas
          </span>
        </div>

        {/* Tracks List */}
        <div className="flex-1 overflow-y-auto divide-y divide-purple-100 mt-1">
          {STUDY_TRACKS.map((track, idx) => {
            const isSelected = track.id === currentTrack.id;
            return (
              <div
                key={track.id}
                onClick={() => handleTrackChange(track)}
                className={`flex items-center justify-between p-2 rounded-xs cursor-pointer transition-colors text-xs ${
                  isSelected
                    ? 'bg-purple-600 text-white font-semibold'
                    : 'hover:bg-purple-50 text-purple-950'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span className={`text-[10px] font-mono ${isSelected ? 'text-purple-200' : 'text-purple-400'}`}>
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <div className="truncate">
                    <div className="truncate font-medium">{track.name}</div>
                    <div className={`text-[10px] ${isSelected ? 'text-purple-200' : 'text-purple-600'}`}>
                      {track.artist}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 text-[10px]">
                  {isSelected && isMusicPlaying && (
                    <span className="font-pixel text-[9px] bg-white/20 px-1 py-0.5 rounded">
                      TOCANDO
                    </span>
                  )}
                  <span className={`font-mono ${isSelected ? 'text-purple-200' : 'text-purple-500'}`}>
                    {track.type === 'binaural' ? 'BINAURAL' : track.type.toUpperCase()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
