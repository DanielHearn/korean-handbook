import SearchInput from '../SearchInput/SearchInput.vue';
import { mapState, mapActions } from 'pinia';
import { useBookmarksStore } from '@/stores/bookmarks';

export default {
  name: 'DataTable',
  components: {
    SearchInput,
  },
  props: {
    columns: {
      type: Array,
      required: true,
      default: () => [],
    },
    rows: {
      type: Array,
      required: true,
      default: () => [],
    },
    emptyMessage: {
      type: String,
      default: 'No words to show.',
    },
  },
  computed: {
    ...mapState(useBookmarksStore, ['isBookmarked']),
  },
  data: function () {
    return {
      search: '',
      filteredWords: this.rows,
    };
  },
  watch: {
    search: function () {
      this.filterWords();
    },
    columns: function () {
      this.search = '';
      this.filterWords();
    },
    rows: function () {
      this.search = '';
      this.filterWords();
    },
  },
  methods: {
    ...mapActions(useBookmarksStore, ['toggleBookmark']),
    bookmarkLabel: function (word) {
      return this.isBookmarked(word) ? `Remove ${word.k} from bookmarks` : `Bookmark ${word.k}`;
    },
    filterWords: function () {
      if (this.rows) {
        if (!this.search.length) {
          this.filteredWords = this.rows;
        } else {
          const newWords = [];
          const filter = this.search.toLowerCase();

          for (let word of this.rows) {
            let matchesFilter = false;
            if (word.e.toLowerCase().includes(filter) || word.k.toLowerCase().includes(filter)) {
              matchesFilter = true;
            }

            if (matchesFilter) {
              newWords.push(word);
            }
          }
          this.filteredWords = newWords;
        }
      }
    },
    searchRows: function (value) {
      this.search = value;
    },
  },
};
