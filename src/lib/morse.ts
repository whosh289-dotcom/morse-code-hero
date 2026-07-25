export const MORSE_MAP: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.",
  G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..",
  M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.",
  S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
  "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--",
  "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...",
  ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", "_": "..--.-",
  '"': ".-..-.", "$": "...-..-", "@": ".--.-.",
};

export const REVERSE_MORSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_MAP).map(([k, v]) => [v, k]),
);

export function textToMorse(text: string): string {
  return text
    .toUpperCase()
    .split(" ")
    .map((word) =>
      word
        .split("")
        .map((c) => MORSE_MAP[c] ?? "")
        .filter(Boolean)
        .join(" "),
    )
    .join(" / ");
}

export function morseToText(morse: string): string {
  return morse
    .trim()
    .split(/\s*\/\s*|\s{3,}/)
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((code) => REVERSE_MORSE[code] ?? "")
        .join(""),
    )
    .join(" ");
}

// Standard timing (ms) at 15 WPM: dot = 80ms
export const DOT_MS = 90;
export const DASH_THRESHOLD = DOT_MS * 2; // press >= this = dash
export const LETTER_GAP = DOT_MS * 3; // pause >= 3 units = new letter
export const WORD_GAP = DOT_MS * 7; // pause >= 7 units = new word

export function playMorse(
  morse: string,
  opts: { freq?: number; unit?: number } = {},
): { stop: () => void; done: Promise<void> } {
  const unit = opts.unit ?? DOT_MS;
  const freq = opts.freq ?? 600;
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  const ctx = new AC();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = freq;
  osc.type = "sine";
  gain.gain.value = 0;
  osc.connect(gain).connect(ctx.destination);
  osc.start();

  let t = ctx.currentTime + 0.05;
  const setGain = (v: number, at: number) =>
    gain.gain.setValueAtTime(v, at);

  for (const ch of morse) {
    if (ch === ".") {
      setGain(0.3, t);
      t += unit / 1000;
      setGain(0, t);
      t += unit / 1000;
    } else if (ch === "-") {
      setGain(0.3, t);
      t += (unit * 3) / 1000;
      setGain(0, t);
      t += unit / 1000;
    } else if (ch === " ") {
      t += (unit * 2) / 1000; // total 3 units letter gap
    } else if (ch === "/") {
      t += (unit * 6) / 1000; // total 7 units word gap
    }
  }

  const endTime = t + 0.05;
  const done = new Promise<void>((resolve) => {
    setTimeout(() => {
      try {
        osc.stop();
        ctx.close();
      } catch {}
      resolve();
    }, (endTime - ctx.currentTime) * 1000);
  });

  return {
    stop: () => {
      try {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.value = 0;
        osc.stop();
        ctx.close();
      } catch {}
    },
    done,
  };
}
