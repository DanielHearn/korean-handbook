import { getRandomIndexFromArray, shuffleArray } from '../../static/utilities.js';
import { NUMBER_OF_CHARACTERS } from './constants';
import BookmarkButton from '../BookmarkButton/BookmarkButton.vue';
import { mapActions } from 'pinia';
import { useProgressStore } from '@/stores/progress';
import { wordKey } from '@/progress/keys';
import WordStatus from '../WordStatus/WordStatus.vue';

export default {
  name: 'Test',
  components: {
    WordStatus,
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
      word: null,
      numberOfCharacters: NUMBER_OF_CHARACTERS,
      generatedCharacters: {},
      selected: {},
      currentStep: 1,
      numberOfSteps: 0,
      completed: false,
      mistakeMade: false,
    };
  },
  watch: {
    category: function () {
      this.reset();
    },
  },
  methods: {
    wordKey,
    ...mapActions(useProgressStore, ['record']),
    reset: function () {
      this.word = null;
      this.generatedCharacters = {};
      this.currentStep = 1;
      this.completed = false;
      this.mistakeMade = false;
      this.selected = {};
      this.generateWord();
    },
    generateWord: function () {
      const words = this.category.words;
      const wordIndex = getRandomIndexFromArray(words);
      const newWord = words[wordIndex];
      this.numberOfSteps = newWord.k.length;

      const koreanCharacters = new Set();
      words.forEach((otherWord, otherWordIndex) => {
        if (otherWordIndex !== wordIndex) {
          for (const character of otherWord.k) {
            if (character !== ' ') {
              koreanCharacters.add(character);
            }
          }
        }
      });

      let i = 0;
      while (i < this.numberOfSteps) {
        const letter = newWord.k[i];
        const otherCharacters = [...koreanCharacters].filter((character) => character !== letter);
        const charactersForStep = shuffleArray(otherCharacters).slice(0, NUMBER_OF_CHARACTERS - 1);
        this.generatedCharacters[i + 1] = shuffleArray([...charactersForStep, letter]);
        i++;
      }

      this.word = newWord;
    },
    nextWord: function () {
      if (this.currentStep === this.numberOfSteps) {
        this.reset();
      }
    },
    selectCharacter: function (character) {
      if (character === this.word.k[this.currentStep - 1]) {
        this.selected = {};
        if (this.currentStep === this.numberOfSteps) {
          this.completed = true;
          // Only a word spelled without mistakes counts towards mastery.
          if (!this.mistakeMade) {
            this.record('test', wordKey(this.word), 'correct');
          }
        } else {
          this.currentStep++;
        }
      } else {
        if (!this.mistakeMade) {
          this.mistakeMade = true;
          this.record('test', wordKey(this.word), 'wrong');
        }
        this.selected = { ...this.selected, [character]: true };
      }
    },
  },
  mounted() {
    this.generateWord();
  },
};
