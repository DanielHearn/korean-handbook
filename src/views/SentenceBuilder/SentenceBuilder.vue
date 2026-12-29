<template>
  <div
    class="main sentence-builder-page"
    @pointermove="movePointerDrag"
    @pointerup="endPointerDrag"
    @pointercancel="cancelPointerDrag"
  >
    <CategoryNavigation content="info" />
    <MainPanel>
      <HeaderPanel class="sentence-builder__header">
        <h1>{{ headingText }}</h1>
        <p>{{ directionDescription }}</p>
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

      <section class="sentence-builder" aria-label="Sentence practice">
        <div class="sentence-builder__filters">
          <label>
            <span>Practice direction</span>
            <select v-model="direction">
              <option value="english-to-korean">English to Korean</option>
              <option value="korean-to-english">Korean to English</option>
            </select>
          </label>
          <label>
            <span>Estimated difficulty</span>
            <select v-model="selectedDifficulty">
              <option value="all">Any difficulty</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
        </div>

        <div v-if="currentSentence" class="sentence-builder__exercise">
          <p class="sentence-builder__prompt-label">{{ promptLabel }}</p>
          <p class="sentence-builder__prompt">{{ promptSentence }}</p>

          <div class="sentence-builder__answer">
            <p class="sentence-builder__section-label">{{ answerLabel }}</p>
            <div
              class="sentence-builder__word-list"
              :class="{ 'sentence-builder__word-list--drop-target': isAnswerDropTarget }"
              aria-live="polite"
              @dragover.prevent="dragOverAnswer"
              @dragleave="isAnswerDropTarget = false"
              @drop.prevent="dropOnAnswer"
            >
              <span v-if="!placedTokens.length" class="sentence-builder__placeholder">
                {{ answerPlaceholder }}
              </span>
              <button
                v-for="token in placedTokens"
                :key="`placed-${token.id}`"
                type="button"
                class="sentence-builder__word sentence-builder__word--placed"
                :data-token-id="token.id"
                :class="{ 'sentence-builder__word--drop-target': dropTargetId === token.id }"
                :aria-label="`Remove ${token.text}`"
                draggable="true"
                :lang="answerLanguage"
                @click="handleTokenClick($event, token.id, true)"
                @pointerdown="startPointerDrag($event, token.id)"
                @dragstart="startDrag($event, token.id)"
                @dragend="clearDrag"
                @dragover.prevent.stop="dropTargetId = token.id"
                @dragleave="clearDropTarget(token.id)"
                @drop.prevent.stop="dropOnPlaced($event, token.id)"
              >
                {{ token.text }}
              </button>
            </div>
          </div>

          <div class="sentence-builder__choices">
            <p class="sentence-builder__section-label">{{ availableWordsLabel }}</p>
            <div class="sentence-builder__word-list">
              <button
                v-for="token in availableTokens"
                :key="`available-${token.id}`"
                type="button"
                class="sentence-builder__word"
                :aria-label="`Add ${token.text}`"
                draggable="true"
                :lang="answerLanguage"
                @click="handleTokenClick($event, token.id, false)"
                @pointerdown="startPointerDrag($event, token.id)"
                @dragstart="startDrag($event, token.id)"
                @dragend="clearDrag"
              >
                {{ token.text }}
              </button>
              <span v-if="!availableTokens.length" class="sentence-builder__placeholder">
                All words have been used.
              </span>
            </div>
          </div>

          <p v-if="showAnswer" class="sentence-builder__reveal" :lang="answerLanguage">
            Answer: {{ answerSentence }}
          </p>
          <p class="sentence-builder__feedback" aria-live="polite">{{ feedback }}</p>

          <div class="sentence-builder__actions">
            <button type="button" class="button--primary" @click="checkAnswer">Check answer</button>
            <button
              type="button"
              class="button--secondary"
              :disabled="!placedTokenIds.length"
              @click="undoLastToken"
            >
              Undo
            </button>
            <button
              type="button"
              class="button--secondary"
              :disabled="!placedTokenIds.length"
              @click="clearAnswer"
            >
              Clear
            </button>
            <button type="button" class="button--secondary" @click="showAnswer = !showAnswer">
              {{ showAnswer ? 'Hide answer' : 'Show answer' }}
            </button>
            <button type="button" class="sentence-builder__next" @click="loadNextSentence">
              Next sentence
              <i class="material-icons" aria-hidden="true">arrow_forward</i>
            </button>
          </div>
        </div>

        <p v-else class="sentence-builder__empty" role="status">
          No sentences match these filters. Try another difficulty or length.
        </p>

        <p class="sentence-builder__attribution">
          Sentence data from
          <a href="https://opus.nlpl.eu/" target="_blank" rel="noopener noreferrer">OPUS</a>
          /
          <a href="https://tatoeba.org/" target="_blank" rel="noopener noreferrer">Tatoeba</a>,
          licensed under
          <a
            href="https://creativecommons.org/licenses/by/2.0/fr/"
            target="_blank"
            rel="noopener noreferrer"
            >CC BY 2.0 FR</a
          >.
        </p>
      </section>
    </MainPanel>
  </div>
</template>

<script src="./SentenceBuilder.js"></script>

<style lang="scss" src="./SentenceBuilder.scss"></style>
