import { mapActions, mapState } from 'pinia';
import { useProgressStore } from '@/stores/progress';

const VISIBLE_MS = 5000;

export default {
  name: 'AchievementToast',
  computed: {
    ...mapState(useProgressStore, ['announcements']),
    current() {
      return this.announcements[0] || null;
    },
  },
  watch: {
    // Watches the id so that further unlocks queued behind this one do not restart its timer.
    'current.id'(id) {
      clearTimeout(this.timer);
      if (id) {
        this.timer = setTimeout(this.dismissAnnouncement, VISIBLE_MS);
      }
    },
  },
  beforeUnmount() {
    clearTimeout(this.timer);
  },
  methods: {
    ...mapActions(useProgressStore, ['dismissAnnouncement']),
  },
};
