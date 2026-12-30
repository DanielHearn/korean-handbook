<template>
  <div class="tool">
    <div class="tool-content">
      <div v-if="word" class="test">
        <p class="tool-instructions text">
          Select the correct character for each part of the word.
        </p>
        <div class="test-content">
          <div class="test-prompt">
            <div class="test-prompt__heading">
              <span class="test-label">English word</span>
              <BookmarkButton :word="word" />
            </div>
            <div class="test-word">{{ word.e }}</div>
            <WordStatus :item-key="wordKey(word)" />
          </div>
          <div class="test-progress">
            <span class="test-label">Korean Word</span>
            <ul class="test-characters">
              <li
                v-for="(character, i) in word.k"
                :key="`${word.k}_${character}_${currentStep}`"
                class="test-character"
                :class="{
                  'test-character--active': completed ? false : i === currentStep - 1,
                  'test-character--completed': i < currentStep - 1 || completed,
                }"
              >
                <p v-if="i < currentStep - 1 || completed">
                  {{ character }}
                </p>
                <span v-else> </span>
              </li>
            </ul>
            <!-- Kept in place before completion so the layout does not jump when it appears. -->
            <div class="test-speak">
              <SpeakButton v-if="completed" :text="word.k" />
            </div>
          </div>
          <div class="test-choices-panel">
            <span class="test-label">Choose the next character</span>
            <ul class="test-choices">
              <li
                v-for="character in generatedCharacters[currentStep]"
                :key="`${word.k}_${character}_${currentStep}`"
                class="test-choice"
              >
                <button
                  :disabled="completed || selected[character]"
                  class="button--secondary"
                  @click="selectCharacter(character)"
                >
                  {{ character }}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
    <div class="tool-actions tool-actions--compact">
      <button :disabled="!completed" class="button--primary" @click="nextWord()">Next word</button>
    </div>
  </div>
</template>

<script src="./TestGame.js"></script>

<style lang="scss">
@import './TestGame.scss';
</style>
