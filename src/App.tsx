/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { WindowId, WindowState, OsSettings, NoteItem, DeckItem, TaskItem, ExamEvent } from './types';
import { INITIAL_NOTES, INITIAL_DECKS, INITIAL_TASKS, INITIAL_EXAMS } from './data/initialData';
import { WindowFrame } from './components/desktop/WindowFrame';
import { Taskbar } from './components/desktop/Taskbar';
import { DesktopIcon } from './components/desktop/DesktopIcon';
import { PomodoroApp } from './components/apps/PomodoroApp';
import { MediaPlayerApp } from './components/apps/MediaPlayerApp';
import { NotesApp } from './components/apps/NotesApp';
import { FlashcardsApp } from './components/apps/FlashcardsApp';
import { TasksApp } from './components/apps/TasksApp';
import { CalendarApp } from './components/apps/CalendarApp';
import { AmbientSoundApp } from './components/apps/AmbientSoundApp';
import { SettingsApp } from './components/apps/SettingsApp';
import { AssistantApp } from './components/apps/AssistantApp';
import { playRetroClick, playRetroChime, musicEngine, setSoundFxEnabled } from './utils/audio';

// Generated Wallpapers
import wallpaperClouds from '/src/assets/images/lilac_y2k_desktop_clouds_1792938277147.jpg';
import wallpaperDesk from '/src/assets/images/retro_y2k_study_desk_1792938277731.jpg';

const INITIAL_WINDOWS: Record<WindowId, WindowState> = {
  pomo: {
    id: 'pomo',
    title: 'PomoTime 2000 - Cronômetro de Estudos',
    icon: '⏱️',
    isOpen: true,
    isMinimized: false,
    isMaximized: false,
    zIndex: 10,
    x: 48,
    y: 40,
    width: 480,
    height: 490,
  },
  player: {
    id: 'player',
    title: 'WinStudy Lo-Fi Audio Player v1.2',
    icon: '🎵',
    isOpen: true,
    isMinimized: false,
    isMaximized: false,
    zIndex: 11,
    x: 550,
    y: 40,
    width: 460,
    height: 470,
  },
  notes: {
    id: 'notes',
    title: 'LilacNotes 98 - Resumos e Anotações',
    icon: '📝',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 12,
    x: 120,
    y: 60,
    width: 720,
    height: 520,
  },
  flashcards: {
    id: 'flashcards',
    title: 'FlashDeck Y2K - Repetição Espaçada',
    icon: '🃏',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 13,
    x: 180,
    y: 70,
    width: 580,
    height: 500,
  },
  tasks: {
    id: 'tasks',
    title: 'TaskMaster 2000 - Metas e Hábitos',
    icon: '✅',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 14,
    x: 200,
    y: 80,
    width: 560,
    height: 480,
  },
  calendar: {
    id: 'calendar',
    title: 'CyberPlanner - Contagem Regressiva de Exames',
    icon: '📅',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 15,
    x: 220,
    y: 90,
    width: 680,
    height: 490,
  },
  ambient: {
    id: 'ambient',
    title: 'SoundScape 98 - Mesa de Sons',
    icon: '🌧️',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 16,
    x: 240,
    y: 100,
    width: 520,
    height: 440,
  },
  settings: {
    id: 'settings',
    title: 'Painel de Controle - Preferências LilacOS',
    icon: '⚙️',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 17,
    x: 260,
    y: 110,
    width: 500,
    height: 490,
  },
  assistant: {
    id: 'assistant',
    title: 'Lilac Study Buddy - Assistente de Foco',
    icon: '👾',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 18,
    x: 280,
    y: 90,
    width: 520,
    height: 480,
  },
  about: {
    id: 'about',
    title: 'Sobre o LilacOS 2000',
    icon: '🌸',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 19,
    x: 320,
    y: 140,
    width: 420,
    height: 320,
  },
};

export default function App() {
  const [windows, setWindows] = useState<Record<WindowId, WindowState>>(() => {
    const saved = localStorage.getItem('lilacos_windows');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return INITIAL_WINDOWS;
  });

  const [activeWindowId, setActiveWindowId] = useState<WindowId | null>('pomo');
  const [highestZIndex, setHighestZIndex] = useState(25);
  const [selectedDesktopIcon, setSelectedDesktopIcon] = useState<string | null>(null);

  // Settings
  const [settings, setSettings] = useState<OsSettings>(() => {
    const saved = localStorage.getItem('lilacos_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return {
      wallpaper: 'clouds',
      crtFilter: false,
      soundFx: true,
      language: 'pt',
      accentTheme: 'lilac',
    };
  });

  // Study Data Persistence
  const [notes, setNotes] = useState<NoteItem[]>(() => {
    const saved = localStorage.getItem('lilacos_notes');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return INITIAL_NOTES;
  });

  const [decks, setDecks] = useState<DeckItem[]>(() => {
    const saved = localStorage.getItem('lilacos_decks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return INITIAL_DECKS;
  });

  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    const saved = localStorage.getItem('lilacos_tasks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return INITIAL_TASKS;
  });

  const [exams, setExams] = useState<ExamEvent[]>(() => {
    const saved = localStorage.getItem('lilacos_exams');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return INITIAL_EXAMS;
  });

  // Live statuses for taskbar
  const [pomoFormatted, setPomoFormatted] = useState('25:00');
  const [isPomoRunning, setIsPomoRunning] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  // Sync music engine state
  useEffect(() => {
    const unsub = musicEngine.subscribe(() => {
      setIsMusicPlaying(musicEngine.getStatus().isPlaying);
    });
    return unsub;
  }, []);

  // Save state to localStorage
  useEffect(() => {
    localStorage.setItem('lilacos_windows', JSON.stringify(windows));
  }, [windows]);

  useEffect(() => {
    localStorage.setItem('lilacos_settings', JSON.stringify(settings));
    setSoundFxEnabled(settings.soundFx);
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('lilacos_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('lilacos_decks', JSON.stringify(decks));
  }, [decks]);

  useEffect(() => {
    localStorage.setItem('lilacos_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('lilacos_exams', JSON.stringify(exams));
  }, [exams]);

  // Window Focus & Bring to Front
  const focusWindow = useCallback((id: WindowId) => {
    setHighestZIndex((prev) => {
      const nextZ = prev + 1;
      setWindows((curr) => {
        const win = curr[id];
        if (!win) return curr;
        return {
          ...curr,
          [id]: {
            ...win,
            isMinimized: false,
            zIndex: nextZ,
          },
        };
      });
      return nextZ;
    });
    setActiveWindowId(id);
  }, []);

  const openWindow = (id: WindowId) => {
    playRetroChime();
    setHighestZIndex((prev) => {
      const nextZ = prev + 1;
      setWindows((curr) => ({
        ...curr,
        [id]: {
          ...curr[id],
          isOpen: true,
          isMinimized: false,
          zIndex: nextZ,
        },
      }));
      return nextZ;
    });
    setActiveWindowId(id);
  };

  const closeWindow = (id: WindowId) => {
    setWindows((curr) => ({
      ...curr,
      [id]: {
        ...curr[id],
        isOpen: false,
      },
    }));
    if (activeWindowId === id) {
      setActiveWindowId(null);
    }
  };

  const minimizeWindow = (id: WindowId) => {
    setWindows((curr) => ({
      ...curr,
      [id]: {
        ...curr[id],
        isMinimized: true,
      },
    }));
    if (activeWindowId === id) {
      setActiveWindowId(null);
    }
  };

  const toggleMaximizeWindow = (id: WindowId) => {
    setWindows((curr) => ({
      ...curr,
      [id]: {
        ...curr[id],
        isMaximized: !curr[id].isMaximized,
      },
    }));
  };

  const updateWindowPosition = (id: WindowId, x: number, y: number) => {
    setWindows((curr) => ({
      ...curr,
      [id]: {
        ...curr[id],
        x,
        y,
      },
    }));
  };

  const handleSelectWindowFromTaskbar = (id: WindowId) => {
    const win = windows[id];
    if (!win) return;
    if (win.isMinimized) {
      focusWindow(id);
    } else if (activeWindowId === id) {
      minimizeWindow(id);
    } else {
      focusWindow(id);
    }
  };

  const resetDesktopLayout = () => {
    playRetroClick();
    setWindows(INITIAL_WINDOWS);
    setActiveWindowId('pomo');
  };

  const toggleMusic = () => {
    musicEngine.togglePlay();
  };

  // Determine wallpaper style
  const getWallpaperBackground = () => {
    if (settings.wallpaper === 'clouds') {
      return {
        backgroundImage: `url(${wallpaperClouds})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      };
    }
    if (settings.wallpaper === 'desk') {
      return {
        backgroundImage: `url(${wallpaperDesk})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      };
    }
    if (settings.wallpaper === 'grid') {
      return {
        backgroundColor: '#bfa8e6',
        backgroundImage: 'radial-gradient(#9369d6 1.5px, transparent 1.5px)',
        backgroundSize: '24px 24px',
      };
    }
    return {
      background: 'linear-gradient(135deg, #d8bbf7 0%, #ba98ea 50%, #9974da 100%)',
    };
  };

  return (
    <div
      onClick={() => setSelectedDesktopIcon(null)}
      style={getWallpaperBackground()}
      className="relative w-screen h-screen overflow-hidden select-none font-sans"
    >
      {/* CRT Scanline Filter Overlay */}
      {settings.crtFilter && (
        <div className="fixed inset-0 crt-scanlines z-[99999] pointer-events-none" />
      )}

      {/* Floating Retro Sticky Note on Desktop */}
      <div className="absolute top-4 right-6 w-52 y2k-bevel-raised bg-[#fff9d9] p-3 rounded-xs shadow-xl rotate-1 z-0 border border-amber-300 hidden md:block">
        <div className="font-pixel text-[10px] text-amber-800 font-bold pb-1 border-b border-amber-200 flex items-center justify-between">
          <span>📌 METAS DO DIA</span>
          <span>Y2K</span>
        </div>
        <ul className="text-[11px] font-sans text-amber-950 mt-1.5 space-y-1">
          <li className="flex items-center gap-1.5">
            <span className="text-purple-600 font-bold">✓</span> Revisar 15 flashcards
          </li>
          <li className="flex items-center gap-1.5">
            <span className="text-purple-600 font-bold">✓</span> Completar 4 Pomodoros
          </li>
          <li className="flex items-center gap-1.5">
            <span className="text-purple-600 font-bold">●</span> Ler resumo de Biologia
          </li>
        </ul>
        <div className="text-[9px] font-pixel text-amber-600 text-right mt-2">
          "Foco no processo! ✨"
        </div>
      </div>

      {/* Desktop Shortcut Icons Grid */}
      <div className="absolute top-4 left-4 grid grid-flow-col grid-rows-6 gap-3 z-0">
        <DesktopIcon
          id="pomo"
          title="PomoTime.exe"
          icon="⏱️"
          isSelected={selectedDesktopIcon === 'pomo'}
          onSelect={() => setSelectedDesktopIcon('pomo')}
          onOpen={() => openWindow('pomo')}
        />

        <DesktopIcon
          id="player"
          title="WinStudy.exe"
          icon="🎵"
          isSelected={selectedDesktopIcon === 'player'}
          onSelect={() => setSelectedDesktopIcon('player')}
          onOpen={() => openWindow('player')}
        />

        <DesktopIcon
          id="notes"
          title="LilacNotes.txt"
          icon="📝"
          isSelected={selectedDesktopIcon === 'notes'}
          onSelect={() => setSelectedDesktopIcon('notes')}
          onOpen={() => openWindow('notes')}
        />

        <DesktopIcon
          id="flashcards"
          title="FlashDeck.app"
          icon="🃏"
          isSelected={selectedDesktopIcon === 'flashcards'}
          onSelect={() => setSelectedDesktopIcon('flashcards')}
          onOpen={() => openWindow('flashcards')}
        />

        <DesktopIcon
          id="tasks"
          title="TaskMaster.exe"
          icon="✅"
          isSelected={selectedDesktopIcon === 'tasks'}
          onSelect={() => setSelectedDesktopIcon('tasks')}
          onOpen={() => openWindow('tasks')}
        />

        <DesktopIcon
          id="calendar"
          title="CyberCal.exe"
          icon="📅"
          isSelected={selectedDesktopIcon === 'calendar'}
          onSelect={() => setSelectedDesktopIcon('calendar')}
          onOpen={() => openWindow('calendar')}
        />

        <DesktopIcon
          id="ambient"
          title="SoundScape.wav"
          icon="🌧️"
          isSelected={selectedDesktopIcon === 'ambient'}
          onSelect={() => setSelectedDesktopIcon('ambient')}
          onOpen={() => openWindow('ambient')}
        />

        <DesktopIcon
          id="settings"
          title="Configurações.cpl"
          icon="⚙️"
          isSelected={selectedDesktopIcon === 'settings'}
          onSelect={() => setSelectedDesktopIcon('settings')}
          onOpen={() => openWindow('settings')}
        />

        <DesktopIcon
          id="assistant"
          title="LilacBuddy.exe"
          icon="👾"
          isSelected={selectedDesktopIcon === 'assistant'}
          onSelect={() => setSelectedDesktopIcon('assistant')}
          onOpen={() => openWindow('assistant')}
        />
      </div>

      {/* WINDOWS LAYER */}

      {/* 1. Pomodoro Timer Window */}
      <WindowFrame
        win={windows.pomo}
        isActive={activeWindowId === 'pomo'}
        onFocus={() => focusWindow('pomo')}
        onClose={() => closeWindow('pomo')}
        onMinimize={() => minimizeWindow('pomo')}
        onToggleMaximize={() => toggleMaximizeWindow('pomo')}
        onUpdatePosition={(x, y) => updateWindowPosition('pomo', x, y)}
        statusBarText={`Timer: ${pomoFormatted} | ${isPomoRunning ? 'Em Andamento' : 'Pausado'}`}
        menuActions={{
          file: [
            { label: 'Reiniciar Timer', action: () => focusWindow('pomo') },
            { label: 'Fechar', action: () => closeWindow('pomo') },
          ],
          help: [
            { label: 'Sobre a Técnica Pomodoro', action: () => openWindow('assistant') },
          ],
        }}
      >
        <PomodoroApp
          onTimeUpdate={(formatted, running) => {
            setPomoFormatted(formatted);
            setIsPomoRunning(running);
          }}
        />
      </WindowFrame>

      {/* 2. WinStudy Media Player Window */}
      <WindowFrame
        win={windows.player}
        isActive={activeWindowId === 'player'}
        onFocus={() => focusWindow('player')}
        onClose={() => closeWindow('player')}
        onMinimize={() => minimizeWindow('player')}
        onToggleMaximize={() => toggleMaximizeWindow('player')}
        onUpdatePosition={(x, y) => updateWindowPosition('player', x, y)}
        statusBarText={`Áudio: ${isMusicPlaying ? 'Reproduzindo' : 'Pausado'} | 128kbps Stereo`}
        menuActions={{
          file: [
            { label: 'Tocar / Pausar', action: toggleMusic },
            { label: 'Fechar Player', action: () => closeWindow('player') },
          ],
          view: [
            { label: 'Equalizador Ativo', action: () => {}, checked: true },
          ],
        }}
      >
        <MediaPlayerApp
          isMusicPlaying={isMusicPlaying}
          onToggleMusic={toggleMusic}
        />
      </WindowFrame>

      {/* 3. LilacNotes 98 Window */}
      <WindowFrame
        win={windows.notes}
        isActive={activeWindowId === 'notes'}
        onFocus={() => focusWindow('notes')}
        onClose={() => closeWindow('notes')}
        onMinimize={() => minimizeWindow('notes')}
        onToggleMaximize={() => toggleMaximizeWindow('notes')}
        onUpdatePosition={(x, y) => updateWindowPosition('notes', x, y)}
        statusBarText="LilacNotes 98 - Salvo localmente"
        menuActions={{
          file: [
            {
              label: 'Nova Nota',
              action: () => {
                const newNote: NoteItem = {
                  id: `note-${Date.now()}`,
                  title: 'Novo_Resumo.txt',
                  subject: 'Geral',
                  updatedAt: new Date().toLocaleDateString('pt-BR'),
                  content: '# Nova Anotação\n\nComece a escrever...',
                };
                setNotes([newNote, ...notes]);
              },
            },
            { label: 'Fechar Bloco de Notas', action: () => closeWindow('notes') },
          ],
          help: [
            { label: 'Dicas de Anotações Cornell', action: () => openWindow('assistant') },
          ],
        }}
      >
        <NotesApp notes={notes} onSaveNotes={setNotes} />
      </WindowFrame>

      {/* 4. FlashDeck Y2K Window */}
      <WindowFrame
        win={windows.flashcards}
        isActive={activeWindowId === 'flashcards'}
        onFocus={() => focusWindow('flashcards')}
        onClose={() => closeWindow('flashcards')}
        onMinimize={() => minimizeWindow('flashcards')}
        onToggleMaximize={() => toggleMaximizeWindow('flashcards')}
        onUpdatePosition={(x, y) => updateWindowPosition('flashcards', x, y)}
        statusBarText={`Baralhos carregados: ${decks.length} | Repetição Espaçada`}
        menuActions={{
          file: [
            { label: 'Fechar FlashDeck', action: () => closeWindow('flashcards') },
          ],
          help: [
            { label: 'Como Funciona o Active Recall', action: () => openWindow('assistant') },
          ],
        }}
      >
        <FlashcardsApp decks={decks} onSaveDecks={setDecks} />
      </WindowFrame>

      {/* 5. TaskMaster 2000 Window */}
      <WindowFrame
        win={windows.tasks}
        isActive={activeWindowId === 'tasks'}
        onFocus={() => focusWindow('tasks')}
        onClose={() => closeWindow('tasks')}
        onMinimize={() => minimizeWindow('tasks')}
        onToggleMaximize={() => toggleMaximizeWindow('tasks')}
        onUpdatePosition={(x, y) => updateWindowPosition('tasks', x, y)}
        statusBarText={`Total de Tarefas: ${tasks.length}`}
        menuActions={{
          file: [
            { label: 'Fechar TaskMaster', action: () => closeWindow('tasks') },
          ],
        }}
      >
        <TasksApp tasks={tasks} onSaveTasks={setTasks} />
      </WindowFrame>

      {/* 6. CyberPlanner & Exams Window */}
      <WindowFrame
        win={windows.calendar}
        isActive={activeWindowId === 'calendar'}
        onFocus={() => focusWindow('calendar')}
        onClose={() => closeWindow('calendar')}
        onMinimize={() => minimizeWindow('calendar')}
        onToggleMaximize={() => toggleMaximizeWindow('calendar')}
        onUpdatePosition={(x, y) => updateWindowPosition('calendar', x, y)}
        statusBarText={`Provas cadastradas: ${exams.length} | Contagem ao vivo`}
        menuActions={{
          file: [
            { label: 'Fechar Calendário', action: () => closeWindow('calendar') },
          ],
        }}
      >
        <CalendarApp exams={exams} onSaveExams={setExams} />
      </WindowFrame>

      {/* 7. SoundScape 98 Window */}
      <WindowFrame
        win={windows.ambient}
        isActive={activeWindowId === 'ambient'}
        onFocus={() => focusWindow('ambient')}
        onClose={() => closeWindow('ambient')}
        onMinimize={() => minimizeWindow('ambient')}
        onToggleMaximize={() => toggleMaximizeWindow('ambient')}
        onUpdatePosition={(x, y) => updateWindowPosition('ambient', x, y)}
        statusBarText="SoundScape 98 - Mixer de Foco"
        menuActions={{
          file: [
            { label: 'Fechar Mixer', action: () => closeWindow('ambient') },
          ],
        }}
      >
        <AmbientSoundApp />
      </WindowFrame>

      {/* 8. Settings / Control Panel Window */}
      <WindowFrame
        win={windows.settings}
        isActive={activeWindowId === 'settings'}
        onFocus={() => focusWindow('settings')}
        onClose={() => closeWindow('settings')}
        onMinimize={() => minimizeWindow('settings')}
        onToggleMaximize={() => toggleMaximizeWindow('settings')}
        onUpdatePosition={(x, y) => updateWindowPosition('settings', x, y)}
        statusBarText="Painel de Controle - Preferências salvas"
        menuActions={{
          file: [
            { label: 'Reorganizar Layout', action: resetDesktopLayout },
            { label: 'Fechar', action: () => closeWindow('settings') },
          ],
        }}
      >
        <SettingsApp
          settings={settings}
          onUpdateSettings={(newVals) => setSettings((prev) => ({ ...prev, ...newVals }))}
          onResetDesktop={resetDesktopLayout}
        />
      </WindowFrame>

      {/* 9. Lilac Study Buddy Window */}
      <WindowFrame
        win={windows.assistant}
        isActive={activeWindowId === 'assistant'}
        onFocus={() => focusWindow('assistant')}
        onClose={() => closeWindow('assistant')}
        onMinimize={() => minimizeWindow('assistant')}
        onToggleMaximize={() => toggleMaximizeWindow('assistant')}
        onUpdatePosition={(x, y) => updateWindowPosition('assistant', x, y)}
        statusBarText="Lilac Buddy Y2K - Sempre pronto para ajudar"
        menuActions={{
          file: [
            { label: 'Fechar Assistente', action: () => closeWindow('assistant') },
          ],
        }}
      >
        <AssistantApp />
      </WindowFrame>

      {/* Retro Bottom Taskbar */}
      <Taskbar
        windows={windows}
        activeWindowId={activeWindowId}
        onSelectWindow={handleSelectWindowFromTaskbar}
        onOpenWindow={openWindow}
        pomoTimeLeftFormatted={pomoFormatted}
        isPomoRunning={isPomoRunning}
        isMusicPlaying={isMusicPlaying}
        onToggleMusic={toggleMusic}
        crtFilter={settings.crtFilter}
        onToggleCrt={() => setSettings((prev) => ({ ...prev, crtFilter: !prev.crtFilter }))}
        onResetDesktop={resetDesktopLayout}
      />
    </div>
  );
}
