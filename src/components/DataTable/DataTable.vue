<template>
  <div class="table">
    <ul class="grid grid--header">
      <div class="grid-search">
        <SearchInput :value="search" placeholder="Search words" @search="searchRows" />
      </div>
      <li class="grid-item grid-header">
        <p v-for="column in columns" :key="column.id" class="text" :data-slug="column.id">
          {{ column.name }}
        </p>
        <p class="text" data-slug="progress">Progress</p>
      </li>
    </ul>
    <ul class="grid">
      <li v-if="!filteredWords.length" class="grid-notice">
        <p class="text">{{ search.length ? 'No results for search.' : emptyMessage }}</p>
      </li>
      <li
        v-for="word in filteredWords"
        :key="`${word.e}-${word.k}-${word.n || ''}`"
        class="grid-item"
      >
        <p v-for="column in columns" :key="column.id" class="text" :data-slug="column.id">
          <span v-if="column.id === 'k'" class="word-value">
            <span>{{ word[column.id] }}</span>
            <SpeakButton :text="word[column.id]" />
            <button
              class="bookmark-toggle"
              type="button"
              :aria-label="bookmarkLabel(word)"
              :aria-pressed="isBookmarked(word)"
              :title="bookmarkLabel(word)"
              @click="toggleBookmark(word)"
            >
              <i class="material-icons" aria-hidden="true">
                {{ isBookmarked(word) ? 'bookmark' : 'bookmark_border' }}
              </i>
            </button>
          </span>
          <template v-else>{{ word[column.id] }}</template>
        </p>
        <p class="text" data-slug="progress">
          <WordStatus :item-key="wordKey(word)" />
        </p>
      </li>
    </ul>
  </div>
</template>

<script src="./DataTable.js"></script>

<style lang="scss" src="./DataTable.scss"></style>
