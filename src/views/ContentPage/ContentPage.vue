<template>
  <div :class="`main ${content}-page`">
    <CategoryNavigation
      :active-id="id"
      :content="content"
      :open-initially="sidePanelOpenInitially"
      @side-panel-toggle="toggleSidePanel"
    />
    <main-panel v-if="category" :class="{ hidden: sidePanelOpen }">
      <header-panel>
        <h1>{{ mobile ? title : category.name }}</h1>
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
          @click="openSearch"
        >
          <i class="material-icons" aria-hidden="true">manage_search</i>
        </button>
        <h2 v-if="mobile">{{ category.name }}</h2>
        <h2>
          <NavigationTabs v-if="!mobile && tabs" :items="tabs" :selected="content" />
        </h2>
        <MasteryBar
          v-if="category.words.length"
          class="content-mastery"
          :learned="summary.learned"
          :mastered="summary.mastered"
          :total="summary.total"
          unit="words"
        />
      </header-panel>
      <div v-if="category" class="page-content">
        <p
          v-if="content !== 'info' && content !== 'match' && !category.words.length"
          class="text bookmarks-empty"
        >
          Bookmark words from a category to practice them here.
        </p>
        <p v-if="content === 'match' && !canPlayMatch" class="text bookmarks-empty" role="status">
          Matching needs at least 3 words in this category.
        </p>
        <DataTable
          v-if="content === 'info'"
          :rows="category.words"
          :columns="category.columns"
          empty-message="No bookmarked words yet. Bookmark words from a category to see them here."
        />
        <MasteredFilter
          v-if="practiceMinimum && summary.total >= practiceMinimum"
          :hide-mastered="hideMastered"
          :total="summary.total"
          :unmastered="summary.total - summary.mastered"
          :minimum="practiceMinimum"
          @change="hideMastered = $event"
        />
        <RandomWordGenerator
          v-if="content === 'flashcard' && category.words.length"
          :category="category"
          :hide-mastered="hideMastered"
        />
        <MatchGame
          v-if="content === 'match' && canPlayMatch"
          :category="category"
          :hide-mastered="hideMastered"
        />
        <TestGame
          v-if="content === 'test' && category.words.length"
          :category="category"
          :hide-mastered="hideMastered"
        />
        <TypingGame
          v-if="content === 'typing' && category.words.length"
          :category="category"
          :hide-mastered="hideMastered"
        />
      </div>
    </main-panel>
    <NavigationTabs v-if="mobile && tabs" :items="tabs" :selected="content" />
  </div>
</template>

<script src="./ContentPage.js"></script>
