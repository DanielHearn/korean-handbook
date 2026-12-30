import { getRandomIndexFromArray, shuffleArray } from '../../static/utilities.js';
import { NUMBER_OF_WORDS } from './constants';
import { mapActions, mapState } from 'pinia';
import { useProgressStore } from '@/stores/progress';
import { wordKey } from '@/progress/keys';
import { practiceWords } from '@/progress/rules';
import BookmarkButton from '../BookmarkButton/BookmarkButton.vue';
import WordStatus from '../WordStatus/WordStatus.vue';

export default {
  name: 'MatchGame',
  components: {
    WordStatus,
    BookmarkButton,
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
      completed: {},
      unsortedWords: [],
      completedWords: [],
      englishWords: [],
      koreanWords: [],
      selected: { e: null, k: null },
      incorrect: null,
      numberOfWords: NUMBER_OF_WORDS,
      incorrectTimerID: null,
    };
  },
  watch: {
    category: function () {
      this.reset();
    },
    hideMastered: function () {
      this.reset();
    },
    selected: {
      handler(selected) {
        if (selected.e || selected.k) {
          this.resetIncorrect();
        }

        if (selected.e !== null && selected.k !== null) {
          if (selected.e === selected.k) {
            this.resetIncorrect();
            this.completed[selected.e] = true;
            this.selected = { e: null, k: null };
            const word = this.unsortedWords[selected.e];
            this.record('match', wordKey(word), 'correct');
            this.completedWords = [
              {
                ...word,
                listKey: `${word.e}_${word.k}`,
              },
            ].concat(this.completedWords);
          } else {
            this.setIncorrect(selected);
            [selected.e, selected.k].forEach((id) => {
              this.record('match', wordKey(this.unsortedWords[id]), 'wrong');
            });
            this.selected = { e: null, k: null };
          }
        }
      },
      deep: true,
    },
  },
  computed: {
    ...mapState(useProgressStore, { progressData: 'data' }),
  },
  methods: {
    wordKey,
    ...mapActions(useProgressStore, ['record']),
    // Read at the start of each round, so a word mastered during a round stays in it.
    practicePool: function () {
      return practiceWords(this.progressData, this.category.words, this.hideMastered, 'match');
    },
    generateWords: function () {
      const newWords = [];
      const newWordIndexes = [];
      const words = this.practicePool();
      this.numberOfWords = words.length <= NUMBER_OF_WORDS ? words.length : NUMBER_OF_WORDS;
      if (words.length <= NUMBER_OF_WORDS) {
        words.forEach((word, i) => {
          newWords.push(word);
          newWordIndexes.push(i);
        });
      } else {
        while (newWords.length < this.numberOfWords) {
          const wordIndex = getRandomIndexFromArray(words);
          if (!newWordIndexes.includes(wordIndex)) {
            newWords.push(words[wordIndex]);
            newWordIndexes.push(wordIndex);
          }
        }
      }
      const englishWords = shuffleArray(
        newWords.map((word, i) => {
          return { id: i, word: word.e };
        })
      );
      const koreanWords = shuffleArray(
        newWords.map((word, i) => {
          return { id: i, word: word.k };
        })
      );
      this.unsortedWords = newWords;
      this.englishWords = englishWords;
      this.koreanWords = koreanWords;
    },
    onWordClick: function (wordKey, id) {
      if ((this.selected.e !== null && this.selected.k !== null) || this.completed[id]) {
        return false;
      }
      if (this.selected[wordKey] === id) {
        this.selected[wordKey] = null;
      } else if (this.selected[wordKey] === null) {
        this.selected[wordKey] = id;
      }
    },
    reset: function () {
      this.completed = {};
      this.selected = { e: null, k: null };
      this.englishWords = [];
      this.koreanWords = [];
      this.completedWords = [];
      this.unsortedWords = [];
      this.incorrect = null;
      this.generateWords();
    },
    nextWords: function () {
      if (Object.keys(this.completed).length === this.numberOfWords) {
        this.reset();
      }
    },
    setIncorrect: function (selected) {
      this.incorrect = {
        e: selected.e,
        k: selected.k,
      };
      this.incorrectTimerID = setTimeout(() => {
        this.incorrect = null;
        this.incorrectTimerIDl;
      }, 750);
    },
    resetIncorrect: function () {
      if (this.incorrectTimerID) {
        clearTimeout(this.incorrectTimerID);
      }
      this.incorrect = null;
    },
  },
  mounted() {
    this.generateWords();
  },
  created() {
    const words = this.practicePool();
    this.numberOfWords = words.length <= NUMBER_OF_WORDS ? words.length : NUMBER_OF_WORDS;
  },
};
