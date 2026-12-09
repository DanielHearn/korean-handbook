<template>
  <div class="update-changelog">
    <button
      class="update-changelog__trigger"
      type="button"
      aria-haspopup="dialog"
      aria-controls="update-changelog-dialog"
      @click="openChangelog"
    >
      <i class="material-icons" aria-hidden="true">history</i>
      <span>Changelog</span>
    </button>
    <dialog
      id="update-changelog-dialog"
      ref="dialog"
      class="update-changelog__dialog"
      aria-labelledby="update-changelog-title"
      @click="closeOnBackdrop"
    >
      <div class="update-changelog__content">
        <header class="update-changelog__header">
          <div>
            <h2 id="update-changelog-title">What's new</h2>
          </div>
          <button
            class="update-changelog__close"
            type="button"
            aria-label="Close changelog"
            @click="closeChangelog"
          >
            <i class="material-icons" aria-hidden="true">close</i>
          </button>
        </header>
        <ol class="update-changelog__entries">
          <li v-for="update in updates" :key="`${update.date}-${update.title}`">
            <time :datetime="update.date">{{ formatDate(update.date) }}</time>
            <h3>{{ update.title }}</h3>
            <ul>
              <li v-for="change in update.changes" :key="change">{{ change }}</li>
            </ul>
          </li>
        </ol>
      </div>
    </dialog>
  </div>
</template>

<script src="./UpdateChangelog.js"></script>

<style lang="scss" src="./UpdateChangelog.scss"></style>
