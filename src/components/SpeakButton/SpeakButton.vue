<!-- eslint-disable prettier-vue/prettier -->
<template>
  <button
    v-if="available"
    class="speak-button"
    type="button"
    :aria-label="`Play pronunciation of ${text}`"
    :title="`Play pronunciation of ${text}`"
    @click.stop="play"
  >
    <i class="material-icons" aria-hidden="true">volume_up</i>
  </button>
</template>

<script src="./SpeakButton.js"></script>

<style lang="scss" src="./SpeakButton.scss"></style>
