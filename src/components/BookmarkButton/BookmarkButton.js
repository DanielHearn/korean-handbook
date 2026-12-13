import { mapState, mapActions } from 'pinia';
import { useBookmarksStore } from '@/stores/bookmarks';

export default {
  name: 'BookmarkButton',
  props: {
    word: {
      type: Object,
      required: true,
    },
  },
  computed: {
    ...mapState(useBookmarksStore, ['isBookmarked']),
    label: function () {
      return this.isBookmarked(this.word)
        ? `Remove ${this.word.k} from bookmarks`
        : `Bookmark ${this.word.k}`;
    },
  },
  methods: {
    ...mapActions(useBookmarksStore, ['toggleBookmark']),
  },
};
