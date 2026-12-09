import React from 'react';
import { Monitor, Volume2, Tv, Sparkles, Check, Globe } from 'lucide-react';
import { OsSettings, WallpaperOption } from '../../types';
import { playRetroClick } from '../../utils/audio';

// Generated wallpapers
import wallpaperClouds from '/src/assets/images/lilac_y2k_desktop_clouds_1792938277147.jpg';
import wallpaperDesk from '/src/assets/images/retro_y2k_study_desk_1792938277731.jpg';

interface SettingsAppProps {
  settings: OsSettings;
  onUpdateSettings: (newSettings: Partial<OsSettings>) => void;
  onResetDesktop: () => void;
}

export const SettingsApp: React.FC<SettingsAppProps> = ({
  settings,
  onUpdateSettings,
  onResetDesktop,
}) => {
  const handleWallpaperChange = (wp: WallpaperOption) => {
    playRetroClick();
    onUpdateSettings({ wallpaper: wp });
  };

  const handleToggleCrt = () => {
    playRetroClick();
    onUpdateSettings({ crtFilter: !settings.crtFilter });
  };

  const handleToggleSound = () => {
    playRetroClick();
    onUpdateSettings({ soundFx: !settings.soundFx });
  };

  const handleLangToggle = (lang: 'pt' | 'en') => {
    playRetroClick();
    onUpdateSettings({ language: lang });
  };

  return (
    <div className="flex flex-col h-full gap-3 font-sans select-none overflow-y-auto pr-1">
      {/* Wallpaper Selection Section */}
      <div className="y2k-bevel-raised bg-[#ebdffc] p-3 rounded-xs">
        <div className="flex items-center gap-1.5 font-pixel text-xs font-bold text-purple-950 pb-2 border-b border-purple-300">
          <Monitor size={14} className="text-purple-700" />
          <span>PAPEL DE PAREDE DO DESKTOP</span>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-2.5">
          {/* Wallpaper 1 */}
          <div
            onClick={() => handleWallpaperChange('clouds')}
            className={`p-1.5 rounded-xs cursor-pointer y2k-bevel-raised transition-all ${
              settings.wallpaper === 'clouds'
                ? 'y2k-bevel-sunken bg-purple-600 text-white font-bold'
                : 'bg-white hover:bg-purple-50 text-purple-950'
            }`}
          >
            <div className="h-20 w-full overflow-hidden rounded-xs border border-purple-300 mb-1.5 relative">
              <img
                src={wallpaperClouds}
                alt="Lilac Y2K Clouds"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {settings.wallpaper === 'clouds' && (
                <div className="absolute top-1 right-1 bg-purple-700 text-white rounded p-0.5">
                  <Check size={11} strokeWidth={3} />
                </div>
              )}
            </div>
            <span className="text-[11px] block font-mono text-center">Anime Clouds 2000</span>
          </div>

          {/* Wallpaper 2 */}
          <div
            onClick={() => handleWallpaperChange('desk')}
            className={`p-1.5 rounded-xs cursor-pointer y2k-bevel-raised transition-all ${
              settings.wallpaper === 'desk'
                ? 'y2k-bevel-sunken bg-purple-600 text-white font-bold'
                : 'bg-white hover:bg-purple-50 text-purple-950'
            }`}
          >
            <div className="h-20 w-full overflow-hidden rounded-xs border border-purple-300 mb-1.5 relative">
              <img
                src={wallpaperDesk}
                alt="Retro Y2K Study Desk"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {settings.wallpaper === 'desk' && (
                <div className="absolute top-1 right-1 bg-purple-700 text-white rounded p-0.5">
                  <Check size={11} strokeWidth={3} />
                </div>
              )}
            </div>
            <span className="text-[11px] block font-mono text-center">Mesa Retrô Y2K</span>
          </div>

          {/* Wallpaper 3: Grid */}
          <div
            onClick={() => handleWallpaperChange('grid')}
            className={`p-1.5 rounded-xs cursor-pointer y2k-bevel-raised transition-all ${
              settings.wallpaper === 'grid'
                ? 'y2k-bevel-sunken bg-purple-600 text-white font-bold'
                : 'bg-white hover:bg-purple-50 text-purple-950'
            }`}
          >
            <div className="h-16 w-full rounded-xs border border-purple-300 mb-1.5 bg-[#bda4e6] flex items-center justify-center relative bg-[radial-gradient(#9369d6_1px,transparent_1px)] [background-size:16px_16px]">
              <span className="text-xl">👾</span>
              {settings.wallpaper === 'grid' && (
                <div className="absolute top-1 right-1 bg-purple-700 text-white rounded p-0.5">
                  <Check size={11} strokeWidth={3} />
                </div>
              )}
            </div>
            <span className="text-[11px] block font-mono text-center">Grade Pixelada Lilás</span>
          </div>

          {/* Wallpaper 4: Soft Lilac */}
          <div
            onClick={() => handleWallpaperChange('soft_lilac')}
            className={`p-1.5 rounded-xs cursor-pointer y2k-bevel-raised transition-all ${
              settings.wallpaper === 'soft_lilac'
                ? 'y2k-bevel-sunken bg-purple-600 text-white font-bold'
                : 'bg-white hover:bg-purple-50 text-purple-950'
            }`}
          >
            <div className="h-16 w-full rounded-xs border border-purple-300 mb-1.5 bg-gradient-to-br from-[#c8b2f0] to-[#aa8fe0] flex items-center justify-center relative">
              <span className="text-xl">🌸</span>
              {settings.wallpaper === 'soft_lilac' && (
                <div className="absolute top-1 right-1 bg-purple-700 text-white rounded p-0.5">
                  <Check size={11} strokeWidth={3} />
                </div>
              )}
            </div>
            <span className="text-[11px] block font-mono text-center">Lilás Puro Suave</span>
          </div>
        </div>
      </div>

      {/* Retro Audio & CRT Filters */}
      <div className="y2k-bevel-raised bg-[#ebdffc] p-3 rounded-xs flex flex-col gap-2.5">
        <div className="font-pixel text-xs font-bold text-purple-950 pb-1 border-b border-purple-300">
          PREFERÊNCIAS VISUAIS & EFEITOS
        </div>

        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-purple-950">
            <Tv size={15} className="text-purple-700" />
            <div>
              <span className="font-semibold block">Efeito CRT Monitor & Scanlines</span>
              <span className="text-[10px] text-purple-700">Linhas de tubo de imagem anos 90</span>
            </div>
          </div>
          <button
            onClick={handleToggleCrt}
            className={`px-3 py-1 y2k-button text-xs font-bold ${
              settings.crtFilter ? 'bg-purple-300 text-purple-950' : ''
            }`}
          >
            {settings.crtFilter ? 'ATIVADO' : 'DESATIVADO'}
          </button>
        </div>

        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-purple-950">
            <Volume2 size={15} className="text-purple-700" />
            <div>
              <span className="font-semibold block">Efeitos Sonoros & Cliques</span>
              <span className="text-[10px] text-purple-700">Cliques retrô de mouse e fanfarras</span>
            </div>
          </div>
          <button
            onClick={handleToggleSound}
            className={`px-3 py-1 y2k-button text-xs font-bold ${
              settings.soundFx ? 'bg-purple-300 text-purple-950' : ''
            }`}
          >
            {settings.soundFx ? 'ATIVADO' : 'MUDO'}
          </button>
        </div>
      </div>

      {/* System Info Box */}
      <div className="y2k-bevel-sunken bg-white p-2.5 rounded-xs text-xs font-mono text-purple-900 leading-relaxed">
        <div className="font-pixel text-[11px] font-bold text-purple-950 mb-1">
          LILACOS 2000 - EDIÇÃO ESTUDOS
        </div>
        <p>• Versão: 2.0.4 - Y2K Vintage Build</p>
        <p>• Estética: Lilás Pastel / Webcore / Lo-Fi</p>
        <p>• Módulos: Pomodoro, WinStudy, Notepad98, FlashDeck, TaskMaster</p>
        <p>• Armazenamento: LocalStorage ativo (privado e offline)</p>
      </div>

      {/* Reset Layout Button */}
      <button
        onClick={() => {
          playRetroClick();
          onResetDesktop();
        }}
        className="w-full py-2 y2k-button text-xs font-bold text-purple-950 mt-1"
      >
        Reorganizar Posição Padrão das Janelas
      </button>
    </div>
  );
};
