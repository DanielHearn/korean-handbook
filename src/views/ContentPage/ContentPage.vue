<template>
  <div :class="`main ${content}-page`">
    <side-panel
      v-if="!mobile"
      :mobile="mobile"
      title="Categories"
      :open-initially="sidePanelOpenInitially"
      @side-panel-toggle="toggleSidePanel"
    >
      <template #header>
        <div class="category-heading">
          <h2 v-if="!mobile" class="sub-heading">Categories</h2>
          <span class="category-count" aria-live="polite" aria-atomic="true">
            {{ filteredCategories.length + 1 }}
            {{ filteredCategories.length === 0 ? 'category' : 'categories' }}
          </span>
        </div>
        <SearchInput
          :value="categoryFilter"
          placeholder="Search categories"
          @search="searchCategories"
        />
      </template>
      <template #content>
        <SearchList
          :items="filteredCategories"
          :active-i-d="id"
          :pinned-item="bookmarksCategoryItem"
          no-results-text="No results found for category search."
        />
      </template>
      <template #footer>
        <UpdateChangelog />
      </template>
    </side-panel>
    <main-panel v-if="category" :class="{ hidden: sidePanelOpen }">
      <header-panel>
        <h1>{{ mobile ? title : category.name }}</h1>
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
        <RandomWordGenerator
          v-if="content === 'flashcard' && category.words.length"
          :category="category"
        />
        <MatchGame v-if="content === 'match' && canPlayMatch" :category="category" />
        <TestGame v-if="content === 'test' && category.words.length" :category="category" />
        <TypingGame v-if="content === 'typing' && category.words.length" :category="category" />
      </div>
    </main-panel>
    <NavigationTabs v-if="mobile && tabs" :items="tabs" :selected="content" />
    <div v-if="mobile && categoryMenu" class="mobile-category-menu">
      <button
        class="category-close"
        type="button"
        aria-label="Close category search"
        @click="closeSearch"
      >
        <i class="material-icons" aria-hidden="true">close</i>
      </button>
      <div class="category-heading">
        <h2 class="heading">Categories</h2>
        <span class="category-count" aria-live="polite" aria-atomic="true">
          {{ filteredCategories.length + 1 }}
          {{ filteredCategories.length === 0 ? 'category' : 'categories' }}
        </span>
      </div>
      <SearchInput
        :value="categoryFilter"
        placeholder="Search categories"
        @search="searchCategories"
      />
      <SearchList
        :items="filteredCategories"
        :active-i-d="id"
        :pinned-item="bookmarksCategoryItem"
        no-results-text="No results found for category search."
      />
      <div class="mobile-category-menu__footer">
        <UpdateChangelog />
      </div>
    </div>
  </div>
</template>

<script src="./ContentPage.js"></script>
