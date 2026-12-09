import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Volume2, VolumeX, Tv, Monitor, Power, Clock, Info, CheckSquare } from 'lucide-react';
import { WindowId, WindowState } from '../../types';
import { playRetroClick, musicEngine, setSoundFxEnabled, isSoundFxEnabled } from '../../utils/audio';

interface TaskbarProps {
  windows: Record<WindowId, WindowState>;
  activeWindowId: WindowId | null;
  onSelectWindow: (id: WindowId) => void;
  onOpenWindow: (id: WindowId) => void;
  pomoTimeLeftFormatted: string;
  isPomoRunning: boolean;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  crtFilter: boolean;
  onToggleCrt: () => void;
  onResetDesktop: () => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  windows,
  activeWindowId,
  onSelectWindow,
  onOpenWindow,
  pomoTimeLeftFormatted,
  isPomoRunning,
  isMusicPlaying,
  onToggleMusic,
  crtFilter,
  onToggleCrt,
  onResetDesktop,
}) => {
  const [startOpen, setStartOpen] = useState(false);
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [volume, setVolume] = useState(60);
  const startRef = useRef<HTMLDivElement>(null);
  const soundMuted = !isSoundFxEnabled();

  // Clock updater
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setDateStr(
        now.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Close Start Menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (startRef.current && !startRef.current.contains(e.target as Node)) {
        setStartOpen(false);
        setShowVolumeSlider(false);
      }
    };
    if (startOpen || showVolumeSlider) {
      window.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [startOpen, showVolumeSlider]);

  const handleStartToggle = () => {
    playRetroClick();
    setStartOpen(!startOpen);
  };

  const handleVolumeChange = (newVal: number) => {
    setVolume(newVal);
    musicEngine.setVolume(newVal / 100);
  };

  const handleToggleMute = () => {
    playRetroClick();
    const next = !soundMuted;
    setSoundFxEnabled(!next);
  };

  const openApp = (id: WindowId) => {
    playRetroClick();
    onOpenWindow(id);
    setStartOpen(false);
  };

  const runningWindows = (Object.values(windows) as WindowState[]).filter((w) => w.isOpen);

  return (
    <div
      ref={startRef}
      className="fixed bottom-0 left-0 right-0 h-10 bg-[#e4d4f8] border-t-2 border-white shadow-[0_-2px_4px_rgba(40,15,65,0.15)] flex items-center justify-between px-1.5 z-[9999] select-none"
    >
      {/* Start Button & Taskbar Windows */}
      <div className="flex items-center gap-1.5 overflow-x-auto h-full py-1">
        {/* Start Button */}
        <button
          onClick={handleStartToggle}
          className={`flex items-center gap-1.5 px-2.5 h-7 y2k-button font-bold text-xs font-pixel tracking-wider shrink-0 shadow-sm ${
            startOpen ? 'y2k-bevel-pressed bg-[#caaee8]' : ''
          }`}
        >
          <span className="text-purple-600 text-sm animate-pulse">★</span>
          <span className="text-purple-950 font-bold">INICIAR</span>
        </button>

        <div className="h-5 w-[1px] bg-purple-300 mx-0.5 shrink-0" />

        {/* Running Window Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto max-w-[calc(100vw-360px)]">
          {runningWindows.map((win) => {
            const isActive = activeWindowId === win.id && !win.isMinimized;
            return (
              <button
                key={win.id}
                onClick={() => {
                  playRetroClick();
                  onSelectWindow(win.id);
                }}
                className={`flex items-center gap-1.5 px-2 h-7 min-w-[110px] max-w-[160px] text-left truncate text-xs font-sans rounded-xs transition-colors shrink-0 ${
                  isActive
                    ? 'y2k-bevel-pressed bg-[#d8bbf4] text-purple-950 font-semibold'
                    : 'y2k-bevel-raised bg-[#ebdffc] text-purple-900 hover:bg-[#f1e8fc]'
                }`}
              >
                <span className="text-xs shrink-0">{win.icon}</span>
                <span className="truncate text-[11px] font-medium">{win.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Start Menu Popup */}
      {startOpen && (
        <div className="absolute bottom-10 left-1 w-64 y2k-window-box shadow-2xl p-1 z-[10000] flex">
          {/* Vertical Side Banner */}
          <div className="w-8 bg-gradient-to-t from-[#4a1577] via-[#7534ab] to-[#a861df] flex flex-col justify-end items-center pb-3 text-white font-pixel text-xs tracking-widest writing-vertical-lr select-none shadow-inner">
            <span className="transform -rotate-180 font-bold text-[11px] tracking-wider text-purple-200">
              LilacOS 2000
            </span>
          </div>

          {/* Menu Items */}
          <div className="flex-1 flex flex-col p-1 gap-0.5 text-xs text-purple-950 font-sans">
            <div className="px-2 py-1 text-[10px] font-bold text-purple-600 uppercase tracking-wider font-pixel border-b border-purple-200">
              Estudos & Foco
            </div>

            <button
              onClick={() => openApp('pomo')}
              className="flex items-center gap-2.5 px-2 py-1.5 hover:bg-purple-600 hover:text-white rounded-xs text-left group"
            >
              <span className="text-base">⏱️</span>
              <div>
                <div className="font-semibold text-xs">PomoTime 2000</div>
                <div className="text-[10px] text-purple-700 group-hover:text-purple-200">
                  Timer Pomodoro & Sessões
                </div>
              </div>
            </button>

            <button
              onClick={() => openApp('player')}
              className="flex items-center gap-2.5 px-2 py-1.5 hover:bg-purple-600 hover:text-white rounded-xs text-left group"
            >
              <span className="text-base">🎵</span>
              <div>
                <div className="font-semibold text-xs">WinStudy Lo-Fi Player</div>
                <div className="text-[10px] text-purple-700 group-hover:text-purple-200">
                  Beats Lo-Fi & Equalizador
                </div>
              </div>
            </button>

            <button
              onClick={() => openApp('notes')}
              className="flex items-center gap-2.5 px-2 py-1.5 hover:bg-purple-600 hover:text-white rounded-xs text-left group"
            >
              <span className="text-base">📝</span>
              <div>
                <div className="font-semibold text-xs">LilacNotes 98</div>
                <div className="text-[10px] text-purple-700 group-hover:text-purple-200">
                  Anotações & Resumos Markdown
                </div>
              </div>
            </button>

            <button
              onClick={() => openApp('flashcards')}
              className="flex items-center gap-2.5 px-2 py-1.5 hover:bg-purple-600 hover:text-white rounded-xs text-left group"
            >
              <span className="text-base">🃏</span>
              <div>
                <div className="font-semibold text-xs">FlashDeck Y2K</div>
                <div className="text-[10px] text-purple-700 group-hover:text-purple-200">
                  Memorização Espaçada
                </div>
              </div>
            </button>

            <button
              onClick={() => openApp('tasks')}
              className="flex items-center gap-2.5 px-2 py-1.5 hover:bg-purple-600 hover:text-white rounded-xs text-left group"
            >
              <span className="text-base">✅</span>
              <div>
                <div className="font-semibold text-xs">TaskMaster 2000</div>
                <div className="text-[10px] text-purple-700 group-hover:text-purple-200">
                  Metas, Checklist & Hábitos
                </div>
              </div>
            </button>

            <button
              onClick={() => openApp('calendar')}
              className="flex items-center gap-2.5 px-2 py-1.5 hover:bg-purple-600 hover:text-white rounded-xs text-left group"
            >
              <span className="text-base">📅</span>
              <div>
                <div className="font-semibold text-xs">CyberPlanner & Provas</div>
                <div className="text-[10px] text-purple-700 group-hover:text-purple-200">
                  Contagem regressiva de exames
                </div>
              </div>
            </button>

            <button
              onClick={() => openApp('ambient')}
              className="flex items-center gap-2.5 px-2 py-1.5 hover:bg-purple-600 hover:text-white rounded-xs text-left group"
            >
              <span className="text-base">🌧️</span>
              <div>
                <div className="font-semibold text-xs">SoundScape 98</div>
                <div className="text-[10px] text-purple-700 group-hover:text-purple-200">
                  Mixer de Chuva, Café & Ruído
                </div>
              </div>
            </button>

            <div className="h-[1px] bg-purple-200 my-1" />

            <button
              onClick={() => openApp('settings')}
              className="flex items-center gap-2.5 px-2 py-1.5 hover:bg-purple-600 hover:text-white rounded-xs text-left group"
            >
              <span className="text-base">⚙️</span>
              <div>
                <div className="font-semibold text-xs">Painel de Controle</div>
                <div className="text-[10px] text-purple-700 group-hover:text-purple-200">
                  Papéis de parede & Estilos Y2K
                </div>
              </div>
            </button>

            <button
              onClick={() => openApp('assistant')}
              className="flex items-center gap-2.5 px-2 py-1.5 hover:bg-purple-600 hover:text-white rounded-xs text-left group"
            >
              <span className="text-base">👾</span>
              <div>
                <div className="font-semibold text-xs">Lilac Assistant</div>
                <div className="text-[10px] text-purple-700 group-hover:text-purple-200">
                  Dicas de estudo & Técnicas
                </div>
              </div>
            </button>

            <button
              onClick={() => {
                playRetroClick();
                onResetDesktop();
                setStartOpen(false);
              }}
              className="flex items-center gap-2 px-2 py-1 text-purple-800 hover:bg-purple-200 rounded-xs text-[11px] mt-1"
            >
              <Power size={12} />
              <span>Organizar Janelas</span>
            </button>
          </div>
        </div>
      )}

      {/* System Tray (Clock, Sound, CRT, Quick Status) */}
      <div className="flex items-center gap-1.5 y2k-bevel-sunken px-2 h-7 bg-[#f2eafc] text-purple-950 shrink-0">
        {/* Quick Pomodoro Pill */}
        <button
          onClick={() => {
            playRetroClick();
            onOpenWindow('pomo');
          }}
          title="Clique para abrir Pomodoro"
          className="flex items-center gap-1 text-[11px] font-mono font-bold text-purple-800 hover:text-purple-950 px-1 py-0.5 rounded"
        >
          <span className="text-xs">🍅</span>
          <span className={isPomoRunning ? 'animate-pulse text-purple-900 font-extrabold' : 'text-purple-700'}>
            {pomoTimeLeftFormatted}
          </span>
        </button>

        <div className="h-4 w-[1px] bg-purple-300" />

        {/* Quick Music Play/Pause */}
        <button
          onClick={() => {
            playRetroClick();
            onToggleMusic();
          }}
          title={isMusicPlaying ? 'Pausar Lo-Fi' : 'Tocar Lo-Fi'}
          className={`flex items-center gap-0.5 px-1 py-0.5 rounded text-xs transition-colors ${
            isMusicPlaying ? 'text-purple-800 font-bold' : 'text-purple-400 hover:text-purple-700'
          }`}
        >
          <span>🎵</span>
          <span className="text-[10px] font-mono">{isMusicPlaying ? 'ON' : 'OFF'}</span>
        </button>

        <div className="h-4 w-[1px] bg-purple-300" />

        {/* CRT Scanline Toggle */}
        <button
          onClick={() => {
            playRetroClick();
            onToggleCrt();
          }}
          title={`Efeito CRT Monitor: ${crtFilter ? 'Ativo' : 'Desativado'}`}
          className={`p-1 rounded text-purple-800 hover:bg-purple-200 ${
            crtFilter ? 'bg-purple-300 text-purple-950' : ''
          }`}
        >
          <Tv size={13} />
        </button>

        {/* Sound Volume Popover */}
        <div className="relative">
          <button
            onClick={() => {
              playRetroClick();
              setShowVolumeSlider(!showVolumeSlider);
            }}
            title="Volume do Som"
            className="p-1 rounded text-purple-800 hover:bg-purple-200"
          >
            {soundMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>

          {showVolumeSlider && (
            <div className="absolute bottom-9 right-0 w-36 y2k-bevel-raised bg-[#ebdffc] p-2 shadow-xl z-50 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-purple-950 font-mono">
                <span>Volume</span>
                <span>{volume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-full accent-purple-700 cursor-pointer"
              />
              <button
                onClick={handleToggleMute}
                className="w-full text-[10px] py-1 y2k-button font-sans"
              >
                {soundMuted ? 'Ativar Efeitos' : 'Mudo'}
              </button>
            </div>
          )}
        </div>

        <div className="h-4 w-[1px] bg-purple-300" />

        {/* Live Digital Clock */}
        <div
          title={dateStr}
          className="flex items-center gap-1 text-[11px] font-mono font-bold text-purple-950 tracking-wider pl-1"
        >
          <Clock size={11} className="text-purple-600" />
          <span>{timeStr || '12:00:00'}</span>
        </div>
      </div>
    </div>
  );
};
