<template>
  <div class="mastery-bar">
    <div class="mastery-bar__track" aria-hidden="true">
      <span class="mastery-bar__learned" :style="{ width: percent(learned) }"></span>
      <span class="mastery-bar__mastered" :style="{ width: percent(mastered) }"></span>
    </div>
    <p v-if="legend" class="mastery-bar__legend">
      <span class="mastery-bar__key mastery-bar__key--learned">{{ learned }} learned</span>
      <span class="mastery-bar__key mastery-bar__key--mastered">{{ mastered }} mastered</span>
      <span>of {{ total }}{{ unit ? ` ${unit}` : '' }}</span>
    </p>
  </div>
</template>

<script src="./MasteryBar.js"></script>

<style lang="scss" src="./MasteryBar.scss"></style>
