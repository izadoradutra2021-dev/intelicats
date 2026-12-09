import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Coffee, Brain, Sparkles, Award } from 'lucide-react';
import { PomodoroMode } from '../../types';
import { playRetroClick, playTimerCompleteFanfare } from '../../utils/audio';

interface PomodoroAppProps {
  onTimeUpdate?: (formatted: string, isRunning: boolean) => void;
}

export const PomodoroApp: React.FC<PomodoroAppProps> = ({ onTimeUpdate }) => {
  const [mode, setMode] = useState<PomodoroMode>('pomodoro');
  const [durations, setDurations] = useState({
    pomodoro: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
  });
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(3);
  const dailyGoal = 8;
  const [customMinutes, setCustomMinutes] = useState(25);
  const [autoStartBreaks, setAutoStartBreaks] = useState(true);

  // Sync timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Completed!
            playTimerCompleteFanfare();
            if (mode === 'pomodoro') {
              const newSessions = completedSessions + 1;
              setCompletedSessions(newSessions);
              // Switch to break
              const nextMode: PomodoroMode = newSessions % 4 === 0 ? 'longBreak' : 'shortBreak';
              setMode(nextMode);
              setIsRunning(autoStartBreaks);
              return durations[nextMode];
            } else {
              setMode('pomodoro');
              setIsRunning(autoStartBreaks);
              return durations.pomodoro;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, mode, completedSessions, durations, autoStartBreaks]);

  // Format time
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Notify parent taskbar
  useEffect(() => {
    if (onTimeUpdate) {
      onTimeUpdate(formattedTime, isRunning);
    }
  }, [formattedTime, isRunning, onTimeUpdate]);

  const switchMode = (newMode: PomodoroMode) => {
    playRetroClick();
    setMode(newMode);
    setIsRunning(false);
    setTimeLeft(durations[newMode]);
  };

  const toggleTimer = () => {
    playRetroClick();
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    playRetroClick();
    setIsRunning(false);
    setTimeLeft(durations[mode]);
  };

  const skipTimer = () => {
    playRetroClick();
    setIsRunning(false);
    if (mode === 'pomodoro') {
      const next = (completedSessions + 1) % 4 === 0 ? 'longBreak' : 'shortBreak';
      setMode(next);
      setTimeLeft(durations[next]);
    } else {
      setMode('pomodoro');
      setTimeLeft(durations.pomodoro);
    }
  };

  const totalTimeMinutes = completedSessions * 25;
  const hours = Math.floor(totalTimeMinutes / 60);
  const remainingMins = totalTimeMinutes % 60;

  const currentDuration = durations[mode];
  const progressPercent = Math.min(100, Math.max(0, ((currentDuration - timeLeft) / currentDuration) * 100));

  return (
    <div className="flex flex-col h-full gap-3 font-sans select-none">
      {/* Mode Selector Tabs (Vintage Y2K Tabs) */}
      <div className="flex items-center gap-1 border-b-2 border-purple-300 pb-1 pt-0.5">
        <button
          onClick={() => switchMode('pomodoro')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-t-xs transition-all ${
            mode === 'pomodoro'
              ? 'y2k-bevel-sunken bg-purple-100 text-purple-950 font-bold border-b-0 -mb-[6px] pb-2'
              : 'y2k-bevel-raised bg-purple-200 text-purple-800 hover:bg-purple-100'
          }`}
        >
          <Brain size={13} className="text-purple-700" />
          <span>Foco (25m)</span>
        </button>

        <button
          onClick={() => switchMode('shortBreak')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-t-xs transition-all ${
            mode === 'shortBreak'
              ? 'y2k-bevel-sunken bg-purple-100 text-purple-950 font-bold border-b-0 -mb-[6px] pb-2'
              : 'y2k-bevel-raised bg-purple-200 text-purple-800 hover:bg-purple-100'
          }`}
        >
          <Coffee size={13} className="text-pink-600" />
          <span>Pausa Curta (5m)</span>
        </button>

        <button
          onClick={() => switchMode('longBreak')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-t-xs transition-all ${
            mode === 'longBreak'
              ? 'y2k-bevel-sunken bg-purple-100 text-purple-950 font-bold border-b-0 -mb-[6px] pb-2'
              : 'y2k-bevel-raised bg-purple-200 text-purple-800 hover:bg-purple-100'
          }`}
        >
          <Sparkles size={13} className="text-amber-600" />
          <span>Pausa Longa (15m)</span>
        </button>
      </div>

      {/* Retro LCD Digital Display Screen */}
      <div className="relative y2k-bevel-sunken bg-[#1f112e] p-4 rounded text-center flex flex-col items-center justify-center shadow-inner overflow-hidden border-2 border-purple-950">
        {/* Subtle LCD background glow */}
        <div className="absolute inset-0 bg-radial from-purple-900/30 via-transparent to-black pointer-events-none" />

        {/* Status banner */}
        <div className="flex items-center gap-2 mb-1 z-10 text-[11px] font-pixel tracking-widest text-purple-300 uppercase">
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
          <span>
            {mode === 'pomodoro' ? 'MODO: ESTUDO INTENSO' : mode === 'shortBreak' ? 'MODO: PAUSA CURTA' : 'MODO: RECARGA TOTAL'}
          </span>
        </div>

        {/* BIG RETRO DIGITAL NUMBERS */}
        <div className="font-retro text-6xl md:text-7xl font-bold tracking-widest text-[#d8b4fe] drop-shadow-[0_0_12px_rgba(192,132,252,0.7)] z-10 my-1">
          {formattedTime}
        </div>

        {/* Progress bar */}
        <div className="w-full max-w-xs h-3 y2k-bevel-sunken bg-[#130720] rounded-xs overflow-hidden mt-2 z-10 p-0.5">
          <div
            className="h-full bg-gradient-to-r from-purple-500 via-fuchsia-400 to-purple-300 rounded-xs transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Cute Retro Tamagotchi Companion */}
        <div className="mt-3 flex items-center gap-2 z-10 px-3 py-1 bg-purple-950/80 rounded-full border border-purple-800/80">
          <span className="text-lg">
            {isRunning ? (mode === 'pomodoro' ? '🐱📖' : '🐱🧃') : '🐱💤'}
          </span>
          <span className="text-xs text-purple-200 font-pixel">
            {isRunning
              ? mode === 'pomodoro'
                ? 'Lilac Cat está focado!'
                : 'Hora de um descanso merecido!'
              : 'Aperte Iniciar para começar!'}
          </span>
        </div>
      </div>

      {/* Main Controls */}
      <div className="flex items-center justify-center gap-3 py-1">
        <button
          onClick={toggleTimer}
          className={`flex items-center gap-2 px-6 py-2.5 y2k-button text-sm font-bold tracking-wider rounded-xs shadow-md ${
            isRunning ? 'bg-amber-100 hover:bg-amber-50' : 'bg-purple-200 hover:bg-purple-100'
          }`}
        >
          {isRunning ? <Pause size={16} /> : <Play size={16} />}
          <span>{isRunning ? 'PAUSAR' : 'INICIAR'}</span>
        </button>

        <button
          onClick={resetTimer}
          title="Reiniciar Timer"
          className="flex items-center gap-1.5 px-3 py-2 y2k-button text-xs font-semibold rounded-xs"
        >
          <RotateCcw size={14} />
          <span>Reiniciar</span>
        </button>

        <button
          onClick={skipTimer}
          title="Pular para próximo bloco"
          className="flex items-center gap-1.5 px-3 py-2 y2k-button text-xs font-semibold rounded-xs"
        >
          <SkipForward size={14} />
          <span>Pular</span>
        </button>
      </div>

      {/* Daily Stats & Gamification */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="y2k-bevel-raised bg-purple-50 p-2 rounded-xs flex flex-col items-center">
          <span className="text-[10px] text-purple-700 font-pixel uppercase">Sessões Hoje</span>
          <div className="flex items-center gap-1 mt-0.5">
            <span className="text-base font-bold font-mono text-purple-950">
              {completedSessions}/{dailyGoal}
            </span>
            <span className="text-xs">🍅</span>
          </div>
          <div className="flex gap-0.5 mt-1">
            {Array.from({ length: dailyGoal }).map((_, i) => (
              <span
                key={i}
                className={`w-2 h-2 rounded-full border border-purple-400 ${
                  i < completedSessions ? 'bg-purple-600' : 'bg-purple-200'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="y2k-bevel-raised bg-purple-50 p-2 rounded-xs flex flex-col items-center">
          <span className="text-[10px] text-purple-700 font-pixel uppercase">Tempo Focado</span>
          <span className="text-base font-bold font-mono text-purple-950 mt-0.5">
            {hours}h {remainingMins}m
          </span>
          <span className="text-[10px] text-purple-600">Produtividade alta!</span>
        </div>

        <div className="y2k-bevel-raised bg-purple-50 p-2 rounded-xs flex flex-col items-center">
          <span className="text-[10px] text-purple-700 font-pixel uppercase">Meta Diária</span>
          <div className="flex items-center gap-1 mt-0.5">
            <Award size={14} className="text-amber-600" />
            <span className="text-base font-bold font-mono text-purple-950">
              {Math.round((completedSessions / dailyGoal) * 100)}%
            </span>
          </div>
          <span className="text-[10px] text-purple-600">
            {completedSessions >= dailyGoal ? 'Meta batida! 🎉' : 'Quase lá!'}
          </span>
        </div>
      </div>

      {/* Quick Interval Presets */}
      <div className="y2k-bevel-sunken bg-purple-50/70 p-2 rounded-xs flex items-center justify-between text-xs">
        <span className="text-[11px] font-bold text-purple-900 font-pixel">PRESETS:</span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              playRetroClick();
              setDurations({ pomodoro: 25 * 60, shortBreak: 5 * 60, longBreak: 15 * 60 });
              setTimeLeft(25 * 60);
              setIsRunning(false);
            }}
            className="px-2 py-0.5 y2k-button text-[11px]"
          >
            Clássico 25/5
          </button>
          <button
            onClick={() => {
              playRetroClick();
              setDurations({ pomodoro: 50 * 60, shortBreak: 10 * 60, longBreak: 20 * 60 });
              setTimeLeft(50 * 60);
              setIsRunning(false);
            }}
            className="px-2 py-0.5 y2k-button text-[11px]"
          >
            Deep Work 50/10
          </button>
          <button
            onClick={() => {
              playRetroClick();
              setDurations({ pomodoro: 15 * 60, shortBreak: 3 * 60, longBreak: 10 * 60 });
              setTimeLeft(15 * 60);
              setIsRunning(false);
            }}
            className="px-2 py-0.5 y2k-button text-[11px]"
          >
            Sprint 15/3
          </button>
        </div>
      </div>
    </div>
  );
};
