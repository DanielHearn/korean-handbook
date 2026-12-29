<template>
  <section class="journey" aria-labelledby="journey-heading">
    <header class="journey__header">
      <h2 id="journey-heading">Pathway</h2>
      <span class="journey__count">{{ completeCount }} of {{ pathway.length }} stages</span>
    </header>

    <p v-if="!currentStage" class="journey__finished">
      You have finished every stage. Keep practising any category to stay sharp.
    </p>

    <ol class="journey__path">
      <li
        v-for="(stage, index) in pathway"
        :key="stage.id"
        class="journey__stage"
        :class="{
          'journey__stage--complete': stage.complete,
          'journey__stage--current': stage.isCurrent,
          'journey__stage--open': stage.id === openStageId,
        }"
      >
        <h3>
          <button
            type="button"
            class="journey__stage-toggle"
            :aria-expanded="stage.id === openStageId"
            @click="toggleStage(stage.id)"
          >
            <span
              class="journey__node"
              :style="{ '--progress': `${stage.percent}%` }"
              aria-hidden="true"
            >
              <span class="journey__node-face">
                <i class="material-icons">{{ stage.complete ? 'check' : stage.icon || 'flag' }}</i>
              </span>
            </span>
            <span class="journey__stage-text">
              <span class="journey__stage-title">{{ index + 1 }}. {{ stage.title }}</span>
              <span class="journey__stage-status">{{ stageStatus(stage) }}</span>
            </span>
            <i class="material-icons journey__chevron" aria-hidden="true">
              {{ stage.id === openStageId ? 'expand_less' : 'expand_more' }}
            </i>
          </button>
        </h3>

        <div v-if="stage.id === openStageId" class="journey__body">
          <p class="journey__description">{{ stage.description }}</p>

          <div v-if="stage.isCurrent" class="journey__actions">
            <router-link :to="nextGoal.link" class="journey__continue">
              <span>{{ stage.percent ? 'Continue' : 'Start' }}: {{ nextGoal.label }}</span>
              <i class="material-icons" aria-hidden="true">arrow_forward</i>
            </router-link>
            <router-link v-if="nextGoal.testLink" :to="nextGoal.testLink" class="journey__test">
              <i class="material-icons" aria-hidden="true">school</i>
              <span>Take the test</span>
            </router-link>
          </div>

          <ul class="journey__goals">
            <li v-for="goal in stage.goals" :key="goal.id" class="journey__goal">
              <div class="journey__goal-heading">
                <router-link :to="goal.link" class="journey__goal-link">
                  {{ goal.label }}
                </router-link>
                <span class="journey__goal-count">{{ goalStatus(goal) }}</span>
              </div>
              <MasteryBar v-bind="goalBar(goal)" :legend="false" />
              <button
                v-if="goal.type === 'category' || goal.type === 'forms'"
                type="button"
                class="journey__words-toggle"
                :aria-expanded="openGoal === goal.id"
                @click="toggleGoal(goal.id)"
              >
                {{ openGoal === goal.id ? 'Hide' : 'Show' }}
                {{ goal.type === 'forms' ? 'verb forms' : 'words' }}
              </button>
              <ul v-if="openGoal === goal.id" class="journey__items">
                <li v-for="item in goalItems(goal)" :key="item.key">
                  <span class="journey__item-korean" lang="ko">{{ item.korean }}</span>
                  <span>{{ item.english }}</span>
                  <WordStatus :item-key="item.key" />
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </li>
    </ol>

    <details class="journey__help">
      <summary>How does progress work?</summary>
      <p>
        A word is learned after one correct answer in Match or Test, and mastered after
        {{ masteryRun }} in a row. Stages are a suggested order, so you can open and practise any of
        them.
      </p>
    </details>
  </section>
</template>

<script src="./JourneyPath.js"></script>

<style lang="scss" src="./JourneyPath.scss"></style>
