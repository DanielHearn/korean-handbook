import { getRandomIndexFromArray, shuffleArray } from '../../static/utilities.js';
import { NUMBER_OF_CHARACTERS } from './constants';
import BookmarkButton from '../BookmarkButton/BookmarkButton.vue';
import { mapActions, mapState } from 'pinia';
import { useProgressStore } from '@/stores/progress';
import { wordKey } from '@/progress/keys';
import { practiceWords } from '@/progress/rules';
import WordStatus from '../WordStatus/WordStatus.vue';
import SpeakButton from '../SpeakButton/SpeakButton.vue';

export default {
  name: 'Test',
  components: {
    WordStatus,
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
    hideMastered: function () {
      this.reset();
    },
  },
  computed: {
    ...mapState(useProgressStore, { progressData: 'data' }),
  },
  methods: {
    wordKey,
    ...mapActions(useProgressStore, ['record']),
    // Read for each word, so words mastered earlier in the session drop out of the pool.
    practicePool: function () {
      return practiceWords(this.progressData, this.category.words, this.hideMastered, 'test');
    },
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
      const pool = this.practicePool();
      const newWord = pool[getRandomIndexFromArray(pool)];
      this.numberOfSteps = newWord.k.length;

      // Wrong characters still come from the whole category, so a small pool does not make the
      // choices too easy.
      const koreanCharacters = new Set();
      this.category.words.forEach((otherWord) => {
        if (otherWord !== newWord) {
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
