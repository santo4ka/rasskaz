import React, { useState, useRef, useEffect } from "react";
import { INITIAL_STORY } from "./storyData";
import { VoiceOption } from "./types";
import { AudioPlayer } from "./components/AudioPlayer";
import { StoryReader } from "./components/StoryReader";
import { AmbientSoundControl } from "./components/AmbientSoundControl";
import { VoiceStudioModal } from "./components/VoiceStudioModal";
import { Moon, Sparkles, AlertCircle, RefreshCw } from "lucide-react";

export default function App() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(55.5); // pre-measured duration
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [volume, setVolume] = useState(0.9);
  const [audioUrl, setAudioUrl] = useState("/narration.wav");

  const [currentVoice, setCurrentVoice] = useState<VoiceOption>("Charon");
  const [isVoiceStudioOpen, setIsVoiceStudioOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Play / Pause toggle
  const handlePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => {
        console.warn("Audio play prevented:", err);
      });
    }
  };

  // Seek handler
  const handleSeek = (time: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    setCurrentTime(time);
    if (!isPlaying) {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  // Playback rate handler
  const handlePlaybackRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  // Volume handler
  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  // Regenerate voice with Gemini TTS API
  const handleRegenerate = async (voice: VoiceOption, customPrompt?: string) => {
    setIsGenerating(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          voice,
          customPrompt,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Не удалось сгенерировать новую озвучку");
      }

      const blob = await response.blob();
      const newUrl = URL.createObjectURL(blob);
      setAudioUrl(newUrl);
      setCurrentVoice(voice);

      if (audioRef.current) {
        audioRef.current.src = newUrl;
        audioRef.current.load();
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Ошибка при обращении к студии озвучки");
    } finally {
      setIsGenerating(false);
    }
  };

  // Synchronize audio element state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => {
      if (!isNaN(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const onEnded = () => setIsPlaying(false);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-between selection:bg-amber-900/50 selection:text-amber-200">
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="auto"
      />

      {/* Main Header */}
      <header className="border-b border-neutral-900/80 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Moon className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-widest text-amber-400/90 font-bold block">
                Истории после полуночи
              </span>
              <span className="text-[11px] text-neutral-400 block -mt-0.5">
                Аудиоспектакль • Серия 1
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="header-voice-studio-btn"
              onClick={() => setIsVoiceStudioOpen(true)}
              className="text-xs px-3 py-1.5 rounded-xl border border-neutral-800 bg-neutral-900/80 hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Голос: {currentVoice}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Error notification banner if any */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800 text-rose-200 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-xs text-rose-400 underline hover:text-rose-200"
            >
              Закрыть
            </button>
          </div>
        )}

        {/* Audiobook Main Player */}
        <AudioPlayer
          audioRef={audioRef}
          isPlaying={isPlaying}
          onPlayPause={handlePlayPause}
          currentTime={currentTime}
          duration={duration}
          onSeek={handleSeek}
          playbackRate={playbackRate}
          onChangePlaybackRate={handlePlaybackRateChange}
          volume={volume}
          onChangeVolume={handleVolumeChange}
          onOpenVoiceStudio={() => setIsVoiceStudioOpen(true)}
          currentVoice={currentVoice}
          audioUrl={audioUrl}
        />

        {/* Ambient Soundscape Controller */}
        <AmbientSoundControl />

        {/* Narrative Reader with Highlighting and Stage Directions */}
        <StoryReader
          paragraphs={INITIAL_STORY.paragraphs}
          currentTime={currentTime}
          onSeek={handleSeek}
          isPlaying={isPlaying}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-900 bg-neutral-950 py-8 px-4 text-center text-xs text-neutral-500">
        <div className="max-w-md mx-auto space-y-2">
          <p className="font-narrative text-sm text-neutral-400 italic">
            «Пока однажды не наступает день, когда тебе приходится закрыть эту дверь и уйти...»
          </p>
          <p className="text-[11px] text-neutral-600">
            Зрелый и глубокий мужской голос • Живой рассказ • Студия Gemini Voice Synthesis
          </p>
        </div>
      </footer>

      {/* Voice Studio Modal */}
      <VoiceStudioModal
        isOpen={isVoiceStudioOpen}
        onClose={() => setIsVoiceStudioOpen(false)}
        currentVoice={currentVoice}
        onSelectVoice={(v) => setCurrentVoice(v)}
        onRegenerate={handleRegenerate}
        isGenerating={isGenerating}
      />
    </div>
  );
}
