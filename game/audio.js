// Neon Strikers — tiny synthesized match sounds (WebAudio, no audio files).
// The context is created lazily on the first sound so loading the page stays
// silent; every effect is a short oscillator blip.
let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, kind, vol, when = 0) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const t0 = ac.currentTime + when;
  osc.type = kind;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur);
}

export const sfx = {
  kick() {
    tone(170, 0.09, 'square', 0.07);
  },
  goal() {
    tone(523, 0.18, 'sine', 0.13);
    tone(659, 0.18, 'sine', 0.13, 0.12);
    tone(784, 0.32, 'sine', 0.13, 0.24);
  },
  whistle() {
    tone(2200, 0.14, 'square', 0.045);
    tone(2200, 0.26, 'square', 0.045, 0.2);
  },
};
