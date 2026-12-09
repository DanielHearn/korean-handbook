<template>
  <div class="search-form" :class="{ 'search-form--active': value.length }">
    <button
      v-if="value.length"
      class="button--close"
      type="button"
      aria-label="Clear search"
      @click="
        () => {
          $emit('search', '');
        }
      "
    >
      <i class="material-icons" aria-hidden="true">close</i>
    </button>
    <input
      ref="searchInput"
      :value="value"
      type="text"
      :aria-label="placeholder"
      :placeholder="placeholder"
      @input="(value) => $emit('search', value.target.value)"
    />
    <button
      class="button--search"
      type="button"
      aria-label="Focus search field"
      @click="$refs.searchInput.focus()"
    >
      <i class="material-icons" aria-hidden="true">search</i>
    </button>
  </div>
</template>

<script src="./SearchInput.js"></script>

<style lang="scss" src="./SearchInput.scss"></style>
