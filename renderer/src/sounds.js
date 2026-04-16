/** Lightweight Web Audio beeps — no external assets; unlocks after user gesture in most browsers. */

function getCtx() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  return new Ctx();
}

let shared = null;

export function resumeAudio() {
  if (!shared) shared = getCtx();
  if (shared && shared.state === 'suspended') {
    shared.resume();
  }
}

function beep(freq, duration, type = 'sine', gain = 0.06) {
  if (!shared) shared = getCtx();
  if (!shared) return;
  const o = shared.createOscillator();
  const g = shared.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.value = gain;
  o.connect(g);
  g.connect(shared.destination);
  o.start();
  o.stop(shared.currentTime + duration);
}

export function createSoundPlayer() {
  return {
    dice: () => {
      beep(330, 0.05);
      setTimeout(() => beep(440, 0.05), 40);
    },
    move: () => beep(260, 0.035, 'triangle', 0.045),
    capture: () => {
      beep(180, 0.08, 'square', 0.05);
      setTimeout(() => beep(120, 0.1, 'sawtooth', 0.04), 60);
    },
  };
}
