import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { REVERSE_MORSE, playMorse } from "@/lib/morse";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Morse Typer — Tap Key to Type in Morse Code" },
      {
        name: "description",
        content:
          "Type words in Morse code by tapping a single key. Short tap for a dot, long tap for a dash. Auto letter and word spacing based on your pause length.",
      },
      { property: "og:title", content: "Morse Typer" },
      {
        property: "og:description",
        content:
          "Tap-to-type Morse code with automatic letter and word spacing.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const [pressed, setPressed] = useState(false);
  const [currentSymbol, setCurrentSymbol] = useState("");
  const [morse, setMorse] = useState("");
  const [text, setText] = useState("");
  const [audioOn, setAudioOn] = useState(true);
  const [wpm, setWpm] = useState(8); // slower default so beginners can react

  // Timing derived from WPM. unit(ms) = 1200 / wpm.
  const timings = useMemo(() => {
    const unit = 1200 / wpm;
    return {
      unit,
      dashThreshold: unit * 2,
      letterGap: unit * 4, // a bit more forgiving than the 3-unit standard
      wordGap: unit * 12, // give plenty of time before auto-inserting a space
    };
  }, [wpm]);
  const timingsRef = useRef(timings);
  timingsRef.current = timings;

  const pressStart = useRef<number | null>(null);
  const letterTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wordTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const symbolRef = useRef("");
  const audioRef = useRef<{ stop: () => void } | null>(null);
  const audioOnRef = useRef(audioOn);
  audioOnRef.current = audioOn;

  const commitLetter = useCallback(() => {
    const sym = symbolRef.current;
    if (!sym) return;
    symbolRef.current = "";
    setCurrentSymbol("");
    const letter = REVERSE_MORSE[sym];
    if (!letter) return; // skip unknown sequences instead of inserting "?"
    setText((t) => t + letter);
    setMorse((m) => (m ? m + " " + sym : sym));
  }, []);

  const commitWord = useCallback(() => {
    setText((t) => (t.endsWith(" ") || t === "" ? t : t + " "));
    setMorse((m) => (m && !m.endsWith("/ ") ? m + " / " : m));
  }, []);

  const startPress = useCallback(() => {
    if (pressStart.current !== null) return;
    if (letterTimer.current) clearTimeout(letterTimer.current);
    if (wordTimer.current) clearTimeout(wordTimer.current);
    pressStart.current = performance.now();
    setPressed(true);
    if (audioOnRef.current) {
      audioRef.current?.stop();
      try {
        const AC =
          window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AC();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 600;
        osc.type = "sine";
        gain.gain.value = 0.25;
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        audioRef.current = {
          stop: () => {
            try {
              gain.gain.setValueAtTime(0, ctx.currentTime);
              osc.stop();
              ctx.close();
            } catch {}
          },
        };
      } catch {}
    }
  }, []);

  const endPress = useCallback(() => {
    if (pressStart.current === null) return;
    const dur = performance.now() - pressStart.current;
    pressStart.current = null;
    setPressed(false);
    audioRef.current?.stop();
    audioRef.current = null;

    const { dashThreshold, letterGap, wordGap } = timingsRef.current;
    const symbol = dur >= dashThreshold ? "-" : ".";
    symbolRef.current += symbol;
    setCurrentSymbol(symbolRef.current);

    letterTimer.current = setTimeout(() => commitLetter(), letterGap);
    wordTimer.current = setTimeout(() => commitWord(), wordGap);
  }, [commitLetter, commitWord]);

  useEffect(() => {
    const isKey = (e: KeyboardEvent) =>
      e.code === "Space" || e.key === "." || e.key === "Enter";
    const kd = (e: KeyboardEvent) => {
      if (!isKey(e) || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      e.preventDefault();
      startPress();
    };
    const ku = (e: KeyboardEvent) => {
      if (!isKey(e)) return;
      e.preventDefault();
      endPress();
    };
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, [startPress, endPress]);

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

  const replay = async () => {
    if (!morse) return;
    const p = playMorse(morse, { unit: timings.unit });
    audioRef.current = p;
    await p.done;
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <header className="mb-8">
          <h1 className="font-mono text-4xl font-bold tracking-tight">
            Morse Typer
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Hold{" "}
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-xs">
              Space
            </kbd>{" "}
            — short tap = dot, long hold = dash. Pause for letter/word breaks.
          </p>
        </header>

        <div className="mb-6 rounded-lg border border-border bg-card p-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="text-xs uppercase tracking-wider text-muted-foreground">
              Speed
            </label>
            <input
              type="range"
              min={3}
              max={25}
              value={wpm}
              onChange={(e) => setWpm(Number(e.target.value))}
              className="flex-1 min-w-[160px]"
            />
            <span className="font-mono text-sm tabular-nums">
              {wpm} WPM
            </span>
            <span className="hidden text-xs text-muted-foreground sm:inline">
              dot {Math.round(timings.unit)}ms · dash ≥{" "}
              {Math.round(timings.dashThreshold)}ms · letter{" "}
              {Math.round(timings.letterGap)}ms · word{" "}
              {Math.round(timings.wordGap)}ms
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              Output
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setAudioOn((v) => !v)}
                role="switch"
                aria-checked={audioOn}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition ${
                  audioOn
                    ? "border-primary bg-primary/20 text-foreground"
                    : "border-border bg-background text-muted-foreground"
                }`}
              >
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    audioOn ? "bg-primary" : "bg-muted-foreground"
                  }`}
                />
                {audioOn ? "🔊 Sound on" : "🔇 Sound off"}
              </button>
              <button
                onClick={replay}
                className="rounded border border-border bg-background px-3 py-1 text-xs hover:bg-accent"
              >
                Replay
              </button>
              <button
                onClick={backspace}
                className="rounded border border-border bg-background px-3 py-1 text-xs hover:bg-accent"
              >
                ⌫
              </button>
              <button
                onClick={clearAll}
                className="rounded border border-border bg-background px-3 py-1 text-xs hover:bg-accent"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="min-h-[80px] rounded border border-dashed border-border bg-background p-4 font-mono text-2xl">
            {text}
            <span className="text-muted-foreground">
              {currentSymbol && ` [${currentSymbol}]`}
              <span className="ml-0.5 animate-pulse">▍</span>
            </span>
          </div>

          <div className="mt-4 min-h-[48px] break-all rounded bg-muted p-3 font-mono text-sm text-muted-foreground">
            {morse || (
              <span className="opacity-50">morse code appears here…</span>
            )}
            {currentSymbol && (
              <span className="text-foreground"> {currentSymbol}</span>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center">
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              startPress();
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              endPress();
            }}
            onPointerLeave={() => {
              if (pressStart.current !== null) endPress();
            }}
            onContextMenu={(e) => e.preventDefault()}
            className={`select-none rounded-full border-4 px-16 py-16 font-mono text-2xl font-bold transition ${
              pressed
                ? "scale-95 border-primary bg-primary text-primary-foreground shadow-inner"
                : "border-border bg-card shadow-md hover:bg-accent"
            }`}
            style={{ touchAction: "none" }}
          >
            {pressed ? "▮ KEY DOWN" : "TAP OR HOLD"}
          </button>
          <p className="mt-3 text-xs text-muted-foreground">
            Or press <kbd className="font-mono">Space</kbd> on your keyboard
          </p>
        </div>
      </main>
    </div>
  );
}

export function Nav() {
  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3">
        <Link to="/" className="font-mono text-sm font-bold">
          ·−·· MORSE
        </Link>
        <div className="flex gap-4 text-sm">
          <Link
            to="/"
            className="text-muted-foreground hover:text-foreground [&.active]:text-foreground [&.active]:font-medium"
            activeOptions={{ exact: true }}
          >
            Typer
          </Link>
          <Link
            to="/translator"
            className="text-muted-foreground hover:text-foreground [&.active]:text-foreground [&.active]:font-medium"
          >
            Translator
          </Link>
          <Link
            to="/reference"
            className="text-muted-foreground hover:text-foreground [&.active]:text-foreground [&.active]:font-medium"
          >
            Reference
          </Link>
        </div>
      </div>
    </nav>
  );
}
