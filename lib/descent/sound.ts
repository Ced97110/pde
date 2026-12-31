import { STEPS, loudness } from "./timeline";

// One ambience for each step, made here from filtered noise: no recording is loaded. Each is as loud as the
// position is close to its step, so neighbours melt into one another.

interface Voice {
  // Low-pass and high-pass cut-offs of the noise, in hertz.
  low: number;
  high: number;
  level: number;
  // A slow swell, in hertz, for wind and waves; 0 for a steady sound.
  swell: number;
}
const VOICES: Voice[] = [
  { low: 900, high: 300, level: 0.1, swell: 0.07 }, // thin high air
  { low: 500, high: 120, level: 0.3, swell: 0.11 }, // wind in the cloud
  { low: 9000, high: 1800, level: 0.2, swell: 0 }, // rain
  { low: 1400, high: 200, level: 0.3, swell: 0.16 }, // small waves on the sand
  { low: 320, high: 40, level: 0.5, swell: 0.09 }, // under the surface
  { low: 200, high: 30, level: 0.55, swell: 0.05 }, // near the bottom
  { low: 260, high: 30, level: 0.42, swell: 0.04 }, // still water
];

export interface DescentSound {
  tune(position: number): void;
  mute(isMuted: boolean): void;
  dispose(): void;
}

export function createDescentSound(): DescentSound | null {
  const Context = window.AudioContext;
  if (!Context) return null;
  const context = new Context();
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);

  const seconds = 4;
  const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
  const samples = buffer.getChannelData(0);
  let brown = 0;
  for (let index = 0; index < samples.length; index += 1) {
    // Halfway between white and brown noise: closer to wind and water than a plain hiss.
    brown = (brown + 0.04 * (Math.random() * 2 - 1)) / 1.04;
    samples[index] = brown * 6 + (Math.random() * 2 - 1) * 0.25;
  }

  const gains = VOICES.slice(0, STEPS).map((voice) => {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const low = context.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = voice.low;
    const high = context.createBiquadFilter();
    high.type = "highpass";
    high.frequency.value = voice.high;
    const swell = context.createGain();
    swell.gain.value = voice.swell ? 0.65 : 1;
    if (voice.swell) {
      const wave = context.createOscillator();
      wave.frequency.value = voice.swell;
      const depth = context.createGain();
      depth.gain.value = 0.35;
      wave.connect(depth).connect(swell.gain);
      wave.start();
    }
    const gain = context.createGain();
    gain.gain.value = 0;
    source.connect(low).connect(high).connect(swell).connect(gain).connect(master);
    source.start(0, Math.random() * seconds);
    return { gain, level: voice.level };
  });

  return {
    tune(position) {
      gains.forEach(({ gain, level }, step) => gain.gain.setTargetAtTime(level * loudness(step, position), context.currentTime, 0.12));
    },
    mute(isMuted) {
      if (!isMuted) void context.resume();
      master.gain.setTargetAtTime(isMuted ? 0 : 0.8, context.currentTime, 0.25);
    },
    dispose() {
      void context.close();
    },
  };
}
