<template>
  <div class="search-list">
    <ul v-if="items.length || pinnedItem" class="text-list">
      <li
        v-if="pinnedItem"
        :class="{ active: activeID === pinnedItem.id }"
        class="list-item list-item--pinned"
      >
        <router-link :to="pinnedItem.link">
          <span class="list-item__name">
            <i class="material-icons" aria-hidden="true">bookmark</i>
            {{ pinnedItem.name }}
          </span>
          <span class="list-item__count" :aria-label="`${pinnedItem.count} saved words`">
            {{ pinnedItem.count }}
          </span>
        </router-link>
      </li>
      <li v-if="!items.length" class="list-item">
        <p class="text">
          {{ noResultsText }}
        </p>
      </li>
      <li
        v-for="item in items"
        :key="item.id"
        :class="{ active: activeID === item.id }"
        class="list-item"
      >
        <router-link :to="item.link">
          <span>{{ item.name }}</span>
          <span v-if="item.isNew" class="list-item__new" aria-label="New category">New</span>
        </router-link>
      </li>
    </ul>
    <ul v-else class="text-list no-results">
      <li class="list-item">
        <p class="text">
          {{ noResultsText }}
        </p>
      </li>
    </ul>
  </div>
</template>

<script src="./SearchList.js"></script>

<style lang="scss" src="./SearchList.scss"></style>
