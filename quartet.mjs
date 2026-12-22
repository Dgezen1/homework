import {questions} from './content.mjs';

// Each example pairs a sentence with a short substitution for the correction.
const original = [
  {word: 'c’est', trick: 'Essaie « c’était »', rows: [
    ['Pour moi, § facile.', 'Pour moi, c’était facile.'],
    ['Ici, § calme.', 'Ici, c’était calme.'],
    ['En équipe, § plus drôle.', 'En équipe, c’était plus drôle.'],
    ['De loin, § minuscule.', 'De loin, c’était minuscule.'],
    ['Pour Léa, § un défi.', 'Pour Léa, c’était un défi.'],
    ['À vélo, § plus rapide.', 'À vélo, c’était plus rapide.'],
    ['Le matin, § tranquille.', 'Le matin, c’était tranquille.'],
    ['Sur la glace, § glissant.', 'Sur la glace, c’était glissant.'],
    ['Par ici, § plus court.', 'Par ici, c’était plus court.'],
    ['Avec toi, § amusant.', 'Avec toi, c’était amusant.'],
  ]},
  {word: 's’est', trick: 'Avec « je », dis « me suis »', rows: [
    ['Il § levé tôt.', 'Je me suis levé tôt.'],
    ['Elle § cachée.', 'Je me suis cachée.'],
    ['Hugo § trompé.', 'Je me suis trompé.'],
    ['Léa § endormie.', 'Je me suis endormie.'],
    ['Il § perdu en forêt.', 'Je me suis perdu en forêt.'],
    ['Elle § arrêtée ici.', 'Je me suis arrêtée ici.'],
    ['Ali § assis.', 'Je me suis assis.'],
    ['Mia § amusée.', 'Je me suis amusée.'],
    ['Il § blessé au genou.', 'Je me suis blessé au genou.'],
    ['Elle § retournée.', 'Je me suis retournée.'],
  ]},
  {word: 'ces', trick: 'On montre', rows: [
    ['Regarde § nuages-là !', 'Ce nuage-là.'],
    ['Tu vois § étoiles qui brillent ?', 'Cette étoile qui brille.'],
    ['Observe § oiseaux-là.', 'Cet oiseau-là.'],
    ['Admire § montagnes au loin !', 'Cette montagne au loin.'],
    ['Je pointe § arbres-là.', 'Cet arbre-là.'],
    ['Regarde § grandes vagues !', 'Cette grande vague.'],
    ['Tu vois § bateaux-là ?', 'Ce bateau-là.'],
    ['Observe § traces-là.', 'Cette trace-là.'],
    ['Tu vois § avions dans le ciel ?', 'Cet avion dans le ciel.'],
    ['Regarde § fleurs-ci !', 'Cette fleur-ci.'],
  ]},
  {word: 'ses', trick: 'C’est à lui ou à elle', rows: [
    ['Léo lace § propres patins.', 'Son patin à lui.'],
    ['Mia enfile § bottes à elle.', 'Sa botte à elle.'],
    ['Hugo lave § chandails à lui.', 'Son chandail à lui.'],
    ['Léa a perdu § clés à elle.', 'Sa clé à elle.'],
    ['Émile lit § propres poèmes.', 'Son poème à lui.'],
    ['Ce sont § dessins à elle.', 'Son dessin à elle.'],
    ['Ce sont § outils à lui.', 'Son outil à lui.'],
    ['Zoé invente § propres règles.', 'Sa règle à elle.'],
    ['Malik répare § vélos à lui.', 'Son vélo à lui.'],
    ['Rose chante § chansons à elle.', 'Sa chanson à elle.'],
  ]},
];

const savoir = [
  {word: 'sais', trick: 'Je ou tu → sais', rows: [
    ['Je § nager.', 'Je savais nager.'],
    ['Tu § où aller ?', 'Tu savais où aller ?'],
    ['Je § la réponse.', 'Je savais la réponse.'],
    ['Tu § patiner ?', 'Tu savais patiner ?'],
    ['Je ne § pas quoi dire.', 'Je ne savais pas quoi dire.'],
    ['Est-ce que tu § lire une carte ?', 'Est-ce que tu savais lire une carte ?'],
  ]},
  {word: 'sait', trick: 'Il, elle ou on → sait', rows: [
    ['Elle § dessiner.', 'Elle savait dessiner.'],
    ['Il § compter.', 'Il savait compter.'],
    ['On § qui a gagné.', 'On savait qui avait gagné.'],
    ['Léo § jouer du piano.', 'Il savait jouer du piano.'],
    ['Ma sœur § jongler.', 'Elle savait jongler.'],
    ['Elle § faire du ski.', 'Elle savait faire du ski.'],
  ]},
];

const tricks = {
  a: 'Il ou elle avait', est: 'Essaie « était »', et: 'Essaie « et puis »',
  on: 'Essaie « il »', ont: 'Essaie « avaient »',
  son: 'Essaie « mon »', sont: 'Essaie « étaient »',
  ce: 'Essaie « un »', se: 'Avec « je », dis « me »',
  ou: 'Un choix', ça: 'Essaie « cela »', sa: 'Essaie « ma »',
  ma: 'Essaie « ta »', 'm’a': 'Essaie « m’avait »',
  ta: 'Essaie « ma »', 't’a': 'Essaie « t’avait »',
  là: 'Un lieu', 'l’a': 'Il ou elle → l’avait', 'l’as': 'Tu → l’avais',
  mes: 'Essaie « tes »', mais: 'Une opposition',
  met: 'Il ou elle → met', mets: 'Je ou tu → mets',
  peu: 'Le contraire de beaucoup', peut: 'Il ou elle → pouvait', peux: 'Je ou tu → pouvais',
  leurs: 'Plusieurs objets', sans: 'Quelque chose manque', 's’en': 'Avec « je », dis « m’en »',
  dans: 'À l’intérieur', 'd’en': 'Remplace « en » par ce dont tu parles',
};

// Keep the original exercise IDs separate so matching and typing have independent scores.
function fromBank(word) {
  const rows = questions
    .filter(q => q.skill.startsWith('homophone-') && q.answer === word)
    .map(q => [q.prompt, q.tip.example]);
  return {word, trick: tricks[word], rows};
}

const families = [
  [...original, ...savoir],
  original,
  savoir,
  ['mes', 'mais', 'met', 'mets'].map(fromBank),
  [
    {word: 'la', trick: 'Essaie « une »', rows: [
      ['Ouvre § fenêtre.', 'Ouvre une fenêtre.'],
      ['Prends § clé.', 'Prends une clé.'],
      ['Voici § gagnante.', 'Voici une gagnante.'],
    ]},
    ...['là', 'l’a', 'l’as'].map(fromBank),
  ],
  ['peu', 'peut', 'peux'].map(fromBank),
  [
    fromBank('a'),
    {word: 'as', trick: 'Avec « tu », essaie « avais »', rows: [
      ['Tu § faim ?', 'Tu avais faim ?'],
      ['Tu § trouvé la clé.', 'Tu avais trouvé la clé.'],
      ['Tu § mon livre ?', 'Tu avais mon livre ?'],
    ]},
    {word: 'à', trick: 'Un lieu ou une heure', rows: [
      ['Il va § Québec.', 'Où ? À Québec.'],
      ['On part § midi.', 'Quand ? À midi.'],
      ['Je rentre § la maison.', 'Où ? À la maison.'],
    ]},
  ],
  [
    fromBank('et'),
    {word: 'es', trick: 'Avec « tu », essaie « étais »', rows: [
      ['Tu § en avance.', 'Tu étais en avance.'],
      ['Tu § chez toi ?', 'Tu étais chez toi ?'],
      ['Tu § en forme.', 'Tu étais en forme.'],
    ]},
    fromBank('est'),
  ],
  ['on', 'ont'].map(fromBank),
  ['son', 'sont'].map(fromBank),
  ['ce', 'se'].map(fromBank),
  [
    fromBank('ou'),
    {word: 'où', trick: 'Un lieu ou un moment', rows: [
      ['Voici le parc § je joue.', 'Je joue dans ce parc.'],
      ['Je revois le jour § tu es né.', 'Tu es né ce jour-là.'],
      ['Voilà la rue § elle habite.', 'Elle habite dans cette rue.'],
    ]},
  ],
  ['ça', 'sa'].map(fromBank),
  [
    fromBank('ma'), fromBank('m’a'),
    {word: 'm’as', trick: 'Tu → m’avais', rows: [
      ['Tu § fait rire.', 'Tu m’avais fait rire.'],
      ['Tu § donné une idée.', 'Tu m’avais donné une idée.'],
      ['Tu § prêté ton vélo.', 'Tu m’avais prêté ton vélo.'],
    ]},
  ],
  ['ta', 't’a'].map(fromBank),
  [
    {word: 'leur', trick: 'Devant le verbe, essaie « lui »', rows: [
      ['Je § parle.', 'Je lui parle.'],
      ['Nous § offrons un cadeau.', 'Nous lui offrons un cadeau.'],
      ['Elle § écrit.', 'Elle lui écrit.'],
    ]},
    fromBank('leurs'),
  ],
  ['sans', 's’en'].map(fromBank),
  ['dans', 'd’en'].map(fromBank),
  [
    {word: 'quel', trick: 'Nom masculin', rows: [
      ['Tu préfères § sport ?', 'Un sport.'],
      ['Tu prends § autobus ?', 'Un autobus.'],
      ['Tu lis § livre ?', 'Un livre.'],
    ]},
    {word: 'quelle', trick: 'Nom féminin', rows: [
      ['Tu préfères § couleur ?', 'Une couleur.'],
      ['Il est § heure ?', 'Une heure.'],
      ['Tu choisis § chanson ?', 'Une chanson.'],
    ]},
    {word: 'qu’elle', trick: 'Essaie « qu’il »', rows: [
      ['Je crois § arrive.', 'Je crois qu’il arrive.'],
      ['On sait § a gagné.', 'On sait qu’il a gagné.'],
      ['Il faut § parte.', 'Il faut qu’il parte.'],
    ]},
  ],
  [
    {word: 'si', trick: 'Une condition', rows: [
      ['Je viens § tu veux.', 'À condition que tu veuilles.'],
      ['On sort § le soleil revient.', 'À condition que le soleil revienne.'],
      ['Je joue § tu joues.', 'À condition que tu joues.'],
    ]},
    {word: 's’y', trick: 'Avec « je », dis « m’y »', rows: [
      ['Il § rend à pied.', 'Je m’y rends à pied.'],
      ['Elle § habitue.', 'Je m’y habitue.'],
      ['On § amuse bien.', 'Je m’y amuse bien.'],
    ]},
  ],
];

export const familyLabels = families.map(family => family.map(item => item.word).join(' / '));
export const quartetLabels = Object.fromEntries(families.flat().map(({word}) => ['quartet-' + word, 'Association · ' + word]));

export function chooseFamily(previous) {
  const available = familyLabels.filter(label => label !== previous);
  return available[Math.floor(Math.random() * available.length)];
}

export function createQuartet(recent, label) {
  const family = families[familyLabels.indexOf(label)];
  const board = [];
  for (const {word, trick, rows} of family) {
    const skill = 'quartet-' + word;
    const examples = rows.map(([phrase, example], i) => ({
      id: skill + '-' + i, skill, word, phrase, trick, example,
    }));
    const fresh = examples.filter(item => !recent.includes(item.id));
    // Once every phrase has appeared, bring back the least recently seen one.
    const item = fresh.length
      ? fresh[Math.floor(Math.random() * fresh.length)]
      : examples.reduce((oldest, row) => recent.indexOf(row.id) > recent.indexOf(oldest.id) ? row : oldest);
    board.splice(Math.floor(Math.random() * (board.length + 1)), 0, item);
  }
  return board;
}

export function renderQuartet(card, board, label, finish, replay, changeGroup) {
  card.innerHTML = `
    <p class="eyebrow">Homophones à associer</p>
    <h1>Place les mots</h1>
    <p class="task-note">Choisis un mot par phrase. Utilise chaque mot une fois.</p>
    <div class="quartet-rows"></div>
    <p class="quartet-status" role="status"></p>
    <div class="actions">
      <button class="primary" type="button">Valider</button>
      <button class="secondary" type="button" hidden>Autre groupe</button>
    </div>`;
  const words = label.split(' / ');
  card.style.setProperty('--columns', words.length);
  card.classList.toggle('six-words', words.length === 6);
  const status = card.querySelector('.quartet-status');
  const submit = card.querySelector('.primary');
  const choices = new Array(board.length).fill('');
  const rows = board.map(({phrase}, i) => {
    const row = document.createElement('div');
    row.className = 'quartet-row';
    row.innerHTML = `<p id="phrase-${i}"></p><div class="word-options" role="group" aria-labelledby="phrase-${i}"></div>`;
    const [start, end] = phrase.split('§');
    const blank = document.createElement('strong');
    row.querySelector('p').append(start, blank, end);
    const buttons = row.querySelector('.word-options');
    for (const word of words) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = word;
      button.addEventListener('click', () => {
        const previous = choices.indexOf(word);
        if (previous === i) return;
        if (previous >= 0) choices[previous] = choices[i];
        choices[i] = word;
        refresh();
      });
      buttons.append(button);
    }
    card.querySelector('.quartet-rows').append(row);
    return {row, blank, buttons};
  });

  function refresh() {
    rows.forEach(({blank, buttons}, i) => {
      blank.textContent = choices[i] || '____';
      for (const button of buttons.children) {
        button.setAttribute('aria-pressed', String(choices[i] === button.textContent));
      }
    });
    submit.disabled = choices.includes('');
    const count = choices.filter(Boolean).length;
    status.textContent = count + ' sur ' + board.length + ' · ' + (count === board.length ? 'Tu peux encore échanger deux mots.' : 'Touche un mot déjà placé pour le déplacer.');
  }
  refresh();

  submit.addEventListener('click', () => {
    let score = 0;
    rows.forEach(({row, blank, buttons}, i) => {
      const {word, trick, example} = board[i];
      const correct = choices[i] === word;
      if (correct) score++;
      row.classList.add(correct ? 'right' : 'wrong');
      blank.textContent = word;
      const result = document.createElement('span');
      result.textContent = correct ? '✓ Bonne réponse' : '× Tu as choisi ' + choices[i];
      row.prepend(result);
      const tip = document.createElement('div');
      tip.className = 'quartet-tip';
      const test = document.createElement('b');
      test.textContent = trick;
      tip.append(test, ' → ', example);
      buttons.replaceWith(tip);
    });
    card.querySelector('h1').textContent = 'Tes réponses';
    card.querySelector('.task-note').replaceWith(status);
    status.textContent = score + ' sur ' + board.length;
    status.classList.add('score');
    if (score === board.length) {
      status.insertAdjacentHTML('beforeend', '<span class="fireworks" aria-hidden="true"></span>');
    }
    const other = card.querySelector('.secondary');
    other.hidden = false;
    other.addEventListener('click', changeGroup, {once: true});
    submit.textContent = 'Rejouer ce groupe';
    submit.addEventListener('click', replay, {once: true});
    finish(choices);
  }, {once: true});
}
