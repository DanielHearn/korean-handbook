import { mapState, mapActions } from 'pinia';
import { useMobileStore } from '@/stores/mobile';
import { useBookmarksStore } from '@/stores/bookmarks';
import { useProgressStore } from '@/stores/progress';
import { PRACTICE_MINIMUM, summariseWords } from '@/progress/rules';
import MasteryBar from '../../components/MasteryBar/MasteryBar.vue';
import MasteredFilter from '../../components/MasteredFilter/MasteredFilter.vue';

import { Categories } from '../../static/categories.js';
import MainPanel from '../../components/MainPanel/MainPanel.vue';
import HeaderPanel from '../../components/HeaderPanel/HeaderPanel.vue';
import CategoryNavigation from '../../components/CategoryNavigation/CategoryNavigation.vue';
import NavigationTabs from '../../components/NavigationTabs/NavigationTabs.vue';
import DataTable from '../../components/DataTable/DataTable.vue';
import RandomWordGenerator from '../../components/RandomWordGenerator/RandomWordGenerator.vue';
import MatchGame from '../../components/MatchGame/MatchGame.vue';
import { MINIMUM_NUMBER_OF_WORDS } from '@/components/MatchGame/constants';
import TestGame from '../../components/TestGame/TestGame.vue';
import TypingGame from '../../components/TypingGame/TypingGame.vue';
import { generateTabs } from '@/static/utilities';
import { BOOKMARKS_CATEGORY_ID, BOOKMARKS_CATEGORY_NAME, TITLES } from '@/static/constants';

export default {
  name: 'ContentPage',
  components: {
    MasteryBar,
    MainPanel,
    HeaderPanel,
    CategoryNavigation,
    NavigationTabs,
    DataTable,
    RandomWordGenerator,
    MatchGame,
    TestGame,
    TypingGame,
    MasteredFilter,
  },
  props: {
    id: {
      type: String,
      required: false,
      default: '',
    },
    content: {
      type: String,
      required: false,
      default: 'info',
    },
  },
  data: function () {
    return {
      sidePanelOpen: false,
      sidePanelOpenInitially: false,
      hideMastered: false,
    };
  },
  computed: {
    ...mapState(useMobileStore, ['mobile', 'categoryMenu']),
    ...mapState(useBookmarksStore, ['bookmarks']),
    ...mapState(useProgressStore, { progress: 'data' }),
    summary: function () {
      return summariseWords(this.progress, this.category?.words || []);
    },
    // Only the practice tools can hide mastered words. Undefined for every other tab.
    practiceMinimum: function () {
      return PRACTICE_MINIMUM[this.content];
    },
    canPlayMatch: function () {
      return this.category?.words.length >= MINIMUM_NUMBER_OF_WORDS;
    },
    category: function () {
      if (this.id === BOOKMARKS_CATEGORY_ID) {
        const columns = [
          { id: 'e', name: 'English' },
          { id: 'k', name: 'Korean' },
        ];
        if (this.bookmarks.some((word) => Object.prototype.hasOwnProperty.call(word, 'n'))) {
          columns.push({ id: 'n', name: 'Number System' });
        }
        return {
          name: BOOKMARKS_CATEGORY_NAME,
          id: BOOKMARKS_CATEGORY_ID,
          columns,
          words: this.bookmarks,
        };
      }
      return Categories[this.id] || null;
    },
    tabs: function () {
      return generateTabs(this.mobile, this.id).map((tab) =>
        tab.slug === 'match' ? { ...tab, disabled: !this.canPlayMatch } : tab
      );
    },
    title: function () {
      return TITLES[this.content];
    },
  },
  watch: {
    id: function () {
      this.loadCategory();
    },
    mobile: function () {
      if (!this.mobile) {
        this.sidePanelOpen = false;
      }
    },
    category: function () {
      this.closeSearch();
    },
    content: function () {
      this.closeSearch();
    },
  },
  mounted: function () {
    this.loadCategory();

    if (this.mobile && !this.category) {
      this.sidePanelOpenInitially = true;
    }
  },
  methods: {
    ...mapActions(useMobileStore, ['setCategoryMenu']),
    loadCategory: function () {
      if (!this.category && this.id.length) {
        this.$router.push({ path: '/' });
      }
    },
    toggleSidePanel: function (value) {
      this.sidePanelOpen = value;
    },
    openSearch: function () {
      this.setCategoryMenu(true);
    },
    closeSearch: function () {
      this.setCategoryMenu(false);
    },
  },
};
