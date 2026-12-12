// Short, locally synthesized foley. No audio context until a user gesture.
export const sounds = (() => {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let enabled = true,
    context,
    active;
  const buffers = {};
  const preference = 'sketch.sound';
  try {
    enabled = localStorage.getItem(preference) !== 'off';
  } catch {}
  function setEnabled(value) {
    enabled = value;
    if (!enabled) {
      active?.stop();
      lift();
    }
    try {
      localStorage.setItem(preference, enabled ? 'on' : 'off');
    } catch {}
  }
  const bump = (x) => Math.exp(-x * x);
  // Small overlapping contacts excite the paper and pencil at different
  // frequencies. Irregular spacing avoids a repeating buzz on long strokes.
  function graphite(data, rate) {
    function resonance(hz, bandwidth) {
      const radius = Math.exp((-Math.PI * bandwidth) / rate);
      const a = 2 * radius * Math.cos((2 * Math.PI * hz) / rate);
      const b = radius * radius;
      let prev = 0,
        older = 0;
      return (input) => {
        const next = input + a * prev - b * older;
        const out = (1 - radius) * (next - older);
        older = prev;
        prev = next;
        return out;
      };
    }
    const wood = resonance(840, 430);
    const tip = resonance(2650, 1250);
    const tooth = resonance(6100, 3200);
    let texture = 0,
      roughness = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      const grit = Math.random() - 0.5;
      if (Math.random() < 1250 / rate) roughness = Math.random() ** 2;
      texture += (roughness - texture) * 0.032;
      const tap = Math.random() < 3100 / rate ? Math.random() - 0.5 : 0;
      const contact = (0.33 * grit + tap) * (0.48 + texture);
      data[i] = 0.38 * wood(contact) + tip(contact) + 0.56 * tooth(contact);
    }
  }

  function paperLift(data, rate) {
    // The paper flexes, catches once, then slips free. No pitched click.
    let body = 0,
      edge = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      const noise = 2 * Math.random() - 1;
      body += (noise - body) * (1 - Math.exp((-2 * Math.PI * 480) / rate));
      edge += (noise - edge) * (1 - Math.exp((-2 * Math.PI * 2350) / rate));
      const pull = bump((t - 0.055) / 0.029);
      const release = bump((t - 0.126) / 0.013) + 0.45 * bump((t - 0.145) / 0.019);
      data[i] = 0.036 * (edge - body) * (0.62 * pull + release) + 0.022 * body * bump((t - 0.133) / 0.033);
    }
  }
  function makeBuffer(kind) {
    const rate = context.sampleRate;
    const seconds = kind === 'graphite' ? 4 : 0.21;
    const buffer = context.createBuffer(1, Math.ceil(rate * seconds), rate);
    const fill = kind === 'graphite' ? graphite : paperLift;
    fill(buffer.getChannelData(0), rate);
    return buffer;
  }
  function prepare() {
    if (!enabled || !AudioEngine || document.hidden) return false;
    try {
      context ??= new AudioEngine();
      if (context.state === 'suspended') context.resume().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }
  function source(kind) {
    const node = context.createBufferSource();
    node.buffer = buffers[kind] ??= makeBuffer(kind);
    return node;
  }
  function liftPrint() {
    if (!prepare()) return;
    try {
      active?.stop();
      active = source('paperLift');
      active.connect(context.destination);
      active.start();
    } catch {
      /* Audio is optional. Navigation works without it. */
    }
  }

  let last, grain, volume, brightness, idle;
  function begin(e) {
    lift();
    last = { x: e.clientX, y: e.clientY, time: e.timeStamp };
    prepare();
  }
  function quiet() {
    if (!grain) return;
    const now = context.currentTime;
    volume.gain.setTargetAtTime(0, now, 0.009);
    grain.stop(now + 0.05);
    grain = null;
  }
  function lift() {
    clearTimeout(idle);
    quiet();
    last = null;
  }
  function draw(e) {
    if (!last) return;
    const distance = Math.hypot(e.clientX - last.x, e.clientY - last.y);
    const elapsed = Math.max(4, e.timeStamp - last.time);
    last = { x: e.clientX, y: e.clientY, time: e.timeStamp };
    if (!distance || !prepare()) return;
    try {
      if (!grain) {
        grain = source('graphite');
        grain.loop = true;
        volume = context.createGain();
        volume.gain.value = 0;
        brightness = context.createBiquadFilter();
        brightness.type = 'lowpass';
        brightness.frequency.value = 4200;
        brightness.Q.value = -3;
        grain.connect(brightness).connect(volume).connect(context.destination);
        grain.start(0, Math.random() * grain.buffer.duration);
      }
      const speed = Math.sqrt(Math.min(1, distance / elapsed));
      const pressure = e.pointerType === 'pen' ? 0.5 + e.pressure : 1;
      const now = context.currentTime;
      brightness.frequency.setTargetAtTime(3200 + 5600 * speed, now, 0.026);
      grain.playbackRate.setTargetAtTime(0.94 + 0.12 * speed, now, 0.035);
      volume.gain.setTargetAtTime((0.04 + 0.052 * speed) * pressure, now, 0.014);
      clearTimeout(idle);
      idle = setTimeout(quiet, 65);
    } catch {
      lift();
    }
  }
  window.addEventListener('blur', lift);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) lift();
  });
  return {
    liftPrint,
    begin,
    draw,
    lift,
    setEnabled,
    get enabled() {
      return enabled;
    },
  };
})();
