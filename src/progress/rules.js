// Everything shown to the learner is worked out from saved progress here. Changing a target or
// adding an achievement needs no data migration.
import { Categories } from '../static/categories.js';
import { MINIMUM_NUMBER_OF_WORDS } from '../components/MatchGame/constants.js';
import { wordKey } from './keys.js';
import { createEmptyProgress, TOOLS } from './schema.js';

// Fewest unmastered words a tool needs before "hide mastered" can be used with it.
export const PRACTICE_MINIMUM = {
  flashcard: 2,
  match: MINIMUM_NUMBER_OF_WORDS,
  test: 1,
  typing: 1,
};

// Share of a category's words to master before the category counts as complete.
const CATEGORY_TARGET = 0.8;

// Completion is remembered alongside achievements, so content added later does not take it away.
const categoryDoneId = (id) => `done-category-${id}`;
// Includes the stage, so a category used again in a later stage is measured again there.
const goalDoneId = (stageId, goalId) => `done-goal-${stageId}-${goalId}`;

const categoryWordKeys = Object.values(Categories).map((category) => ({
  id: category.id,
  name: category.name,
  keys: [...new Set(category.words.map(wordKey))],
}));

// Learned means answered correctly at least once. Mastered means MASTERY_RUN times in a row.
export const summariseKeys = (data, keys) => ({
  total: keys.length,
  practised: keys.filter((key) => data.items[key]).length,
  learned: keys.filter((key) => data.items[key]?.correctAt).length,
  mastered: keys.filter((key) => data.items[key]?.masteredAt).length,
});

export const summariseWords = (data, words) =>
  summariseKeys(data, [...new Set(words.map(wordKey))]);

// The words a tool should draw from. Falls back to every word when hiding mastered ones would
// leave fewer than the tool needs, so a tool never runs out of words.
export const practiceWords = (data, words, hideMastered, tool) => {
  if (!hideMastered) {
    return words;
  }
  const unmastered = words.filter((word) => !data.items[wordKey(word)]?.masteredAt);
  return unmastered.length >= PRACTICE_MINIMUM[tool] ? unmastered : words;
};

export const computeStats = (data) => {
  const entries = Object.entries(data.items);
  const countItems = (type, field) =>
    entries.filter(([key, item]) => key.startsWith(`${type}:`) && item[field]).length;

  const tools = Object.fromEntries(TOOLS.map((tool) => [tool, { seen: 0, correct: 0, wrong: 0 }]));
  Object.values(data.totals).forEach((deviceTools) => {
    Object.entries(deviceTools).forEach(([tool, tally]) => {
      if (tools[tool]) {
        tools[tool].seen += tally.seen;
        tools[tool].correct += tally.correct;
        tools[tool].wrong += tally.wrong;
      }
    });
  });

  const categories = Object.fromEntries(
    categoryWordKeys.map(({ id, name, keys }) => {
      const summary = summariseKeys(data, keys);
      const target = Math.ceil(keys.length * CATEGORY_TARGET);
      const complete =
        summary.total > 0 &&
        (Boolean(data.unlocked[categoryDoneId(id)]) || summary.mastered >= target);
      return [id, { id, name, ...summary, target, complete }];
    })
  );

  return {
    wordsPractised: countItems('word', 'seenAt'),
    wordsLearned: countItems('word', 'correctAt'),
    wordsMastered: countItems('word', 'masteredAt'),
    formsCorrect: countItems('conjugation', 'correctAt'),
    formsMastered: countItems('conjugation', 'masteredAt'),
    sentencesBuilt: countItems('sentence', 'correctAt'),
    categories,
    categoriesComplete: Object.values(categories).filter((category) => category.complete).length,
    tools,
    bests: data.bests,
    done: data.unlocked,
  };
};

const categoryGoal = (id, share = CATEGORY_TARGET) => {
  const measure = (stats) => {
    const category = stats.categories[id];
    // A category that has been removed, renamed or not filled yet is left out of the pathway.
    if (!category?.total) {
      return null;
    }
    return {
      id,
      type: 'category',
      label: category.name,
      learned: category.learned,
      mastered: category.mastered,
      current: category.mastered,
      target: Math.ceil(category.total * share),
      link: `/content/${id}/info`,
      testLink: `/content/${id}/test`,
    };
  };
  // Read by the data check, because a misspelled id would otherwise just hide the goal.
  measure.categoryId = id;
  return measure;
};

const countGoal = (id, label, target, link, read) => (stats) => ({
  id,
  type: id,
  label,
  current: read(stats),
  target,
  link,
});

export const STAGES = [
  {
    id: 'hangul',
    icon: 'spellcheck',
    title: 'Hangul',
    description: 'Learn the letters everything else is built from.',
    goals: [categoryGoal('consonants'), categoryGoal('vowels')],
  },
  {
    id: 'first-words',
    icon: 'chat_bubble',
    title: 'First words',
    description: 'Get half of the most common words to stick.',
    goals: [categoryGoal('top_100', 0.5)],
  },
  {
    id: 'numbers-time',
    icon: 'schedule',
    title: 'Numbers and time',
    description: 'Count, and talk about when things happen.',
    goals: ['sino_korean_numbers', 'native_korean_numbers', 'days_of_the_week', 'time'].map((id) =>
      categoryGoal(id)
    ),
  },
  {
    id: 'everyday',
    icon: 'home',
    title: 'Everyday life',
    description: 'Name the people and things around you.',
    goals: ['family', 'food', 'drinks', 'colors'].map((id) => categoryGoal(id)),
  },
  {
    id: 'verbs',
    icon: 'bolt',
    title: 'Verbs',
    description: 'Learn essential verbs and put them into the polite form.',
    goals: [
      categoryGoal('verbs'),
      countGoal('forms', 'Conjugate different verb forms', 30, '/conjugations', (stats) => {
        return stats.formsCorrect;
      }),
    ],
  },
  {
    id: 'sentences',
    icon: 'edit_note',
    title: 'Sentences',
    description: 'Put words together.',
    goals: [
      countGoal('sentences', 'Build different sentences', 25, '/sentences', (stats) => {
        return stats.sentencesBuilt;
      }),
    ],
  },
];

export const computePathway = (stats) => {
  let currentFound = false;

  const stages = STAGES.map((stage) => ({
    ...stage,
    goals: stage.goals.map((measure) => measure(stats)).filter(Boolean),
  })).filter((stage) => stage.goals.length);

  return stages.map((stage) => {
    const goals = stage.goals.map((goal) => {
      const current = Math.min(goal.current, goal.target);
      const complete = Boolean(stats.done[goalDoneId(stage.id, goal.id)]) || current >= goal.target;
      return { ...goal, current, complete };
    });
    const complete = goals.every((goal) => goal.complete);
    // Stages are a suggested order, not locks. The first unfinished one is highlighted.
    const isCurrent = !complete && !currentFound;
    currentFound = currentFound || isCurrent;
    const share =
      goals.reduce((sum, goal) => sum + (goal.complete ? 1 : goal.current / goal.target), 0) /
      goals.length;

    return { ...stage, goals, complete, isCurrent, percent: Math.floor(share * 100) };
  });
};

// Ids to remember for everything that is complete right now.
export const completedIds = (stats) => [
  ...Object.values(stats.categories)
    .filter((category) => category.complete)
    .map((category) => categoryDoneId(category.id)),
  ...computePathway(stats).flatMap((stage) =>
    stage.goals.filter((goal) => goal.complete).map((goal) => goalDoneId(stage.id, goal.id))
  ),
];

const achievement = (id, icon, title, description, target, read) => ({
  id,
  icon,
  title,
  description,
  target,
  read,
});

const toolsUsed = (stats) =>
  Object.values(stats.tools).filter((tally) => tally.seen + tally.correct + tally.wrong > 0).length;

// Stages with nothing to do are not shown, so they are not counted either.
const stageCount = computePathway(computeStats(createEmptyProgress())).length;

const stagesComplete = (stats) => computePathway(stats).filter((stage) => stage.complete).length;

export const ACHIEVEMENTS = [
  achievement('first-word', 'flag', 'First steps', 'Practise your first word', 1, (stats) => {
    return stats.wordsPractised;
  }),
  achievement('words-100', 'explore', 'Explorer', 'Practise 100 different words', 100, (stats) => {
    return stats.wordsPractised;
  }),
  achievement('mastered-10', 'star', 'It stuck', 'Master 10 words', 10, (stats) => {
    return stats.wordsMastered;
  }),
  achievement('mastered-100', 'military_tech', 'Hundred club', 'Master 100 words', 100, (stats) => {
    return stats.wordsMastered;
  }),
  achievement('mastered-500', 'diamond', 'Word hoard', 'Master 500 words', 500, (stats) => {
    return stats.wordsMastered;
  }),
  achievement('category-1', 'category', 'Full set', 'Complete a category', 1, (stats) => {
    return stats.categoriesComplete;
  }),
  achievement('category-10', 'bookmarks', 'Collector', 'Complete 10 categories', 10, (stats) => {
    return stats.categoriesComplete;
  }),
  achievement(
    'all-tools',
    'build',
    'All-rounder',
    'Use every practice tool',
    TOOLS.length,
    toolsUsed
  ),
  achievement(
    'typing-10',
    'keyboard',
    'Quick fingers',
    'Type 10 words in a minute',
    10,
    (stats) => {
      return stats.bests.typing || 0;
    }
  ),
  achievement('forms-25', 'edit_note', 'Shape shifter', 'Conjugate 25 forms', 25, (stats) => {
    return stats.formsCorrect;
  }),
  achievement('sentences-10', 'translate', 'Sentence maker', 'Build 10 sentences', 10, (stats) => {
    return stats.sentencesBuilt;
  }),
  achievement(
    'pathway',
    'emoji_events',
    'Journey complete',
    'Finish every pathway stage',
    stageCount,
    stagesComplete
  ),
];
