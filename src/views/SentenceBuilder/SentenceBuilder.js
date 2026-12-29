import sentencesByDifficulty from '../../../data/sentences.json';
import { mapActions, mapState } from 'pinia';
import { useMobileStore } from '@/stores/mobile';
import { useProgressStore } from '@/stores/progress';
import { sentenceKey } from '@/progress/keys';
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
      direction: 'english-to-korean',
      sentenceQueue: [],
      currentSentence: null,
      tokens: [],
      placedTokenIds: [],
      draggedTokenId: null,
      isAnswerDropTarget: false,
      dropTargetId: null,
      pointerDrag: null,
      suppressNextClick: false,
      feedback: '',
      showAnswer: false,
      // What has already been recorded for the sentence on screen.
      recorded: { correct: false, wrong: false },
      answerSeen: false,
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
    promptSentence() {
      if (!this.currentSentence) {
        return '';
      }

      return this.direction === 'english-to-korean'
        ? this.currentSentence.english
        : this.currentSentence.korean;
    },
    answerSentence() {
      if (!this.currentSentence) {
        return '';
      }

      return this.direction === 'english-to-korean'
        ? this.currentSentence.korean
        : this.currentSentence.english;
    },
    answerLanguage() {
      return this.direction === 'english-to-korean' ? 'ko' : 'en';
    },
    headingText() {
      return this.direction === 'english-to-korean'
        ? 'Build a Korean sentence'
        : 'Build an English sentence';
    },
    directionDescription() {
      return this.direction === 'english-to-korean'
        ? 'Arrange Korean words to match the English translation.'
        : 'Arrange English words to match the Korean sentence.';
    },
    promptLabel() {
      return this.direction === 'english-to-korean'
        ? 'Translate this sentence'
        : 'Translate this Korean sentence';
    },
    answerLabel() {
      return this.direction === 'english-to-korean'
        ? 'Your Korean sentence'
        : 'Your English sentence';
    },
    wordLanguageName() {
      return this.answerLanguage === 'ko' ? 'Korean' : 'English';
    },
    answerPlaceholder() {
      return `Choose ${this.wordLanguageName} words below to build your answer.`;
    },
    availableWordsLabel() {
      return `Available ${this.wordLanguageName} words`;
    },
    availableTokens() {
      return this.tokens.filter((token) => !this.placedTokenIds.includes(token.id));
    },
    placedTokens() {
      return this.placedTokenIds
        .map((id) => this.tokens.find((token) => token.id === id))
        .filter(Boolean);
    },
  },
  watch: {
    showAnswer(visible) {
      if (visible) {
        this.answerSeen = true;
      }
    },
    selectedDifficulty() {
      this.startSet();
    },
    direction() {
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
      // Each result counts once per sentence, and copying a revealed answer does not count.
      if (this.recorded[result] || (result === 'correct' && this.answerSeen)) {
        return;
      }
      this.recorded[result] = true;
      this.record('sentences', sentenceKey(this.currentSentence), result);
    },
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
      this.recorded = { correct: false, wrong: false };
      this.answerSeen = false;
      const answerSentence =
        this.direction === 'english-to-korean'
          ? this.currentSentence.korean
          : this.currentSentence.english;
      this.tokens = shuffle(
        answerSentence.split(/\s+/).map((text, index) => ({
          id: index,
          text,
        }))
      );

      if (
        this.tokens.length > 1 &&
        this.tokens.map((token) => token.text).join(' ') === answerSentence.split(/\s+/).join(' ')
      ) {
        this.tokens.push(this.tokens.shift());
      }

      this.placedTokenIds = [];
      this.draggedTokenId = null;
      this.isAnswerDropTarget = false;
      this.dropTargetId = null;
      this.feedback = '';
      this.showAnswer = false;
    },
    addToken(id) {
      if (!this.placedTokenIds.includes(id)) {
        this.placedTokenIds.push(id);
        this.feedback = '';
      }
    },
    handleTokenClick(event, id, isPlaced) {
      if (this.suppressNextClick && event.detail > 0) {
        this.suppressNextClick = false;
        return;
      }

      if (isPlaced) {
        this.removeToken(id);
      } else {
        this.addToken(id);
      }
    },
    startPointerDrag(event, id) {
      if (event.pointerType !== 'touch') {
        return;
      }

      this.pointerDrag = {
        id,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        moved: false,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    movePointerDrag(event) {
      if (!this.pointerDrag || event.pointerId !== this.pointerDrag.pointerId) {
        return;
      }

      const distance = Math.hypot(
        event.clientX - this.pointerDrag.startX,
        event.clientY - this.pointerDrag.startY
      );
      if (!this.pointerDrag.moved && distance < 8) {
        return;
      }

      this.pointerDrag.moved = true;
      event.preventDefault();

      const target = document.elementFromPoint(event.clientX, event.clientY);
      const answerList = target?.closest('.sentence-builder__answer .sentence-builder__word-list');
      const targetWord = target?.closest('.sentence-builder__word--placed');
      this.isAnswerDropTarget = Boolean(answerList);
      this.dropTargetId = answerList && targetWord ? Number(targetWord.dataset.tokenId) : null;
    },
    endPointerDrag(event) {
      if (!this.pointerDrag || event.pointerId !== this.pointerDrag.pointerId) {
        return;
      }

      const { id, moved } = this.pointerDrag;
      if (moved) {
        const target = document.elementFromPoint(event.clientX, event.clientY);
        const answerList = target?.closest(
          '.sentence-builder__answer .sentence-builder__word-list'
        );
        const targetWord = target?.closest('.sentence-builder__word--placed');

        if (answerList) {
          if (targetWord) {
            this.placeTokenBefore(id, Number(targetWord.dataset.tokenId));
          } else {
            this.placeTokenAtEnd(id);
          }
        }

        this.suppressNextClick = true;
        setTimeout(() => {
          this.suppressNextClick = false;
        }, 0);
      }

      this.cancelPointerDrag();
    },
    cancelPointerDrag() {
      this.pointerDrag = null;
      this.isAnswerDropTarget = false;
      this.dropTargetId = null;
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

      this.placeTokenAtEnd(id);
    },
    dropOnPlaced(event, targetId) {
      const id = this.getDraggedTokenId(event);

      if (id === null || id === targetId) {
        this.dropTargetId = null;
        return;
      }

      this.placeTokenBefore(id, targetId);
    },
    placeTokenAtEnd(id) {
      const placed = this.placedTokenIds.filter((tokenId) => tokenId !== id);
      placed.push(id);
      this.placedTokenIds = placed;
      this.feedback = '';
      this.isAnswerDropTarget = false;
    },
    placeTokenBefore(id, targetId) {
      if (id === targetId) {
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
      const isCorrect = normalizeSentence(answer) === normalizeSentence(this.answerSentence);
      this.recordResult(isCorrect ? 'correct' : 'wrong');
      this.feedback = isCorrect
        ? this.answerLanguage === 'ko'
          ? 'Correct! 잘했어요.'
          : 'Correct!'
        : 'Not quite. Try rearranging the words.';
    },
  },
};
