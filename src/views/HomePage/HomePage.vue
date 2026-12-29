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
        <section class="home-section home-journey" aria-labelledby="home-journey-heading">
          <div class="home-section__heading">
            <div>
              <h2 id="home-journey-heading">Your journey</h2>
            </div>
          </div>
          <router-link to="/progress" class="home-journey__card">
            <span class="home-journey__title">
              {{ currentStage ? `Current stage: ${currentStage.title}` : 'Pathway complete' }}
            </span>
            <progress
              :value="currentStage ? currentStage.percent : 100"
              max="100"
              aria-label="Current stage progress"
            ></progress>
            <span class="home-journey__meta">
              {{ unlockedCount }} of {{ achievements.length }} achievements unlocked
            </span>
          </router-link>
        </section>
        <section class="home-section home-section--new" aria-labelledby="home-new-heading">
          <div class="home-section__heading">
            <div>
              <h2 id="home-new-heading">New categories</h2>
            </div>
          </div>
          <div class="new-category-links">
            <router-link
              v-for="category in newCategories"
              :key="category.id"
              :to="`/content/${category.id}/info`"
              class="new-category-link"
            >
              <span class="new-category-link__copy">
                <span class="new-category-link__name">{{ category.name }}</span>
                <span class="new-category-link__korean" lang="ko">{{ category.korean }}</span>
              </span>
              <span class="new-category-link__badge">New</span>
            </router-link>
          </div>
        </section>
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
            <router-link to="/sentences" class="intro-link">
              <span class="link-icon">
                <i class="material-icons" aria-hidden="true">translate</i>
              </span>
              <div class="intro-link__copy">
                <p class="link-main">
                  Build sentences
                  <i class="material-icons intro-link__arrow" aria-hidden="true">arrow_outward</i>
                </p>
                <p class="link-description">Arrange Korean words to match an English prompt.</p>
              </div>
            </router-link>
            <router-link to="/conjugations" class="intro-link">
              <span class="link-icon">
                <i class="material-icons" aria-hidden="true">edit_note</i>
              </span>
              <div class="intro-link__copy">
                <p class="link-main">
                  Conjugate verbs
                  <i class="material-icons intro-link__arrow" aria-hidden="true">arrow_outward</i>
                </p>
                <p class="link-description">Type the polite present, past, and future forms.</p>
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
  </div>
</template>

<script src="./HomePage.js"></script>
