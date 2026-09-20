import React, { useEffect, useRef } from "react";
import { drawWaveform } from "../lib/audio-visualizer";

interface OscilloscopeProps {
  isActive: boolean;
  color?: string;
  height?: number;
}

export const Oscilloscope: React.FC<OscilloscopeProps> = ({
  isActive,
  color = "#3b82f6",
  height = 64,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const render = () => {
      drawWaveform(ctx, canvas.width, canvas.height, isActive, color);
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isActive, color]);

  return (
    <div className="relative w-full overflow-hidden rounded-lg border border-border bg-black/40 shadow-inner">
      <canvas
        ref={canvasRef}
        width={600}
        height={height}
        className="w-full h-full block"
      />
      <div className="absolute top-1.5 left-2 flex items-center gap-1.5 pointer-events-none">
        <span
          className={`inline-block h-1.5 w-1.5 rounded-full ${
            isActive ? "bg-primary animate-ping" : "bg-muted-foreground/40"
          }`}
        />
        <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground/70">
          OSCILLOSCOPE {isActive ? "· SIGNAL ACTIVE" : "· READY"}
        </span>
      </div>
    </div>
  );
};
