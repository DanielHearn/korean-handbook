<template>
  <div class="tool">
    <div class="tool-content">
      <div class="match">
        <p class="tool-instructions text">Match each English word to their Korean translation.</p>
        <div v-if="completedWords.length !== numberOfWords" class="match-words">
          <li v-for="(word, i) in englishWords" :key="word.e" class="match-row">
            <div
              class="match-word match-english"
              :class="{
                'match-word--active': selected.e !== null && selected.e === englishWords[i].id,
                'match-word--completed': completed[englishWords[i].id],
                'match-word--incorrect': englishWords[i].id === incorrect?.e,
              }"
            >
              <button
                :disabled="completed[englishWords[i].id]"
                class="button--secondary"
                @click="onWordClick('e', englishWords[i].id)"
              >
                {{ englishWords[i].word }}
              </button>
            </div>
            <div
              class="match-word match-korean"
              :class="{
                'match-word--active': selected.k !== null && selected.k === koreanWords[i].id,
                'match-word--completed': completed[koreanWords[i].id],
                'match-word--incorrect': koreanWords[i].id === incorrect?.k,
              }"
            >
              <button
                :disabled="completed[koreanWords[i].id]"
                class="button--secondary"
                @click="onWordClick('k', koreanWords[i].id)"
              >
                {{ koreanWords[i].word }}
              </button>
            </div>
          </li>
        </div>
        <div v-if="completedWords.length" class="match-completed">
          <div v-if="completedWords.length === numberOfWords" class="match-finished">
            <p class="text">All pairs matched.</p>
          </div>
          <div v-for="word in completedWords" :key="word.listKey" class="match-pair">
            <span>{{ word.e }}</span>
            <i class="material-icons" aria-hidden="true">link</i>
            <span>{{ word.k }}</span>
            <WordStatus :item-key="wordKey(word)" />
            <BookmarkButton v-if="completedWords.length === numberOfWords" :word="word" />
          </div>
        </div>
      </div>
    </div>
    <div class="tool-actions">
      <button
        :disabled="Object.keys(completed).length < numberOfWords"
        class="button--primary"
        @click="nextWords()"
      >
        Next words
      </button>
    </div>
  </div>
</template>

<script src="./MatchGame.js"></script>

<style lang="scss">
@import './MatchGame.scss';
</style>
