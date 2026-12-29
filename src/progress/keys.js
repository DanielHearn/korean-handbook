// Stable ids for anything a learner can make progress on. None depend on list position, so
// reordering the data does not move progress onto a different item.
import { Categories } from '../static/categories.js';

const content = (word) => JSON.stringify([word.k, word.e, word.n || '']);

const idsByContent = new Map(
  Object.values(Categories)
    .flatMap((category) => category.words)
    .filter((word) => word.id)
    .map((word) => [content(word), word.id])
);

// A word's id survives edits to its text. The lookup covers copies without one, such as words
// bookmarked before ids existed.
export const wordKey = (word) =>
  `word:${word.id || idsByContent.get(content(word)) || content(word)}`;
export const conjugationKey = (verb, tense) => `conjugation:${verb.dictionary}:${tense}`;
export const sentenceKey = (sentence) => `sentence:${sentence.korean}`;
