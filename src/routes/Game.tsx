import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Gamepad2,
  Volume2,
  Trophy,
  Flame,
  Zap,
  RotateCcw,
  CheckCircle2,
  XCircle,
  GraduationCap,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  MORSE_LETTERS,
  MORSE_DIGITS,
  playMorse,
  PHONETICS_MAP,
} from "../lib/morse";
import { AudioSettings } from "../components/SettingsModal";

interface GameProps {
  audioSettings: AudioSettings;
}

// Koch Sequence (Standard CW sequence)
const KOCH_SEQUENCE = [
  "K", "M", "R", "S", "U", "A", "P", "T", "L", "O",
  "W", "I", "N", "J", "E", "F", "0", "Y", "V", ",",
  "G", "5", "/", "Q", "9", "Z", "H", "3", "8", "B",
  "?", "4", "2", "7", "C", "1", "D", "6", "X",
];

export const Game: React.FC<GameProps> = ({ audioSettings }) => {
  const [gameMode, setGameMode] = useState<"hero" | "koch">("hero");

  // Hero Mode State
  const [heroScore, setHeroScore] = useState(0);
  const [heroStreak, setHeroStreak] = useState(0);
  const [heroHighScore, setHeroHighScore] = useState(() => {
    return Number(localStorage.getItem("morse_hero_highscore") || 0);
  });
  const [heroCurrentChar, setHeroCurrentChar] = useState<string>("");
  const [heroOptions, setHeroOptions] = useState<string[]>([]);
  const [heroFeedback, setHeroFeedback] = useState<"correct" | "wrong" | null>(null);
  const [heroWpm, setHeroWpm] = useState(15);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Koch Method State
  const [kochLevel, setKochLevel] = useState(() => {
    return Number(localStorage.getItem("morse_koch_level") || 2);
  });
  const [kochHistory, setKochHistory] = useState<boolean[]>([]);
  const [kochCurrentChar, setKochCurrentChar] = useState<string>("");
  const [kochOptions, setKochOptions] = useState<string[]>([]);
  const [kochFeedback, setKochFeedback] = useState<"correct" | "wrong" | null>(null);

  const availableCharacters = useMemoAlphabet();

  function useMemoAlphabet() {
    return Object.keys(MORSE_LETTERS).concat(Object.keys(MORSE_DIGITS));
  }

  // --- HERO MODE LOGIC ---
  const generateHeroRound = useCallback(() => {
    const target = availableCharacters[Math.floor(Math.random() * availableCharacters.length)];
    setHeroCurrentChar(target);

    // Pick 3 distractors
    const distractors = availableCharacters
      .filter((c) => c !== target)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);

    const allOpts = [target, ...distractors].sort(() => 0.5 - Math.random());
    setHeroOptions(allOpts);
    setHeroFeedback(null);

    // Play tone automatically
    playTargetAudio(target, heroWpm);
  }, [availableCharacters, heroWpm]);

  const playTargetAudio = (char: string, wpmSpeed: number) => {
    const code = MORSE_LETTERS[char] || MORSE_DIGITS[char];
    if (!code) return;
    setIsPlayingAudio(true);
    playMorse(code, {
      freq: audioSettings.freq,
      waveform: audioSettings.waveform,
      volume: audioSettings.volume,
      wpm: wpmSpeed,
      onDone: () => setIsPlayingAudio(false),
    });
  };

  const handleHeroGuess = (selected: string) => {
    if (heroFeedback !== null) return;

    if (selected === heroCurrentChar) {
      setHeroFeedback("correct");
      const multiplier = Math.min(4, 1 + Math.floor((heroStreak + 1) / 3));
      const newScore = heroScore + 10 * multiplier;
      const newStreak = heroStreak + 1;

      setHeroScore(newScore);
      setHeroStreak(newStreak);

      if (newScore > heroHighScore) {
        setHeroHighScore(newScore);
        localStorage.setItem("morse_hero_highscore", newScore.toString());
      }

      if (newStreak % 5 === 0) {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      }

      setTimeout(() => {
        generateHeroRound();
      }, 700);
    } else {
      setHeroFeedback("wrong");
      setHeroStreak(0);
      setTimeout(() => {
        generateHeroRound();
      }, 1200);
    }
  };

  // --- KOCH METHOD LOGIC ---
  const kochActivePool = KOCH_SEQUENCE.slice(0, kochLevel);

  const generateKochRound = useCallback(() => {
    const pool = KOCH_SEQUENCE.slice(0, kochLevel);
    const target = pool[Math.floor(Math.random() * pool.length)];
    setKochCurrentChar(target);

    // Build options from active pool (or distractors)
    const distractors = pool
      .filter((c) => c !== target)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);

    const allOpts = [target, ...distractors].sort(() => 0.5 - Math.random());
    setKochOptions(allOpts);
    setKochFeedback(null);

    playTargetAudio(target, 20); // standard Koch 20 WPM
  }, [kochLevel]);

  const handleKochGuess = (selected: string) => {
    if (kochFeedback !== null) return;
    const isCorrect = selected === kochCurrentChar;
    const nextHistory = [...kochHistory.slice(-9), isCorrect];
    setKochHistory(nextHistory);

    if (isCorrect) {
      setKochFeedback("correct");
      // Check for level up: >= 90% accuracy over 10 trials
      const correctCount = nextHistory.filter(Boolean).length;
      if (nextHistory.length >= 10 && correctCount >= 9 && kochLevel < KOCH_SEQUENCE.length) {
        const nextLvl = kochLevel + 1;
        setKochLevel(nextLvl);
        localStorage.setItem("morse_koch_level", nextLvl.toString());
        confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
      }
      setTimeout(() => {
        generateKochRound();
      }, 600);
    } else {
      setKochFeedback("wrong");
      setTimeout(() => {
        generateKochRound();
      }, 1100);
    }
  };

  // Keyboard support for multiple choice or typing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;

      const key = e.key.toUpperCase();
      if (gameMode === "hero") {
        if (heroOptions.includes(key)) {
          handleHeroGuess(key);
        }
      } else {
        if (kochOptions.includes(key)) {
          handleKochGuess(key);
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gameMode, heroOptions, kochOptions, heroCurrentChar, kochCurrentChar]);

  // Initial rounds
  useEffect(() => {
    if (gameMode === "hero" && !heroCurrentChar) {
      generateHeroRound();
    } else if (gameMode === "koch" && !kochCurrentChar) {
      generateKochRound();
    }
  }, [gameMode, generateHeroRound, generateKochRound, heroCurrentChar, kochCurrentChar]);

  const kochAccuracy =
    kochHistory.length > 0
      ? Math.round(
          (kochHistory.filter(Boolean).length / kochHistory.length) * 100
        )
      : 100;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-mono text-3xl font-bold tracking-tight text-foreground sm:text-4xl flex items-center gap-3">
            <span>Morse Code Hero</span>
            <span className="rounded-full bg-primary/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-primary border border-primary/30">
              TRAINER
            </span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Master Morse code auditory recognition through fast-paced rhythm games and Koch method drills.
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center rounded-lg border border-border bg-card p-1 self-start sm:self-auto">
          <button
            onClick={() => {
              setGameMode("hero");
              setHeroCurrentChar("");
            }}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-medium transition ${
              gameMode === "hero"
                ? "bg-primary text-primary-foreground font-bold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            <span>Rhythm Hero</span>
          </button>
          <button
            onClick={() => {
              setGameMode("koch");
              setKochCurrentChar("");
            }}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-medium transition ${
              gameMode === "koch"
                ? "bg-primary text-primary-foreground font-bold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Koch Method</span>
          </button>
        </div>
      </div>

      {gameMode === "hero" ? (
        /* HERO MODE */
        <div className="space-y-6">
          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm text-center">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Score
              </div>
              <div className="font-mono text-2xl font-bold text-primary mt-0.5">
                {heroScore}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 shadow-sm text-center">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-center gap-1">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                <span>Streak</span>
              </div>
              <div className="font-mono text-2xl font-bold text-amber-500 mt-0.5">
                {heroStreak}x
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 shadow-sm text-center">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-center gap-1">
                <Trophy className="h-3.5 w-3.5 text-yellow-500" />
                <span>Best</span>
              </div>
              <div className="font-mono text-2xl font-bold text-foreground mt-0.5">
                {heroHighScore}
              </div>
            </div>
          </div>

          {/* Audio Listening Card */}
          <div className="rounded-2xl border border-border bg-card p-8 shadow-md text-center flex flex-col items-center justify-center relative overflow-hidden">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              Listen closely & identify the character
            </div>

            {/* Play Sound Button */}
            <button
              onClick={() => playTargetAudio(heroCurrentChar, heroWpm)}
              className={`flex h-24 w-24 items-center justify-center rounded-full border-4 shadow-xl transition-all active:scale-95 ${
                isPlayingAudio
                  ? "border-primary bg-primary text-primary-foreground scale-105 animate-pulse"
                  : "border-border bg-background text-primary hover:border-primary/60"
              }`}
            >
              <Volume2 className="h-10 w-10" />
            </button>

            <p className="mt-4 font-mono text-xs text-muted-foreground">
              Click speaker or press keyboard to replay audio
            </p>

            {/* Feedback Alert */}
            {heroFeedback && (
              <div
                className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-1 font-mono text-xs font-bold animate-in zoom-in-50 duration-150 ${
                  heroFeedback === "correct"
                    ? "bg-green-500/20 text-green-500 border border-green-500/40"
                    : "bg-red-500/20 text-red-500 border border-red-500/40"
                }`}
              >
                {heroFeedback === "correct" ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Correct! +10 pts
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" /> It was "{heroCurrentChar}" (
                    {MORSE_LETTERS[heroCurrentChar] || MORSE_DIGITS[heroCurrentChar]})
                  </>
                )}
              </div>
            )}
          </div>

          {/* Multiple Choice Options */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {heroOptions.map((opt) => {
              const isTarget = opt === heroCurrentChar;
              let btnClass = "border-border bg-card hover:bg-accent text-foreground";
              if (heroFeedback === "correct" && isTarget) {
                btnClass = "border-green-500 bg-green-500/20 text-green-500 font-bold";
              } else if (heroFeedback === "wrong" && isTarget) {
                btnClass = "border-green-500 bg-green-500/20 text-green-500 font-bold";
              }

              return (
                <button
                  key={opt}
                  onClick={() => handleHeroGuess(opt)}
                  disabled={heroFeedback !== null}
                  className={`flex flex-col items-center justify-center rounded-xl border p-5 font-mono shadow-sm transition active:scale-95 disabled:opacity-80 ${btnClass}`}
                >
                  <span className="text-3xl font-extrabold">{opt}</span>
                  <span className="text-[11px] text-muted-foreground mt-1">
                    {PHONETICS_MAP[opt]?.rhythm || "Morse"}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Speed settings footer */}
          <div className="flex items-center justify-between rounded-xl border border-border bg-card/60 p-4 text-xs font-mono text-muted-foreground">
            <span>Speed: {heroWpm} WPM</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setHeroWpm((w) => Math.max(8, w - 2))}
                className="rounded border border-border px-2 py-1 hover:bg-accent text-foreground"
              >
                Slower
              </button>
              <button
                onClick={() => setHeroWpm((w) => Math.min(30, w + 2))}
                className="rounded border border-border px-2 py-1 hover:bg-accent text-foreground"
              >
                Faster
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* KOCH METHOD MODE */
        <div className="space-y-6">
          {/* Level Progress Banner */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-sm font-bold text-foreground">
                  Koch Level {kochLevel} of {KOCH_SEQUENCE.length}
                </span>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Reach ≥90% accuracy over 10 rounds to unlock the next character.
                </p>
              </div>
              <div className="text-right">
                <span className="font-mono text-lg font-bold text-primary">
                  {kochAccuracy}%
                </span>
                <div className="text-[10px] text-muted-foreground">Accuracy</div>
              </div>
            </div>

            {/* Active Character Pool */}
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
              {KOCH_SEQUENCE.map((c, idx) => {
                const isUnlocked = idx < kochLevel;
                const isNewest = idx === kochLevel - 1;
                return (
                  <span
                    key={c}
                    className={`flex h-7 w-7 items-center justify-center rounded-md font-mono text-xs font-bold ${
                      isNewest
                        ? "bg-primary text-primary-foreground shadow"
                        : isUnlocked
                        ? "bg-secondary text-foreground"
                        : "bg-muted/40 text-muted-foreground/40"
                    }`}
                  >
                    {c}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Audio Listening Card */}
          <div className="rounded-2xl border border-border bg-card p-8 shadow-md text-center flex flex-col items-center justify-center">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              Koch Audio Drill (20 WPM Standard)
            </div>

            <button
              onClick={() => playTargetAudio(kochCurrentChar, 20)}
              className={`flex h-24 w-24 items-center justify-center rounded-full border-4 shadow-xl transition-all active:scale-95 ${
                isPlayingAudio
                  ? "border-primary bg-primary text-primary-foreground scale-105 animate-pulse"
                  : "border-border bg-background text-primary hover:border-primary/60"
              }`}
            >
              <Volume2 className="h-10 w-10" />
            </button>

            {kochFeedback && (
              <div
                className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-1 font-mono text-xs font-bold animate-in zoom-in-50 duration-150 ${
                  kochFeedback === "correct"
                    ? "bg-green-500/20 text-green-500 border border-green-500/40"
                    : "bg-red-500/20 text-red-500 border border-red-500/40"
                }`}
              >
                {kochFeedback === "correct" ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Good Ear!
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" /> Was "{kochCurrentChar}" (
                    {MORSE_LETTERS[kochCurrentChar] || MORSE_DIGITS[kochCurrentChar]})
                  </>
                )}
              </div>
            )}
          </div>

          {/* Koch Choice Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {kochOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => handleKochGuess(opt)}
                disabled={kochFeedback !== null}
                className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-5 font-mono shadow-sm transition hover:bg-accent active:scale-95"
              >
                <span className="text-3xl font-extrabold">{opt}</span>
                <span className="text-[11px] text-muted-foreground mt-1">
                  {PHONETICS_MAP[opt]?.rhythm || "Morse"}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
