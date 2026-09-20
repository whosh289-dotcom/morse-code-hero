import React, { useState } from "react";
import { X, Volume2, Activity, Play, Check } from "lucide-react";
import { playMorse } from "../lib/morse";

export interface AudioSettings {
  freq: number;
  volume: number;
  waveform: OscillatorType;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AudioSettings;
  setSettings: React.Dispatch<React.SetStateAction<AudioSettings>>;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  setSettings,
}) => {
  const [testing, setTesting] = useState(false);

  if (!isOpen) return null;

  const testAudio = async () => {
    if (testing) return;
    setTesting(true);
    const p = playMorse("... --- ...", {
      freq: settings.freq,
      volume: settings.volume,
      waveform: settings.waveform,
      wpm: 20,
    });
    await p.done;
    setTesting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            <h3 className="font-mono text-lg font-bold text-foreground">Audio & Sidetone Settings</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 pt-5">
          {/* Sidetone Pitch Frequency */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Tone Pitch / Frequency
              </label>
              <span className="font-mono text-sm font-bold text-primary">{settings.freq} Hz</span>
            </div>
            <input
              type="range"
              min={300}
              max={1200}
              step={25}
              value={settings.freq}
              onChange={(e) =>
                setSettings((s) => ({ ...s, freq: Number(e.target.value) }))
              }
              className="w-full cursor-pointer accent-primary"
            />
            <div className="flex justify-between text-[11px] text-muted-foreground mt-1 font-mono">
              <span>300 Hz (Low)</span>
              <span>600 Hz (Standard CW)</span>
              <span>1200 Hz (High)</span>
            </div>
          </div>

          {/* Volume Control */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Volume
              </label>
              <span className="font-mono text-sm font-bold text-primary">
                {Math.round(settings.volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={settings.volume}
              onChange={(e) =>
                setSettings((s) => ({ ...s, volume: Number(e.target.value) }))
              }
              className="w-full cursor-pointer accent-primary"
            />
          </div>

          {/* Oscillator Waveform */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
              Waveform Shape (Timbre)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["sine", "triangle", "square", "sawtooth"] as OscillatorType[]).map((type) => {
                const isSelected = settings.waveform === type;
                return (
                  <button
                    key={type}
                    onClick={() => setSettings((s) => ({ ...s, waveform: type }))}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-xs font-medium capitalize transition ${
                      isSelected
                        ? "border-primary bg-primary/15 text-primary font-bold shadow-sm"
                        : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    <span>{type}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-primary" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Test & Save */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <button
              onClick={testAudio}
              disabled={testing}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition hover:bg-accent disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 text-primary" />
              {testing ? "Testing..." : "Test Audio (SOS)"}
            </button>
            <button
              onClick={onClose}
              className="rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
