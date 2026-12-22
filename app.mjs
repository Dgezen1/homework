import {chooseFamily, familyLabels, createQuartet, renderQuartet, quartetLabels} from './quartet.mjs';
import {skillLabels, tenses} from './content.mjs';
import {createMission, emptyProgress, missionLabel, missionSize, normalizeAnswer, recordAnswer, scheduleReview} from './game.mjs';

const app = document.querySelector('#app');
const record = document.querySelector('#record');
const dialog = document.querySelector('#progress-dialog');
const storageKey = 'virgule-progression-v1';

let progress = emptyProgress();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Number.isInteger(saved?.completed) && saved.skills && Array.isArray(saved.recent)) progress = saved;
} catch {
  // The game stays playable when storage is unavailable.
}

let options;
let mission;
let answers;
let index;

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    // Keep the current session available if the browser blocks storage.
  }
  updateProgressButton();
}

function updateProgressButton() {
  const count = progress.completed;
  record.hidden = count === 0 && Object.keys(progress.skills).length === 0;
  record.textContent = count ? 'Progression · ' + count : 'Progression';
}

function renderHome(focus = false) {
  app.replaceChildren(document.querySelector('#home').content.cloneNode(true));
  const select = document.querySelector('#tense');
  select.add(new Option('Tous les temps', 'all'));
  for (const [value, label] of Object.entries(tenses)) select.add(new Option(label, value));
  const group = app.querySelector('#family');
  for (const label of familyLabels) group.add(new Option(label, label));
  app.querySelector('#matching-form').addEventListener('submit', event => {
    event.preventDefault();
    startMission({mode: 'quartet', family: group.value || chooseFamily()});
  });
  app.querySelectorAll('[data-mode]').forEach(button => {
    button.addEventListener('click', () => startMission({mode: button.dataset.mode}));
  });
  app.querySelector('#verb-form').addEventListener('submit', event => {
    event.preventDefault();
    startMission({mode: 'verb', tense: select.value});
  });
  if (focus) focusHeading();
}

function focusHeading() {
  const heading = app.querySelector('h1');
  heading.tabIndex = -1;
  heading.focus({preventScroll: true});
  window.scrollTo(0, 0);
}

function startMission(nextOptions) {
  if (nextOptions.mode === 'quartet') {
    app.innerHTML = `
      <section class="play">
        <button type="button" class="text-button">Accueil</button>
        <div class="card quartet"></div>
      </section>`;
    app.querySelector('button').addEventListener('click', () => renderHome(true));
    const board = createQuartet(progress.recent, nextOptions.family);
    renderQuartet(app.querySelector('.quartet'), board, nextOptions.family, choices => {
      board.forEach((item, i) => recordAnswer(progress, item, choices[i] === item.word));
      progress.completed++;
      saveProgress();
      focusHeading();
    }, () => startMission(nextOptions), () => {
      startMission({mode: 'quartet', family: chooseFamily(nextOptions.family)});
    });
    focusHeading();
    return;
  }
  options = nextOptions;
  mission = createMission(options, progress);
  answers = [];
  index = 0;
  renderQuestion();
}

function appendHighlighted(container, value, pattern, tag) {
  const [before, highlighted, after] = value.split(pattern);
  container.append(before);
  if (highlighted === undefined) return;
  const emphasis = document.createElement(tag);
  emphasis.textContent = highlighted;
  container.append(emphasis, after);
}

function renderQuestion() {
  const question = mission[index];
  app.innerHTML = `
    <section class="play" aria-labelledby="question-title">
      <div class="play-header"><button type="button" class="text-button" id="home-button">Accueil</button><p id="position"></p></div>
      <div class="steps" aria-hidden="true"></div>
      <div class="card">
        <p class="eyebrow" id="mode"></p>
        <h1 id="question-title"></h1>
        <p class="prompt" id="prompt"></p>
        <p class="task-note" id="task-note"></p>
        <form class="answer-form">
          <label for="answer">Ta réponse</label>
          <input id="answer" name="answer" required maxlength="180" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="off" aria-describedby="task-note">
          <button class="primary" type="submit">Valider</button>
        </form>
        <section class="feedback" id="feedback" aria-labelledby="result-title" hidden></section>
      </div>
    </section>`;
  app.querySelector('#position').textContent = 'Question ' + (index + 1) + ' sur ' + missionSize;
  app.querySelector('#mode').textContent = missionLabel(options);
  app.querySelector('h1').textContent = question.title;
  const prompt = app.querySelector('#prompt');
  if (question.prompt.includes('§')) appendHighlighted(prompt, question.prompt.replace('§', '§_____§'), '§', 'span');
  else prompt.textContent = question.prompt;
  app.querySelector('#task-note').textContent = question.note;
  const steps = app.querySelector('.steps');
  for (let position = 0; position < missionSize; position++) {
    const step = document.createElement('span');
    step.classList.add('step');
    if (position === index) step.classList.add('current');
    if (position < index) step.classList.add(answers[position].correct ? 'right' : 'wrong');
    steps.append(step);
  }
  app.querySelector('#home-button').addEventListener('click', () => renderHome(true));
  app.querySelector('.answer-form').addEventListener('submit', event => {
    event.preventDefault();
    const input = app.querySelector('#answer');
    if (input.readOnly) return;
    const value = input.value.trim();
    if (!value) {
      input.setCustomValidity('Écris ta réponse pour continuer.');
      input.reportValidity();
      return;
    }
    const correct = normalizeAnswer(value) === normalizeAnswer(question.answer);
    answers.push({skill: question.skill, correct});
    recordAnswer(progress, question, correct);
    if (!correct) scheduleReview(mission, index, progress, options);
    saveProgress();
    input.readOnly = true;
    event.currentTarget.querySelector('button').hidden = true;
    showFeedback(question, value, correct);
  });
  app.querySelector('#answer').addEventListener('input', event => event.currentTarget.setCustomValidity(''));
  focusHeading();
}

function showFeedback(question, value, correct) {
  const feedback = app.querySelector('#feedback');
  feedback.hidden = false;
  feedback.classList.toggle('correct', correct);
  feedback.innerHTML = `
    ${correct ? '<span class="fireworks" aria-hidden="true"></span>' : ''}
    <h2 id="result-title" tabindex="-1"><span class="feedback-icon" aria-hidden="true"></span><span class="feedback-label"></span></h2>
    <p id="submitted" hidden></p>
    <p class="correction"></p>
    <p class="chain"></p>
    <p id="rule"></p>
    <aside class="memory-tip" aria-labelledby="tip-title" hidden>
      <h3 id="tip-title">Le truc à retenir</h3>
      <p class="tip-method"></p>
      <p class="tip-example"></p>
      <p class="tip-conclusion"></p>
      <details class="tip-comparison" hidden>
        <summary>Comparer avec d’autres exemples</summary>
        <ul class="tip-examples"></ul>
      </details>
    </aside>
    <button type="button" class="primary next"></button>`;
  const title = feedback.querySelector('h2');
  title.querySelector('.feedback-icon').textContent = correct ? '✓' : '×';
  title.querySelector('.feedback-label').textContent = correct ? 'Bonne réponse !' : 'Réponse incorrecte';
  if (!correct) {
    const submitted = feedback.querySelector('#submitted');
    submitted.hidden = false;
    submitted.textContent = 'Ta réponse : ' + value;
  }
  appendHighlighted(feedback.querySelector('.correction'), question.sentence.replace('}', '{'), '{', 'mark');
  const chain = feedback.querySelector('.chain');
  question.chain.forEach((part, position) => {
    if (position > 0) chain.append(' → ');
    const item = document.createElement('strong');
    item.textContent = part;
    chain.append(item);
  });
  feedback.querySelector('#rule').textContent = question.rule;
  if (!correct && question.tip) {
    const tip = feedback.querySelector('.memory-tip');
    tip.hidden = false;
    tip.querySelector('.tip-method').textContent = question.tip.method;
    tip.querySelector('.tip-example').textContent = 'Dans ta phrase : « ' + question.sentence.replace(/[{}]/g, '') + ' » → « ' + question.tip.example + ' »';
    tip.querySelector('.tip-conclusion').textContent = question.tip.conclusion;
    if (question.tip.examples?.length) {
      tip.querySelector('.tip-comparison').hidden = false;
      const examples = tip.querySelector('.tip-examples');
      for (const [original, replacement, works, explanation] of question.tip.examples) {
        const item = document.createElement('li');
        const comparison = document.createElement('p');
        comparison.textContent = '« ' + original + ' » → « ' + replacement + ' »';
        const result = document.createElement('p');
        const label = document.createElement('strong');
        label.className = works ? 'test-works' : 'test-fails';
        label.textContent = works ? 'Ça fonctionne. ' : 'Ça ne fonctionne pas. ';
        result.append(label, explanation);
        item.append(comparison, result);
        examples.append(item);
      }
    }
  }
  const step = app.querySelector('.step.current');
  step.classList.replace('current', correct ? 'right' : 'wrong');
  const next = feedback.querySelector('button');
  const isLast = index === missionSize - 1;
  next.textContent = isLast ? 'Voir mon résultat' : 'Question suivante';
  next.addEventListener('click', () => {
    if (isLast) {
      progress.completed++;
      saveProgress();
      renderSummary();
    } else {
      index++;
      renderQuestion();
    }
  });
  title.focus();
}

function renderSummary() {
  const score = answers.filter(answer => answer.correct).length;
  const mistakes = [...new Set(answers.filter(answer => !answer.correct).map(answer => answer.skill))];
  app.innerHTML = `
    <section class="play card" aria-labelledby="summary-title">
      <p class="eyebrow" id="summary-mode"></p>
      <h1 id="summary-title">Mission terminée !</h1>
      <p class="score"></p>
      <p id="summary-note"></p>
      <ul class="summary" hidden></ul>
      <div class="actions">
        <button class="primary" id="replay" type="button">Rejouer ce thème</button>
        <button class="secondary" id="back" type="button">Choisir une autre mission</button>
      </div>
    </section>`;
  app.querySelector('#summary-mode').textContent = missionLabel(options);
  app.querySelector('.score').textContent = score + ' sur ' + missionSize;
  app.querySelector('#summary-note').textContent = mistakes.length ? 'À retravailler' : 'Tu as réussi toutes les questions.';
  const list = app.querySelector('.summary');
  list.hidden = mistakes.length === 0;
  for (const skill of mistakes) {
    const item = document.createElement('li');
    item.textContent = skillLabels[skill];
    list.append(item);
  }
  app.querySelector('#replay').addEventListener('click', () => startMission(options));
  app.querySelector('#back').addEventListener('click', () => renderHome(true));
  focusHeading();
}

record.addEventListener('click', () => {
  const details = document.querySelector('#progress-details');
  const intro = document.createElement('p');
  const count = progress.completed;
  intro.textContent = count + (count === 1 ? ' mission terminée.' : ' missions terminées.') + ' Ta progression reste dans ce navigateur.';
  const list = document.createElement('ul');
  list.className = 'summary';
  for (const [skill, label] of Object.entries({...skillLabels, ...quartetLabels})) {
    const history = progress.skills[skill];
    if (!history) continue;
    const item = document.createElement('li');
    item.textContent = label + ' · ' + history.correct + ' sur ' + history.total;
    list.append(item);
  }
  details.replaceChildren(intro, list);
  dialog.showModal();
});

updateProgressButton();
renderHome();
