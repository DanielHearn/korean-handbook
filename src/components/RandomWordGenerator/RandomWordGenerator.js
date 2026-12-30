import SwitchInput from '../SwitchInput/SwitchInput.vue';
import RadioInput from '../RadioInput/RadioInput.vue';
import OptionRow from '../OptionRow/OptionRow.vue';
import BookmarkButton from '../BookmarkButton/BookmarkButton.vue';
import SpeakButton from '../SpeakButton/SpeakButton.vue';
import { getRandomIndexFromArray } from './../../static/utilities.js';
import { Categories } from './../../static/categories.js';
import { mapActions, mapState } from 'pinia';
import { useProgressStore } from '@/stores/progress';
import { wordKey } from '@/progress/keys';
import { practiceWords } from '@/progress/rules';
import WordStatus from '../WordStatus/WordStatus.vue';

export default {
  name: 'random-word-generator',
  components: {
    WordStatus,
    SwitchInput,
    RadioInput,
    OptionRow,
    BookmarkButton,
    SpeakButton,
  },
  props: {
    category: {
      type: Object,
      required: true,
    },
    hideMastered: {
      type: Boolean,
      default: false,
    },
  },
  data: function () {
    return {
      word: { e: '', k: '' },
      flashcardMode: true,
      languageDirection: 'toEnglish',
      showAnswer: false,
    };
  },
  computed: {
    ...mapState(useProgressStore, { progressData: 'data' }),
  },
  watch: {
    // A card counts once its translation is visible.
    showAnswer: function (visible) {
      if (visible) {
        this.recordSeen();
      }
    },
    word: function () {
      if (!this.flashcardMode) {
        this.recordSeen();
      }
    },
    flashcardMode: function () {
      this.showAnswer = false;
    },
    category: function () {
      this.generateWord();
    },
    hideMastered: function () {
      this.generateWord();
    },
  },
  methods: {
    ...mapActions(useProgressStore, ['record']),
    wordKey,
    recordSeen() {
      if (this.word.k) {
        this.record('flashcard', wordKey(this.word), 'seen');
      }
    },
    // Only offered once the translation is showing, so the learner has judged their own answer.
    markCorrect() {
      if (!this.word.k) {
        return;
      }
      this.record('flashcard', wordKey(this.word), 'correct');
      this.generateWord();
    },
    generateWord: function () {
      if (this.category.id === 'all') {
        const categoriesKeys = Object.keys(Categories);
        const categoryIndex = getRandomIndexFromArray(categoriesKeys);
        const category = Categories[categoriesKeys[categoryIndex]];
        this.setWordFromCategory(category);
      } else {
        this.setWordFromCategory(this.category);
      }
      if (this.flashcardMode) {
        this.showAnswer = false;
      }
    },
    setWordFromCategory(category) {
      const pool = practiceWords(this.progressData, category.words, this.hideMastered, 'flashcard');
      const filteredWords = pool.filter((word) => word !== this.word);
      if (filteredWords.length) {
        const wordIndex = getRandomIndexFromArray(filteredWords);
        const word = filteredWords[wordIndex];
        this.word = word;
      }
    },
    toggleFlashcardMode() {
      this.flashcardMode = !this.flashcardMode;
    },
    toEnglish() {
      this.languageDirection = 'toEnglish';
    },
    toKorean() {
      this.languageDirection = 'toKorean';
    },
  },
  mounted() {
    this.generateWord();
  },
};
