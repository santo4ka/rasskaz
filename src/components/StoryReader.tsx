import React, { useState } from "react";
import { Paragraph } from "../types";
import { Play, Sparkles, BookOpen, Check, Copy } from "lucide-react";

interface StoryReaderProps {
  paragraphs: Paragraph[];
  currentTime: number;
  onSeek: (time: number) => void;
  isPlaying: boolean;
}

export const StoryReader: React.FC<StoryReaderProps> = ({
  paragraphs,
  currentTime,
  onSeek,
  isPlaying,
}) => {
  const [showMoodNotes, setShowMoodNotes] = useState(true);
  const [copied, setCopied] = useState(false);

  // Determine active paragraph based on currentTime
  let activeIndex = -1;
  for (let i = paragraphs.length - 1; i >= 0; i--) {
    const pTime = paragraphs[i].approxStartTime ?? 0;
    if (currentTime >= pTime) {
      activeIndex = i;
      break;
    }
  }

  const handleCopyStory = () => {
    const fullText = paragraphs.map((p) => p.text).join("\n\n");
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="story-reader-card" className="bg-neutral-900/60 backdrop-blur-md border border-neutral-800/80 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
      {/* Decorative subtle background ambient light */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-orange-500/5 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

      {/* Reader Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-neutral-800/70 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-neutral-200 uppercase">
              Текст рассказа с интонациями
            </h3>
            <p className="text-xs text-neutral-400">
              Нажмите на любую фразу для перехода к ней в аудиозаписи
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="toggle-mood-notes-btn"
            onClick={() => setShowMoodNotes(!showMoodNotes)}
            className={`text-xs px-3 py-1.5 rounded-lg border font-medium flex items-center gap-1.5 transition-all ${
              showMoodNotes
                ? "bg-amber-950/40 border-amber-500/40 text-amber-300"
                : "bg-neutral-950/60 border-neutral-800 text-neutral-400 hover:text-neutral-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Интонации чтеца</span>
          </button>

          <button
            id="copy-text-btn"
            onClick={handleCopyStory}
            className="text-xs px-3 py-1.5 rounded-lg border border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200 transition-colors flex items-center gap-1.5"
            title="Скопировать текст рассказа"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Скопировано" : "Копия"}</span>
          </button>
        </div>
      </div>

      {/* Paragraph list */}
      <div className="space-y-6 relative z-10 max-w-3xl mx-auto">
        {paragraphs.map((p, idx) => {
          const isActive = idx === activeIndex && isPlaying;
          const isPast = idx < activeIndex;

          return (
            <div
              key={p.id}
              id={`paragraph-${p.id}`}
              onClick={() => {
                if (p.approxStartTime !== undefined) {
                  onSeek(p.approxStartTime);
                }
              }}
              className={`group cursor-pointer rounded-2xl p-4 sm:p-5 transition-all duration-300 border ${
                isActive
                  ? "bg-gradient-to-r from-amber-950/40 via-neutral-900/90 to-neutral-900/60 border-amber-500/50 shadow-lg shadow-amber-950/30 scale-[1.01]"
                  : "bg-neutral-950/30 border-transparent hover:border-neutral-800/80 hover:bg-neutral-900/40"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`shrink-0 text-xs font-mono pt-1 transition-colors ${
                    isActive
                      ? "text-amber-400 font-bold"
                      : isPast
                      ? "text-neutral-600"
                      : "text-neutral-500 group-hover:text-neutral-300"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>

                <div className="flex-1 min-w-0">
                  <p
                    className={`font-narrative text-lg sm:text-2xl leading-relaxed tracking-wide transition-all duration-300 ${
                      isActive
                        ? "text-amber-100 font-medium drop-shadow-sm"
                        : isPast
                        ? "text-neutral-300"
                        : "text-neutral-400 group-hover:text-neutral-200"
                    }`}
                  >
                    {p.text}
                  </p>

                  {showMoodNotes && p.mood && (
                    <div className="mt-2.5 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500/50 shrink-0" />
                      <span className="text-xs text-amber-400/80 italic font-sans tracking-normal">
                        {p.mood}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  id={`play-paragraph-btn-${p.id}`}
                  className={`shrink-0 p-1.5 rounded-full border transition-all ${
                    isActive
                      ? "bg-amber-500 text-neutral-950 border-amber-400 shadow-md shadow-amber-500/40"
                      : "opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-neutral-100 border-neutral-700 bg-neutral-800/60"
                  }`}
                  aria-label={`Прослушать фрагмент ${idx + 1}`}
                >
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
