<template>
  <div class="category-navigation">
    <SidePanel
      v-if="!mobile"
      title="Categories"
      :open-initially="openInitially"
      @side-panel-toggle="$emit('side-panel-toggle', $event)"
    >
      <template #header>
        <div class="category-heading">
          <h2 class="sub-heading">Categories</h2>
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
        <div class="category-navigation__content">
          <SearchList
            class="category-navigation__list"
            :items="filteredCategories"
            :active-i-d="activeId"
            :pinned-item="bookmarksCategoryItem"
            no-results-text="No results found for category search."
          />
          <div class="category-navigation__tools">
            <h3>Practice tools</h3>
            <router-link
              to="/progress"
              class="category-navigation__tool"
              :class="{ active: isProgress }"
            >
              <i class="material-icons" aria-hidden="true">route</i>
              <span>Your Journey</span>
            </router-link>
            <router-link
              to="/sentences"
              class="category-navigation__tool"
              :class="{ active: isSentenceBuilder }"
            >
              <i class="material-icons" aria-hidden="true">translate</i>
              <span>Sentence Builder</span>
            </router-link>
            <router-link
              to="/conjugations"
              class="category-navigation__tool"
              :class="{ active: isConjugationTrainer }"
            >
              <i class="material-icons" aria-hidden="true">edit_note</i>
              <span>Conjugate Verbs</span>
            </router-link>
          </div>
        </div>
      </template>
      <template #footer>
        <UpdateChangelog />
      </template>
    </SidePanel>

    <div v-if="mobile && categoryMenu" class="mobile-category-menu">
      <button
        class="category-close"
        type="button"
        aria-label="Close category menu"
        @click="closeMobileMenu"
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
      <div class="category-navigation__content">
        <SearchList
          class="category-navigation__list"
          :items="filteredCategories"
          :active-i-d="activeId"
          :pinned-item="bookmarksCategoryItem"
          no-results-text="No results found for category search."
        />
        <div class="category-navigation__tools">
          <h3>Practice tools</h3>
          <router-link
            to="/progress"
            class="category-navigation__tool"
            :class="{ active: isProgress }"
          >
            <i class="material-icons" aria-hidden="true">route</i>
            <span>Your Journey</span>
          </router-link>
          <router-link
            to="/sentences"
            class="category-navigation__tool"
            :class="{ active: isSentenceBuilder }"
          >
            <i class="material-icons" aria-hidden="true">translate</i>
            <span>Sentence Builder</span>
          </router-link>
          <router-link
            to="/conjugations"
            class="category-navigation__tool"
            :class="{ active: isConjugationTrainer }"
          >
            <i class="material-icons" aria-hidden="true">edit_note</i>
            <span>Conjugate Verbs</span>
          </router-link>
        </div>
      </div>
      <div class="mobile-category-menu__footer">
        <UpdateChangelog />
      </div>
    </div>
  </div>
</template>

<script src="./CategoryNavigation.js"></script>

<style lang="scss" src="./CategoryNavigation.scss"></style>
