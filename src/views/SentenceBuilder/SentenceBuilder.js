import sentencesByDifficulty from '../../../data/sentences.json';
import { mapActions, mapState } from 'pinia';
import { useMobileStore } from '@/stores/mobile';
import MainPanel from '../../components/MainPanel/MainPanel.vue';
import HeaderPanel from '../../components/HeaderPanel/HeaderPanel.vue';
import CategoryNavigation from '../../components/CategoryNavigation/CategoryNavigation.vue';

const shuffle = (items) => {
  const shuffled = items.slice();

  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled;
};

const normalizeSentence = (sentence) => sentence.normalize('NFC').trim().replace(/\s+/g, ' ');

export default {
  name: 'SentenceBuilder',
  components: {
    MainPanel,
    HeaderPanel,
    CategoryNavigation,
  },
  data() {
    return {
      selectedDifficulty: 'beginner',
      sentenceQueue: [],
      currentSentence: null,
      tokens: [],
      placedTokenIds: [],
      draggedTokenId: null,
      isAnswerDropTarget: false,
      dropTargetId: null,
      feedback: '',
      showHint: false,
      showAnswer: false,
    };
  },
  computed: {
    ...mapState(useMobileStore, ['mobile', 'categoryMenu']),
    sentencePool() {
      const pool = [];

      Object.entries(sentencesByDifficulty).forEach(([difficulty, lengths]) => {
        Object.values(lengths).forEach((sentences) => {
          sentences.forEach((sentence) => {
            pool.push({ ...sentence, difficulty });
          });
        });
      });

      return pool;
    },
    filteredSentences() {
      return this.sentencePool.filter(
        (sentence) =>
          this.selectedDifficulty === 'all' || sentence.difficulty === this.selectedDifficulty
      );
    },
    availableTokens() {
      return this.tokens.filter((token) => !this.placedTokenIds.includes(token.id));
    },
    placedTokens() {
      return this.placedTokenIds
        .map((id) => this.tokens.find((token) => token.id === id))
        .filter(Boolean);
    },
    hintWord() {
      return this.currentSentence?.korean.split(/\s+/)[0] || '';
    },
  },
  watch: {
    selectedDifficulty() {
      this.startSet();
    },
  },
  mounted() {
    this.startSet();
  },
  methods: {
    ...mapActions(useMobileStore, ['setCategoryMenu']),
    openCategoryMenu() {
      this.setCategoryMenu(true);
    },
    startSet() {
      this.sentenceQueue = shuffle(this.filteredSentences);
      this.loadNextSentence();
    },
    loadNextSentence() {
      if (!this.sentenceQueue.length) {
        this.sentenceQueue = shuffle(this.filteredSentences);
      }

      if (!this.sentenceQueue.length) {
        this.currentSentence = null;
        this.tokens = [];
        this.placedTokenIds = [];
        this.draggedTokenId = null;
        this.isAnswerDropTarget = false;
        this.dropTargetId = null;
        this.feedback = '';
        this.showHint = false;
        this.showAnswer = false;
        return;
      }

      if (
        this.currentSentence &&
        this.sentenceQueue.length > 1 &&
        this.sentenceQueue[0].korean === this.currentSentence.korean
      ) {
        [this.sentenceQueue[0], this.sentenceQueue[1]] = [
          this.sentenceQueue[1],
          this.sentenceQueue[0],
        ];
      }

      this.currentSentence = this.sentenceQueue.shift();
      this.tokens = shuffle(
        this.currentSentence.korean.split(/\s+/).map((text, index) => ({
          id: index,
          text,
        }))
      );

      if (
        this.tokens.length > 1 &&
        this.tokens.map((token) => token.text).join(' ') ===
          this.currentSentence.korean.split(/\s+/).join(' ')
      ) {
        this.tokens.push(this.tokens.shift());
      }

      this.placedTokenIds = [];
      this.draggedTokenId = null;
      this.isAnswerDropTarget = false;
      this.dropTargetId = null;
      this.feedback = '';
      this.showHint = false;
      this.showAnswer = false;
    },
    addToken(id) {
      if (!this.placedTokenIds.includes(id)) {
        this.placedTokenIds.push(id);
        this.feedback = '';
      }
    },
    startDrag(event, id) {
      this.draggedTokenId = id;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(id));
    },
    getDraggedTokenId(event) {
      const transferredId = event.dataTransfer?.getData('text/plain');
      const id = transferredId ? Number(transferredId) : this.draggedTokenId;

      return Number.isInteger(id) && this.tokens.some((token) => token.id === id) ? id : null;
    },
    dragOverAnswer() {
      this.isAnswerDropTarget = true;
    },
    dropOnAnswer(event) {
      const id = this.getDraggedTokenId(event);

      if (id === null) {
        return;
      }

      const placed = this.placedTokenIds.filter((tokenId) => tokenId !== id);
      placed.push(id);
      this.placedTokenIds = placed;
      this.feedback = '';
      this.isAnswerDropTarget = false;
    },
    dropOnPlaced(event, targetId) {
      const id = this.getDraggedTokenId(event);

      if (id === null || id === targetId) {
        this.dropTargetId = null;
        return;
      }

      const placed = this.placedTokenIds.filter((tokenId) => tokenId !== id);
      const targetIndex = placed.indexOf(targetId);
      placed.splice(targetIndex === -1 ? placed.length : targetIndex, 0, id);
      this.placedTokenIds = placed;
      this.feedback = '';
      this.dropTargetId = null;
    },
    clearDropTarget(id) {
      if (this.dropTargetId === id) {
        this.dropTargetId = null;
      }
    },
    clearDrag() {
      this.draggedTokenId = null;
      this.isAnswerDropTarget = false;
      this.dropTargetId = null;
    },
    removeToken(id) {
      this.placedTokenIds = this.placedTokenIds.filter((tokenId) => tokenId !== id);
      this.feedback = '';
    },
    undoLastToken() {
      this.placedTokenIds.pop();
      this.feedback = '';
    },
    clearAnswer() {
      this.placedTokenIds = [];
      this.feedback = '';
    },
    checkAnswer() {
      if (this.placedTokens.length !== this.tokens.length) {
        this.feedback = 'Use every word before checking your answer.';
        return;
      }

      const answer = this.placedTokens.map((token) => token.text).join(' ');
      this.feedback =
        normalizeSentence(answer) === normalizeSentence(this.currentSentence.korean)
          ? 'Correct! 잘했어요.'
          : 'Not quite. Try rearranging the words.';
    },
  },
};
