<template>
  <div class="mastered-filter">
    <div class="mastered-filter__text">
      <span class="mastered-filter__title">Hide mastered words</span>
      <span class="mastered-filter__note" role="status">{{ note }}</span>
    </div>
    <switch-input :value="active" :disabled="!available" @change="$emit('change', $event)" />
  </div>
</template>

<script src="./MasteredFilter.js"></script>

<style lang="scss">
@import './MasteredFilter.scss';
</style>
