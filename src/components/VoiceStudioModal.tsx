import React, { useState } from "react";
import { VoiceOption } from "../types";
import { Mic, X, Check, Loader2, Sparkles, Sliders } from "lucide-react";

interface VoiceStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentVoice: VoiceOption;
  onSelectVoice: (voice: VoiceOption) => void;
  onRegenerate: (voice: VoiceOption, customPrompt?: string) => Promise<void>;
  isGenerating: boolean;
}

export const VoiceStudioModal: React.FC<VoiceStudioModalProps> = ({
  isOpen,
  onClose,
  currentVoice,
  onSelectVoice,
  onRegenerate,
  isGenerating,
}) => {
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>(currentVoice);
  const [tempoDirection, setTempoDirection] = useState("Медленный, задумчивый темп с глубокими паузами перед ключевыми фразами");

  if (!isOpen) return null;

  const handleGenerate = async () => {
    onSelectVoice(selectedVoice);
    await onRegenerate(selectedVoice, tempoDirection);
    onClose();
  };

  const voices: { id: VoiceOption; title: string; subtitle: string; tag: string }[] = [
    {
      id: "Charon",
      title: "Харон (Charon)",
      subtitle: "Зрелый, глубокий и тёплый мужской баритон. Идеален для ночных размышлений и личных исповедей.",
      tag: "Рекомендуемый",
    },
    {
      id: "Fenrir",
      title: "Фенрир (Fenrir)",
      subtitle: "Низкий, плотный и строгий голос с кинематографическим драматизмом.",
      tag: "Драматический",
    },
    {
      id: "Puck",
      title: "Пак (Puck)",
      subtitle: "Более живой, чуткий и выразительный тембр с чуткой реакцией на знаки препинания.",
      tag: "Эмоциональный",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-md animate-fadeIn">
      <div
        id="voice-studio-modal"
        className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl relative"
      >
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-100">
                Студия озвучки (Voice Actor Studio)
              </h2>
              <p className="text-xs text-neutral-400">
                Спецификация голоса чтеца аудиокниги
              </p>
            </div>
          </div>
          <button
            id="close-voice-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Voice specifications card */}
        <div className="bg-neutral-950/70 border border-neutral-800/80 rounded-2xl p-4 mb-6 text-xs text-neutral-300 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-semibold uppercase tracking-wider text-[11px]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Требования к озвучиванию рассказа</span>
          </div>
          <p className="leading-relaxed text-neutral-400">
            • <strong className="text-neutral-200">Тембр:</strong> Зрелый, глубокий и богатый мужской голос.
          </p>
          <p className="leading-relaxed text-neutral-400">
            • <strong className="text-neutral-200">Эмоция:</strong> Личный, жизненный рассказ от первого лица с атмосферой тихой ночи.
          </p>
          <p className="leading-relaxed text-neutral-400">
            • <strong className="text-neutral-200">Пунктуация и ритм:</strong> Медленное дыхание, глубокие паузы у запятых и смысловых строк, драматический вес каждого слова.
          </p>
        </div>

        {/* Voice selection */}
        <div className="space-y-3 mb-6">
          <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider block">
            Выберите голос диктора:
          </label>
          {voices.map((v) => {
            const isSelected = selectedVoice === v.id;
            return (
              <div
                key={v.id}
                id={`voice-option-${v.id}`}
                onClick={() => setSelectedVoice(v.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? "bg-amber-950/30 border-amber-500/70 shadow-md shadow-amber-950/30"
                    : "bg-neutral-950/40 border-neutral-800/80 hover:border-neutral-700 hover:bg-neutral-950/60"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-neutral-200">
                      {v.title}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-amber-500/10 text-amber-300 border border-amber-500/20">
                      {v.tag}
                    </span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                </div>
                <p className="text-xs text-neutral-400 leading-normal">
                  {v.subtitle}
                </p>
              </div>
            );
          })}
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
          <button
            id="cancel-voice-btn"
            onClick={onClose}
            className="px-4 py-2 text-sm text-neutral-400 hover:text-neutral-200"
          >
            Отмена
          </button>
          <button
            id="apply-voice-btn"
            disabled={isGenerating}
            onClick={handleGenerate}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm transition-colors flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-amber-500/20"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Генерация озвучки...</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>Озвучить этим голосом</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
