import { mapActions, mapState } from 'pinia';
import { useMobileStore } from '@/stores/mobile';
import { useProgressStore } from '@/stores/progress';
import { conjugationKey } from '@/progress/keys';
import MainPanel from '../../components/MainPanel/MainPanel.vue';
import HeaderPanel from '../../components/HeaderPanel/HeaderPanel.vue';
import CategoryNavigation from '../../components/CategoryNavigation/CategoryNavigation.vue';
import { CONJUGATION_VERBS, TENSES } from '../../static/conjugations.js';

const shuffle = (items) => {
  const shuffled = items.slice();

  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled;
};

// Ignore spacing and Unicode form differences so "갈 거예요" and "갈거예요" both count.
const normalizeAnswer = (value) => (value || '').normalize('NFC').replace(/\s+/g, '');

export default {
  name: 'ConjugationTrainer',
  components: {
    MainPanel,
    HeaderPanel,
    CategoryNavigation,
  },
  data() {
    return {
      selectedTense: 'all',
      queue: [],
      current: null,
      answer: '',
      locked: false,
      revealed: false,
      feedback: '',
    };
  },
  computed: {
    ...mapState(useMobileStore, ['mobile', 'categoryMenu']),
    availableItems() {
      const tenses = this.selectedTense === 'all' ? Object.keys(TENSES) : [this.selectedTense];
      const items = [];

      CONJUGATION_VERBS.forEach((verb) => {
        tenses.forEach((tense) => {
          items.push({ verb, tense });
        });
      });

      return items;
    },
    tenseLabel() {
      return this.current ? TENSES[this.current.tense].label : '';
    },
    correctAnswer() {
      return this.current ? this.current.verb.forms[this.current.tense] : '';
    },
  },
  watch: {
    selectedTense() {
      this.startSet();
    },
  },
  mounted() {
    this.startSet();
  },
  methods: {
    ...mapActions(useMobileStore, ['setCategoryMenu']),
    ...mapActions(useProgressStore, ['record']),
    recordResult(result) {
      const key = conjugationKey(this.current.verb, this.current.tense);
      this.record('conjugation', key, result);
    },
    openCategoryMenu() {
      this.setCategoryMenu(true);
    },
    startSet() {
      this.queue = shuffle(this.availableItems);
      this.nextItem();
    },
    nextItem() {
      if (!this.queue.length) {
        this.queue = shuffle(this.availableItems);
      }

      if (!this.queue.length) {
        this.current = null;
        return;
      }

      // Avoid showing the same verb and tense twice in a row.
      if (
        this.current &&
        this.queue.length > 1 &&
        this.queue[0].verb.dictionary === this.current.verb.dictionary &&
        this.queue[0].tense === this.current.tense
      ) {
        [this.queue[0], this.queue[1]] = [this.queue[1], this.queue[0]];
      }

      this.current = this.queue.shift();
      this.answer = '';
      this.locked = false;
      this.revealed = false;
      this.feedback = '';
    },
    onAnswerChange(value) {
      if (!this.locked) {
        this.answer = typeof value === 'string' ? value : '';
      }
    },
    checkAnswer() {
      if (this.locked || !this.answer.trim()) {
        return;
      }

      this.locked = true;

      if (normalizeAnswer(this.answer) === normalizeAnswer(this.correctAnswer)) {
        this.feedback = 'Correct!';
        this.recordResult('correct');
      } else {
        this.feedback = 'Not quite. Check the ending, then go to the next verb.';
        this.recordResult('wrong');
      }
    },
    revealAnswer() {
      if (this.locked) {
        this.revealed = true;
        return;
      }

      this.locked = true;
      this.revealed = true;
      this.feedback = 'Here is the answer.';
      this.recordResult('wrong');
    },
  },
};
