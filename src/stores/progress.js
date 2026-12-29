import { defineStore } from 'pinia';
import { applyResult, createEmptyProgress, MASTERY_RUN, mergeProgress } from '@/progress/schema';
import {
  getDeviceId,
  loadProgress,
  parseProgress,
  saveProgress,
  STORAGE_KEY,
} from '@/progress/storage';
import { ACHIEVEMENTS, completedIds, computePathway, computeStats } from '@/progress/rules';

export const useProgressStore = defineStore('progress', {
  state: () => {
    const { data, canSave } = loadProgress();
    return {
      data,
      canSave,
      saveFailed: false,
      deviceId: getDeviceId(),
      // Achievements waiting to be announced. Not saved.
      announcements: [],
    };
  },
  getters: {
    stats: (state) => computeStats(state.data),
    itemStatus: (state) => (key) => {
      const item = state.data.items[key];
      const mastered = Boolean(item?.masteredAt);
      return {
        level: mastered ? 'mastered' : item?.correctAt ? 'learned' : 'new',
        // Progress towards mastery.
        steps: mastered ? MASTERY_RUN : Math.min(item?.run || 0, MASTERY_RUN - 1),
        total: MASTERY_RUN,
      };
    },
    pathway() {
      return computePathway(this.stats);
    },
    achievements() {
      return ACHIEVEMENTS.map((achievement) => ({
        ...achievement,
        current: Math.min(achievement.read(this.stats), achievement.target),
        unlockedAt: this.data.unlocked[achievement.id] || 0,
      }));
    },
  },
  actions: {
    record(tool, key, result) {
      applyResult(this.data, { deviceId: this.deviceId, tool, key, result, now: Date.now() });
      this.commit();
    },
    recordBest(tool, score) {
      if (score > (this.data.bests[tool] || 0)) {
        this.data.bests[tool] = score;
        this.commit();
      }
    },
    commit({ announce = true } = {}) {
      this.unlockEarned(announce);
      this.save();
    },
    // Unlocks anything already earned, such as an achievement added since the last visit.
    syncEarned() {
      if (this.unlockEarned(true)) {
        this.save();
      }
    },
    // Returns whether anything new was recorded.
    unlockEarned(announce) {
      let changed = false;
      const unlock = (id) => {
        if (this.data.unlocked[id]) {
          return false;
        }
        this.data.unlocked[id] = Date.now();
        changed = true;
        return true;
      };

      completedIds(this.stats).forEach(unlock);
      this.achievements.forEach((achievement) => {
        const earned = achievement.current >= achievement.target;
        if (earned && unlock(achievement.id) && announce) {
          this.announcements.push(achievement);
        }
      });
      return changed;
    },
    save() {
      if (this.canSave) {
        this.saveFailed = !saveProgress(this.data);
      }
    },
    dismissAnnouncement() {
      this.announcements.shift();
    },
    exportText() {
      return JSON.stringify(this.data);
    },
    // Combines a backup with what is here. Throws if the text is not a progress file.
    importText(text) {
      const imported = parseProgress(text);
      // A backup taken before a reset on this browser should still restore.
      this.data = mergeProgress(this.data, { ...imported, resetAt: this.data.resetAt });
      this.commit({ announce: false });
    },
    reset() {
      this.data = createEmptyProgress(Date.now());
      this.announcements = [];
      this.canSave = true;
      this.commit();
    },
    // Keeps this tab up to date when progress changes in another one.
    watchOtherTabs() {
      window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY) {
          const { data, canSave } = loadProgress();
          this.data = data;
          this.canSave = canSave;
        }
      });
    },
  },
});
