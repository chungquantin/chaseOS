/**
 * A tiny sound bank for the VHS deck: a short square-wave "k-ck" that mimics
 * a plastic button press, plus a softer "clack" for the big transport keys
 * and a warm "thunk" for play/pause. Everything is synthesised; nothing to
 * ship. One AudioContext across the app, lazily made on the first click.
 */

let ctx: AudioContext | null = null;

function ensureCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function envelope(now: number, freq: number, dur: number, type: OscillatorType, peak: number) {
  const ac = ensureCtx();
  if (!ac) return;
  if (ac.state === "suspended") void ac.resume();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

/** A tiny tap for small buttons: VCR icons, caption/sound toggles. */
export function tap() {
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime;
  envelope(t, 2800, 0.04, "square", 0.08);
  envelope(t + 0.012, 1600, 0.06, "square", 0.05);
}

/** A heavier clack for the big transport keys (play/pause/ff/rewind). */
export function clack() {
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime;
  envelope(t, 180, 0.09, "square", 0.22);
  envelope(t + 0.004, 1400, 0.05, "triangle", 0.1);
}

/** A warm thunk for a chapter jump on the rail. */
export function tick() {
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime;
  envelope(t, 440, 0.05, "square", 0.1);
  envelope(t + 0.02, 220, 0.09, "triangle", 0.12);
}
