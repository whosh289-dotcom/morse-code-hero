import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { morseToText, playMorse, textToMorse } from "@/lib/morse";
import { Nav } from "./index";

export const Route = createFileRoute("/translator")({
  head: () => ({
    meta: [
      { title: "Morse Translator — Text ↔ Morse Code Converter" },
      {
        name: "description",
        content:
          "Convert English text to Morse code and Morse code back to text. Play the translation as audio at adjustable speed.",
      },
      { property: "og:title", content: "Morse Translator" },
      {
        property: "og:description",
        content: "Two-way text and Morse code converter with audio playback.",
      },
    ],
  }),
  component: Translator,
});

function Translator() {
  const [text, setText] = useState("HELLO WORLD");
  const [morse, setMorse] = useState(textToMorse("HELLO WORLD"));
  const [wpm, setWpm] = useState(15);

  const unit = 1200 / wpm; // ms per dot

  const onTextChange = (v: string) => {
    setText(v);
    setMorse(textToMorse(v));
  };
  const onMorseChange = (v: string) => {
    setMorse(v);
    setText(morseToText(v));
  };

  const play = () => playMorse(morse, { unit });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="font-mono text-3xl font-bold">Translator</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Type text or morse — the other side updates live.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Text
            </label>
            <textarea
              value={text}
              onChange={(e) => onTextChange(e.target.value)}
              className="h-48 w-full rounded-lg border border-border bg-card p-4 font-mono text-lg focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Type something…"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Morse
            </label>
            <textarea
              value={morse}
              onChange={(e) => onMorseChange(e.target.value)}
              className="h-48 w-full rounded-lg border border-border bg-card p-4 font-mono text-lg focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder=".... . .-.. .-.. --- / .-- --- .-. .-.. -.."
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Space between letters, <code>/</code> between words.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4 rounded-lg border border-border bg-card p-4">
          <button
            onClick={play}
            className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            ▶ Play Morse
          </button>
          <div className="flex items-center gap-3">
            <label className="text-xs uppercase tracking-wider text-muted-foreground">
              Speed
            </label>
            <input
              type="range"
              min={5}
              max={40}
              value={wpm}
              onChange={(e) => setWpm(Number(e.target.value))}
            />
            <span className="font-mono text-sm">{wpm} WPM</span>
          </div>
          <button
            onClick={() => navigator.clipboard?.writeText(morse)}
            className="ml-auto rounded border border-border px-3 py-1 text-xs hover:bg-accent"
          >
            Copy morse
          </button>
          <button
            onClick={() => navigator.clipboard?.writeText(text)}
            className="rounded border border-border px-3 py-1 text-xs hover:bg-accent"
          >
            Copy text
          </button>
        </div>
      </main>
    </div>
  );
}
