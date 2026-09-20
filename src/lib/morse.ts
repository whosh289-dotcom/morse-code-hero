// International Morse Code Dictionary
export const MORSE_LETTERS: Record<string, string> = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
};

export const MORSE_DIGITS: Record<string, string> = {
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
};

export const MORSE_PUNCTUATION: Record<string, string> = {
  ".": ".-.-.-",
  ",": "--..--",
  "?": "..--..",
  "'": ".----.",
  "!": "-.-.--",
  "/": "-..-.",
  "(": "-.--.",
  ")": "-.--.-",
  "&": ".-...",
  ":": "---...",
  ";": "-.-.-.",
  "=": "-...-",
  "+": ".-.-.",
  "-": "-....-",
  "_": "..--.-",
  '"': ".-..-.",
  "$": "...-..-",
  "@": ".--.-.",
};

export const MORSE_PROSIGNS: Record<string, { code: string; desc: string }> = {
  "<SOS>": { code: "...---...", desc: "Distress signal / Mayday" },
  "<AR>": { code: ".-.-.", desc: "End of transmission / Over" },
  "<SK>": { code: "...-.-", desc: "End of contact / Silent Key" },
  "<BT>": { code: "-...-", desc: "Break / New paragraph" },
  "<KA>": { code: "-.-.-", desc: "Attention / Starting signal" },
  "<HH>": { code: "........", desc: "Correction / Error in previous word" },
  "<AS>": { code: ".-...", desc: "Wait / Stand by" },
  "<KN>": { code: "-.--.", desc: "Invite specific station to transmit" },
};

export const COMMON_Q_CODES: Record<string, string> = {
  "73": "Best regards",
  "88": "Love and kisses",
  CQ: "Calling any station / General call",
  QTH: "What is your location?",
  QSL: "I acknowledge receipt / Confirmed",
  QRM: "I am experiencing interference",
  QRN: "I am troubled by static",
  QRT: "Stop sending / Going off air",
  QRZ: "Who is calling me?",
  QSO: "Direct communication / Chat",
  QSY: "Change frequency",
  CW: "Continuous Wave (Morse Code)",
  DE: "From (e.g. W1AW DE N0CALL)",
  K: "Invitation to transmit (Over)",
  GM: "Good morning",
  GA: "Good afternoon",
  GE: "Good evening",
  GN: "Good night",
  TNX: "Thanks",
  FER: "For",
  UR: "Your / You are",
  RST: "Readability, Signal strength, Tone",
};

export const MORSE_MAP: Record<string, string> = {
  ...MORSE_LETTERS,
  ...MORSE_DIGITS,
  ...MORSE_PUNCTUATION,
  ...Object.fromEntries(
    Object.entries(MORSE_PROSIGNS).map(([k, v]) => [k, v.code])
  ),
};

export const REVERSE_MORSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_MAP).map(([k, v]) => [v, k])
);

// Mnemonics and Phonetics helper for learning
export const PHONETICS_MAP: Record<string, { phonetic: string; rhythm: string }> = {
  A: { phonetic: "Alpha", rhythm: "di-DAH" },
  B: { phonetic: "Bravo", rhythm: "DAH-di-di-dit" },
  C: { phonetic: "Charlie", rhythm: "DAH-di-DAH-dit" },
  D: { phonetic: "Delta", rhythm: "DAH-di-dit" },
  E: { phonetic: "Echo", rhythm: "dit" },
  F: { phonetic: "Foxtrot", rhythm: "di-di-DAH-dit" },
  G: { phonetic: "Golf", rhythm: "DAH-DAH-dit" },
  H: { phonetic: "Hotel", rhythm: "di-di-di-dit" },
  I: { phonetic: "India", rhythm: "di-dit" },
  J: { phonetic: "Juliett", rhythm: "di-DAH-DAH-DAH" },
  K: { phonetic: "Kilo", rhythm: "DAH-di-DAH" },
  L: { phonetic: "Lima", rhythm: "di-DAH-di-dit" },
  M: { phonetic: "Mike", rhythm: "DAH-DAH" },
  N: { phonetic: "November", rhythm: "DAH-dit" },
  O: { phonetic: "Oscar", rhythm: "DAH-DAH-DAH" },
  P: { phonetic: "Papa", rhythm: "di-DAH-DAH-dit" },
  Q: { phonetic: "Quebec", rhythm: "DAH-DAH-di-DAH" },
  R: { phonetic: "Romeo", rhythm: "di-DAH-dit" },
  S: { phonetic: "Sierra", rhythm: "di-di-dit" },
  T: { phonetic: "Tango", rhythm: "DAH" },
  U: { phonetic: "Uniform", rhythm: "di-di-DAH" },
  V: { phonetic: "Victor", rhythm: "di-di-di-DAH" },
  W: { phonetic: "Whiskey", rhythm: "di-DAH-DAH" },
  X: { phonetic: "X-ray", rhythm: "DAH-di-di-DAH" },
  Y: { phonetic: "Yankee", rhythm: "DAH-di-DAH-DAH" },
  Z: { phonetic: "Zulu", rhythm: "DAH-DAH-di-dit" },
  "0": { phonetic: "Zero", rhythm: "DAH-DAH-DAH-DAH-DAH" },
  "1": { phonetic: "One", rhythm: "di-DAH-DAH-DAH-DAH" },
  "2": { phonetic: "Two", rhythm: "di-di-DAH-DAH-DAH" },
  "3": { phonetic: "Three", rhythm: "di-di-di-DAH-DAH" },
  "4": { phonetic: "Four", rhythm: "di-di-di-di-DAH" },
  "5": { phonetic: "Five", rhythm: "di-di-di-di-dit" },
  "6": { phonetic: "Six", rhythm: "DAH-di-di-di-dit" },
  "7": { phonetic: "Seven", rhythm: "DAH-DAH-di-di-dit" },
  "8": { phonetic: "Eight", rhythm: "DAH-DAH-DAH-di-dit" },
  "9": { phonetic: "Nine", rhythm: "DAH-DAH-DAH-DAH-dit" },
};

/**
 * Converts English text to standard Morse representation
 */
export function textToMorse(text: string): string {
  if (!text) return "";
  
  // Handle prosigns like <SOS>
  const tokenRegex = /<[A-Za-z]+>|[\s\S]/g;
  const tokens = text.match(tokenRegex) || [];
  
  const words: string[][] = [[]];
  
  for (const token of tokens) {
    if (token === " " || token === "\n") {
      if (words[words.length - 1].length > 0) {
        words.push([]);
      }
      continue;
    }
    
    const upper = token.toUpperCase();
    const code = MORSE_MAP[upper];
    if (code) {
      words[words.length - 1].push(code);
    }
  }
  
  return words
    .filter((w) => w.length > 0)
    .map((w) => w.join(" "))
    .join(" / ");
}

/**
 * Converts Morse representation back to plain text
 */
export function morseToText(morse: string): string {
  if (!morse) return "";
  
  return morse
    .trim()
    .split(/\s*\/\s*|\s{3,}/)
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((code) => REVERSE_MORSE[code] ?? "")
        .join("")
    )
    .join(" ");
}

export interface PlayMorseOptions {
  freq?: number;
  wpm?: number;
  farnsworthWpm?: number;
  waveform?: OscillatorType;
  volume?: number;
  onProgress?: (charIndex: number, symbol: string) => void;
  onDone?: () => void;
}

/**
 * Web Audio Context singleton & audio generator
 */
let sharedAudioCtx: AudioContext | null = null;
function getAudioContext(): AudioContext {
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedAudioCtx = new AC();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

/**
 * Plays Morse code using Web Audio API with smooth envelope anti-clicking
 */
export function playMorse(
  morse: string,
  opts: PlayMorseOptions = {}
): { stop: () => void; done: Promise<void> } {
  const wpm = opts.wpm ?? 15;
  const unitSeconds = 1.2 / wpm; // standard PARIS standard 50 units/word -> 60/50/wpm = 1.2/wpm
  const freq = opts.freq ?? 600;
  const waveform = opts.waveform ?? "sine";
  const volume = opts.volume ?? 0.25;

  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const attackRelease = 0.005; // 5ms soft envelope to prevent clicks

  osc.type = waveform;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(0, ctx.currentTime);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();

  let t = ctx.currentTime + 0.05;
  const timeouts: ReturnType<typeof setTimeout>[] = [];

  for (let i = 0; i < morse.length; i++) {
    const ch = morse[i];
    const startTime = t;

    if (ch === ".") {
      const dur = unitSeconds;
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + attackRelease);
      gain.gain.setValueAtTime(volume, startTime + dur - attackRelease);
      gain.gain.linearRampToValueAtTime(0, startTime + dur);

      t += dur + unitSeconds; // element gap = 1 unit
    } else if (ch === "-") {
      const dur = unitSeconds * 3;
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + attackRelease);
      gain.gain.setValueAtTime(volume, startTime + dur - attackRelease);
      gain.gain.linearRampToValueAtTime(0, startTime + dur);

      t += dur + unitSeconds; // element gap = 1 unit
    } else if (ch === " ") {
      t += unitSeconds * 2; // total 3 units letter space
    } else if (ch === "/") {
      t += unitSeconds * 6; // total 7 units word space
    }

    if (opts.onProgress) {
      const delayMs = Math.max(0, (startTime - ctx.currentTime) * 1000);
      const timer = setTimeout(() => {
        opts.onProgress?.(i, ch);
      }, delayMs);
      timeouts.push(timer);
    }
  }

  const endTime = t + 0.05;
  let isStopped = false;

  const cleanup = () => {
    if (isStopped) return;
    isStopped = true;
    timeouts.forEach(clearTimeout);
    try {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      osc.stop();
      osc.disconnect();
      gain.disconnect();
    } catch {
      // ignore
    }
  };

  const done = new Promise<void>((resolve) => {
    const totalMs = Math.max(0, (endTime - ctx.currentTime) * 1000);
    const endTimer = setTimeout(() => {
      cleanup();
      opts.onDone?.();
      resolve();
    }, totalMs);
    timeouts.push(endTimer);
  });

  return {
    stop: () => {
      cleanup();
    },
    done,
  };
}

/**
 * Plays a single continuous tone on demand (for manual keying)
 */
export function createContinuousTone(freq = 600, waveform: OscillatorType = "sine", volume = 0.25) {
  const ctx = getAudioContext();
  let osc: OscillatorNode | null = null;
  let gain: GainNode | null = null;
  let isPlaying = false;

  return {
    start: () => {
      if (isPlaying) return;
      isPlaying = true;
      osc = ctx.createOscillator();
      gain = ctx.createGain();
      osc.type = waveform;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.005);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
    },
    stop: () => {
      if (!isPlaying || !osc || !gain) return;
      isPlaying = false;
      const targetGain = gain;
      const targetOsc = osc;
      try {
        targetGain.gain.cancelScheduledValues(ctx.currentTime);
        targetGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.005);
        setTimeout(() => {
          try {
            targetOsc.stop();
            targetOsc.disconnect();
            targetGain.disconnect();
          } catch {}
        }, 10);
      } catch {}
      osc = null;
      gain = null;
    },
  };
}

/**
 * Generates an in-browser downloadable .wav file for any Morse string
 */
export function exportMorseToWavBlob(
  morse: string,
  opts: { freq?: number; wpm?: number; sampleRate?: number } = {}
): Blob {
  const sampleRate = opts.sampleRate ?? 44100;
  const freq = opts.freq ?? 600;
  const wpm = opts.wpm ?? 15;
  const unit = 1.2 / wpm; // seconds per dot

  // Calculate total audio duration
  let totalDuration = 0.1; // initial buffer
  for (const ch of morse) {
    if (ch === ".") totalDuration += unit * 2;
    else if (ch === "-") totalDuration += unit * 4;
    else if (ch === " ") totalDuration += unit * 2;
    else if (ch === "/") totalDuration += unit * 6;
  }
  totalDuration += 0.2; // tail silence

  const totalSamples = Math.floor(sampleRate * totalDuration);
  const samples = new Float32Array(totalSamples);

  let currentSample = Math.floor(sampleRate * 0.05);

  for (const ch of morse) {
    let dur = 0;
    let isTone = false;

    if (ch === ".") {
      dur = unit;
      isTone = true;
    } else if (ch === "-") {
      dur = unit * 3;
      isTone = true;
    } else if (ch === " ") {
      currentSample += Math.floor(sampleRate * (unit * 2));
      continue;
    } else if (ch === "/") {
      currentSample += Math.floor(sampleRate * (unit * 6));
      continue;
    }

    if (isTone) {
      const toneSamples = Math.floor(sampleRate * dur);
      const attackSamples = Math.min(toneSamples / 2, Math.floor(sampleRate * 0.005));

      for (let s = 0; s < toneSamples; s++) {
        const idx = currentSample + s;
        if (idx >= totalSamples) break;

        let amp = 0.5;
        if (s < attackSamples) {
          amp = 0.5 * (s / attackSamples);
        } else if (s > toneSamples - attackSamples) {
          amp = 0.5 * ((toneSamples - s) / attackSamples);
        }

        const t = s / sampleRate;
        samples[idx] = amp * Math.sin(2 * Math.PI * freq * t);
      }

      currentSample += toneSamples + Math.floor(sampleRate * unit);
    }
  }

  // Convert Float32Array to 16-bit PCM WAV container
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  /* RIFF identifier */
  writeString(0, "RIFF");
  /* file length */
  view.setUint32(4, 36 + samples.length * 2, true);
  /* RIFF type */
  writeString(8, "WAVE");
  /* format chunk identifier */
  writeString(12, "fmt ");
  /* format chunk length */
  view.setUint32(16, 16, true);
  /* sample format (raw) */
  view.setUint16(20, 1, true);
  /* channel count */
  view.setUint16(22, 1, true);
  /* sample rate */
  view.setUint32(24, sampleRate, true);
  /* byte rate (sample rate * block align) */
  view.setUint32(28, sampleRate * 2, true);
  /* block align (channel count * bytes per sample) */
  view.setUint16(32, 2, true);
  /* bits per sample */
  view.setUint16(34, 16, true);
  /* data chunk identifier */
  writeString(36, "data");
  /* data chunk length */
  view.setUint32(40, samples.length * 2, true);

  // Write PCM audio samples
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: "audio/wav" });
}

/**
 * Dichotomic Tree node structure for the interactive binary search tree
 */
export interface MorseTreeNode {
  char?: string;
  morse: string;
  dot?: MorseTreeNode;
  dash?: MorseTreeNode;
}

export function buildMorseTree(): MorseTreeNode {
  const root: MorseTreeNode = { morse: "" };

  const entries: [string, string][] = [
    ...Object.entries(MORSE_LETTERS),
    ...Object.entries(MORSE_DIGITS),
  ];

  for (const [char, code] of entries) {
    let current = root;
    let path = "";
    for (const symbol of code) {
      path += symbol;
      if (symbol === ".") {
        if (!current.dot) current.dot = { morse: path };
        current = current.dot;
      } else if (symbol === "-") {
        if (!current.dash) current.dash = { morse: path };
        current = current.dash;
      }
    }
    current.char = char;
  }

  return root;
}
