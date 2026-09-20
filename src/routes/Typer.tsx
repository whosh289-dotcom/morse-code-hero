import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Volume2,
  VolumeX,
  RotateCcw,
  Delete,
  Trash2,
  Copy,
  Download,
  Sliders,
  Sparkles,
  Radio,
  Check,
} from "lucide-react";
import {
  REVERSE_MORSE,
  playMorse,
  createContinuousTone,
  exportMorseToWavBlob,
} from "../lib/morse";
import { Oscilloscope } from "../components/Oscilloscope";
import { AudioSettings } from "../components/SettingsModal";

interface TyperProps {
  audioOn: boolean;
  setAudioOn: (on: boolean | ((prev: boolean) => boolean)) => void;
  audioSettings: AudioSettings;
}

export const Typer: React.FC<TyperProps> = ({
  audioOn,
  setAudioOn,
  audioSettings,
}) => {
  const [keyMode, setKeyMode] = useState<"straight" | "paddle">("straight");
  const [isPressed, setIsPressed] = useState(false);
  const [isDitPressed, setIsDitPressed] = useState(false);
  const [isDahPressed, setIsDahPressed] = useState(false);
  const [currentSymbol, setCurrentSymbol] = useState("");
  const [morse, setMorse] = useState("");
  const [text, setText] = useState("");
  const [wpm, setWpm] = useState(12);
  const [copied, setCopied] = useState<string | null>(null);

  // Timing derived from WPM
  const timings = useMemo(() => {
    const unit = 1200 / wpm; // ms
    return {
      unit,
      dashThreshold: unit * 2,
      letterGap: unit * 3.5,
      wordGap: unit * 8,
    };
  }, [wpm]);

  const timingsRef = useRef(timings);
  timingsRef.current = timings;

  const pressStart = useRef<number | null>(null);
  const letterTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wordTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const symbolRef = useRef("");

  // Continuous sound generator for straight key
  const toneGenRef = useRef<ReturnType<typeof createContinuousTone> | null>(null);
  const audioOnRef = useRef(audioOn);
  audioOnRef.current = audioOn;

  const audioSettingsRef = useRef(audioSettings);
  audioSettingsRef.current = audioSettings;

  const isSignalActive = isPressed || isDitPressed || isDahPressed;

  const commitLetter = useCallback(() => {
    const sym = symbolRef.current;
    if (!sym) return;
    symbolRef.current = "";
    setCurrentSymbol("");
    const letter = REVERSE_MORSE[sym];
    if (!letter) return;
    setText((t) => t + letter);
    setMorse((m) => (m ? m + " " + sym : sym));
  }, []);

  const commitWord = useCallback(() => {
    setText((t) => (t.endsWith(" ") || t === "" ? t : t + " "));
    setMorse((m) => (m && !m.endsWith("/ ") ? m + " / " : m));
  }, []);

  // Manual Straight Key Handlers
  const startStraightPress = useCallback(() => {
    if (pressStart.current !== null) return;
    if (letterTimer.current) clearTimeout(letterTimer.current);
    if (wordTimer.current) clearTimeout(wordTimer.current);

    pressStart.current = performance.now();
    setIsPressed(true);

    if (audioOnRef.current) {
      if (!toneGenRef.current) {
        toneGenRef.current = createContinuousTone(
          audioSettingsRef.current.freq,
          audioSettingsRef.current.waveform,
          audioSettingsRef.current.volume
        );
      }
      toneGenRef.current.start();
    }
  }, []);

  const endStraightPress = useCallback(() => {
    if (pressStart.current === null) return;
    const dur = performance.now() - pressStart.current;
    pressStart.current = null;
    setIsPressed(false);

    if (toneGenRef.current) {
      toneGenRef.current.stop();
    }

    const { dashThreshold, letterGap, wordGap } = timingsRef.current;
    const symbol = dur >= dashThreshold ? "-" : ".";
    symbolRef.current += symbol;
    setCurrentSymbol(symbolRef.current);

    letterTimer.current = setTimeout(() => commitLetter(), letterGap);
    wordTimer.current = setTimeout(() => commitWord(), wordGap);
  }, [commitLetter, commitWord]);

  // Paddle Key Handlers (Dit & Dah explicit)
  const sendSymbol = useCallback(
    (sym: "." | "-") => {
      if (letterTimer.current) clearTimeout(letterTimer.current);
      if (wordTimer.current) clearTimeout(wordTimer.current);

      if (sym === ".") setIsDitPressed(true);
      else setIsDahPressed(true);

      symbolRef.current += sym;
      setCurrentSymbol(symbolRef.current);

      if (audioOnRef.current) {
        playMorse(sym, {
          freq: audioSettingsRef.current.freq,
          waveform: audioSettingsRef.current.waveform,
          volume: audioSettingsRef.current.volume,
          wpm: wpm,
        });
      }

      setTimeout(() => {
        setIsDitPressed(false);
        setIsDahPressed(false);
      }, (sym === "." ? timingsRef.current.unit : timingsRef.current.unit * 3));

      letterTimer.current = setTimeout(() => commitLetter(), timingsRef.current.letterGap);
      wordTimer.current = setTimeout(() => commitWord(), timingsRef.current.wordGap);
    },
    [commitLetter, commitWord, wpm]
  );

  // Global Keyboard Listener
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;

      if (keyMode === "straight") {
        if ((e.code === "Space" || e.key === "." || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startStraightPress();
        }
      } else {
        // Paddle mode: '[' or 'j' for Dit, ']' or 'k' for Dah
        if ((e.key === "[" || e.key === "j" || e.key === "J" || e.key === ".") && !e.repeat) {
          e.preventDefault();
          sendSymbol(".");
        } else if ((e.key === "]" || e.key === "k" || e.key === "K" || e.key === "/") && !e.repeat) {
          e.preventDefault();
          sendSymbol("-");
        }
      }
    };

    const ku = (e: KeyboardEvent) => {
      if (keyMode === "straight") {
        if (e.code === "Space" || e.key === "." || e.key === "Enter") {
          e.preventDefault();
          endStraightPress();
        }
      }
    };

    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, [keyMode, startStraightPress, endStraightPress, sendSymbol]);

  const clearAll = () => {
    setText("");
    setMorse("");
    setCurrentSymbol("");
    symbolRef.current = "";
    if (letterTimer.current) clearTimeout(letterTimer.current);
    if (wordTimer.current) clearTimeout(wordTimer.current);
  };

  const backspace = () => {
    if (currentSymbol) {
      symbolRef.current = symbolRef.current.slice(0, -1);
      setCurrentSymbol(symbolRef.current);
      return;
    }
    setText((t) => t.slice(0, -1));
    setMorse((m) => m.replace(/\s*\/\s*$|\s*[.-]+$/, ""));
  };

  const replay = () => {
    if (!morse) return;
    playMorse(morse, {
      freq: audioSettings.freq,
      waveform: audioSettings.waveform,
      volume: audioSettings.volume,
      wpm: wpm,
    });
  };

  const downloadAudio = () => {
    if (!morse) return;
    const blob = exportMorseToWavBlob(morse, {
      freq: audioSettings.freq,
      wpm: wpm,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `morse-${Date.now()}.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = (val: string, type: "text" | "morse") => {
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-mono text-3xl font-bold tracking-tight text-foreground sm:text-4xl flex items-center gap-3">
            <span>Morse Typer</span>
            <span className="rounded-full bg-primary/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-primary border border-primary/30">
              {wpm} WPM
            </span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {keyMode === "straight"
              ? "Hold Space or tap the Key. Short = dit (·), Long = dah (−). Pauses create letter & word spaces."
              : "Dual Paddle Keyer: Tap Left for Dit (·), Right for Dah (−)."}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center rounded-lg border border-border bg-card p-1 self-start md:self-auto">
          <button
            onClick={() => setKeyMode("straight")}
            className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium transition ${
              keyMode === "straight"
                ? "bg-primary text-primary-foreground font-bold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Straight Key
          </button>
          <button
            onClick={() => setKeyMode("paddle")}
            className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium transition ${
              keyMode === "paddle"
                ? "bg-primary text-primary-foreground font-bold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Iambic Paddle
          </button>
        </div>
      </div>

      {/* Speed & Audio Controls Bar */}
      <div className="mb-6 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-3">
            <Sliders className="h-4 w-4 text-muted-foreground" />
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Speed
            </label>
            <input
              type="range"
              min={4}
              max={30}
              value={wpm}
              onChange={(e) => setWpm(Number(e.target.value))}
              className="flex-1 min-w-[140px] cursor-pointer accent-primary"
            />
            <span className="font-mono text-sm font-bold tabular-nums min-w-[50px]">
              {wpm} WPM
            </span>
          </div>

          <div className="text-[11px] text-muted-foreground font-mono flex items-center gap-3">
            <span>dit: {Math.round(timings.unit)}ms</span>
            <span>dah: {Math.round(timings.unit * 3)}ms</span>
            <span className="hidden md:inline">letter gap: {Math.round(timings.letterGap)}ms</span>
          </div>
        </div>
      </div>

      {/* Main Output Box */}
      <div className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
        {/* Output Action Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Decoded Output
            </span>
            {text && (
              <span className="rounded bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                {text.length} chars
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setAudioOn((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                audioOn
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:bg-accent"
              }`}
            >
              {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{audioOn ? "Sound ON" : "Muted"}</span>
            </button>

            <button
              onClick={replay}
              disabled={!morse}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-accent disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay</span>
            </button>

            <button
              onClick={downloadAudio}
              disabled={!morse}
              title="Download as WAV Audio"
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-accent disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span>WAV</span>
            </button>

            <button
              onClick={() => copyToClipboard(text, "text")}
              disabled={!text}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-accent disabled:opacity-40"
            >
              {copied === "text" ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
              <span>Copy</span>
            </button>

            <button
              onClick={backspace}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-accent"
            >
              <Delete className="h-3.5 w-3.5" />
              <span>⌫</span>
            </button>

            <button
              onClick={clearAll}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-destructive transition hover:bg-destructive/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Text Display */}
        <div className="min-h-[90px] rounded-lg border border-dashed border-border bg-background/80 p-4 font-mono text-2xl font-semibold tracking-wide text-foreground break-words">
          {text || <span className="text-muted-foreground/40 font-normal">Start tapping to type words...</span>}
          {currentSymbol && (
            <span className="ml-1 inline-flex items-center rounded bg-primary/20 px-1.5 py-0.5 text-lg font-bold text-primary animate-pulse">
              [{currentSymbol}]
            </span>
          )}
          <span className="ml-0.5 animate-pulse text-primary font-bold">▍</span>
        </div>

        {/* Raw Morse Stream */}
        <div className="min-h-[44px] rounded-lg bg-muted/60 p-3 font-mono text-sm tracking-widest text-muted-foreground break-all flex items-center justify-between">
          <div>
            {morse || <span className="opacity-40 font-mono">·−· ·−· ·−· (Morse stream)</span>}
            {currentSymbol && <span className="font-bold text-foreground"> {currentSymbol}</span>}
          </div>
          {morse && (
            <button
              onClick={() => copyToClipboard(morse, "morse")}
              className="text-[10px] text-muted-foreground hover:text-foreground font-mono ml-2 underline"
            >
              {copied === "morse" ? "Copied!" : "copy morse"}
            </button>
          )}
        </div>

        {/* Real-time Oscilloscope */}
        <Oscilloscope isActive={isSignalActive} height={56} />
      </div>

      {/* Interactive Keying Zone */}
      {keyMode === "straight" ? (
        <div className="flex flex-col items-center justify-center py-6">
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              startStraightPress();
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              endStraightPress();
            }}
            onPointerLeave={() => {
              if (pressStart.current !== null) endStraightPress();
            }}
            onContextMenu={(e) => e.preventDefault()}
            className={`group relative flex h-40 w-40 select-none flex-col items-center justify-center rounded-full border-4 font-mono transition-all duration-75 active:scale-95 ${
              isPressed
                ? "border-primary bg-primary text-primary-foreground shadow-lg telegraph-active"
                : "border-border bg-card text-foreground shadow-md hover:border-primary/50 hover:bg-accent"
            }`}
            style={{ touchAction: "none" }}
          >
            <Radio className={`h-8 w-8 mb-1 ${isPressed ? "scale-110 text-primary-foreground" : "text-primary"}`} />
            <span className="text-base font-bold tracking-wider">
              {isPressed ? "KEY DOWN" : "TELEGRAPH"}
            </span>
            <span className="text-[10px] opacity-75">
              {isPressed ? "TRANSMITTING" : "TAP / HOLD"}
            </span>
          </button>
          <div className="mt-4 flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <span>Or press</span>
            <kbd className="rounded border border-border bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">
              Space
            </kbd>
            <span>/</span>
            <kbd className="rounded border border-border bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">
              Enter
            </kbd>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-4">
          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            {/* Dit Paddle */}
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                sendSymbol(".");
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 p-8 font-mono transition-all active:scale-95 ${
                isDitPressed
                  ? "border-primary bg-primary text-primary-foreground shadow-lg"
                  : "border-border bg-card text-foreground shadow hover:bg-accent"
              }`}
              style={{ touchAction: "none" }}
            >
              <span className="text-4xl font-extrabold mb-1">·</span>
              <span className="text-sm font-bold uppercase tracking-wider">DIT (Dot)</span>
              <span className="text-[11px] text-muted-foreground mt-2">
                Key <kbd className="font-bold border border-border px-1 rounded bg-muted">[</kbd> or <kbd className="font-bold border border-border px-1 rounded bg-muted">J</kbd>
              </span>
            </button>

            {/* Dah Paddle */}
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                sendSymbol("-");
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 p-8 font-mono transition-all active:scale-95 ${
                isDahPressed
                  ? "border-primary bg-primary text-primary-foreground shadow-lg"
                  : "border-border bg-card text-foreground shadow hover:bg-accent"
              }`}
              style={{ touchAction: "none" }}
            >
              <span className="text-4xl font-extrabold mb-1">−</span>
              <span className="text-sm font-bold uppercase tracking-wider">DAH (Dash)</span>
              <span className="text-[11px] text-muted-foreground mt-2">
                Key <kbd className="font-bold border border-border px-1 rounded bg-muted">]</kbd> or <kbd className="font-bold border border-border px-1 rounded bg-muted">K</kbd>
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
