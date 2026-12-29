<template>
  <div class="main progress-page">
    <CategoryNavigation content="info" />
    <MainPanel>
      <HeaderPanel class="progress__header">
        <h1>Your journey</h1>
        <p>A suggested path through the handbook. Practise in any tool and it counts here.</p>
        <router-link
          v-if="mobile && !categoryMenu"
          to="/"
          class="mobile-home-link"
          aria-label="Home page"
        >
          <i class="material-icons" aria-hidden="true">home</i>
        </router-link>
        <button
          v-if="mobile && !categoryMenu"
          class="category-open"
          type="button"
          aria-label="Browse categories"
          @click="setCategoryMenu(true)"
        >
          <i class="material-icons" aria-hidden="true">manage_search</i>
        </button>
      </HeaderPanel>

      <p v-if="!canSave || saveFailed" class="progress__warning" role="alert">
        Progress cannot be saved in this browser, so new practice will be lost when you leave.
      </p>

      <dl class="progress__summary">
        <div>
          <dt>Words learned</dt>
          <dd>{{ stats.wordsLearned }}</dd>
        </div>
        <div>
          <dt>Words mastered</dt>
          <dd>{{ stats.wordsMastered }}</dd>
        </div>
        <div>
          <dt>Verb forms</dt>
          <dd>{{ stats.formsCorrect }}</dd>
        </div>
        <div>
          <dt>Sentences built</dt>
          <dd>{{ stats.sentencesBuilt }}</dd>
        </div>
      </dl>

      <JourneyPath />

      <section class="progress__card" aria-labelledby="progress-achievements">
        <h2 id="progress-achievements">
          Achievements
          <span class="progress__stage-status">
            {{ unlockedCount }} / {{ achievements.length }}
          </span>
        </h2>
        <ul class="progress__achievements">
          <li
            v-for="achievement in achievements"
            :key="achievement.id"
            class="progress__achievement"
            :class="{ 'progress__achievement--unlocked': achievement.unlockedAt }"
          >
            <i class="material-icons" aria-hidden="true">{{ achievement.icon }}</i>
            <div>
              <h3>{{ achievement.title }}</h3>
              <p>{{ achievement.description }}</p>
              <p class="progress__achievement-state">
                {{
                  achievement.unlockedAt
                    ? `Unlocked ${formatDate(achievement.unlockedAt)}`
                    : `${achievement.current} / ${achievement.target}`
                }}
              </p>
            </div>
          </li>
        </ul>
      </section>

      <section class="progress__card" aria-labelledby="progress-categories">
        <h2 id="progress-categories">Categories</h2>
        <ul class="progress__categories">
          <li v-for="category in categories" :key="category.id">
            <router-link :to="`/content/${category.id}/test`">{{ category.name }}</router-link>
            <MasteryBar
              :learned="category.learned"
              :mastered="category.mastered"
              :total="category.total"
            />
          </li>
        </ul>
      </section>

      <section class="progress__card" aria-labelledby="progress-backup">
        <h2 id="progress-backup">Backup</h2>
        <p class="progress__hint">
          Progress is stored only in this browser. Download a backup to keep it or move it to
          another device. Importing adds to what is already here.
        </p>
        <div class="progress__actions">
          <button type="button" class="button--primary" @click="downloadBackup">
            Download backup
          </button>
          <button type="button" class="button--secondary" @click="$refs.file.click()">
            Import backup
          </button>
          <button type="button" class="button--secondary" @click="confirmReset">
            Reset progress
          </button>
          <input ref="file" type="file" accept="application/json,.json" hidden @change="onImport" />
        </div>
        <p class="progress__message" role="status">{{ message }}</p>
      </section>
    </MainPanel>
  </div>
</template>

<script src="./ProgressPage.js"></script>

<style lang="scss" src="./ProgressPage.scss"></style>
