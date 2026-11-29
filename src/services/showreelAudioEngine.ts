/**
 * NEXORA SHOWREEL — BEAT-LOCKED WEB AUDIO & OFFLINE AUDIO ENGINE (120 BPM · 15.0s)
 * Pure procedural synthesis using Web Audio API and OfflineAudioContext.
 * - Muted by default until user enables audio.
 * - Tight kick on every beat (0.0s, 0.5s, ..., 14.5s)
 * - Clean filtered sweep riser into the last full bar (t = 8.0s -> 10.0s)
 * - Subtle percussive hit on each scene transformation (t = 0, 2, 4, 6, 10, 14s)
 */

export const SHOWREEL_DURATION = 15.0;
export const SHOWREEL_BPM = 120;
export const BEAT_SECONDS = 60 / SHOWREEL_BPM; // 0.5s

function createNoiseBuffer(ctx: BaseAudioContext, durationSec: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Deterministic PRNG (LCG) so synthesized noise is reproducible across exports
  let seed = 133742;
  for (let i = 0; i < length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buffer;
}

function scheduleKick(ctx: BaseAudioContext, dest: AudioNode, time: number, accent = 1.0): void {
  // Low punch body
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(140 * accent, time);
  osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(0.42 * accent, time + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.18);

  // Micro transient click
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = 'triangle';
  clickOsc.frequency.setValueAtTime(1150, time);
  clickOsc.frequency.exponentialRampToValueAtTime(220, time + 0.015);
  clickGain.gain.setValueAtTime(0.16 * accent, time);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.02);
  clickOsc.connect(clickGain);
  clickGain.connect(dest);
  clickOsc.start(time);
  clickOsc.stop(time + 0.025);
}

function scheduleTransformHit(ctx: BaseAudioContext, dest: AudioNode, time: number, pitchMul = 1.0): void {
  // Crisp precision transient + filtered noise burst
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520 * pitchMul, time);
  osc.frequency.exponentialRampToValueAtTime(160 * pitchMul, time + 0.09);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(0.18, time + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.14);

  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.12);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2400 * pitchMul, time);
  filter.Q.setValueAtTime(2.5, time);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.12, time);
  nGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.085);

  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(dest);
  noise.start(time);
  noise.stop(time + 0.11);
}

function scheduleBarRiser(ctx: BaseAudioContext, dest: AudioNode, startTime: number, endTime: number): void {
  const dur = Math.max(0.2, endTime - startTime);
  const oscA = ctx.createOscillator();
  const oscB = ctx.createOscillator();
  oscA.type = 'sawtooth';
  oscB.type = 'sawtooth';
  oscA.frequency.setValueAtTime(130.81, startTime); // C3
  oscA.frequency.exponentialRampToValueAtTime(523.25, endTime); // C5
  oscB.frequency.setValueAtTime(196.0, startTime); // G3
  oscB.frequency.exponentialRampToValueAtTime(783.99, endTime); // G5

  const lp = ctx.createBiquadFilter();
  lp.type = 'bandpass';
  lp.frequency.setValueAtTime(220, startTime);
  lp.frequency.exponentialRampToValueAtTime(2800, endTime);
  lp.Q.setValueAtTime(4.5, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.14, endTime - 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, endTime + 0.02);

  oscA.connect(lp);
  oscB.connect(lp);
  lp.connect(gain);
  gain.connect(dest);

  oscA.start(startTime);
  oscB.start(startTime);
  oscA.stop(endTime + 0.04);
  oscB.stop(endTime + 0.04);

  // Filtered air sweep synced with synth riser
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, dur + 0.05);
  const nFilter = ctx.createBiquadFilter();
  nFilter.type = 'bandpass';
  nFilter.frequency.setValueAtTime(400, startTime);
  nFilter.frequency.exponentialRampToValueAtTime(4600, endTime);
  nFilter.Q.setValueAtTime(3.2, startTime);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.0001, startTime);
  nGain.gain.exponentialRampToValueAtTime(0.11, endTime - 0.02);
  nGain.gain.exponentialRampToValueAtTime(0.0001, endTime + 0.02);

  noise.connect(nFilter);
  nFilter.connect(nGain);
  nGain.connect(dest);
  noise.start(startTime);
  noise.stop(endTime + 0.04);
}

function schedulePulseChord(ctx: BaseAudioContext, dest: AudioNode, time: number, rootHz: number, lengthSec: number): void {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(rootHz, time);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(900, time);
  filter.frequency.exponentialRampToValueAtTime(280, time + lengthSec);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(0.08, time + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + lengthSec);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + lengthSec + 0.02);
}

/**
 * Schedules the full 15-second 120 BPM soundtrack starting at `baseTime` from showreel offset `offsetSec`.
 */
export function scheduleShowreelSoundtrack(
  ctx: BaseAudioContext,
  dest: AudioNode,
  baseTime: number,
  offsetSec = 0
): void {
  const safeOffset = Math.max(0, Math.min(SHOWREEL_DURATION, offsetSec));

  // 1. Tight kick on every beat (0.0s .. 14.5s, 30 beats) + subtle bass pulse
  const chordRoots = [130.81, 146.83, 164.81, 130.81, 196.0, 130.81, 146.83, 130.81];
  for (let beat = 0; beat < 30; beat++) {
    const beatTime = beat * BEAT_SECONDS;
    if (beatTime + 0.01 < safeOffset) continue;
    const when = baseTime + (beatTime - safeOffset);
    const isBarDownbeat = beat % 4 === 0;
    scheduleKick(ctx, dest, when, isBarDownbeat ? 1.08 : 0.92);

    const barIndex = Math.floor(beat / 4);
    const rootHz = chordRoots[barIndex % chordRoots.length];
    schedulePulseChord(ctx, dest, when, beat % 2 === 0 ? rootHz : rootHz * 1.5, 0.36);
  }

  // 2. Scene transformation percussive hits at Bar boundaries
  const transformBeats: Array<{ t: number; pitch: number }> = [
    { t: 0.0, pitch: 1.0 },
    { t: 2.0, pitch: 1.15 },
    { t: 4.0, pitch: 1.25 },
    { t: 6.0, pitch: 1.1 },
    { t: 10.0, pitch: 1.4 },
    { t: 14.0, pitch: 1.5 }
  ];
  for (const hit of transformBeats) {
    if (hit.t + 0.01 < safeOffset) continue;
    scheduleTransformHit(ctx, dest, baseTime + (hit.t - safeOffset), hit.pitch);
  }

  // 3. Clean riser into last full bar (t = 8.0s -> 10.0s)
  if (safeOffset < 9.95) {
    const startT = Math.max(8.0, safeOffset);
    scheduleBarRiser(ctx, dest, baseTime + (startT - safeOffset), baseTime + (10.0 - safeOffset));
  }
}

/**
 * Renders the exact 15-second beat-locked soundtrack via OfflineAudioContext into a WAV Blob.
 */
export async function exportShowreelWavBlob(): Promise<Blob> {
  const sampleRate = 44100;
  const offline = new OfflineAudioContext(2, Math.floor(sampleRate * SHOWREEL_DURATION), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);

  scheduleShowreelSoundtrack(offline, master, 0, 0);
  const rendered = await offline.startRendering();

  const numChannels = rendered.numberOfChannels;
  const numFrames = rendered.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, rendered.getChannelData(ch)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

export class ShowreelLiveAudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private nextBeatToSchedule = 0;
  private riserScheduled = false;
  private active = false;

  public start(currentOffsetSec = 0): void {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.active = true;
    this.syncToTime(currentOffsetSec, true);
  }

  public stop(): void {
    this.active = false;
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {});
    }
    this.ctx = null;
    this.masterGain = null;
    this.nextBeatToSchedule = 0;
    this.riserScheduled = false;
  }

  public syncToTime(t: number, reset = false): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const clamped = ((t % SHOWREEL_DURATION) + SHOWREEL_DURATION) % SHOWREEL_DURATION;
    if (reset) {
      this.nextBeatToSchedule = Math.ceil(clamped / BEAT_SECONDS);
      this.riserScheduled = clamped >= 8.0;
    }

    const currentBeat = Math.floor(clamped / BEAT_SECONDS);
    // Detect wrap-around for loop mode
    if (currentBeat < this.nextBeatToSchedule - 2) {
      this.nextBeatToSchedule = 0;
      this.riserScheduled = false;
    }

    const now = this.ctx.currentTime;
    const lookaheadBeats = 1;
    while (this.nextBeatToSchedule <= currentBeat + lookaheadBeats && this.nextBeatToSchedule < 30) {
      const beatSec = this.nextBeatToSchedule * BEAT_SECONDS;
      const delta = beatSec - clamped;
      if (delta >= -0.05) {
        const when = now + Math.max(0, delta);
        const isBar = this.nextBeatToSchedule % 4 === 0;
        scheduleKick(this.ctx, this.masterGain, when, isBar ? 1.08 : 0.92);

        const chordRoots = [130.81, 146.83, 164.81, 130.81, 196.0, 130.81, 146.83, 130.81];
        const barIdx = Math.floor(this.nextBeatToSchedule / 4);
        const rootHz = chordRoots[barIdx % chordRoots.length];
        schedulePulseChord(
          this.ctx,
          this.masterGain,
          when,
          this.nextBeatToSchedule % 2 === 0 ? rootHz : rootHz * 1.5,
          0.36
        );

        if (beatSec === 0 || beatSec === 2 || beatSec === 4 || beatSec === 6 || beatSec === 10 || beatSec === 14) {
          const pitchMap: Record<number, number> = { 0: 1.0, 2: 1.15, 4: 1.25, 6: 1.1, 10: 1.4, 14: 1.5 };
          scheduleTransformHit(this.ctx, this.masterGain, when, pitchMap[beatSec] || 1.0);
        }
      }
      this.nextBeatToSchedule++;
    }

    if (!this.riserScheduled && clamped >= 7.9 && clamped < 9.8) {
      this.riserScheduled = true;
      const startDelta = Math.max(0, 8.0 - clamped);
      const endDelta = Math.max(0.1, 10.0 - clamped);
      scheduleBarRiser(this.ctx, this.masterGain, now + startDelta, now + endDelta);
    }
  }
}
