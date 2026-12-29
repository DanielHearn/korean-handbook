import { generateTabs, getRecentlyAddedCategoryIds } from '@/static/utilities';
import { mapState } from 'pinia';
import { useProgressStore } from '@/stores/progress';
import { Categories } from '@/static/categories';
import MainPanel from '../../components/MainPanel/MainPanel.vue';
import SidePanel from '../../components/SidePanel/SidePanel.vue';
import HeaderPanel from '../../components/HeaderPanel/HeaderPanel.vue';
import UpdateChangelog from '../../components/UpdateChangelog/UpdateChangelog.vue';

export default {
  name: 'HomePage',
  components: {
    MainPanel,
    SidePanel,
    HeaderPanel,
    UpdateChangelog,
  },
  computed: {
    ...mapState(useProgressStore, ['pathway', 'achievements']),
    currentStage: function () {
      return this.pathway.find((stage) => stage.isCurrent);
    },
    unlockedCount: function () {
      return this.achievements.filter((achievement) => achievement.unlockedAt).length;
    },
    introLinks: function () {
      return generateTabs();
    },
    newCategories: function () {
      const recentlyAddedIds = getRecentlyAddedCategoryIds(Categories);

      return Object.values(Categories)
        .filter((category) => recentlyAddedIds.has(category.id))
        .sort((first, second) => second.dateAdded.localeCompare(first.dateAdded))
        .map((category) => ({
          ...category,
        }));
    },
  },
};
