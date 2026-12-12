/**
 * 輕量程序化音效（Web Audio API）
 * 不載入外部音檔，不影響無頭瀏覽器或靜音模式。
 */

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec = 0
): void {
  const ctx = getContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // 忽略音效播放限制
  }
}

export function playTapSound(muted: boolean): void {
  if (muted) return;
  playTone(520, 0.07, 'triangle', 0.06);
}

export function playCountSound(muted: boolean, countIndex: number): void {
  if (muted) return;
  const scale = [392, 440, 494, 523, 587, 659, 698, 784, 880, 988];
  const freq = scale[countIndex % scale.length];
  playTone(freq, 0.09, 'sine', 0.07);
}

export function playHintSound(muted: boolean): void {
  if (muted) return;
  // 柔和提示音，不用刺耳錯誤蜂鳴
  playTone(330, 0.14, 'sine', 0.06);
  playTone(392, 0.14, 'sine', 0.05, 0.09);
}

export function playCorrectSound(muted: boolean): void {
  if (muted) return;
  playTone(523.25, 0.12, 'triangle', 0.08, 0);
  playTone(659.25, 0.14, 'triangle', 0.08, 0.09);
  playTone(783.99, 0.2, 'triangle', 0.09, 0.18);
}

export function playVictorySound(muted: boolean): void {
  if (muted) return;
  playTone(523.25, 0.14, 'triangle', 0.09, 0);
  playTone(659.25, 0.14, 'triangle', 0.09, 0.12);
  playTone(783.99, 0.16, 'triangle', 0.09, 0.24);
  playTone(1046.5, 0.35, 'triangle', 0.1, 0.36);
}
