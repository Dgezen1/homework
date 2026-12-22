// Each example pairs a sentence with a short substitution for the correction.
const groups = [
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

export const quartetLabels = Object.fromEntries(groups.map(({word}) => ['quartet-' + word, 'Quatuor · ' + word]));

export function createQuartet(recent) {
  const board = [];
  for (const {word, trick, rows} of groups) {
    const skill = 'quartet-' + word;
    const examples = rows.map(([phrase, example], i) => ({
      id: skill + '-' + i, skill, word, phrase, trick, example,
    }));
    const fresh = examples.filter(item => !recent.includes(item.id));
    const pool = fresh.length ? fresh : examples;
    const item = pool[Math.floor(Math.random() * pool.length)];
    board.splice(Math.floor(Math.random() * (board.length + 1)), 0, item);
  }
  return board;
}

export function renderQuartet(card, board, finish, replay) {
  card.innerHTML = `
    <p class="eyebrow">Quatuor d’homophones</p>
    <h1>Place les quatre mots</h1>
    <p class="task-note">Choisis un mot par phrase. Utilise chaque mot une fois.</p>
    <div class="quartet-rows"></div>
    <p class="quartet-status" role="status"></p>
    <button class="primary" type="button">Valider</button>`;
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
    for (const {word} of groups) {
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
    status.textContent = count + ' sur 4 · ' + (count === 4 ? 'Tu peux encore échanger deux mots.' : 'Touche un mot déjà placé pour le déplacer.');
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
    status.textContent = score + ' sur 4';
    status.classList.add('score');
    if (score === board.length) {
      status.insertAdjacentHTML('beforeend', '<span class="fireworks" aria-hidden="true"></span>');
    }
    submit.textContent = 'Rejouer';
    submit.addEventListener('click', replay, {once: true});
    finish(choices);
  }, {once: true});
}
