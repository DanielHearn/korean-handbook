<template>
  <div class="main home-page">
    <main-panel>
      <header-panel class="home-hero">
        <div class="home-hero__copy">
          <h1>Make room for <span>Korean</span> in your day.</h1>
          <p class="home-hero__intro">
            Learn useful words, build confidence, and find your own rhythm with a practical Korean
            toolkit.
          </p>
          <router-link to="/content/top_100/info" class="home-hero__action">
            Start learning <i class="material-icons" aria-hidden="true">arrow_forward</i>
          </router-link>
        </div>
        <div class="home-hero__visual" role="img" aria-label="안녕하세요 — Hello">
          <div class="home-hero__visual-top">
            <span class="home-hero__sparkle material-icons" aria-hidden="true">auto_awesome</span>
            <span>YOUR FIRST PHRASE</span>
          </div>
          <p class="home-hero__korean" lang="ko">안녕하세요</p>
          <p class="home-hero__translation">Hello there</p>
          <span class="home-hero__decoration home-hero__decoration--one"></span>
          <span class="home-hero__decoration home-hero__decoration--two"></span>
        </div>
      </header-panel>
      <div class="page-content">
        <section class="home-section" aria-labelledby="home-tools-heading">
          <div class="home-section__heading">
            <div>
              <h2 id="home-tools-heading">Choose your next step</h2>
            </div>
          </div>
          <div class="intro-links">
            <router-link
              v-for="link in introLinks"
              :key="`${link.slug}`"
              :to="`/content/top_100/${link.slug}`"
              class="intro-link"
            >
              <span class="link-icon">
                <i class="material-icons" aria-hidden="true">{{ link.icon }}</i>
              </span>
              <div class="intro-link__copy">
                <p class="link-main">
                  {{ link.name }}
                  <i class="material-icons intro-link__arrow" aria-hidden="true">arrow_outward</i>
                </p>
                <p class="link-description">{{ link.description }}</p>
              </div>
            </router-link>
          </div>
        </section>
      </div>
      <footer class="home-footer">
        <p>By <a href="https://danielhearn.co.uk">Daniel Hearn</a>.</p>
        <UpdateChangelog />
      </footer>
    </main-panel>
    <NavigationTabs v-if="mobile && tabs" :items="tabs" selected="home" />
  </div>
</template>

<script src="./HomePage.js"></script>
