// The shape of saved progress, and how two copies of it are combined.
//
// Every field only moves one way (earliest date, highest count, newest run), so merging is safe to
// repeat and gives the same result in either order. A future backend sync is therefore:
//   merged = mergeProgress(local, remote), then save `merged` to both sides.
export const SCHEMA_VERSION = 1;

export const TOOLS = ['flashcard', 'match', 'test', 'typing', 'conjugation', 'sentences'];

// Correct answers in a row needed before an item counts as mastered.
export const MASTERY_RUN = 3;

export const createEmptyProgress = (resetAt = 0) => ({
  version: SCHEMA_VERSION,
  // Time of the last reset. Data from before a reset is discarded when merging.
  resetAt,
  // itemKey -> { seenAt, correctAt, masteredAt, run, runAt }
  items: {},
  // deviceId -> tool -> { seen, correct, wrong }. Split by device so counts never double up.
  totals: {},
  // tool -> highest score in a single session
  bests: {},
  // achievementId, or done-* id of a finished category or goal -> time
  unlocked: {},
});

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isCount = (value) => Number.isFinite(value) && value >= 0;
const isRecordOf = (value, isKey, isEntry) =>
  isObject(value) && Object.entries(value).every(([key, entry]) => isKey(key) && isEntry(entry));

// Deliberately loose: a new id with a space or punctuation must not make saved progress unreadable.
const isSafeKey = (key) => key !== '__proto__';
// Any prefix, so that progress from a new kind of item does not make the whole save unreadable.
const isItemKey = (key) => /^[a-z-]+:/.test(key);
const isItem = (item) =>
  isObject(item) &&
  ['seenAt', 'correctAt', 'masteredAt', 'run', 'runAt'].every((field) => isCount(item[field]));
const isTally = (tally) =>
  isObject(tally) && ['seen', 'correct', 'wrong'].every((field) => isCount(tally[field]));

export const isValidProgress = (data) =>
  isObject(data) &&
  data.version === SCHEMA_VERSION &&
  isCount(data.resetAt) &&
  isRecordOf(data.items, isItemKey, isItem) &&
  isRecordOf(data.totals, isSafeKey, (tools) => isRecordOf(tools, isSafeKey, isTally)) &&
  isRecordOf(data.bests, isSafeKey, isCount) &&
  isRecordOf(data.unlocked, isSafeKey, isCount);

// 0 means "never", so it loses to any real time.
const earliest = (first, second) =>
  first && second ? Math.min(first, second) : first || second || 0;

const mergeRecords = (first, second, mergeEntry) => {
  const merged = { ...first };
  Object.entries(second).forEach(([key, entry]) => {
    merged[key] = Object.prototype.hasOwnProperty.call(merged, key)
      ? mergeEntry(merged[key], entry)
      : entry;
  });
  return merged;
};

const mergeItem = (first, second) => {
  // The newer run wins. Ties go to the longer run so argument order never matters.
  const newer =
    second.runAt > first.runAt || (second.runAt === first.runAt && second.run > first.run)
      ? second
      : first;

  return {
    seenAt: earliest(first.seenAt, second.seenAt),
    correctAt: earliest(first.correctAt, second.correctAt),
    masteredAt: earliest(first.masteredAt, second.masteredAt),
    run: newer.run,
    runAt: newer.runAt,
  };
};

const mergeTally = (first, second) => ({
  seen: Math.max(first.seen, second.seen),
  correct: Math.max(first.correct, second.correct),
  wrong: Math.max(first.wrong, second.wrong),
});

export const mergeProgress = (first, second) => {
  if (first.resetAt !== second.resetAt) {
    return first.resetAt > second.resetAt ? first : second;
  }

  return {
    version: SCHEMA_VERSION,
    resetAt: first.resetAt,
    items: mergeRecords(first.items, second.items, mergeItem),
    totals: mergeRecords(first.totals, second.totals, (a, b) => mergeRecords(a, b, mergeTally)),
    bests: mergeRecords(first.bests, second.bests, (a, b) => Math.max(a, b)),
    unlocked: mergeRecords(first.unlocked, second.unlocked, earliest),
  };
};

// Records one practice result. `result` is 'seen', 'correct' or 'wrong'.
export const applyResult = (data, { deviceId, tool, key, result, now }) => {
  const item = data.items[key] || { seenAt: 0, correctAt: 0, masteredAt: 0, run: 0, runAt: 0 };
  item.seenAt = item.seenAt || now;

  if (result === 'correct') {
    item.correctAt = item.correctAt || now;
    item.run += 1;
    item.runAt = now;
    if (item.run >= MASTERY_RUN) {
      item.masteredAt = item.masteredAt || now;
    }
  } else if (result === 'wrong') {
    item.run = 0;
    item.runAt = now;
  }
  data.items[key] = item;

  const tools = data.totals[deviceId] || {};
  const tally = tools[tool] || { seen: 0, correct: 0, wrong: 0 };
  tally[result] += 1;
  tools[tool] = tally;
  data.totals[deviceId] = tools;
};
