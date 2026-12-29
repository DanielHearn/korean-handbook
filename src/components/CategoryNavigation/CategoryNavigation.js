import { mapActions, mapState } from 'pinia';
import { useBookmarksStore } from '@/stores/bookmarks';
import { useMobileStore } from '@/stores/mobile';
import { Categories } from '@/static/categories';
import { BOOKMARKS_CATEGORY_ID, BOOKMARKS_CATEGORY_NAME } from '@/static/constants';
import { getRecentlyAddedCategoryIds } from '@/static/utilities';
import SidePanel from '../SidePanel/SidePanel.vue';
import SearchInput from '../SearchInput/SearchInput.vue';
import SearchList from '../SearchList/SearchList.vue';
import UpdateChangelog from '../UpdateChangelog/UpdateChangelog.vue';

export default {
  name: 'CategoryNavigation',
  components: {
    SidePanel,
    SearchInput,
    SearchList,
    UpdateChangelog,
  },
  props: {
    activeId: {
      type: String,
      default: '',
    },
    content: {
      type: String,
      default: 'info',
    },
    openInitially: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      categoryFilter: '',
    };
  },
  computed: {
    ...mapState(useMobileStore, ['mobile', 'categoryMenu']),
    ...mapState(useBookmarksStore, ['bookmarks']),
    bookmarksCategoryItem() {
      return {
        id: BOOKMARKS_CATEGORY_ID,
        name: BOOKMARKS_CATEGORY_NAME,
        link: '/bookmarks',
        count: this.bookmarks.length,
      };
    },
    filteredCategories() {
      const recentlyAddedIds = getRecentlyAddedCategoryIds(Categories);
      const categories = Object.values(Categories).filter((category) =>
        category.name.toLowerCase().includes(this.categoryFilter.toLowerCase())
      );

      categories.sort(
        (first, second) =>
          Number(recentlyAddedIds.has(second.id)) - Number(recentlyAddedIds.has(first.id))
      );

      return categories.map((category) => ({
        name: category.name,
        id: category.id,
        isNew: recentlyAddedIds.has(category.id),
        link: `/content/${category.id}/${this.content}`,
      }));
    },
    isProgress() {
      return this.$route.path === '/progress';
    },
    isSentenceBuilder() {
      return this.$route.path === '/sentences';
    },
    isConjugationTrainer() {
      return this.$route.path === '/conjugations';
    },
  },
  watch: {
    $route() {
      this.closeMobileMenu();
    },
    mobile() {
      if (!this.mobile) {
        this.closeMobileMenu();
      }
    },
  },
  methods: {
    ...mapActions(useMobileStore, ['setCategoryMenu']),
    searchCategories(value) {
      this.categoryFilter = value;
    },
    closeMobileMenu() {
      if (this.categoryMenu) {
        this.setCategoryMenu(false);
      }
    },
  },
};
