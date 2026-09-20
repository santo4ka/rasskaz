import React, { useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Download,
  Settings2,
  Headphones,
  Moon,
} from "lucide-react";
import { AudioVisualizer } from "./AudioVisualizer";
import { VoiceOption } from "../types";

interface AudioPlayerProps {
  audioRef: React.RefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  onPlayPause: () => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  playbackRate: number;
  onChangePlaybackRate: (rate: number) => void;
  volume: number;
  onChangeVolume: (vol: number) => void;
  onOpenVoiceStudio: () => void;
  currentVoice: VoiceOption;
  audioUrl: string;
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  isPlaying,
  onPlayPause,
  currentTime,
  duration,
  onSeek,
  playbackRate,
  onChangePlaybackRate,
  volume,
  onChangeVolume,
  onOpenVoiceStudio,
  currentVoice,
  audioUrl,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const prevVolumeRef = useRef(volume);
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const newPercent = Math.max(0, Math.min(1, clickX / width));
    onSeek(newPercent * duration);
  };

  const handleToggleMute = () => {
    if (isMuted) {
      onChangeVolume(prevVolumeRef.current || 0.8);
      setIsMuted(false);
    } else {
      prevVolumeRef.current = volume;
      onChangeVolume(0);
      setIsMuted(true);
    }
  };

  const handleSkip = (seconds: number) => {
    const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
    onSeek(newTime);
  };

  return (
    <div id="main-audiobook-player" className="bg-neutral-900/90 backdrop-blur-xl border border-neutral-800/90 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 via-transparent to-black/40 pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row gap-6 sm:gap-8 items-center">
        {/* Cover Artwork */}
        <div className="relative group shrink-0 w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden shadow-2xl border border-neutral-800/80 bg-neutral-950">
          <img
            src="/cover.jpg"
            alt="Ключ, который отец оставил перед исчезновением"
            className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105"
            onError={(e) => {
              // Fallback placeholder if image not loaded
              (e.target as HTMLElement).style.display = "none";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/80 via-transparent to-transparent" />
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px] text-amber-200/90 font-medium px-1">
            <span className="flex items-center gap-1">
              <Moon className="w-3 h-3 text-amber-400" />
              Серия 1
            </span>
            <span className="font-mono">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Player Details & Controls */}
        <div className="flex-1 w-full flex flex-col justify-between">
          {/* Header Info */}
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] uppercase tracking-widest font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Аудиокнига • Ночной рассказ
                </span>
                <span className="text-xs text-neutral-400 font-medium flex items-center gap-1">
                  <Headphones className="w-3.5 h-3.5" />
                  Голос: {currentVoice === "Charon" ? "Харон (Тёплый баритон)" : currentVoice}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-100">
                «Ключ, который отец оставил перед исчезновением»
              </h1>
              <p className="text-sm text-neutral-400">
                Истории после полуночи • Серия 1. Последняя ночь
              </p>
            </div>

            {/* Voice Studio button */}
            <button
              id="open-voice-studio-btn"
              onClick={onOpenVoiceStudio}
              className="px-3 py-1.5 rounded-xl bg-neutral-800/80 hover:bg-neutral-800 border border-neutral-700 text-xs font-medium text-neutral-200 hover:text-white transition-colors flex items-center gap-1.5 shadow-sm"
              title="Настройки чтеца"
            >
              <Settings2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Голос чтеца</span>
            </button>
          </div>

          {/* Scrubber Progress Bar */}
          <div className="mb-4">
            <div
              id="audio-progress-bar"
              onClick={handleProgressBarClick}
              className="group relative w-full h-2.5 bg-neutral-800 rounded-full cursor-pointer overflow-hidden transition-all"
            >
              <div
                id="audio-progress-fill"
                style={{ width: `${progressPercent}%` }}
                className="h-full bg-gradient-to-r from-amber-600 via-amber-500 to-amber-400 rounded-full relative"
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>

            <div className="flex justify-between items-center text-xs text-neutral-400 font-mono mt-1.5">
              <span>{formatTime(currentTime)}</span>
              <AudioVisualizer isPlaying={isPlaying} barCount={20} />
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Main Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            {/* Playback rate & skip */}
            <div className="flex items-center gap-2">
              <button
                id="skip-back-btn"
                onClick={() => handleSkip(-5)}
                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800/60 transition-colors"
                title="Назад на 5 секунд"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Central Play/Pause Button */}
              <button
                id="play-pause-btn"
                onClick={onPlayPause}
                className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 flex items-center justify-center transition-transform active:scale-95 shadow-lg shadow-amber-500/25 cursor-pointer"
                aria-label={isPlaying ? "Пауза" : "Слушать рассказ"}
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                )}
              </button>

              <button
                id="skip-forward-btn"
                onClick={() => handleSkip(10)}
                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800/60 transition-colors"
                title="Вперед на 10 секунд"
              >
                <RotateCw className="w-4 h-4" />
              </button>

              {/* Speed switcher */}
              <div className="flex items-center bg-neutral-950/60 border border-neutral-800 rounded-xl p-0.5 ml-2 text-xs">
                {[0.8, 1.0, 1.2].map((rate) => (
                  <button
                    key={rate}
                    id={`speed-btn-${rate}`}
                    onClick={() => onChangePlaybackRate(rate)}
                    className={`px-2 py-1 rounded-lg font-medium transition-colors ${
                      playbackRate === rate
                        ? "bg-amber-500/20 text-amber-300 font-bold"
                        : "text-neutral-400 hover:text-neutral-200"
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>

            {/* Volume and Download */}
            <div className="flex items-center gap-3">
              {/* Volume Slider */}
              <div className="hidden sm:flex items-center gap-2 bg-neutral-950/40 border border-neutral-800/80 px-3 py-1.5 rounded-xl">
                <button
                  id="mute-toggle-btn"
                  onClick={handleToggleMute}
                  className="text-neutral-400 hover:text-neutral-200 transition-colors"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  id="volume-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    onChangeVolume(val);
                    if (isMuted && val > 0) setIsMuted(false);
                  }}
                  className="w-16 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  aria-label="Громкость диктора"
                />
              </div>

              {/* Download Audio */}
              <a
                id="download-audio-btn"
                href={audioUrl}
                download="Klyuch_Poslednyaya_Noch_Istorii_Posle_Polunochi.wav"
                className="p-2.5 rounded-xl border border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-amber-300 hover:border-amber-500/40 transition-all flex items-center gap-1.5 text-xs font-medium"
                title="Скачать аудиокнигу (.wav)"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Скачать WAV</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
