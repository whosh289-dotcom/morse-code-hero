import React, { useState, useRef } from "react";
import {
  Play,
  Square,
  Copy,
  Download,
  Flashlight,
  Sliders,
  Check,
} from "lucide-react";
import {
  textToMorse,
  morseToText,
  playMorse,
  exportMorseToWavBlob,
} from "../lib/morse";
import { AudioSettings } from "../components/SettingsModal";

interface TranslatorProps {
  audioSettings: AudioSettings;
}

const PRESETS = [
  { label: "SOS (Emergency)", text: "SOS MAYDAY" },
  { label: "CQ DX (Calling All)", text: "CQ CQ DX" },
  { label: "73 (Best Regards)", text: "73 AND GOOD NIGHT" },
  { label: "Hello World", text: "HELLO WORLD" },
  { label: "Secret Code", text: "MISSION ACCOMPLISHED" },
];

export const Translator: React.FC<TranslatorProps> = ({ audioSettings }) => {
  const [text, setText] = useState("HELLO WORLD");
  const [morse, setMorse] = useState(textToMorse("HELLO WORLD"));
  const [wpm, setWpm] = useState(15);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeCharIndex, setActiveCharIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [isStrobeActive, setIsStrobeActive] = useState(false);
  const [strobeFlash, setStrobeFlash] = useState(false);

  const activePlaybackRef = useRef<{ stop: () => void } | null>(null);

  const handleTextChange = (val: string) => {
    setText(val);
    setMorse(textToMorse(val));
  };

  const handleMorseChange = (val: string) => {
    setMorse(val);
    setText(morseToText(val));
  };

  const handlePlayAudio = () => {
    if (isPlaying) {
      activePlaybackRef.current?.stop();
      setIsPlaying(false);
      setActiveCharIndex(null);
      return;
    }

    if (!morse) return;
    setIsPlaying(true);

    const playback = playMorse(morse, {
      freq: audioSettings.freq,
      waveform: audioSettings.waveform,
      volume: audioSettings.volume,
      wpm: wpm,
      onProgress: (idx) => {
        setActiveCharIndex(idx);
      },
      onDone: () => {
        setIsPlaying(false);
        setActiveCharIndex(null);
      },
    });

    activePlaybackRef.current = playback;
  };

  const handleDownloadWav = () => {
    if (!morse) return;
    const blob = exportMorseToWavBlob(morse, {
      freq: audioSettings.freq,
      wpm: wpm,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `morse-translation-${Date.now()}.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = (val: string, type: "text" | "morse") => {
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  // Optical Strobe Player
  const startOpticalStrobe = () => {
    if (!morse) return;
    setIsStrobeActive(true);

    const unit = 1200 / wpm; // ms
    let time = 0;

    const timeouts: ReturnType<typeof setTimeout>[] = [];

    for (let i = 0; i < morse.length; i++) {
      const ch = morse[i];
      if (ch === ".") {
        timeouts.push(setTimeout(() => setStrobeFlash(true), time));
        time += unit;
        timeouts.push(setTimeout(() => setStrobeFlash(false), time));
        time += unit;
      } else if (ch === "-") {
        timeouts.push(setTimeout(() => setStrobeFlash(true), time));
        time += unit * 3;
        timeouts.push(setTimeout(() => setStrobeFlash(false), time));
        time += unit;
      } else if (ch === " ") {
        time += unit * 2;
      } else if (ch === "/") {
        time += unit * 6;
      }
    }

    timeouts.push(
      setTimeout(() => {
        setIsStrobeActive(false);
        setStrobeFlash(false);
      }, time + 200)
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Fullscreen Optical Strobe Overlay */}
      {isStrobeActive && (
        <div
          className={`fixed inset-0 z-50 flex flex-col items-center justify-between p-8 transition-colors duration-75 ${
            strobeFlash ? "bg-white text-black" : "bg-black text-white"
          }`}
        >
          <div className="text-center font-mono text-xl font-bold">
            OPTICAL MORSE TRANSMISSION · BLINKING
          </div>
          <div className="font-mono text-3xl font-bold tracking-widest">
            {morse}
          </div>
          <button
            onClick={() => {
              setIsStrobeActive(false);
              setStrobeFlash(false);
            }}
            className="rounded-full bg-red-600 px-6 py-2.5 font-mono text-sm font-bold text-white shadow-lg hover:bg-red-700"
          >
            STOP STROBE
          </button>
        </div>
      )}

      {/* Header */}
      <div className="mb-6">
        <h1 className="font-mono text-3xl font-bold tracking-tight text-foreground sm:text-4xl flex items-center gap-3">
          <span>Morse Translator</span>
          <span className="rounded-full bg-primary/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-primary border border-primary/30">
            Bidirectional
          </span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Real-time two-way English ↔ Morse Code conversion with audio playback, optical strobe, and WAV export.
        </p>
      </div>

      {/* Quick Presets */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1">
          Presets:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => handleTextChange(p.text)}
            className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition hover:border-primary hover:bg-accent"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Dual Editor Grid */}
      <div className="grid gap-6 md:grid-cols-2 mb-6">
        {/* Text Input */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Plain Text (English)
            </span>
            <button
              onClick={() => handleCopy(text, "text")}
              disabled={!text}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-xs text-muted-foreground transition hover:text-foreground disabled:opacity-40"
            >
              {copied === "text" ? <Check className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
              <span>{copied === "text" ? "Copied" : "Copy"}</span>
            </button>
          </div>
          <textarea
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder="Type your message here..."
            rows={7}
            className="w-full flex-1 resize-none rounded-lg border border-border bg-background p-3 font-mono text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="mt-2 text-[11px] text-muted-foreground flex justify-between">
            <span>{text.length} characters</span>
            <span>Auto uppercase & prosigns support</span>
          </div>
        </div>

        {/* Morse Input */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Morse Code (· and −)
            </span>
            <button
              onClick={() => handleCopy(morse, "morse")}
              disabled={!morse}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-xs text-muted-foreground transition hover:text-foreground disabled:opacity-40"
            >
              {copied === "morse" ? <Check className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
              <span>{copied === "morse" ? "Copied" : "Copy"}</span>
            </button>
          </div>
          <textarea
            value={morse}
            onChange={(e) => handleMorseChange(e.target.value)}
            placeholder=".... . .-.. .-.. --- / .-- --- .-. .-.. -.."
            rows={7}
            className="w-full flex-1 resize-none rounded-lg border border-border bg-background p-3 font-mono text-base tracking-widest text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="mt-2 text-[11px] text-muted-foreground flex justify-between">
            <span>Space = letter gap</span>
            <span><code>/</code> = word gap</span>
          </div>
        </div>
      </div>

      {/* Synchronized Playback Character Stream */}
      {morse && (
        <div className="mb-6 rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Live Transmission Stream:
          </div>
          <div className="flex flex-wrap gap-1 font-mono text-lg tracking-widest p-3 bg-background rounded-lg border border-border overflow-x-auto">
            {morse.split("").map((ch, idx) => {
              const isCurrent = activeCharIndex === idx;
              return (
                <span
                  key={idx}
                  className={`rounded px-1 transition-all ${
                    isCurrent
                      ? "bg-primary text-primary-foreground font-bold scale-125 shadow-md"
                      : "text-foreground"
                  }`}
                >
                  {ch}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Playback & Action Controls Toolbar */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Playback Button */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handlePlayAudio}
            disabled={!morse}
            className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 font-mono text-sm font-bold shadow-md transition disabled:opacity-40 ${
              isPlaying
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            {isPlaying ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{isPlaying ? "Stop Audio" : "Play Morse Audio"}</span>
          </button>

          <button
            onClick={startOpticalStrobe}
            disabled={!morse || isStrobeActive}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs font-semibold text-foreground transition hover:bg-accent disabled:opacity-40"
          >
            <Flashlight className="h-4 w-4 text-amber-500" />
            <span>Screen Strobe</span>
          </button>

          <button
            onClick={handleDownloadWav}
            disabled={!morse}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs font-semibold text-foreground transition hover:bg-accent disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            <span>Download .WAV</span>
          </button>
        </div>

        {/* Speed Slider */}
        <div className="flex items-center gap-3">
          <Sliders className="h-4 w-4 text-muted-foreground" />
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Speed
          </label>
          <input
            type="range"
            min={5}
            max={35}
            value={wpm}
            onChange={(e) => setWpm(Number(e.target.value))}
            className="w-28 cursor-pointer accent-primary"
          />
          <span className="font-mono text-xs font-bold tabular-nums min-w-[50px]">
            {wpm} WPM
          </span>
        </div>
      </div>
    </div>
  );
};
