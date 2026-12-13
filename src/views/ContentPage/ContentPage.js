import { mapState, mapActions } from 'pinia';
import { useMobileStore } from '@/stores/mobile';
import { useBookmarksStore } from '@/stores/bookmarks';

import { Categories } from '../../static/categories.js';
import MainPanel from '../../components/MainPanel/MainPanel.vue';
import SidePanel from '../../components/SidePanel/SidePanel.vue';
import HeaderPanel from '../../components/HeaderPanel/HeaderPanel.vue';
import NavigationTabs from '../../components/NavigationTabs/NavigationTabs.vue';
import DataTable from '../../components/DataTable/DataTable.vue';
import SearchInput from '../../components/SearchInput/SearchInput.vue';
import RandomWordGenerator from '../../components/RandomWordGenerator/RandomWordGenerator.vue';
import SearchList from '../../components/SearchList/SearchList.vue';
import MatchGame from '../../components/MatchGame/MatchGame.vue';
import { MINIMUM_NUMBER_OF_WORDS } from '@/components/MatchGame/constants';
import TestGame from '../../components/TestGame/TestGame.vue';
import TypingGame from '../../components/TypingGame/TypingGame.vue';
import UpdateChangelog from '../../components/UpdateChangelog/UpdateChangelog.vue';
import { generateTabs } from '@/static/utilities';
import { BOOKMARKS_CATEGORY_ID, BOOKMARKS_CATEGORY_NAME, TITLES } from '@/static/constants';
import { getRecentlyAddedCategoryIds } from '@/static/utilities';

export default {
  name: 'ContentPage',
  components: {
    MainPanel,
    SidePanel,
    HeaderPanel,
    NavigationTabs,
    DataTable,
    SearchInput,
    RandomWordGenerator,
    SearchList,
    MatchGame,
    TestGame,
    TypingGame,
    UpdateChangelog,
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
      categoryFilter: '',
      sidePanelOpen: false,
      sidePanelOpenInitially: false,
    };
  },
  computed: {
    ...mapState(useMobileStore, ['mobile', 'categoryMenu']),
    ...mapState(useBookmarksStore, ['bookmarks']),
    canPlayMatch: function () {
      return this.category?.words.length >= MINIMUM_NUMBER_OF_WORDS;
    },
    bookmarksCategoryItem: function () {
      return {
        id: BOOKMARKS_CATEGORY_ID,
        name: BOOKMARKS_CATEGORY_NAME,
        link: '/bookmarks',
        count: this.bookmarks.length,
      };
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
    filteredCategories: function () {
      const recentlyAddedIds = getRecentlyAddedCategoryIds(Categories);
      const createListItem = (cats) =>
        cats.map((cat) => {
          return {
            name: cat.name,
            id: cat.id,
            isNew: recentlyAddedIds.has(cat.id),
            link: `/content/${cat.id}/${this.content}`,
          };
        });

      if (!this.categoryFilter.length) {
        const categoryValues = Object.values(Categories);
        const newCategories = categoryValues.filter((category) =>
          recentlyAddedIds.has(category.id)
        );
        const existingCategories = categoryValues.filter(
          (category) => !recentlyAddedIds.has(category.id)
        );
        return createListItem([...newCategories, ...existingCategories]);
      }

      return createListItem(
        Object.values(Categories)
          .filter((cat) => cat.name.toLowerCase().indexOf(this.categoryFilter.toLowerCase()) > -1)
          .sort(
            (first, second) =>
              Number(recentlyAddedIds.has(second.id)) - Number(recentlyAddedIds.has(first.id))
          )
      );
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
    searchCategories: function (value) {
      this.categoryFilter = value;
    },
    openSearch: function () {
      this.setCategoryMenu(true);
    },
    closeSearch: function () {
      this.setCategoryMenu(false);
    },
  },
};
