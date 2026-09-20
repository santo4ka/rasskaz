import React from "react";

interface AudioVisualizerProps {
  isPlaying: boolean;
  barCount?: number;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  isPlaying,
  barCount = 28,
}) => {
  return (
    <div id="audio-visualizer-container" className="flex items-center gap-[3px] h-8 px-2">
      {Array.from({ length: barCount }).map((_, i) => {
        // Staggered animated height based on index
        const heightPercent = isPlaying
          ? 20 + Math.sin((i / barCount) * Math.PI) * 65 + (i % 3) * 6
          : 12;
        const animationDelay = `${(i % 7) * 0.14}s`;
        const animationDuration = `${0.6 + (i % 5) * 0.15}s`;

        return (
          <div
            key={i}
            id={`visualizer-bar-${i}`}
            style={{
              height: `${heightPercent}%`,
              animationDelay,
              animationDuration,
            }}
            className={`w-[2.5px] rounded-full transition-all duration-300 ${
              isPlaying
                ? "bg-amber-400/80 animate-pulse"
                : "bg-neutral-700/50"
            }`}
          />
        );
      })}
    </div>
  );
};
