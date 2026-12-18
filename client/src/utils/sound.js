// Tiny UI sounds made with the Web Audio API (no audio files needed).

let audioContext = null;

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null; // not supported (e.g. tests in jsdom)
  if (!audioContext) audioContext = new AudioContextClass();
  // Browsers start the context suspended until a user gesture; clicks count.
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

// A short, soft blip. Higher pitch when checking an item, lower when unchecking.
export function playClickSound(checked = true) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(checked ? 880 : 520, now);
    oscillator.frequency.exponentialRampToValueAtTime(checked ? 1320 : 390, now + 0.08);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.15, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.13);
  } catch {
    // Sound is a nice-to-have: never let it break the list.
  }
}
