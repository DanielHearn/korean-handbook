<template>
  <div class="achievement-toast" role="status">
    <div v-if="current" class="achievement-toast__card">
      <i class="material-icons" aria-hidden="true">{{ current.icon }}</i>
      <router-link to="/progress" class="achievement-toast__copy" @click="dismissAnnouncement">
        <span>Achievement unlocked</span>
        <strong>{{ current.title }}</strong>
      </router-link>
      <button type="button" aria-label="Dismiss" @click="dismissAnnouncement">
        <i class="material-icons" aria-hidden="true">close</i>
      </button>
    </div>
  </div>
</template>

<script src="./AchievementToast.js"></script>

<style lang="scss" src="./AchievementToast.scss"></style>
