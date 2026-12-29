import { mapActions, mapState } from 'pinia';
import { useMobileStore } from '@/stores/mobile';
import { useProgressStore } from '@/stores/progress';
import MasteryBar from '../../components/MasteryBar/MasteryBar.vue';
import JourneyPath from '../../components/JourneyPath/JourneyPath.vue';
import MainPanel from '../../components/MainPanel/MainPanel.vue';
import HeaderPanel from '../../components/HeaderPanel/HeaderPanel.vue';
import CategoryNavigation from '../../components/CategoryNavigation/CategoryNavigation.vue';

export default {
  name: 'ProgressPage',
  components: {
    MainPanel,
    HeaderPanel,
    CategoryNavigation,
    MasteryBar,
    JourneyPath,
  },
  data() {
    return {
      message: '',
    };
  },
  computed: {
    ...mapState(useMobileStore, ['mobile', 'categoryMenu']),
    ...mapState(useProgressStore, ['stats', 'achievements', 'canSave', 'saveFailed']),
    unlockedCount() {
      return this.achievements.filter((achievement) => achievement.unlockedAt).length;
    },
    categories() {
      // Categories already being practised come first.
      return Object.values(this.stats.categories).sort(
        (first, second) =>
          second.mastered - first.mastered ||
          second.learned - first.learned ||
          second.practised - first.practised
      );
    },
  },
  methods: {
    ...mapActions(useMobileStore, ['setCategoryMenu']),
    ...mapActions(useProgressStore, ['exportText', 'importText', 'reset']),
    formatDate(time) {
      return new Date(time).toLocaleDateString();
    },
    downloadBackup() {
      const url = URL.createObjectURL(new Blob([this.exportText()], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `korean-handbook-progress-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
    },
    async onImport(event) {
      const input = event.target;
      const file = input.files[0];
      if (!file) {
        return;
      }

      try {
        this.importText(await file.text());
        this.message = 'Backup imported.';
      } catch (error) {
        console.error('Unable to import progress.', error);
        this.message = 'That file could not be imported. Choose a handbook progress backup.';
      }
      // Allows the same file to be chosen again.
      input.value = '';
    },
    confirmReset() {
      if (window.confirm('Delete all progress and achievements in this browser?')) {
        this.reset();
        this.message = 'Progress reset.';
      }
    },
  },
};
