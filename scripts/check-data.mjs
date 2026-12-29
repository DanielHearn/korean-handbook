// Checks the handbook data that saved progress depends on.
//   npm run check           reports problems
//   npm run check -- --fix  also gives an id to every word that has none
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const CATEGORIES_FILE = new URL('../src/static/categories.js', import.meta.url);
const RULES_FILE = new URL('../src/progress/rules.js', import.meta.url);
// The start of a word object, the only kind of object that opens with `id`, `e` or `k` followed by
// a string. Category and column objects open with `name` or a short `id` with a `name` after it.
// Comments are matched too, so that commented-out words are skipped.
const WORD_START = /\/\*[\s\S]*?\*\/|^\s*\/\/.*$|\{(\s*)(?=(?:id: 'w-|e: ['"]|k: ['"]))/gm;

// categories.js has no imports, so it can be loaded from its text without a build step.
const load = async (source) =>
  (await import(`data:text/javascript,${encodeURIComponent(source)}`)).Categories;

// For a file with relative imports: turns it and everything it imports into loadable URLs.
const moduleUrl = (file) => {
  const source = readFileSync(file, 'utf8').replace(
    /from '(\.[^']+)'/g,
    (match, path) => `from '${moduleUrl(new URL(path, file))}'`
  );
  return `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
};

const content = (word) => JSON.stringify([word.k, word.e, word.n || '']);
const hash = (text) => `w-${createHash('sha1').update(text).digest('hex').slice(0, 10)}`;

let source = readFileSync(CATEGORIES_FILE, 'utf8');
let categories = await load(source);
const allWords = () => Object.values(categories).flatMap((category) => category.words);

if (process.argv.includes('--fix')) {
  const words = allWords();
  const matches = [...source.matchAll(WORD_START)].filter((match) => match[0].startsWith('{'));
  if (matches.length !== words.length) {
    throw new Error(`Found ${matches.length} word objects in the file but ${words.length} words.`);
  }

  // Identical words in different categories share an id, and so share progress.
  const idsByContent = new Map(words.filter((w) => w.id).map((w) => [content(w), w.id]));
  const taken = new Set(idsByContent.values());
  const newId = (word) => {
    const key = content(word);
    if (!idsByContent.has(key)) {
      let id = hash(key);
      // An edited word keeps its old id, so its original text may need a different one.
      for (let attempt = 1; taken.has(id); attempt++) {
        id = hash(`${key}${attempt}`);
      }
      idsByContent.set(key, id);
      taken.add(id);
    }
    return idsByContent.get(key);
  };

  let index = 0;
  let added = 0;
  source = source.replace(WORD_START, (match, space) => {
    if (!match.startsWith('{')) {
      return match;
    }
    const word = words[index++];
    if (word.id) {
      return match;
    }
    added++;
    return `{${space}id: '${newId(word)}',${space || ' '}`;
  });
  categories = await load(source);
  writeFileSync(CATEGORIES_FILE, source);
  console.log(`Added ${added} word ids.`);
}

const problems = [];
// Across all categories, because words sharing an id share progress wherever they are.
const seen = new Map();
Object.entries(categories).forEach(([key, category]) => {
  if (category.id !== key) {
    problems.push(`Category ${key} has the id ${category.id}. They must match.`);
  }

  category.words.forEach((word) => {
    if (!word.id) {
      problems.push(`${key}: "${word.k}" has no id. Run npm run check -- --fix.`);
    } else if (seen.has(word.id) && seen.get(word.id) !== content(word)) {
      problems.push(
        `${key}: "${word.k}" shares the id ${word.id} with a different word. ` +
          'Remove the id from the new one, then run npm run check -- --fix.'
      );
    }
    seen.set(word.id, content(word));
  });
});

const { STAGES } = await import(moduleUrl(RULES_FILE));
STAGES.forEach((stage) => {
  stage.goals.forEach(({ categoryId }) => {
    if (categoryId && !categories[categoryId]) {
      problems.push(`Pathway stage ${stage.id}: there is no category ${categoryId}.`);
    }
  });
});

if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Checked ${allWords().length} words.`);
}
