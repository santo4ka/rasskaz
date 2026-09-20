import React, { useState } from "react";
import { CloudRain, Wind, Flame, VolumeX, Volume2 } from "lucide-react";
import { ambientEngine } from "../utils/ambientAudio";

export const AmbientSoundControl: React.FC = () => {
  const [activeSound, setActiveSound] = useState<'none' | 'rain' | 'wind' | 'fire'>('rain');
  const [volume, setVolume] = useState<number>(0.25);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const toggleSound = (sound: 'rain' | 'wind' | 'fire') => {
    if (activeSound === sound && isPlaying) {
      ambientEngine.stop();
      setIsPlaying(false);
    } else {
      setActiveSound(sound);
      ambientEngine.play(sound);
      ambientEngine.setVolume(volume);
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    ambientEngine.setVolume(val);
  };

  const handleStopAll = () => {
    ambientEngine.stop();
    setIsPlaying(false);
  };

  return (
    <div id="ambient-sound-widget" className="bg-neutral-900/70 backdrop-blur-md border border-neutral-800/80 rounded-2xl p-4 shadow-xl">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isPlaying ? "bg-emerald-400 animate-pulse" : "bg-neutral-600"}`} />
          <span className="text-xs uppercase tracking-wider font-semibold text-neutral-400">
            Ночной фон (Ambient)
          </span>
        </div>
        {isPlaying && (
          <button
            id="ambient-mute-btn"
            onClick={handleStopAll}
            className="text-xs text-neutral-400 hover:text-neutral-200 flex items-center gap-1 transition-colors px-2 py-0.5 rounded bg-neutral-800/60"
            title="Выключить фоновый шум"
          >
            <VolumeX className="w-3.5 h-3.5" />
            Выкл
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <button
          id="ambient-rain-btn"
          onClick={() => toggleSound('rain')}
          className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-medium transition-all ${
            isPlaying && activeSound === 'rain'
              ? "bg-amber-950/40 border-amber-500/60 text-amber-200 shadow-sm shadow-amber-900/30"
              : "bg-neutral-950/50 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700"
          }`}
        >
          <CloudRain className="w-4 h-4 mb-1 text-sky-400" />
          <span>Дождь</span>
        </button>

        <button
          id="ambient-wind-btn"
          onClick={() => toggleSound('wind')}
          className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-medium transition-all ${
            isPlaying && activeSound === 'wind'
              ? "bg-amber-950/40 border-amber-500/60 text-amber-200 shadow-sm shadow-amber-900/30"
              : "bg-neutral-950/50 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700"
          }`}
        >
          <Wind className="w-4 h-4 mb-1 text-teal-400" />
          <span>Ветер</span>
        </button>

        <button
          id="ambient-fire-btn"
          onClick={() => toggleSound('fire')}
          className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-medium transition-all ${
            isPlaying && activeSound === 'fire'
              ? "bg-amber-950/40 border-amber-500/60 text-amber-200 shadow-sm shadow-amber-900/30"
              : "bg-neutral-950/50 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700"
          }`}
        >
          <Flame className="w-4 h-4 mb-1 text-orange-400" />
          <span>Камин</span>
        </button>
      </div>

      {isPlaying && (
        <div className="flex items-center gap-2 pt-1 border-t border-neutral-800/60">
          <Volume2 className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
          <input
            id="ambient-volume-slider"
            type="range"
            min="0.05"
            max="0.8"
            step="0.02"
            value={volume}
            onChange={handleVolumeChange}
            className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            aria-label="Громкость фона"
          />
          <span className="text-[10px] text-neutral-400 font-mono w-6 text-right">
            {Math.round(volume * 100)}%
          </span>
        </div>
      )}
    </div>
  );
};
