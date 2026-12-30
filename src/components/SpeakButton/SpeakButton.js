import { findKoreanVoice, isSpeechSupported, onVoicesChanged, speakKorean } from '@/static/speech';

export default {
  name: 'SpeakButton',
  props: {
    // The Korean text to read aloud.
    text: {
      type: String,
      required: true,
    },
  },
  data: function () {
    return {
      available: false,
    };
  },
  mounted() {
    if (!isSpeechSupported()) {
      return;
    }
    const update = () => {
      this.available = Boolean(findKoreanVoice());
    };
    update();
    this.stopListening = onVoicesChanged(update);
  },
  beforeUnmount() {
    if (this.stopListening) {
      this.stopListening();
    }
  },
  methods: {
    play() {
      speakKorean(this.text);
    },
  },
};
