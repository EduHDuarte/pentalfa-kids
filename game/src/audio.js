// The four sounds of specs/3-screens/index.md, *Sounds*, synthesised with Web Audio (S5-Q5):
// nothing is embedded. The parameters sit in one table, to be tuned after the user has heard them
// (R-23's check). Sound starts only after a lift has given the page user activation (`unlock`).

// Each note: [start s, frequency Hz, length s, peak gain, oscillator type]
export const SOUNDS = {
  // a short high "plink", like a drop or a xylophone note, ≈ 0.2 s
  move: { notes: [[0, 1568, 0.2, 0.35, 'sine'], [0, 3136, 0.08, 0.08, 'sine']], lowpass: 0 },
  // a soft low double "dum-dum", like a muffled drum — never a buzzer, ≈ 0.3 s
  notHere: { notes: [[0, 130, 0.13, 0.5, 'triangle'], [0.16, 110, 0.14, 0.45, 'triangle']], lowpass: 500 },
  // three notes going down slowly, ≈ 0.8 s
  stuck: {
    notes: [[0, 659, 0.26, 0.28, 'triangle'], [0.27, 523, 0.26, 0.28, 'triangle'], [0.54, 440, 0.3, 0.28, 'triangle']],
    lowpass: 2500,
  },
  // a rising arpeggio ending on a small bell, ≈ 1.5 s
  win: {
    notes: [
      [0, 523, 0.18, 0.25, 'triangle'], [0.15, 659, 0.18, 0.25, 'triangle'], [0.3, 784, 0.18, 0.25, 'triangle'],
      [0.45, 1047, 1.0, 0.3, 'sine'], [0.45, 2637, 0.6, 0.06, 'sine'], [0.45, 4186, 0.3, 0.03, 'sine'],
    ],
    lowpass: 0,
  },
};

let ctx = null;
const played = []; // the names played, for the browser tests (R-23)

/** Create or resume the AudioContext, inside a lift's user activation (the autoplay policy). */
export function unlock() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch (e) {
    ctx = null; // no sound: the game plays on silently (R-24)
  }
}

export function state() {
  return ctx ? ctx.state : 'none';
}

export function log() {
  return played;
}

export function play(name) {
  const s = SOUNDS[name];
  if (!s) return;
  played.push(name);
  if (played.length > 50) played.shift();
  if (!ctx || ctx.state !== 'running') return;
  try {
    notes(s);
  } catch {
    // R-24: a sound that fails is silent; the game goes on
  }
}

function notes(s) {
  const t0 = ctx.currentTime + 0.01;
  let out = ctx.destination;
  if (s.lowpass) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = s.lowpass;
    f.connect(ctx.destination);
    out = f;
  }
  for (const [start, freq, len, peak, type] of s.notes) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    const a = t0 + start;
    g.gain.setValueAtTime(0.0001, a);
    g.gain.exponentialRampToValueAtTime(peak, a + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, a + len);
    o.connect(g);
    g.connect(out);
    o.start(a);
    o.stop(a + len + 0.02);
  }
}
