import { mapState } from 'pinia';
import { useProgressStore } from '@/stores/progress';
import { MASTERY_RUN } from '@/progress/schema';
import { conjugationKey, wordKey } from '@/progress/keys';
import { Categories } from '@/static/categories';
import { CONJUGATION_VERBS, TENSES } from '@/static/conjugations';
import MasteryBar from '../MasteryBar/MasteryBar.vue';
import WordStatus from '../WordStatus/WordStatus.vue';

export default {
  name: 'JourneyPath',
  components: {
    MasteryBar,
    WordStatus,
  },
  data() {
    return {
      masteryRun: MASTERY_RUN,
      // The stage the learner chose to open. Undefined follows the current stage, null is none.
      chosenStage: undefined,
      // The goal whose words are showing.
      openGoal: null,
    };
  },
  computed: {
    ...mapState(useProgressStore, ['stats', 'pathway']),
    currentStage() {
      return this.pathway.find((stage) => stage.isCurrent);
    },
    openStageId() {
      return this.chosenStage === undefined ? this.currentStage?.id : this.chosenStage;
    },
    nextGoal() {
      return this.currentStage?.goals.find((goal) => !goal.complete);
    },
    completeCount() {
      return this.pathway.filter((stage) => stage.complete).length;
    },
  },
  methods: {
    toggleStage(id) {
      this.chosenStage = this.openStageId === id ? null : id;
      this.openGoal = null;
    },
    toggleGoal(id) {
      this.openGoal = this.openGoal === id ? null : id;
    },
    stageStatus(stage) {
      if (stage.complete) {
        return 'Complete';
      }
      if (stage.isCurrent) {
        return 'You are here';
      }
      return stage.percent ? `${stage.percent}% done` : 'Coming up';
    },
    goalStatus(goal) {
      if (goal.complete) {
        return 'Complete';
      }
      const count = `${goal.current} of ${goal.target}`;
      if (goal.type !== 'category') {
        return count;
      }
      // Words answered once show that progress is happening before any are mastered.
      const learning = goal.learned - goal.mastered;
      return learning > 0 ? `${count} mastered, ${learning} learning` : `${count} mastered`;
    },
    goalBar(goal) {
      const mastered = goal.complete ? goal.target : goal.current;
      const learned = goal.type === 'category' ? Math.max(goal.learned, mastered) : mastered;
      return { learned, mastered, total: goal.target };
    },
    // The individual words or verb forms behind a goal.
    goalItems(goal) {
      if (goal.type === 'forms') {
        return CONJUGATION_VERBS.flatMap((verb) =>
          Object.entries(TENSES).map(([tense, { label }]) => ({
            key: conjugationKey(verb, tense),
            korean: verb.dictionary,
            english: `${verb.english}, ${label}`,
          }))
        );
      }

      const items = Categories[goal.id].words.map((word) => ({
        key: wordKey(word),
        korean: word.k,
        english: word.e,
      }));
      return [...new Map(items.map((item) => [item.key, item])).values()];
    },
  },
};
