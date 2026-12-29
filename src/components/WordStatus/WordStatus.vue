<template>
  <span
    class="word-status"
    :class="`word-status--${status.level}`"
    :title="`${status.steps} of ${status.total} correct in a row towards mastery`"
  >
    <span class="word-status__label">{{ labels[status.level] }}</span>
    <span class="word-status__steps" aria-hidden="true">
      <span
        v-for="step in status.total"
        :key="step"
        class="word-status__step"
        :class="{ 'word-status__step--filled': step <= status.steps }"
      ></span>
    </span>
  </span>
</template>

<script src="./WordStatus.js"></script>

<style lang="scss" src="./WordStatus.scss"></style>
