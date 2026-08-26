/**
 * Audio Utilities for Speech Recognition, Gemini TTS & Browser Speech Synthesis
 */

// PCM Audio Playback for Gemini TTS (24kHz little-endian 16-bit PCM)
let activeAudioContext: AudioContext | null = null;
let currentSourceNode: AudioBufferSourceNode | null = null;

export function stopAllAudio(): void {
  // Stop Web Speech Synthesis
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }

  // Stop Web Audio PCM Source
  if (currentSourceNode) {
    try {
      currentSourceNode.stop();
    } catch {
      // already stopped
    }
    currentSourceNode = null;
  }
}

export async function playPcmAudio(
  base64Pcm: string,
  sampleRate: number = 24000,
  onEnd?: () => void
): Promise<void> {
  stopAllAudio();

  try {
    const binaryStr = window.atob(base64Pcm);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }

    const int16Array = new Int16Array(bytes.buffer);
    const float32Array = new Float32Array(int16Array.length);
    for (let i = 0; i < int16Array.length; i++) {
      float32Array[i] = int16Array[i] / 32768.0;
    }

    if (!activeAudioContext || activeAudioContext.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      activeAudioContext = new AudioCtx({ sampleRate });
    }

    if (activeAudioContext.state === 'suspended') {
      await activeAudioContext.resume();
    }

    const audioBuffer = activeAudioContext.createBuffer(1, float32Array.length, sampleRate);
    audioBuffer.getChannelData(0).set(float32Array);

    const source = activeAudioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(activeAudioContext.destination);

    currentSourceNode = source;

    source.onended = () => {
      currentSourceNode = null;
      if (onEnd) onEnd();
    };

    source.start(0);
  } catch (err) {
    console.error('Failed to play PCM audio:', err);
    if (onEnd) onEnd();
  }
}

// Browser Web Speech Synthesis Fallback
export function speakBrowserText(
  text: string,
  language: string = 'hinglish',
  rate: number = 1.0,
  onStart?: () => void,
  onEnd?: () => void
): void {
  stopAllAudio();

  if (typeof window === 'undefined' || !window.speechSynthesis) {
    if (onEnd) onEnd();
    return;
  }

  // Clean Markdown & emojis for clean speech
  const cleanText = text
    .replace(/[#*_`~\[\]\(\)\{\}\<\>]/g, ' ')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanText) {
    if (onEnd) onEnd();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.rate = Math.max(0.7, Math.min(1.4, rate));
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  
  if (language === 'hindi' || language === 'hinglish') {
    // Try to find a Hindi or Indian English voice
    const hindiVoice = voices.find(v => v.lang.includes('hi') || v.lang === 'hi-IN');
    const indianVoice = voices.find(v => v.lang.includes('en-IN') || v.name.toLowerCase().includes('india'));
    if (hindiVoice) {
      utterance.voice = hindiVoice;
      utterance.lang = 'hi-IN';
    } else if (indianVoice) {
      utterance.voice = indianVoice;
      utterance.lang = 'en-IN';
    } else {
      utterance.lang = 'hi-IN';
    }
  } else {
    const enVoice = voices.find(v => v.lang.startsWith('en'));
    if (enVoice) utterance.voice = enVoice;
    utterance.lang = 'en-US';
  }

  utterance.onstart = () => {
    if (onStart) onStart();
  };

  utterance.onend = () => {
    if (onEnd) onEnd();
  };

  utterance.onerror = (e) => {
    console.warn('SpeechSynthesis error:', e);
    if (onEnd) onEnd();
  };

  window.speechSynthesis.speak(utterance);
}

// Sound Effects generator using Web Audio
export function playChime(type: 'start' | 'stop' | 'success' | 'alert'): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'start') {
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'stop') {
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.15);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'success') {
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch {
    // ignore
  }
}
