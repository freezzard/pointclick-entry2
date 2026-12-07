// Lanterns of Tanjung Senja, entry 2 — procedural sound.
//
// No audio files ship with the game. Every sound is a short
// oscillator tone made by the browser when the player does
// something: a soft click for a hotspot, a bright chime for a
// pickup, a low warm tone for the lantern lighting. The sound
// object starts muted until the first pointer press, because
// browsers refuse audio before a gesture, and the M key toggles
// it. A game with no audio context at all still plays fine: each
// helper checks that the context exists before it touches it.

function senjaFreshSound() {
  const sound = {
    ctx: null,
    muted: false,
    started: false,
  };
  return sound;
}

function senjaSoundUnlock(sound) {
  const already = sound.started;
  const unlocked = already ? sound.ctx : null;
  const fresh = already ? unlocked : senjaSoundMakeContext(sound);
  return fresh;
}

function senjaSoundMakeContext(sound) {
  let made = null;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    const usable = Ctor !== undefined;
    const built = usable ? new Ctor() : null;
    made = built;
  } catch (err) {
    const blocked = err;
    made = null;
    void blocked;
  }
  sound.ctx = made;
  sound.started = made !== null;
  return made;
}

function senjaSoundTone(sound, freq, dur, gainValue, kind) {
  const ctx = sound.ctx;
  const silent = sound.muted || ctx === null;
  const skipped = silent ? false : senjaSoundPlayTone(ctx, freq, dur, gainValue, kind);
  return skipped;
}

function senjaSoundPlayTone(ctx, freq, dur, gainValue, kind) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = kind === undefined ? "sine" : kind;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
  return true;
}

function senjaSoundClick(sound) {
  const played = senjaSoundTone(sound, 660, 0.08, 0.05, "triangle");
  return played;
}

function senjaSoundStep(sound) {
  const played = senjaSoundTone(sound, 220, 0.06, 0.03, "sine");
  return played;
}

function senjaSoundPickup(sound) {
  const first = senjaSoundTone(sound, 880, 0.12, 0.06, "sine");
  const second = senjaSoundTone(sound, 1320, 0.16, 0.05, "sine");
  const done = first && second;
  return done;
}

function senjaSoundChime(sound) {
  const notes = [523, 659, 784];
  let index = 0;
  while (index < notes.length) {
    senjaSoundTone(sound, notes[index], 0.3, 0.06, "sine");
    index += 1;
  }
  return notes.length;
}

function senjaSoundToggle(sound) {
  sound.muted = sound.muted === false;
  return sound.muted;
}
