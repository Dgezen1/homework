export const tenses = {
  present: 'Présent',
  imparfait: 'Imparfait',
  futur: 'Futur simple',
  passe: 'Passé composé',
  conditionnel: 'Conditionnel présent',
};

const infinitives = {
  être: ['suis es est sommes êtes sont', 'étais étais était étions étiez étaient', 'serai seras sera serons serez seront', 'serais serais serait serions seriez seraient', 'été'],
  avoir: ['ai as a avons avez ont', 'avais avais avait avions aviez avaient', 'aurai auras aura aurons aurez auront', 'aurais aurais aurait aurions auriez auraient', 'eu'],
  aller: ['vais vas va allons allez vont', 'allais allais allait allions alliez allaient', 'irai iras ira irons irez iront', 'irais irais irait irions iriez iraient', 'allé', 'être'],
  faire: ['fais fais fait faisons faites font', 'faisais faisais faisait faisions faisiez faisaient', 'ferai feras fera ferons ferez feront', 'ferais ferais ferait ferions feriez feraient', 'fait'],
  prendre: ['prends prends prend prenons prenez prennent', 'prenais prenais prenait prenions preniez prenaient', 'prendrai prendras prendra prendrons prendrez prendront', 'prendrais prendrais prendrait prendrions prendriez prendraient', 'pris'],
  venir: ['viens viens vient venons venez viennent', 'venais venais venait venions veniez venaient', 'viendrai viendras viendra viendrons viendrez viendront', 'viendrais viendrais viendrait viendrions viendriez viendraient', 'venu', 'être'],
  pouvoir: ['peux peux peut pouvons pouvez peuvent', 'pouvais pouvais pouvait pouvions pouviez pouvaient', 'pourrai pourras pourra pourrons pourrez pourront', 'pourrais pourrais pourrait pourrions pourriez pourraient', 'pu'],
  commencer: ['commence commences commence commençons commencez commencent', 'commençais commençais commençait commencions commenciez commençaient', 'commencerai commenceras commencera commencerons commencerez commenceront', 'commencerais commencerais commencerait commencerions commenceriez commenceraient', 'commencé'],
  manger: ['mange manges mange mangeons mangez mangent', 'mangeais mangeais mangeait mangions mangiez mangeaient', 'mangerai mangeras mangera mangerons mangerez mangeront', 'mangerais mangerais mangerait mangerions mangeriez mangeraient', 'mangé'],
  parler: ['parle parles parle parlons parlez parlent', 'parlais parlais parlait parlions parliez parlaient', 'parlerai parleras parlera parlerons parlerez parleront', 'parlerais parlerais parlerait parlerions parleriez parleraient', 'parlé'],
  jouer: ['joue joues joue jouons jouez jouent', 'jouais jouais jouait jouions jouiez jouaient', 'jouerai joueras jouera jouerons jouerez joueront', 'jouerais jouerais jouerait jouerions joueriez joueraient', 'joué'],
};

const personLabels = ['je', 'tu', 'elle', 'nous', 'vous', 'ils'];
const simpleIndex = {present: 0, imparfait: 1, futur: 2, conditionnel: 3};
const personNames = ['1re personne du singulier', '2e personne du singulier', '3e personne du singulier', '1re personne du pluriel', '2e personne du pluriel', '3e personne du pluriel'];
const endingPatterns = {
  imparfait: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'],
  futur: ['ai', 'as', 'a', 'ons', 'ez', 'ont'],
  conditionnel: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'],
};

function forms(verb, tense, person, feminine = person === 2) {
  const entry = infinitives[verb];
  if (tense !== 'passe') return entry[simpleIndex[tense]].split(' ')[person];
  const auxiliary = entry[5] ?? 'avoir';
  const ending = auxiliary === 'être' ? (feminine ? 'e' : '') + (person >= 3 ? 's' : '') : '';
  return forms(auxiliary, 'present', person) + ' ' + entry[4] + ending;
}

function formReason(verb, tense, person, pronoun, answer) {
  if (tense === 'passe') {
    const [aux, participle] = answer.split(' ');
    const auxiliary = infinitives[verb][5] ?? 'avoir';
    const agreement = auxiliary === 'être' ? ' Avec être, le participe s’accorde avec le sujet.' : '';
    return {
      chain: [pronoun, aux, participle],
      rule: 'Au passé composé, on met ' + auxiliary + ' au présent (' + aux + '), puis le participe passé de ' + verb + ' (' + participle + ').' + agreement,
    };
  }

  let detail = '';
  const ending = endingPatterns[tense]?.[person];
  if (ending) {
    const stem = answer.slice(0, -ending.length);
    detail = ' On assemble le radical ' + stem + '- et la terminaison -' + ending + '.';
  } else if (verb.endsWith('er') && verb !== 'aller') {
    const presentEnd = ['e', 'es', 'e', 'ons', 'ez', 'ent'][person];
    detail = ' Cette forme se termine par -' + presentEnd + '.';
  } else if (verb === 'faire' && person === 4) {
    detail = ' « Vous faites » est une forme irrégulière à retenir.';
  }
  if (verb === 'manger' && /mange[oa]/.test(answer)) detail += ' Le e garde le son doux du g devant o ou a.';
  if (verb === 'commencer' && answer.includes('ç')) detail += ' La cédille garde le son doux du c devant o ou a.';
  return {
    chain: [pronoun, tenses[tense].toLowerCase(), answer],
    rule: 'Le sujet est à la ' + personNames[person] + '. Au ' + tenses[tense].toLowerCase() + ', le verbe ' + verb + ' donne « ' + answer + ' ».' + detail,
  };
}

const standalone = Object.keys(infinitives).flatMap(verb =>
  Object.keys(tenses).flatMap(tense => personLabels.flatMap((pronoun, person) => {
    const usesEtre = tense === 'passe' && infinitives[verb][5] === 'être';
    if (usesEtre && person !== 2 && person !== 5) return [];
    const answer = forms(verb, tense, person);
    return [{
      id: ['form', verb, tense, person].join('-'), skill: 'verb-' + tense, format: 'form', tense,
      title: 'Conjugue le verbe',
      prompt: verb + ' · ' + tenses[tense].toLowerCase() + ' · ' + pronoun,
      note: 'Écris seulement la forme du verbe.',
      answer, sentence: '{' + answer + '}',
      ...formReason(verb, tense, person, pronoun, answer),
    }];
  })),
);

const contexts = [
  ['faire', 'present', 4, 'Chaque jeudi, vous § le trajet à vélo.'],
  ['commencer', 'present', 3, 'Nous § à répéter la scène.'],
  ['manger', 'present', 3, 'Nous § toujours dehors quand il fait beau.'],
  ['être', 'imparfait', 5, 'Avant les rénovations, les couloirs § très sombres.'],
  ['manger', 'imparfait', 2, 'À cette époque, elle § toujours avant midi.'],
  ['commencer', 'imparfait', 2, 'L’an dernier, elle § ses entraînements à huit heures.'],
  ['faire', 'imparfait', 3, 'L’hiver dernier, nous § du patin chaque semaine.'],
  ['avoir', 'futur', 1, 'Demain, tu § tout le matériel nécessaire.'],
  ['aller', 'futur', 4, 'Samedi, vous § au centre sportif.'],
  ['commencer', 'futur', 1, 'Tu § le parcours après la pause.'],
  ['pouvoir', 'futur', 3, 'Après les travaux, nous § enfin utiliser la salle.'],
  ['prendre', 'passe', 3, 'Ce matin, nous § le premier autobus.', 'Nous prenons le premier autobus.'],
  ['venir', 'passe', 2, 'Hier, elle § à vélo.', 'Elle vient en vélo.'],
  ['aller', 'passe', 5, 'Samedi dernier, ils § au marché.', 'Ils vont au marché.'],
  ['avoir', 'passe', 5, 'Les équipes § du temps pour se préparer.'],
  ['jouer', 'passe', 4, 'Hier soir, vous § pendant plus d’une heure.'],
  ['être', 'passe', 3, 'Nous § en avance pour le rendez-vous.'],
  ['venir', 'conditionnel', 0, 'Si je pouvais, je § avec toi.', '', 'viendrai'],
  ['faire', 'conditionnel', 3, 'Avec plus de temps, nous § un deuxième essai.'],
  ['prendre', 'conditionnel', 1, 'Si le bus passait ici, tu le § tous les jours.'],
  ['pouvoir', 'conditionnel', 5, 'Avec un meilleur éclairage, ils § lire dehors.'],
  ['parler', 'conditionnel', 2, 'Si elle connaissait la réponse, elle § en premier.'],
  ['être', 'futur', 0, 'Demain matin, je § déjà sur la route.', '', 'serais'],
  ['manger', 'present', 3, 'Nous § avant de partir.', '', 'mangons'],
  ['commencer', 'futur', 1, 'Cet été, tu § un nouveau projet.', '', 'commençeras'],
];

const contextual = contexts.map(([verb, tense, person, phrase, source, error], index) => {
  const answer = forms(verb, tense, person, person === 2 || phrase.includes('Les équipes'));
  const skill = 'verb-' + tense;
  const sentence = phrase.replace('§', '{' + answer + '}');
  const pronoun = phrase.includes('Les équipes') ? 'elles' : personLabels[person];
  const reason = formReason(verb, tense, person, pronoun, answer);
  const base = {id: 'context-' + index, skill, tense, answer, sentence, ...reason};
  if (source) return {
    ...base, format: 'rewrite', title: 'Change le temps du verbe',
    prompt: source, note: 'Écris cette phrase au ' + tenses[tense].toLowerCase() + '.',
    answer: source.replace(/^(Nous prenons|Elle vient|Ils vont)/, start => start.split(' ')[0] + ' ' + answer),
    sentence: source.replace(/^(Nous prenons|Elle vient|Ils vont)/, start => start.split(' ')[0] + ' {' + answer + '}'),
  };
  if (error) {
    let rule = reason.rule;
    if (error === 'viendrai') rule = '« Si je pouvais » décrit une condition à l’imparfait. Le résultat imaginé se met au conditionnel présent. Avec je, viendrais se termine par -ais.';
    if (error === 'serais') rule = 'Ici, « demain matin » annonce un fait à venir. On met être au futur simple. Avec je, serai se termine par -ai.';
    if (error === 'commençeras') rule = '« Cet été » annonce un fait à venir. Avec tu, commencer donne commenceras au futur simple. Dans commenceras, le deuxième c est devant e et a déjà un son doux.';
    return {
      ...base, rule, format: 'fix', title: 'Corrige le verbe',
      prompt: phrase.replace('§', error), note: 'Écris seulement le verbe corrigé.',
    };
  }
  return {
    ...base, format: 'fill', title: 'Complète la phrase',
    prompt: phrase, note: verb + ' · ' + tenses[tense].toLowerCase(),
  };
});

const adjectiveRows = [
  ['des affiches', 'affiches', 'coloré', 'colorées', 'féminin pluriel'],
  ['des ballons', 'ballons', 'coloré', 'colorés', 'masculin pluriel'],
  ['une grotte', 'grotte', 'profond', 'profonde', 'féminin singulier'],
  ['des énigmes', 'énigmes', 'amusant', 'amusantes', 'féminin pluriel'],
  ['des sentiers', 'sentiers', 'étroit', 'étroits', 'masculin pluriel'],
  ['une lampe', 'lampe', 'éteint', 'éteinte', 'féminin singulier'],
  ['des sacs', 'sacs', 'lourd', 'lourds', 'masculin pluriel'],
  ['des lumières', 'lumières', 'vif', 'vives', 'féminin pluriel'],
  ['des fauteuils', 'fauteuils', 'neuf', 'neufs', 'masculin pluriel'],
  ['des équipes', 'équipes', 'prêt', 'prêtes', 'féminin pluriel'],
  ['un corridor', 'corridor', 'silencieuse', 'silencieux', 'masculin singulier'],
  ['des feuilles', 'feuilles', 'multicolore', 'multicolores', 'féminin pluriel'],
];

const adjectives = adjectiveRows.map(([group, noun, base, answer, agreement], index) => ({
  id: 'adj-' + index, skill: 'adjective', format: 'fill', title: 'Accorde l’adjectif',
  prompt: group + ' §', note: 'Adjectif à accorder : ' + base,
  answer, sentence: group + ' {' + answer + '}',
  chain: [noun, agreement, answer],
  rule: 'L’adjectif décrit « ' + noun + ' ». Il prend le genre et le nombre de ce nom, qui est au ' + agreement + '.',
}));

const subjectRows = [
  ['Hier, les lumières du village § dans la nuit.', 'les lumières du village', 'lumières', 'elles', 'briller', 'imparfait', 'brillaient', 'brillait'],
  ['Les vélos de ma sœur § devant le garage.', 'les vélos de ma sœur', 'vélos', 'ils', 'être', 'present', 'sont'],
  ['La boîte de crayons § sur la table.', 'la boîte de crayons', 'boîte', 'elle', 'rester', 'present', 'reste', 'restent'],
  ['Regarde les oiseaux qui § au loin.', 'qui', 'oiseaux', 'ils', 'voler', 'present', 'volent', 'vole'],
  ['On enlève les feuilles qui § le chemin.', 'qui', 'feuilles', 'elles', 'couvrir', 'present', 'couvrent', 'couvre'],
  ['L’équipe des bleus § demain matin.', 'l’équipe des bleus', 'équipe', 'elle', 'arriver', 'futur', 'arrivera'],
  ['Les fenêtres du gymnase § ouvertes hier soir.', 'les fenêtres du gymnase', 'fenêtres', 'elles', 'rester', 'passe', 'sont restées', 'est resté'],
  ['Pendant la tempête, le toit des cabanes § sous le vent.', 'le toit des cabanes', 'toit', 'il', 'trembler', 'imparfait', 'tremblait'],
  ['Ce sont les trains qui § à cette gare.', 'qui', 'trains', 'ils', 's’arrêter', 'present', 's’arrêtent'],
  ['Les joueuses de cette équipe § tôt demain.', 'les joueuses de cette équipe', 'joueuses', 'elles', 'partir', 'futur', 'partiront'],
];

const subjects = subjectRows.map(([phrase, subject, noun, pronoun, verb, tense, answer, error], index) => ({
  id: 'subject-' + index, skill: 'subject', format: error ? 'fix' : 'fill',
  title: error ? 'Corrige le verbe' : 'Accorde le verbe',
  prompt: error ? phrase.replace('§', error) : phrase,
  note: error ? 'Écris seulement la forme corrigée · ' + tenses[tense].toLowerCase() : verb + ' · ' + tenses[tense].toLowerCase(),
  answer, sentence: phrase.replace('§', '{' + answer + '}'),
  chain: [subject === 'qui' ? noun + ' (…) qui' : subject, pronoun, answer],
  rule: (subject === 'qui'
    ? 'Le sujet « qui » reprend « ' + noun + ' ». Pour vérifier l’accord, on peut remplacer « ' + noun + ' » par « ' + pronoun + ' ».'
    : 'Le nom principal du sujet est « ' + noun + ' ». On peut remplacer « ' + subject + ' » par « ' + pronoun + ' ».')
    + ' Au ' + tenses[tense].toLowerCase() + ', on écrit « ' + answer + ' ».'
    + (answer === 'sont restées' ? ' Avec être, le participe passé s’accorde aussi avec « fenêtres », au féminin pluriel.' : ''),
}));

const endingRows = [
  ['Il faut § les cartes avant le départ.', 'préparer', 'Il faut prendre les cartes.', 'Après « il faut », le verbe prendre est à l’infinitif. Préparer prend donc la terminaison -er.'],
  ['Elle a § les cartes avant le départ.', 'préparé', 'Elle a pris les cartes.', 'Après l’auxiliaire a, on utilise le participe passé. Préparé se termine par -é.'],
  ['Je vais § des photos au parc.', 'filmer', 'Je vais prendre des photos.', 'Après « je vais », le deuxième verbe reste à l’infinitif. Filmer se termine par -er.'],
  ['Ils ont § une scène au parc.', 'filmé', 'Ils ont pris des photos.', 'Ont est l’auxiliaire avoir. Il est suivi d’un participe passé. Filmé se termine par -é.'],
  ['On peut § cette réponse ensemble.', 'vérifier', 'On peut lire cette réponse.', 'Le verbe qui suit « on peut » est à l’infinitif. Vérifier se termine par -er.'],
  ['Nous avons § cette réponse ensemble.', 'vérifié', 'Nous avons lu cette réponse.', 'Avons est l’auxiliaire avoir. Vérifié est le participe passé de vérifier et se termine par -é.'],
  ['Avant de § la porte, éteins la lampe.', 'fermer', 'Avant de prendre la clé, éteins la lampe.', 'Après « avant de », le verbe est à l’infinitif. Fermer se termine par -er.'],
  ['Tu aurais § un autre jeu.', 'préféré', 'Tu aurais pris un autre jeu.', 'Aurais est l’auxiliaire avoir au conditionnel. On le fait suivre du participe passé « préféré ».'],
  ['Il voulait § la partie demain.', 'terminer', 'Il voulait finir la partie demain.', 'Après « il voulait », le deuxième verbe reste à l’infinitif. Terminer se termine par -er.'],
  ['Le groupe a § la partie hier.', 'terminé', 'Le groupe a fini la partie hier.', 'A est l’auxiliaire avoir. On le fait suivre du participe passé « terminé ».'],
  ['Nous pouvons § la partie ici.', 'commencer', 'Nous pouvons faire la partie ici.', 'Le verbe qui suit « nous pouvons » est à l’infinitif. Commencer se termine par -er.'],
];

const endings = endingRows.map(([phrase, answer, replacement, rule], index) => ({
  id: 'ending-' + index, skill: 'ending', format: 'fill', title: 'Choisis entre -er et -é',
  prompt: phrase,
  note: (answer.endsWith('er') ? answer : answer.slice(0, -1) + 'er') + ' ou ' + (answer.endsWith('é') ? answer : answer.slice(0, -2) + 'é') + ' ?',
  answer, sentence: phrase.replace('§', '{' + answer + '}'),
  chain: [replacement, answer],
  rule,
}));

export const questions = [...standalone, ...contextual, ...adjectives, ...subjects, ...endings];

export const skillLabels = {
  ...Object.fromEntries(Object.entries(tenses).map(([id, label]) => ['verb-' + id, label])),
  adjective: 'Accord de l’adjectif',
  subject: 'Accord du verbe avec son sujet',
  ending: 'Infinitif ou participe passé',
};
