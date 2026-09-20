import React, { useState } from "react";
import {
  Search,
  Volume2,
  BookOpen,
  GitFork,
  Radio,
  Clock,
} from "lucide-react";
import {
  MORSE_LETTERS,
  MORSE_DIGITS,
  MORSE_PUNCTUATION,
  MORSE_PROSIGNS,
  COMMON_Q_CODES,
  playMorse,
  PHONETICS_MAP,
} from "../lib/morse";
import { AudioSettings } from "../components/SettingsModal";

interface ReferenceProps {
  audioSettings: AudioSettings;
}

export const Reference: React.FC<ReferenceProps> = ({ audioSettings }) => {
  const [activeSubTab, setActiveSubTab] = useState<"chart" | "tree" | "guide">("chart");
  const [search, setSearch] = useState("");
  const [playingCode, setPlayingCode] = useState<string | null>(null);

  const playSymbol = (code: string) => {
    if (playingCode) return;
    setPlayingCode(code);
    const p = playMorse(code, {
      freq: audioSettings.freq,
      waveform: audioSettings.waveform,
      volume: audioSettings.volume,
      wpm: 15,
    });
    p.done.then(() => setPlayingCode(null));
  };

  const matchesSearch = (key: string, val: string) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return key.toLowerCase().includes(q) || val.toLowerCase().includes(q);
  };

  const filteredLetters = Object.entries(MORSE_LETTERS).filter(([k, v]) =>
    matchesSearch(k, v)
  );
  const filteredDigits = Object.entries(MORSE_DIGITS).filter(([k, v]) =>
    matchesSearch(k, v)
  );
  const filteredPunctuation = Object.entries(MORSE_PUNCTUATION).filter(([k, v]) =>
    matchesSearch(k, v)
  );
  const filteredProsigns = Object.entries(MORSE_PROSIGNS).filter(
    ([k, v]) => matchesSearch(k, v.code) || matchesSearch(v.desc, "")
  );
  const filteredQCodes = Object.entries(COMMON_Q_CODES).filter(
    ([k, v]) => matchesSearch(k, v) || matchesSearch(v, "")
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-mono text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Morse Reference
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete international Morse code tables, interactive binary search tree, and timing guides.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex items-center rounded-lg border border-border bg-card p-1 self-start sm:self-auto">
          <button
            onClick={() => setActiveSubTab("chart")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-medium transition ${
              activeSubTab === "chart"
                ? "bg-primary text-primary-foreground font-bold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Chart</span>
          </button>
          <button
            onClick={() => setActiveSubTab("tree")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-medium transition ${
              activeSubTab === "tree"
                ? "bg-primary text-primary-foreground font-bold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <GitFork className="h-3.5 w-3.5" />
            <span>Dichotomic Tree</span>
          </button>
          <button
            onClick={() => setActiveSubTab("guide")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-medium transition ${
              activeSubTab === "guide"
                ? "bg-primary text-primary-foreground font-bold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Timing Guide</span>
          </button>
        </div>
      </div>

      {activeSubTab === "chart" && (
        <div>
          {/* Search Filter Bar */}
          <div className="mb-6 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search letters, numbers, symbols, or Q-codes..."
              className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-4 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-8">
            {/* Letters */}
            {filteredLetters.length > 0 && (
              <section>
                <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <span>Letters (A – Z)</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px]">
                    {filteredLetters.length}
                  </span>
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                  {filteredLetters.map(([char, code]) => (
                    <button
                      key={char}
                      onClick={() => playSymbol(code)}
                      className="group flex flex-col justify-between rounded-xl border border-border bg-card p-3 text-left transition hover:border-primary/50 hover:bg-accent active:scale-95 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-2xl font-bold text-foreground group-hover:text-primary">
                          {char}
                        </span>
                        <Volume2 className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition" />
                      </div>
                      <div className="mt-2 font-mono text-base font-extrabold tracking-widest text-primary">
                        {code}
                      </div>
                      <div className="mt-1 text-[10px] text-muted-foreground font-mono">
                        {PHONETICS_MAP[char]?.rhythm}
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Digits */}
            {filteredDigits.length > 0 && (
              <section>
                <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <span>Numbers (0 – 9)</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px]">
                    {filteredDigits.length}
                  </span>
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  {filteredDigits.map(([digit, code]) => (
                    <button
                      key={digit}
                      onClick={() => playSymbol(code)}
                      className="group flex flex-col justify-between rounded-xl border border-border bg-card p-3 text-left transition hover:border-primary/50 hover:bg-accent active:scale-95 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-2xl font-bold text-foreground group-hover:text-primary">
                          {digit}
                        </span>
                        <Volume2 className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition" />
                      </div>
                      <div className="mt-2 font-mono text-base font-extrabold tracking-widest text-primary">
                        {code}
                      </div>
                      <div className="mt-1 text-[10px] text-muted-foreground font-mono">
                        {PHONETICS_MAP[digit]?.rhythm}
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Punctuation */}
            {filteredPunctuation.length > 0 && (
              <section>
                <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <span>Punctuation & Special Symbols</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px]">
                    {filteredPunctuation.length}
                  </span>
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {filteredPunctuation.map(([sym, code]) => (
                    <button
                      key={sym}
                      onClick={() => playSymbol(code)}
                      className="group flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-left transition hover:border-primary/50 hover:bg-accent active:scale-95 shadow-sm"
                    >
                      <div>
                        <span className="font-mono text-xl font-bold text-foreground">
                          {sym}
                        </span>
                        <div className="font-mono text-xs font-bold text-primary tracking-wider mt-0.5">
                          {code}
                        </div>
                      </div>
                      <Volume2 className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Prosigns & Q-Codes */}
            {filteredProsigns.length > 0 && (
              <section>
                <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <span>Procedural Signals (Prosigns)</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredProsigns.map(([tag, item]) => (
                    <button
                      key={tag}
                      onClick={() => playSymbol(item.code)}
                      className="group flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-left transition hover:border-primary/50 hover:bg-accent shadow-sm"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-foreground">
                            {tag}
                          </span>
                          <span className="font-mono text-xs font-bold text-primary">
                            {item.code}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                      <Volume2 className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {filteredQCodes.length > 0 && (
              <section>
                <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <span>Common Ham Radio Q-Codes & Abbreviations</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {filteredQCodes.map(([code, meaning]) => (
                    <div
                      key={code}
                      className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm"
                    >
                      <span className="font-mono text-sm font-bold text-primary">
                        {code}
                      </span>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {meaning}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      )}

      {activeSubTab === "tree" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2 text-primary font-mono text-sm font-bold mb-1">
              <GitFork className="h-4 w-4" />
              <span>Dichotomic Morse Search Tree</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Every Morse code character can be deciphered by branching Left on a Dit (·) and Right on a Dah (−).
            </p>
          </div>

          {/* Interactive Tree Graph Visualizer */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-md overflow-x-auto">
            <div className="min-w-[700px] flex flex-col items-center gap-8 py-4">
              {/* Level 0: Start */}
              <div className="flex flex-col items-center">
                <div className="flex h-10 px-4 items-center justify-center rounded-full bg-primary text-primary-foreground font-mono text-xs font-bold shadow-md">
                  START
                </div>
              </div>

              {/* Level 1: E (·) & T (−) */}
              <div className="grid grid-cols-2 w-full gap-8 max-w-xl text-center">
                <div className="flex flex-col items-center">
                  <div className="text-[11px] font-mono text-primary font-bold mb-1">← DIT (·)</div>
                  <button
                    onClick={() => playSymbol(".")}
                    className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-primary bg-primary/10 font-mono text-lg font-bold text-foreground hover:bg-primary hover:text-primary-foreground transition shadow-sm"
                  >
                    E
                  </button>
                </div>
                <div className="flex flex-col items-center">
                  <div className="text-[11px] font-mono text-primary font-bold mb-1">DAH (−) →</div>
                  <button
                    onClick={() => playSymbol("-")}
                    className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-primary bg-primary/10 font-mono text-lg font-bold text-foreground hover:bg-primary hover:text-primary-foreground transition shadow-sm"
                  >
                    T
                  </button>
                </div>
              </div>

              {/* Level 2: I (··), A (·−), N (−·), M (−−) */}
              <div className="grid grid-cols-4 w-full gap-4 max-w-2xl text-center">
                {[
                  { char: "I", code: ".." },
                  { char: "A", code: ".-" },
                  { char: "N", code: "-." },
                  { char: "M", code: "--" },
                ].map((item) => (
                  <div key={item.char} className="flex flex-col items-center">
                    <button
                      onClick={() => playSymbol(item.code)}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background font-mono text-base font-bold text-foreground hover:border-primary hover:bg-accent transition shadow-sm"
                    >
                      {item.char}
                    </button>
                    <span className="text-[10px] font-mono text-muted-foreground mt-1">{item.code}</span>
                  </div>
                ))}
              </div>

              {/* Level 3: S, U, R, W, D, K, G, O */}
              <div className="grid grid-cols-8 w-full gap-2 text-center">
                {[
                  { char: "S", code: "..." },
                  { char: "U", code: "..-" },
                  { char: "R", code: ".-." },
                  { char: "W", code: ".--" },
                  { char: "D", code: "-.." },
                  { char: "K", code: "-.-" },
                  { char: "G", code: "--." },
                  { char: "O", code: "---" },
                ].map((item) => (
                  <div key={item.char} className="flex flex-col items-center">
                    <button
                      onClick={() => playSymbol(item.code)}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background font-mono text-sm font-bold text-foreground hover:border-primary hover:bg-accent transition shadow-sm"
                    >
                      {item.char}
                    </button>
                    <span className="text-[9px] font-mono text-muted-foreground mt-0.5">{item.code}</span>
                  </div>
                ))}
              </div>

              {/* Level 4: H, V, F, L, P, J, B, X, C, Y, Z, Q */}
              <div className="grid grid-cols-12 w-full gap-1.5 text-center">
                {[
                  { char: "H", code: "...." },
                  { char: "V", code: "...-" },
                  { char: "F", code: "..-." },
                  { char: "L", code: ".-.." },
                  { char: "P", code: ".--." },
                  { char: "J", code: ".---" },
                  { char: "B", code: "-..." },
                  { char: "X", code: "-..-" },
                  { char: "C", code: "-.-." },
                  { char: "Y", code: "-.--" },
                  { char: "Z", code: "--.." },
                  { char: "Q", code: "--.-" },
                ].map((item) => (
                  <div key={item.char} className="flex flex-col items-center">
                    <button
                      onClick={() => playSymbol(item.code)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background font-mono text-xs font-bold text-foreground hover:border-primary hover:bg-accent transition shadow-sm"
                    >
                      {item.char}
                    </button>
                    <span className="text-[8px] font-mono text-muted-foreground mt-0.5">{item.code}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === "guide" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
            <h3 className="font-mono text-lg font-bold text-foreground">Standard Morse Code Timing (PARIS Standard)</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              International Morse code uses a standardized time unit based on the word <strong>"PARIS"</strong>, which contains exactly 50 time units. Speed is measured in Words Per Minute (WPM).
            </p>

            <div className="grid gap-3 sm:grid-cols-2 pt-2">
              <div className="rounded-lg border border-border bg-background p-4">
                <div className="font-mono text-sm font-bold text-primary">1. Dot / Dit Length</div>
                <p className="text-xs text-muted-foreground mt-1">
                  1 unit of time (<code>t = 1200 / WPM ms</code>). At 15 WPM, 1 unit = 80ms.
                </p>
              </div>

              <div className="rounded-lg border border-border bg-background p-4">
                <div className="font-mono text-sm font-bold text-primary">2. Dash / Dah Length</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Exactly 3 units of time (<code>3 × dit</code>).
                </p>
              </div>

              <div className="rounded-lg border border-border bg-background p-4">
                <div className="font-mono text-sm font-bold text-primary">3. Element Pause</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Silence between dits and dahs inside a single letter is 1 unit.
                </p>
              </div>

              <div className="rounded-lg border border-border bg-background p-4">
                <div className="font-mono text-sm font-bold text-primary">4. Letter & Word Spacing</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Pause between letters is 3 units. Pause between words is 7 units.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
