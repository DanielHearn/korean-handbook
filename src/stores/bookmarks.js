import { defineStore } from 'pinia';

const STORAGE_KEY = 'korean-handbook-bookmarks';

const getWordKey = (word) => JSON.stringify([word.e, word.k, word.n || '']);

const isStoredWord = (word) => word && typeof word.e === 'string' && typeof word.k === 'string';

const readBookmarks = () => {
  try {
    const storedBookmarks = window.localStorage.getItem(STORAGE_KEY);
    if (!storedBookmarks) {
      return [];
    }

    const bookmarks = JSON.parse(storedBookmarks);
    if (!Array.isArray(bookmarks) || !bookmarks.every(isStoredWord)) {
      throw new TypeError('Stored bookmarks must be an array of vocabulary words.');
    }
    return bookmarks;
  } catch (error) {
    console.error('Unable to load bookmarked words from local storage.', error);
    return [];
  }
};

const saveBookmarks = (bookmarks) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
  } catch (error) {
    console.error('Unable to save bookmarked words to local storage.', error);
  }
};

export const useBookmarksStore = defineStore('bookmarks', {
  state: () => ({
    bookmarks: readBookmarks(),
  }),
  getters: {
    isBookmarked: (state) => (word) =>
      state.bookmarks.some((bookmark) => getWordKey(bookmark) === getWordKey(word)),
  },
  actions: {
    toggleBookmark(word) {
      const wordKey = getWordKey(word);
      const bookmarkIndex = this.bookmarks.findIndex(
        (bookmark) => getWordKey(bookmark) === wordKey
      );

      if (bookmarkIndex === -1) {
        this.bookmarks.push({ ...word });
      } else {
        this.bookmarks.splice(bookmarkIndex, 1);
      }

      saveBookmarks(this.bookmarks);
    },
  },
});
