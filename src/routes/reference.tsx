import { createFileRoute } from "@tanstack/react-router";
import { MORSE_MAP, playMorse } from "@/lib/morse";
import { Nav } from "./index";

export const Route = createFileRoute("/reference")({
  head: () => ({
    meta: [
      { title: "Morse Code Reference — Full Alphabet & Symbols Chart" },
      {
        name: "description",
        content:
          "Complete Morse code reference chart: letters A–Z, digits 0–9, and punctuation. Click any entry to hear it.",
      },
      { property: "og:title", content: "Morse Code Reference" },
      {
        property: "og:description",
        content: "Interactive Morse code chart — tap any letter to hear it.",
      },
    ],
  }),
  component: Reference,
});

function section(title: string, entries: [string, string][]) {
  return (
    <div>
      <h2 className="mb-3 font-mono text-sm uppercase tracking-wider text-muted-foreground">
        {title}
      </h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {entries.map(([c, m]) => (
          <button
            key={c}
            onClick={() => playMorse(m)}
            className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-2 text-left hover:bg-accent"
          >
            <span className="font-mono text-lg font-bold">{c}</span>
            <span className="font-mono text-sm text-muted-foreground">{m}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Reference() {
  const entries = Object.entries(MORSE_MAP);
  const letters = entries.filter(([c]) => /[A-Z]/.test(c));
  const digits = entries.filter(([c]) => /[0-9]/.test(c));
  const punct = entries.filter(([c]) => !/[A-Z0-9]/.test(c));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="font-mono text-3xl font-bold">Morse Reference</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tap any card to hear it played.
        </p>

        <div className="mt-8 space-y-8">
          {section("Letters", letters)}
          {section("Digits", digits)}
          {section("Punctuation", punct)}
        </div>

        <div className="mt-10 rounded-lg border border-border bg-card p-5 text-sm">
          <h3 className="mb-2 font-semibold">Timing</h3>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            <li>Dash = 3× dot length</li>
            <li>Gap between symbols in a letter = 1 unit</li>
            <li>Gap between letters = 3 units</li>
            <li>Gap between words = 7 units</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
