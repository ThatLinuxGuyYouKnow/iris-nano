// Iris — cloud text-to-speech via Firebase AI Logic (Gemini TTS).
// Cloud-only by design: on-device Nano cannot synthesize audio, so this uses
// a plain (non-hybrid) model through the same GoogleAIBackend + App Check as
// the fix. Live-verified 2026-11-30: gemini-2.5-flash-preview-tts returns
// 24 kHz 16-bit PCM (audio/L16) which we wrap as WAV for <audio> playback.
import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";

export const TTS_MODEL = "gemini-2.5-flash-preview-tts";
export const TTS_VOICE = "Kore"; // calm, neutral prebuilt voice

let current = null; // { audio, url } — at most one utterance at a time

export function isSpeaking() {
  return !!current;
}

export function stopSpeaking() {
  if (!current) return false;
  try {
    current.audio.pause();
  } catch {}
  try {
    URL.revokeObjectURL(current.url);
  } catch {}
  current = null;
  return true;
}

/**
 * Synthesize `text` in-cloud and play it (popup has user activation from
 * the button click, so playback is allowed). Resolves when playback starts;
 * `onEnded(err?)` fires when audio finishes or playback fails.
 */
export async function speakText(app, text, { voice = TTS_VOICE, onEnded } = {}) {
  const clean = String(text || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1200);
  if (!clean) throw new Error("Nothing to read aloud yet — fix the page first.");
  stopSpeaking();

  const ai = getAI(app, { backend: new GoogleAIBackend() });
  const tts = getGenerativeModel(ai, {
    model: TTS_MODEL,
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
      },
    },
  });
  const res = await tts.generateContent(
    "Read aloud clearly at a steady, calm pace. Plain speech only, no markup, no preamble: " +
      clean
  );
  const parts = res?.response?.candidates?.[0]?.content?.parts ?? [];
  const inline = parts.find((p) => p.inlineData)?.inlineData;
  if (!inline?.data) throw new Error("TTS returned no audio.");
  const url = pcm16ToWavUrl(inline.data, 24000);
  const audio = new Audio(url);
  current = { audio, url };
  audio.onended = () => {
    stopSpeaking();
    onEnded?.();
  };
  audio.onerror = () => {
    stopSpeaking();
    onEnded?.(new Error("Audio playback failed."));
  };
  await audio.play();
  return current;
}

/** Wrap raw 16-bit mono PCM base64 as a WAV blob URL for Audio playback. */
function pcm16ToWavUrl(base64, sampleRate) {
  const bin = atob(base64);
  const pcm = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) pcm[i] = bin.charCodeAt(i);
  const wav = new Uint8Array(44 + pcm.length);
  const v = new DataView(wav.buffer);
  const wstr = (o, s) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  wstr(0, "RIFF");
  v.setUint32(4, 36 + pcm.length, true);
  wstr(8, "WAVE");
  wstr(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true); // byte rate
  v.setUint16(32, 2, true); // block align
  v.setUint16(34, 16, true); // bits per sample
  wstr(36, "data");
  v.setUint32(40, pcm.length, true);
  wav.set(pcm, 44);
  return URL.createObjectURL(new Blob([wav.buffer], { type: "audio/wav" }));
}
