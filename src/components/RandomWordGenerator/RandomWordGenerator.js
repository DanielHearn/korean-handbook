import SwitchInput from '../SwitchInput/SwitchInput.vue';
import RadioInput from '../RadioInput/RadioInput.vue';
import OptionRow from '../OptionRow/OptionRow.vue';
import BookmarkButton from '../BookmarkButton/BookmarkButton.vue';
import { getRandomIndexFromArray } from './../../static/utilities.js';
import { Categories } from './../../static/categories.js';

export default {
  name: 'random-word-generator',
  components: {
    SwitchInput,
    RadioInput,
    OptionRow,
    BookmarkButton,
  },
  props: {
    category: {
      type: Object,
      required: true,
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
  watch: {
    flashcardMode: function () {
      this.showAnswer = false;
    },
    category: function () {
      this.generateWord();
    },
  },
  methods: {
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
      const filteredWords = category.words.filter((word) => word !== this.word);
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
