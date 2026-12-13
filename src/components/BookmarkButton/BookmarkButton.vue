<!-- eslint-disable prettier-vue/prettier -->
<template>
  <button
    class="bookmark-button"
    type="button"
    :aria-label="label"
    :aria-pressed="isBookmarked(word)"
    :title="label"
    @click.stop="toggleBookmark(word)"
  >
    <i class="material-icons" aria-hidden="true">
      {{ isBookmarked(word) ? 'bookmark' : 'bookmark_border' }}
    </i>
  </button>
</template>

<script src="./BookmarkButton.js"></script>

<style lang="scss" src="./BookmarkButton.scss"></style>
