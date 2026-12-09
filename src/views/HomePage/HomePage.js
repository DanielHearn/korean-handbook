import { mapState } from 'pinia';
import { useMobileStore } from '@/stores/mobile';
import { generateTabs, getRecentlyAddedCategoryIds } from '@/static/utilities';
import { Categories } from '@/static/categories';
import MainPanel from '../../components/MainPanel/MainPanel.vue';
import SidePanel from '../../components/SidePanel/SidePanel.vue';
import HeaderPanel from '../../components/HeaderPanel/HeaderPanel.vue';
import NavigationTabs from '../../components/NavigationTabs/NavigationTabs.vue';
import UpdateChangelog from '../../components/UpdateChangelog/UpdateChangelog.vue';

export default {
  name: 'HomePage',
  components: {
    MainPanel,
    SidePanel,
    HeaderPanel,
    NavigationTabs,
    UpdateChangelog,
  },
  computed: {
    ...mapState(useMobileStore, ['mobile']),
    tabs: function () {
      return generateTabs(this.mobile);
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
