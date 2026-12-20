// Polite-style (-요) conjugations for common regular verbs.
// Each verb lists the dictionary form, its English meaning, and the answer for each tense.
export const TENSES = {
  present: { label: 'Present (polite)' },
  past: { label: 'Past (polite)' },
  future: { label: 'Future (polite)' },
};

export const CONJUGATION_VERBS = [
  {
    dictionary: '가다',
    english: 'to go',
    forms: { present: '가요', past: '갔어요', future: '갈 거예요' },
  },
  {
    dictionary: '오다',
    english: 'to come',
    forms: { present: '와요', past: '왔어요', future: '올 거예요' },
  },
  {
    dictionary: '먹다',
    english: 'to eat',
    forms: { present: '먹어요', past: '먹었어요', future: '먹을 거예요' },
  },
  {
    dictionary: '마시다',
    english: 'to drink',
    forms: { present: '마셔요', past: '마셨어요', future: '마실 거예요' },
  },
  {
    dictionary: '보다',
    english: 'to see, to watch',
    forms: { present: '봐요', past: '봤어요', future: '볼 거예요' },
  },
  {
    dictionary: '하다',
    english: 'to do',
    forms: { present: '해요', past: '했어요', future: '할 거예요' },
  },
  {
    dictionary: '사다',
    english: 'to buy',
    forms: { present: '사요', past: '샀어요', future: '살 거예요' },
  },
  {
    dictionary: '읽다',
    english: 'to read',
    forms: { present: '읽어요', past: '읽었어요', future: '읽을 거예요' },
  },
  {
    dictionary: '쓰다',
    english: 'to write',
    forms: { present: '써요', past: '썼어요', future: '쓸 거예요' },
  },
  {
    dictionary: '자다',
    english: 'to sleep',
    forms: { present: '자요', past: '잤어요', future: '잘 거예요' },
  },
  {
    dictionary: '만나다',
    english: 'to meet',
    forms: { present: '만나요', past: '만났어요', future: '만날 거예요' },
  },
  {
    dictionary: '공부하다',
    english: 'to study',
    forms: { present: '공부해요', past: '공부했어요', future: '공부할 거예요' },
  },
  {
    dictionary: '대답하다',
    english: 'to answer',
    forms: { present: '대답해요', past: '대답했어요', future: '대답할 거예요' },
  },
  {
    dictionary: '도착하다',
    english: 'to arrive',
    forms: { present: '도착해요', past: '도착했어요', future: '도착할 거예요' },
  },
  {
    dictionary: '태어나다',
    english: 'to be born',
    forms: { present: '태어나요', past: '태어났어요', future: '태어날 거예요' },
  },
  {
    dictionary: '빌리다',
    english: 'to borrow, to lend',
    forms: { present: '빌려요', past: '빌렸어요', future: '빌릴 거예요' },
  },
  {
    dictionary: '닫다',
    english: 'to close',
    forms: { present: '닫아요', past: '닫았어요', future: '닫을 거예요' },
  },
  {
    dictionary: '고백하다',
    english: 'to confess',
    forms: { present: '고백해요', past: '고백했어요', future: '고백할 거예요' },
  },
  {
    dictionary: '축하하다',
    english: 'to congratulate',
    forms: { present: '축하해요', past: '축하했어요', future: '축하할 거예요' },
  },
  {
    dictionary: '요리하다',
    english: 'to cook',
    forms: { present: '요리해요', past: '요리했어요', future: '요리할 거예요' },
  },
  {
    dictionary: '울다',
    english: 'to cry',
    forms: { present: '울어요', past: '울었어요', future: '울 거예요' },
  },
  {
    dictionary: '출발하다',
    english: 'to depart',
    forms: { present: '출발해요', past: '출발했어요', future: '출발할 거예요' },
  },
  {
    dictionary: '운전하다',
    english: 'to drive',
    forms: { present: '운전해요', past: '운전했어요', future: '운전할 거예요' },
  },
  {
    dictionary: '들어오다',
    english: 'to enter',
    forms: { present: '들어와요', past: '들어왔어요', future: '들어올 거예요' },
  },
  {
    dictionary: '운동하다',
    english: 'to exercise',
    forms: { present: '운동해요', past: '운동했어요', future: '운동할 거예요' },
  },
  {
    dictionary: '나가다',
    english: 'to exit',
    forms: { present: '나가요', past: '나갔어요', future: '나갈 거예요' },
  },
  {
    dictionary: '청소하다',
    english: 'to clean',
    forms: { present: '청소해요', past: '청소했어요', future: '청소할 거예요' },
  },
  {
    dictionary: '싸우다',
    english: 'to fight',
    forms: { present: '싸워요', past: '싸웠어요', future: '싸울 거예요' },
  },

  // Sound-change verbs: please verify these against a dictionary before release.
  {
    dictionary: '끓이다',
    english: 'to boil',
    forms: { present: '끓여요', past: '끓였어요', future: '끓일 거예요' },
  },
  {
    dictionary: '튀기다',
    english: 'to deep fry',
    forms: { present: '튀겨요', past: '튀겼어요', future: '튀길 거예요' },
  },
  {
    dictionary: '썰다',
    english: 'to chop, to slice',
    forms: { present: '썰어요', past: '썰었어요', future: '썰 거예요' },
  },
  {
    dictionary: '춤추다',
    english: 'to dance',
    forms: { present: '춤춰요', past: '춤췄어요', future: '춤출 거예요' },
  },
  {
    dictionary: '꿈꾸다',
    english: 'to dream',
    forms: { present: '꿈꿔요', past: '꿈꿨어요', future: '꿈꿀 거예요' },
  },
  {
    dictionary: '물어보다',
    english: 'to ask',
    forms: { present: '물어봐요', past: '물어봤어요', future: '물어볼 거예요' },
  },
];
