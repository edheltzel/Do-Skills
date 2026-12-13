export function renderCue(ctx, output, cue) {
  const now = ctx.currentTime;

  function strike(source, at, duration, level, attack, voice = source) {
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(level, at + attack);
    amp.gain.setTargetAtTime(0, at + attack, (duration - attack) / 6);
    voice.connect(amp).connect(output);
    source.start(at);
    source.stop(at + duration);
  }

  function tone(hz, duration, level, delay = 0, end = hz) {
    const osc = ctx.createOscillator();
    const at = now + delay;
    osc.frequency.setValueAtTime(hz, at);
    if (end !== hz) osc.frequency.exponentialRampToValueAtTime(end, at + duration * 0.4);
    strike(osc, at, duration, level, 0.003);
  }

  function air(hz, duration, level, delay = 0, attack = 0.001) {
    const source = ctx.createBufferSource();
    source.buffer = ctx.createBuffer(1, Math.ceil(duration * ctx.sampleRate), ctx.sampleRate);
    const samples = source.buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = hz;
    source.connect(band);
    strike(source, now + delay, duration, level, attack, band);
  }

  function tap(hz, weight = 1, delay = 0) {
    air(hz * 5, 0.044, 0.15 * weight, delay);
    tone(hz * 1.24, 0.105, 0.096 * weight, delay, hz);
    tone(hz * 2.68, 0.055, 0.032 * weight, delay);
  }

  switch (cue) {
    case "switch":
      tap(490, 0.65);
      tone(880, 0.14, 0.035, 0.045);
      break;
    case "belt":
      air(760, 0.78, 0.059, 0, 0.31);
      tone(156, 0.43, 0.022, 0, 228);
      break;
    case "chassis":
      tap(205);
      tap(285, 0.42, 0.066);
      break;
    case "body":
      tap(330, 0.86);
      tap(490, 0.58, 0.04);
      break;
    case "head":
      tap(262);
      tone(660, 0.22, 0.033, 0.018);
      break;
    case "cover":
      tap(395, 0.8);
      air(1150, 0.21, 0.095, 0.024, 0.016);
      break;
    case "test":
      tone(740, 0.1, 0.046);
      tone(988, 0.13, 0.04, 0.095);
      break;
    case "button":
      tap(225);
      tone(587, 0.25, 0.05, 0.042);
      tone(880, 0.34, 0.037, 0.11);
      break;
    case "drawer":
      air(920, 0.13, 0.12);
      tap(355, 0.68, 0.055);
      break;
    case "copy":
      tap(440, 0.55);
      tone(660, 0.13, 0.043, 0.022);
      tone(880, 0.19, 0.036, 0.086);
      break;
  }
}

let context, output;
let enabled = false;
let revision = 0;

export function quiet() {
  revision++;
  if (output) output.gain.setTargetAtTime(0, context.currentTime, 0.003);
  output = null;
}

export function playSound(cue) {
  if (!enabled || document.hidden || context.state !== "running") return;
  quiet();
  output = context.createGain();
  output.connect(context.destination);
  renderCue(context, output, cue);
}

export async function resumeSound(cue) {
  if (!enabled || document.hidden) return;
  if (context.state === "interrupted") {
    const request = ++revision;
    try {
      await context.resume();
    } catch {
      return;
    }
    if (request !== revision) return;
  }
  if (cue) playSound(cue);
}

export function bindSound(button) {
  if (typeof AudioContext !== "function") return;
  button.hidden = false;
  function setEnabled(on) {
    enabled = on;
    button.setAttribute("aria-pressed", String(on));
    button.title = on ? "Mute sound effects" : "Turn on sound effects";
  }
  setEnabled(false);
  button.addEventListener("click", async () => {
    try {
      context ??= new AudioContext();
      setEnabled(!enabled);
      if (enabled) {
        await context.resume();
        playSound("switch");
      } else {
        quiet();
        await new Promise(resolve => setTimeout(resolve, 24));
        if (!enabled) await context.suspend();
      }
    } catch {
      setEnabled(false);
      button.hidden = true;
    }
  });
}
