import React, { useState } from 'react';
import { CloudRain, Zap, Coffee, Disc, Keyboard, Waves, Play, Pause, Volume2 } from 'lucide-react';
import { playRetroClick, musicEngine, STUDY_TRACKS } from '../../utils/audio';

export const AmbientSoundApp: React.FC = () => {
  const [activeMood, setActiveMood] = useState<'rain' | 'cafe' | 'binaural' | 'typing'>('rain');
  const [ambientSliders, setAmbientSliders] = useState({
    rain: 70,
    cafe: 40,
    crackle: 50,
    keyboard: 30,
    binaural: 60,
  });

  const handleApplyPreset = (type: 'rain' | 'cafe' | 'binaural' | 'typing') => {
    playRetroClick();
    setActiveMood(type);
    const targetTrack = STUDY_TRACKS.find((t) => t.type === type) || STUDY_TRACKS[1];
    musicEngine.setTrack(targetTrack);
    musicEngine.play();
  };

  const handleSliderChange = (key: keyof typeof ambientSliders, val: number) => {
    setAmbientSliders((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="flex flex-col h-full gap-2.5 font-sans select-none overflow-hidden">
      {/* Top Banner */}
      <div className="y2k-bevel-raised bg-gradient-to-r from-purple-100 to-purple-200 p-2.5 rounded-xs flex items-center justify-between">
        <div>
          <span className="font-pixel text-xs font-bold text-purple-950 block">
            SOUNDSCAPE 98 - GERADOR DE RUÍDO BRANCO
          </span>
          <span className="text-[10px] text-purple-700">
            Sons sintetizados para bloquear distrações externas e focar
          </span>
        </div>
      </div>

      {/* Mood Presets */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          onClick={() => handleApplyPreset('rain')}
          className={`px-3 py-1.5 rounded-xs text-xs font-semibold flex items-center gap-1.5 ${
            activeMood === 'rain'
              ? 'y2k-bevel-sunken bg-purple-600 text-white font-bold'
              : 'y2k-button'
          }`}
        >
          <CloudRain size={13} />
          <span>Chuva Suave</span>
        </button>

        <button
          onClick={() => handleApplyPreset('cafe')}
          className={`px-3 py-1.5 rounded-xs text-xs font-semibold flex items-center gap-1.5 ${
            activeMood === 'cafe'
              ? 'y2k-bevel-sunken bg-purple-600 text-white font-bold'
              : 'y2k-button'
          }`}
        >
          <Coffee size={13} />
          <span>Café & Vinil</span>
        </button>

        <button
          onClick={() => handleApplyPreset('binaural')}
          className={`px-3 py-1.5 rounded-xs text-xs font-semibold flex items-center gap-1.5 ${
            activeMood === 'binaural'
              ? 'y2k-bevel-sunken bg-purple-600 text-white font-bold'
              : 'y2k-button'
          }`}
        >
          <Waves size={13} />
          <span>432Hz Alfa</span>
        </button>

        <button
          onClick={() => handleApplyPreset('typing')}
          className={`px-3 py-1.5 rounded-xs text-xs font-semibold flex items-center gap-1.5 ${
            activeMood === 'typing'
              ? 'y2k-bevel-sunken bg-purple-600 text-white font-bold'
              : 'y2k-button'
          }`}
        >
          <Keyboard size={13} />
          <span>Biblioteca</span>
        </button>
      </div>

      {/* Mixing Console Faders */}
      <div className="flex-1 y2k-bevel-sunken bg-white p-3 rounded-xs flex flex-col justify-around gap-2 overflow-y-auto">
        <div className="flex items-center justify-between gap-3 p-1.5 bg-[#fbf8ff] rounded-xs border border-purple-100">
          <div className="flex items-center gap-2 w-36">
            <CloudRain size={16} className="text-purple-700" />
            <span className="text-xs font-medium text-purple-950">Chuva na Janela</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={ambientSliders.rain}
            onChange={(e) => handleSliderChange('rain', Number(e.target.value))}
            className="flex-1 accent-purple-700 cursor-pointer"
          />
          <span className="text-[11px] font-mono font-bold text-purple-800 w-10 text-right">
            {ambientSliders.rain}%
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 p-1.5 bg-[#fbf8ff] rounded-xs border border-purple-100">
          <div className="flex items-center gap-2 w-36">
            <Coffee size={16} className="text-purple-700" />
            <span className="text-xs font-medium text-purple-950">Cafeteria Lo-Fi</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={ambientSliders.cafe}
            onChange={(e) => handleSliderChange('cafe', Number(e.target.value))}
            className="flex-1 accent-purple-700 cursor-pointer"
          />
          <span className="text-[11px] font-mono font-bold text-purple-800 w-10 text-right">
            {ambientSliders.cafe}%
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 p-1.5 bg-[#fbf8ff] rounded-xs border border-purple-100">
          <div className="flex items-center gap-2 w-36">
            <Disc size={16} className="text-purple-700" />
            <span className="text-xs font-medium text-purple-950">Estática de Vinil</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={ambientSliders.crackle}
            onChange={(e) => handleSliderChange('crackle', Number(e.target.value))}
            className="flex-1 accent-purple-700 cursor-pointer"
          />
          <span className="text-[11px] font-mono font-bold text-purple-800 w-10 text-right">
            {ambientSliders.crackle}%
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 p-1.5 bg-[#fbf8ff] rounded-xs border border-purple-100">
          <div className="flex items-center gap-2 w-36">
            <Keyboard size={16} className="text-purple-700" />
            <span className="text-xs font-medium text-purple-950">Teclado Mecânico</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={ambientSliders.keyboard}
            onChange={(e) => handleSliderChange('keyboard', Number(e.target.value))}
            className="flex-1 accent-purple-700 cursor-pointer"
          />
          <span className="text-[11px] font-mono font-bold text-purple-800 w-10 text-right">
            {ambientSliders.keyboard}%
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 p-1.5 bg-[#fbf8ff] rounded-xs border border-purple-100">
          <div className="flex items-center gap-2 w-36">
            <Waves size={16} className="text-purple-700" />
            <span className="text-xs font-medium text-purple-950">Binaural 432Hz</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={ambientSliders.binaural}
            onChange={(e) => handleSliderChange('binaural', Number(e.target.value))}
            className="flex-1 accent-purple-700 cursor-pointer"
          />
          <span className="text-[11px] font-mono font-bold text-purple-800 w-10 text-right">
            {ambientSliders.binaural}%
          </span>
        </div>
      </div>
    </div>
  );
};
