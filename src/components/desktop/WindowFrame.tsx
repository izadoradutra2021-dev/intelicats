import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Minus, Square, X, HelpCircle, Check, Copy, Download, RefreshCw } from 'lucide-react';
import { WindowId, WindowState } from '../../types';
import { playRetroClick } from '../../utils/audio';

interface WindowFrameProps {
  win: WindowState;
  isActive: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onUpdatePosition: (x: number, y: number) => void;
  onUpdateSize?: (w: number, h: number) => void;
  children: React.ReactNode;
  menuActions?: {
    file?: { label: string; action: () => void; shortcut?: string }[];
    edit?: { label: string; action: () => void }[];
    view?: { label: string; action: () => void; checked?: boolean }[];
    tools?: { label: string; action: () => void }[];
    help?: { label: string; action: () => void }[];
  };
  statusBarText?: string;
  badge?: string;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({
  win,
  isActive,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onUpdatePosition,
  children,
  menuActions,
  statusBarText = 'LilacOS v2.0 - Pronto',
  badge,
}) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const isDragging = useRef(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menus on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    if (openMenu) {
      window.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      window.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [openMenu]);

  // Window Dragging
  const handlePointerDown = (e: React.PointerEvent) => {
    if (win.isMaximized) return;
    onFocus();
    playRetroClick();
    isDragging.current = true;
    dragOffset.current = {
      x: e.clientX - win.x,
      y: e.clientY - win.y,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || win.isMaximized) return;
    const newX = Math.max(10, Math.min(window.innerWidth - 120, e.clientX - dragOffset.current.x));
    const newY = Math.max(10, Math.min(window.innerHeight - 80, e.clientY - dragOffset.current.y));
    onUpdatePosition(newX, newY);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging.current) {
      isDragging.current = false;
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  if (!win.isOpen || win.isMinimized) return null;

  const style: React.CSSProperties = win.isMaximized
    ? {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100vw',
        height: 'calc(100vh - 42px)',
        zIndex: win.zIndex,
      }
    : {
        position: 'absolute',
        left: `${win.x}px`,
        top: `${win.y}px`,
        width: `${win.width}px`,
        height: `${win.height}px`,
        maxWidth: 'calc(100vw - 20px)',
        maxHeight: 'calc(100vh - 54px)',
        zIndex: win.zIndex,
      };

  return (
    <div
      style={style}
      onClick={onFocus}
      className="flex flex-col y2k-window-box rounded-xs shadow-2xl select-none"
    >
      {/* Title Bar */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={onToggleMaximize}
        className={`flex items-center justify-between px-2 py-1 cursor-grab active:cursor-grabbing ${
          isActive ? 'y2k-titlebar' : 'y2k-titlebar-inactive'
        }`}
      >
        <div className="flex items-center gap-2 overflow-hidden pointer-events-none">
          <span className="text-base leading-none">{win.icon}</span>
          <span className="text-xs font-bold font-pixel tracking-wide truncate text-white">
            {win.title}
          </span>
          {badge && (
            <span className="text-[10px] bg-purple-900/60 text-purple-100 px-1 py-0.2 rounded border border-purple-300/40">
              {badge}
            </span>
          )}
        </div>

        {/* Vintage Window Controls */}
        <div className="flex items-center gap-1 shrink-0" onPointerDown={e => e.stopPropagation()}>
          <button
            title="Minimizar"
            onClick={(e) => {
              e.stopPropagation();
              playRetroClick();
              onMinimize();
            }}
            className="w-5 h-5 flex items-center justify-center y2k-button text-[10px] active:y2k-bevel-pressed font-bold"
          >
            <Minus size={11} strokeWidth={2.5} />
          </button>
          <button
            title={win.isMaximized ? 'Restaurar' : 'Maximizar'}
            onClick={(e) => {
              e.stopPropagation();
              playRetroClick();
              onToggleMaximize();
            }}
            className="w-5 h-5 flex items-center justify-center y2k-button text-[10px] active:y2k-bevel-pressed font-bold"
          >
            <Square size={10} strokeWidth={2.5} />
          </button>
          <button
            title="Fechar"
            onClick={(e) => {
              e.stopPropagation();
              playRetroClick();
              onClose();
            }}
            className="w-5 h-5 flex items-center justify-center y2k-button text-[10px] active:y2k-bevel-pressed font-bold hover:bg-rose-300"
          >
            <X size={12} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Menu Bar (File, Edit, View, Tools, Help) */}
      {menuActions && (
        <div ref={menuRef} className="relative flex items-center gap-1 px-2 py-0.5 bg-[#ebdffc] border-b border-[#caaae8] text-xs font-sans text-purple-950">
          {menuActions.file && (
            <div className="relative">
              <button
                onClick={() => {
                  playRetroClick();
                  setOpenMenu(openMenu === 'file' ? null : 'file');
                }}
                className={`px-2 py-0.5 hover:bg-purple-200 rounded-xs ${openMenu === 'file' ? 'bg-purple-300' : ''}`}
              >
                Arquivo
              </button>
              {openMenu === 'file' && (
                <div className="absolute left-0 top-full mt-0.5 w-44 y2k-bevel-raised shadow-xl z-50 flex flex-col p-1 text-xs text-purple-950">
                  {menuActions.file.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        playRetroClick();
                        item.action();
                        setOpenMenu(null);
                      }}
                      className="flex items-center justify-between px-2 py-1 text-left hover:bg-purple-600 hover:text-white rounded-xs"
                    >
                      <span>{item.label}</span>
                      {item.shortcut && <span className="text-[10px] opacity-70">{item.shortcut}</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {menuActions.edit && (
            <div className="relative">
              <button
                onClick={() => {
                  playRetroClick();
                  setOpenMenu(openMenu === 'edit' ? null : 'edit');
                }}
                className={`px-2 py-0.5 hover:bg-purple-200 rounded-xs ${openMenu === 'edit' ? 'bg-purple-300' : ''}`}
              >
                Editar
              </button>
              {openMenu === 'edit' && (
                <div className="absolute left-0 top-full mt-0.5 w-40 y2k-bevel-raised shadow-xl z-50 flex flex-col p-1 text-xs text-purple-950">
                  {menuActions.edit.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        playRetroClick();
                        item.action();
                        setOpenMenu(null);
                      }}
                      className="flex items-center justify-between px-2 py-1 text-left hover:bg-purple-600 hover:text-white rounded-xs"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {menuActions.view && (
            <div className="relative">
              <button
                onClick={() => {
                  playRetroClick();
                  setOpenMenu(openMenu === 'view' ? null : 'view');
                }}
                className={`px-2 py-0.5 hover:bg-purple-200 rounded-xs ${openMenu === 'view' ? 'bg-purple-300' : ''}`}
              >
                Exibir
              </button>
              {openMenu === 'view' && (
                <div className="absolute left-0 top-full mt-0.5 w-44 y2k-bevel-raised shadow-xl z-50 flex flex-col p-1 text-xs text-purple-950">
                  {menuActions.view.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        playRetroClick();
                        item.action();
                        setOpenMenu(null);
                      }}
                      className="flex items-center justify-between px-2 py-1 text-left hover:bg-purple-600 hover:text-white rounded-xs"
                    >
                      <span>{item.label}</span>
                      {item.checked && <Check size={12} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {menuActions.tools && (
            <div className="relative">
              <button
                onClick={() => {
                  playRetroClick();
                  setOpenMenu(openMenu === 'tools' ? null : 'tools');
                }}
                className={`px-2 py-0.5 hover:bg-purple-200 rounded-xs ${openMenu === 'tools' ? 'bg-purple-300' : ''}`}
              >
                Ferramentas
              </button>
              {openMenu === 'tools' && (
                <div className="absolute left-0 top-full mt-0.5 w-44 y2k-bevel-raised shadow-xl z-50 flex flex-col p-1 text-xs text-purple-950">
                  {menuActions.tools.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        playRetroClick();
                        item.action();
                        setOpenMenu(null);
                      }}
                      className="flex items-center justify-between px-2 py-1 text-left hover:bg-purple-600 hover:text-white rounded-xs"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {menuActions.help && (
            <div className="relative">
              <button
                onClick={() => {
                  playRetroClick();
                  setOpenMenu(openMenu === 'help' ? null : 'help');
                }}
                className={`px-2 py-0.5 hover:bg-purple-200 rounded-xs ${openMenu === 'help' ? 'bg-purple-300' : ''}`}
              >
                Ajuda
              </button>
              {openMenu === 'help' && (
                <div className="absolute left-0 top-full mt-0.5 w-40 y2k-bevel-raised shadow-xl z-50 flex flex-col p-1 text-xs text-purple-950">
                  {menuActions.help.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        playRetroClick();
                        item.action();
                        setOpenMenu(null);
                      }}
                      className="flex items-center justify-between px-2 py-1 text-left hover:bg-purple-600 hover:text-white rounded-xs"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Window Body */}
      <div className="flex-1 overflow-auto bg-[#f8f5fd] p-2 flex flex-col relative text-purple-950">
        {children}
      </div>

      {/* Retro Status Bar */}
      <div className="flex items-center justify-between px-2 py-0.5 bg-[#ebdffc] border-t border-[#caaae8] text-[11px] font-sans text-purple-900 shrink-0">
        <div className="flex items-center gap-2 truncate">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-600 shrink-0" />
          <span className="truncate">{statusBarText}</span>
        </div>
        <div className="flex items-center gap-2 divide-x divide-purple-300 text-[10px] shrink-0 font-mono pl-2">
          <span className="px-1 text-purple-700">Y2K STUDY OS</span>
          <span className="px-1 text-purple-700">MEM: 98% OK</span>
        </div>
      </div>
    </div>
  );
};
