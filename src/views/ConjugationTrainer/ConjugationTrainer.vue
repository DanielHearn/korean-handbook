<template>
  <div class="main conjugation-trainer-page">
    <CategoryNavigation content="info" />
    <MainPanel>
      <HeaderPanel class="conjugation-trainer__header">
        <h1>Conjugate verbs</h1>
        <p>Type the polite form of each verb for the tense shown.</p>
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
          @click="openCategoryMenu"
        >
          <i class="material-icons" aria-hidden="true">manage_search</i>
        </button>
      </HeaderPanel>

      <section class="conjugation-trainer" aria-label="Conjugation practice">
        <div class="conjugation-trainer__filters">
          <label>
            <span>Tense</span>
            <select v-model="selectedTense">
              <option value="all">All tenses</option>
              <option value="present">Present (polite)</option>
              <option value="past">Past (polite)</option>
              <option value="future">Future (polite)</option>
            </select>
          </label>
        </div>

        <div v-if="current" class="conjugation-trainer__exercise">
          <p class="conjugation-trainer__label">{{ tenseLabel }}</p>
          <p class="conjugation-trainer__verb" lang="ko">{{ current.verb.dictionary }}</p>
          <p class="conjugation-trainer__meaning">{{ current.verb.english }}</p>

          <div class="conjugation-trainer__input">
            <input
              :value="answer"
              type="text"
              lang="ko"
              placeholder="Type the conjugated form"
              aria-label="Conjugated form"
              :disabled="locked"
              @input="onAnswerChange($event.target.value)"
            />
          </div>

          <p class="conjugation-trainer__feedback" aria-live="polite">{{ feedback }}</p>
          <p v-if="revealed" class="conjugation-trainer__reveal" lang="ko">
            Answer: {{ correctAnswer }}
          </p>

          <div class="conjugation-trainer__actions">
            <button
              type="button"
              class="button--primary"
              :disabled="locked || !answer.trim()"
              @click="checkAnswer"
            >
              Check answer
            </button>
            <button
              type="button"
              class="button--secondary"
              :disabled="revealed"
              @click="revealAnswer"
            >
              Show answer
            </button>
            <button type="button" class="conjugation-trainer__next" @click="nextItem">
              Next verb
              <i class="material-icons" aria-hidden="true">arrow_forward</i>
            </button>
          </div>
        </div>

        <p v-else class="conjugation-trainer__empty" role="status">No verbs match this tense.</p>
      </section>
    </MainPanel>
  </div>
</template>

<script src="./ConjugationTrainer.js"></script>

<style lang="scss" src="./ConjugationTrainer.scss"></style>
