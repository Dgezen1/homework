import {questions, tenses} from './content.mjs';

export const missionSize = 5;

export function normalizeAnswer(value) {
  return value.toLocaleLowerCase('fr-CA').normalize('NFC')
    .replace(/[’ʼ]/g, "'")
    .replace(/\s+/g, ' ').trim()
    .replace(/\s*[.!?]$/, '');
}

function candidates({mode, tense}) {
  if (mode === 'verb') return questions.filter(question => question.tense && (tense === 'all' || question.tense === tense));
  if (mode === 'accord') return questions.filter(question => ['adjective', 'subject'].includes(question.skill));
  if (mode === 'ending') return questions.filter(question => question.skill === 'ending');
  if (mode === 'homophone') return questions.filter(question => question.skill.startsWith('homophone-'));
  return questions;
}

function pick(pool, progress, exclude, preferNeedsPractice = false) {
  let available = pool.filter(question => !exclude.has(question.id));
  const fresh = available.filter(question => !progress.recent.includes(question.id));
  if (fresh.length) available = fresh;
  if (preferNeedsPractice && available.length) {
    const need = question => {
      const history = progress.skills[question.skill];
      return history ? (history.total - history.correct) / (history.total + 1) : 0;
    };
    const highest = Math.max(...available.map(need));
    available = available.filter(question => need(question) === highest);
  }
  return available[Math.floor(Math.random() * available.length)];
}

export function createMission(options, progress) {
  const pool = candidates(options);
  const slots = {
    mix: [
      question => question.format === 'form',
      question => question.skill === 'adjective',
      question => question.skill === 'subject',
      question => question.skill.startsWith('homophone-'),
      question => question.skill === 'ending',
    ],
    verb: [
      question => question.format === 'form',
      question => question.format === 'fill',
      question => ['fix', 'rewrite'].includes(question.format),
      question => question.format === 'form',
    ],
    accord: [
      question => question.skill === 'adjective',
      question => question.skill === 'subject',
      question => question.skill === 'adjective',
      question => question.skill === 'subject',
    ],
    ending: [],
    homophone: [],
  }[options.mode];

  const selected = [];
  const exclude = new Set();
  for (let index = 0; index < missionSize; index++) {
    let matching = slots[index] ? pool.filter(slots[index]) : pool;
    if (options.mode === 'homophone') {
      const newFamilies = matching.filter(question => !selected.some(previous => previous.skill === question.skill));
      if (newFamilies.length) matching = newFamilies;
    }
    const question = pick(matching, progress, exclude, !slots[index] || (options.mode === 'mix' && index === 3))
      ?? pick(pool, progress, exclude, true);
    selected.push(question);
    exclude.add(question.id);
  }
  return selected;
}

export function scheduleReview(mission, index, progress, options) {
  const missed = mission[index];
  const firstLaterSlot = index + 2;
  const target = options.mode === 'mix'
    ? mission.findIndex((question, position) => position >= firstLaterSlot && question.skill.startsWith('verb-') && missed.skill.startsWith('verb-'))
    : options.mode === 'homophone'
      ? mission.findIndex((question, position) => position >= firstLaterSlot && question.skill !== missed.skill)
      : firstLaterSlot;
  if (target < 0 || target >= mission.length || mission[target].skill === missed.skill) return;
  const exclude = new Set(mission.map(question => question.id));
  const sameSkill = candidates(options).filter(question => question.skill === missed.skill);
  const sameFormat = sameSkill.filter(question => question.format === mission[target].format);
  const review = pick(sameFormat, progress, exclude) ?? pick(sameSkill, progress, exclude);
  if (review) mission[target] = review;
}

export function emptyProgress() {
  return {completed: 0, skills: {}, recent: []};
}

export function recordAnswer(progress, question, correct) {
  const history = progress.skills[question.skill] ?? {correct: 0, total: 0};
  history.total++;
  if (correct) history.correct++;
  progress.skills[question.skill] = history;
  progress.recent = [question.id, ...progress.recent.filter(id => id !== question.id)].slice(0, 35);
}

export function missionLabel({mode, tense}) {
  return {
    mix: 'Mission mixte',
    verb: tense === 'all' ? 'Conjugaison' : tenses[tense],
    accord: 'Accords',
    ending: '-er ou -é',
    homophone: 'Homophones',
  }[mode];
}
