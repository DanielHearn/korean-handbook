// Pronunciation using the voices the browser and device already have. Which voices exist varies,
// so the Korean voice is looked up when needed and callers hide their controls when there is none.
const KOREAN_LANGUAGE = /^ko([-_]|$)/i;

export const isSpeechSupported = () =>
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  'SpeechSynthesisUtterance' in window;

// The device's Korean voice, or null. Some browsers return no voices until `voiceschanged` fires.
export const findKoreanVoice = () => {
  if (!isSpeechSupported()) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  return voices.find((voice) => KOREAN_LANGUAGE.test(voice.lang)) || null;
};

// Calls `callback` whenever the voice list changes. Returns a function that stops listening.
export const onVoicesChanged = (callback) => {
  if (!isSpeechSupported()) {
    return () => {};
  }
  const synth = window.speechSynthesis;
  synth.addEventListener('voiceschanged', callback);
  return () => synth.removeEventListener('voiceschanged', callback);
};

// Held here so the browser does not discard the utterance before it has finished speaking.
let current = null;

// Speaks `text` in Korean. Returns false when no Korean voice is available.
export const speakKorean = (text) => {
  const voice = findKoreanVoice();
  if (!voice || !text) {
    return false;
  }
  const synth = window.speechSynthesis;
  // Replace anything already playing, so quick presses do not queue up.
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.9;
  const finish = () => {
    if (current === utterance) {
      current = null;
    }
  };
  utterance.onend = finish;
  utterance.onerror = finish;

  current = utterance;
  synth.speak(utterance);
  return true;
};

export const stopSpeaking = () => {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
};
