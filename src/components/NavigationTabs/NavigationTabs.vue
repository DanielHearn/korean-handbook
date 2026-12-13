<template>
  <div class="tabs" :class="{ 'tabs--mobile': mobile }">
    <div ref="items" class="tabs-items">
      <div
        v-for="item in items"
        :key="item.slug"
        :data-slug="item.slug"
        :class="{
          'tabs-item': 'tabs-item',
          'tabs-item--selected': item.slug === selected,
          'tabs-item--disabled': item.disabled,
        }"
        @click="!item.disabled && updateDash()"
      >
        <router-link v-if="!item.disabled" :to="item.url"
          ><i v-if="item.icon && mobile" class="material-icons">{{ item.icon }}</i
          >{{ item.name }}</router-link
        >
        <span v-else class="tabs-item-disabled" aria-disabled="true">
          <i v-if="item.icon && mobile" class="material-icons" aria-hidden="true">{{
            item.icon
          }}</i>
          {{ item.name }}
        </span>
      </div>
      <div
        v-if="!mobile"
        class="tabs-dash"
        :style="{
          width: `${dashWidth}px`,
          transform: `translate3d(${dashPosition}px, 0 , 0)`,
        }"
      />
    </div>
  </div>
</template>

<script src="./NavigationTabs.js"></script>

<style lang="scss" src="./NavigationTabs.scss"></style>
