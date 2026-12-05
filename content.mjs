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
  tip: {
    method: 'Remplace le verbe par mordre ou mordu. Si mordre convient, écris -er. Si mordu convient, écris -é. Le sens peut être drôle : écoute surtout la construction de la phrase.',
    example: phrase.replace('§', answer.endsWith('er') ? 'mordre' : 'mordu'),
    conclusion: 'Ici, on dirait « ' + (answer.endsWith('er') ? 'mordre' : 'mordu') + ' ». On écrit donc « ' + answer + ' », avec ' + (answer.endsWith('er') ? '-er (infinitif).' : '-é (participe passé).'),
    examples: [
      ['Il va manger.', 'Il va mordre.', true, 'Mordre est à l’infinitif : manger se termine par -er.'],
      ['Il a mangé.', 'Il a mordu.', true, 'Mordu est un participe passé : mangé se termine par -é.'],
      ['Il va manger.', 'Il va mordu.', false, 'Après il va, il faut mordre, donc l’infinitif manger en -er.'],
    ],
  },
}));

// Each row includes the replacement test applied to this exact context.
// Meaning cues are explicit when both spellings could otherwise fit the sentence.
const homophoneGroups = [
  {
    id: 'a', label: 'a / à',
    method: 'Demande-toi si c’est le verbe avoir : remplace le mot par avait. Si la phrase se dit, écris a sans accent. Si elle ne se dit pas, écris à.',
    rule: 'A est le verbe avoir au présent. À est une préposition : elle introduit par exemple un lieu ou une heure.',
    examples: [
      ['Il a fait son devoir.', 'Il avait fait son devoir.', true, 'C’est le verbe avoir : on écrit a sans accent.'],
      ['Une canne à pêche.', 'Une canne avait pêche.', false, 'Ce n’est pas le verbe avoir : on écrit à avec un accent.'],
    ],
    rows: [
      ['Léa § un nouveau vélo.', 'a', 'Léa avait un nouveau vélo.', 'Avait fonctionne : on écrit a, le verbe avoir.'],
      ['Nous allons § la piscine.', 'à', 'Nous allons avait la piscine.', 'Avait ne fonctionne pas : on écrit à pour introduire le lieu.'],
      ['Mon frère § terminé son devoir.', 'a', 'Mon frère avait terminé son devoir.', 'Avait fonctionne aussi devant un participe passé : on écrit a.'],
      ['Le cours commence § huit heures.', 'à', 'Le cours commence avait huit heures.', 'Avait ne fonctionne pas : on écrit à pour introduire l’heure.'],
      ['Il § fait son devoir.', 'a', 'Il avait fait son devoir.', 'On peut dire il avait fait : c’est le verbe avoir, donc a sans accent.'],
      ['Voici une canne § pêche.', 'à', 'Voici une canne avait pêche.', 'On ne peut pas dire une canne avait pêche : on écrit canne à pêche.'],
    ],
  },
  {
    id: 'et', label: 'et / est',
    method: 'Essaie était à la place de est. Si cela fonctionne, écris est. Pour relier deux éléments, essaie et puis : cela aide à reconnaître et.',
    rule: 'Est est le verbe être au présent. Et relie des mots ou des groupes de mots.',
    examples: [
      ['Il est content.', 'Il était content.', true, 'C’est le verbe être : on écrit est.'],
      ['J’achète du pain et du beurre.', 'J’achète du pain était du beurre.', false, 'Était ne fonctionne pas. On peut dire j’achète du pain et puis du beurre : on écrit et.'],
    ],
    rows: [
      ['Le chemin § glissant.', 'est', 'Le chemin était glissant.', 'Était fonctionne : on écrit est, le verbe être.'],
      ['J’apporte un cahier § un crayon.', 'et', 'J’apporte un cahier et puis un crayon.', 'J’apporte un cahier était un crayon ne se dit pas. Et puis fonctionne : on écrit et pour relier les deux objets.'],
      ['Ma sœur § au gymnase.', 'est', 'Ma sœur était au gymnase.', 'Était fonctionne : on écrit est.'],
      ['Nous prenons une règle § une gomme.', 'et', 'Nous prenons une règle et puis une gomme.', 'On relie deux objets : on écrit et. Était ne convient pas à cette place.'],
    ],
  },
  {
    id: 'on', label: 'on / ont',
    method: 'Remplace ont par avaient. Si cela fonctionne, écris ont. Sinon, essaie il à la place de on.',
    rule: 'Ont est le verbe avoir avec ils ou elles. On est un pronom sujet : son verbe se conjugue comme avec il.',
    examples: [
      ['Ils ont faim.', 'Ils avaient faim.', true, 'Avaient fonctionne : ont est le verbe avoir.'],
      ['On joue dehors.', 'Avaient joue dehors.', false, 'On peut plutôt dire il joue dehors : on est le sujet.'],
    ],
    rows: [
      ['Les élèves § leurs billets.', 'ont', 'Les élèves avaient leurs billets.', 'Avaient fonctionne : on écrit ont.'],
      ['Demain, § visitera le musée.', 'on', 'Demain, il visitera le musée.', 'Il fonctionne comme sujet; avaient ne convient pas : on écrit on.'],
      ['Mes voisins § adopté un chat.', 'ont', 'Mes voisins avaient adopté un chat.', 'Avaient fonctionne devant adopté : on écrit ont.'],
      ['Après le repas, § range la cuisine.', 'on', 'Après le repas, il range la cuisine.', 'Il peut remplacer le sujet on : on écrit on sans t.'],
    ],
  },
  {
    id: 'son', label: 'son / sont',
    method: 'Remplace sont par étaient. Si cela fonctionne, écris sont. Pour une chose qui appartient à quelqu’un, essaie mon à la place de son.',
    rule: 'Sont est le verbe être avec ils ou elles. Son est un déterminant possessif placé devant un nom, parfois avec un adjectif.',
    examples: [
      ['Ils sont prêts.', 'Ils étaient prêts.', true, 'Étaient fonctionne : on écrit sont, le verbe être.'],
      ['Il prend son sac.', 'Il prend étaient sac.', false, 'On peut plutôt dire il prend mon sac : on écrit son devant le nom.'],
    ],
    rows: [
      ['Les fenêtres § ouvertes.', 'sont', 'Les fenêtres étaient ouvertes.', 'Étaient fonctionne : on écrit sont.'],
      ['Malik cherche § sac.', 'son', 'Malik cherche mon sac.', 'Mon peut occuper la même place devant sac; étaient ne fonctionne pas : on écrit son.'],
      ['Les joueuses § arrivées tôt.', 'sont', 'Les joueuses étaient arrivées tôt.', 'Étaient fonctionne : on écrit sont, même devant un participe passé.'],
      ['Elle enfile § manteau.', 'son', 'Elle enfile mon manteau.', 'Mon peut remplacer le déterminant devant manteau : on écrit son.'],
    ],
  },
  {
    id: 'ce', label: 'ce / se',
    method: 'Devant un nom masculin singulier, essaie un à la place de ce. Devant un verbe pronominal, change le sujet pour je : se devient me ou m’.',
    rule: 'Ce sert à désigner. Se fait partie d’un verbe pronominal, comme se laver ou se souvenir.',
    examples: [
      ['Ce chien aboie.', 'Un chien aboie.', true, 'Un remplace ce devant le nom chien : on écrit ce.'],
      ['Il se lave.', 'Je me lave.', true, 'Quand il devient je, se devient me : on écrit se avec le verbe se laver.'],
    ],
    rows: [
      ['Je reconnais § garçon.', 'ce', 'Je reconnais un garçon.', 'Un fonctionne devant le nom garçon : on écrit ce pour désigner ce garçon.'],
      ['Il § prépare pour le match.', 'se', 'Je me prépare pour le match.', 'Avec je, on dit me prépare : avec il, on écrit se prépare.'],
      ['Nous suivons § sentier.', 'ce', 'Nous suivons un sentier.', 'Un fonctionne devant le nom sentier : on écrit ce.'],
      ['Elle § souvient de la réponse.', 'se', 'Je me souviens de la réponse.', 'Avec je, on dit me souviens : avec elle, on écrit se souvient.'],
    ],
  },
  {
    id: 'ces', label: 'ces / ses',
    method: 'Demande-toi : est-ce que je montre, ou est-ce que je dis à qui cela appartient ? Ces correspond à ce, cet ou cette au singulier. Ses correspond à son ou sa.',
    rule: 'Ces est un déterminant démonstratif : il sert à montrer. Ses est un déterminant possessif : il indique une possession. Le contexte permet de choisir.',
    examples: [
      ['Regarde ces fleurs !', 'Regarde cette fleur !', true, 'Pour montrer une fleur, on dit cette fleur; pour en montrer plusieurs, ces fleurs.'],
      ['Léa met ses bottes (à elle).', 'Léa met sa botte (à elle).', true, 'Pour parler de ce qui appartient à Léa : sa botte au singulier, ses bottes au pluriel. Le choix dépend du sens voulu.'],
    ],
    rows: [
      ['Regarde § oiseaux près de la fenêtre !', 'ces', 'Regarde cet oiseau près de la fenêtre !', 'Pour montrer, on dirait cet oiseau au singulier : on écrit ces oiseaux au pluriel.', 'Tu montres les oiseaux sans indiquer à qui ils appartiennent.'],
      ['Léa range § cahiers dans son sac.', 'ses', 'Léa range son cahier dans son sac.', 'Les cahiers appartiennent à Léa : son cahier devient ses cahiers.', 'Exprime que les cahiers appartiennent à Léa.'],
      ['Admire § montagnes au loin !', 'ces', 'Admire cette montagne au loin !', 'Pour montrer, cette montagne devient ces montagnes.', 'Tu désignes les montagnes sans exprimer une possession.'],
      ['Hugo remet § chaussures avant de partir.', 'ses', 'Hugo remet sa chaussure avant de partir.', 'Les chaussures appartiennent à Hugo : sa chaussure devient ses chaussures.', 'Exprime que les chaussures appartiennent à Hugo.'],
    ],
  },
  {
    id: 'ou', label: 'ou / où',
    method: 'Remplace ou par ou bien. Si cela fonctionne, écris ou sans accent. Où avec un accent sert notamment à parler d’un lieu ou d’un moment.',
    rule: 'Ou exprime un choix. Où indique un lieu ou un moment.',
    examples: [
      ['Du thé ou du lait ?', 'Du thé ou bien du lait ?', true, 'C’est un choix : ou sans accent.'],
      ['Où habites-tu ?', 'Ou bien habites-tu ?', false, 'On demande un lieu, pas un choix : où avec un accent.'],
    ],
    rows: [
      ['Veux-tu une pomme § une poire ?', 'ou', 'Veux-tu une pomme ou bien une poire ?', 'Ou bien fonctionne : c’est un choix, donc on écrit ou.'],
      ['Voici le parc § nous jouons.', 'où', 'Voici le parc ou bien nous jouons.', 'Ou bien ne fonctionne pas; on indique un lieu : on écrit où.'],
      ['Tu peux lire § dessiner.', 'ou', 'Tu peux lire ou bien dessiner.', 'Ou bien fonctionne : on écrit ou sans accent.'],
      ['Je me souviens du jour § nous avons gagné.', 'où', 'Je me souviens du jour ou bien nous avons gagné.', 'Ou bien ne fonctionne pas; on indique un moment : on écrit où.'],
    ],
  },
  {
    id: 'sa', label: 'ça / sa',
    method: 'Remplace ça par cela. Si cela fonctionne, écris ça. Devant un nom féminin, essaie ma à la place de sa.',
    rule: 'Ça est un pronom qui signifie cela. Sa est un déterminant possessif devant un nom féminin singulier.',
    examples: [
      ['Ça fait du bien.', 'Cela fait du bien.', true, 'Cela fonctionne : on écrit ça.'],
      ['Il prend sa veste.', 'Il prend cela veste.', false, 'On peut plutôt dire il prend ma veste : on écrit sa devant le nom.'],
    ],
    rows: [
      ['Tout § me fait sourire.', 'ça', 'Tout cela me fait sourire.', 'Cela fonctionne : on écrit ça avec une cédille.'],
      ['Nora ferme § trousse.', 'sa', 'Nora ferme ma trousse.', 'Ma peut occuper la même place devant trousse; cela ne convient pas : on écrit sa.'],
      ['Je trouve § amusant.', 'ça', 'Je trouve cela amusant.', 'Cela fonctionne : on écrit ça.'],
      ['Il retrouve § sœur à la sortie.', 'sa', 'Il retrouve ma sœur à la sortie.', 'Ma fonctionne devant le nom sœur : on écrit sa.'],
    ],
  },
  {
    id: 'c-est', label: 'c’est / s’est',
    method: 'Essaie cela est à la place de c’est. Pour s’est, change le sujet pour je : il s’est levé devient je me suis levé.',
    rule: 'C’est sert à présenter ou à commenter quelque chose. S’est fait partie d’un verbe pronominal au passé composé, avec un sujet comme il ou elle.',
    examples: [
      ['C’est facile.', 'Cela est facile.', true, 'Cela est fonctionne : on écrit c’est.'],
      ['Il s’est lavé.', 'Il cela est lavé.', false, 'On dit plutôt je me suis lavé en changeant le sujet. C’est le verbe se laver : on écrit s’est.'],
    ],
    rows: [
      ['§ une excellente idée !', 'c’est', 'Cela est une excellente idée !', 'Cela est fonctionne : on écrit c’est.'],
      ['Il § levé tôt ce matin.', 's’est', 'Je me suis levé tôt ce matin.', 'Avec je, s’est levé devient me suis levé : on écrit s’est.'],
      ['§ la fin du match.', 'c’est', 'Cela est la fin du match.', 'Cela est fonctionne : on écrit c’est pour présenter la fin du match.'],
      ['Elle § cachée derrière un arbre.', 's’est', 'Je me suis cachée derrière un arbre.', 'Le verbe est se cacher : avec je, on dit me suis cachée. Avec elle, on écrit s’est cachée.'],
      ['§ facile avec de la pratique.', 'c’est', 'Cela est facile avec de la pratique.', 'On peut dire cela est facile : on écrit c’est.'],
      ['Il § lavé avant le repas.', 's’est', 'Je me suis lavé avant le repas.', 'Il cela est lavé ne se dit pas. Avec je, on dit je me suis lavé : on écrit s’est.'],
    ],
  },
  {
    id: 'ma', label: 'ma / m’a',
    method: 'Essaie m’avait. Si la phrase se dit, c’est le verbe avoir : écris m’a. Devant une chose qui m’appartient, essaie ta à la place de ma.',
    rule: 'M’a contient le pronom me et le verbe avoir. Ma accompagne un nom féminin singulier pour exprimer la possession.',
    examples: [
      ['Elle m’a aidé.', 'Elle m’avait aidé.', true, 'On reconnaît le verbe avoir : m’a avec une apostrophe.'],
      ['Je prends ma trousse.', 'Je prends m’avait trousse.', false, 'On peut dire je prends ta trousse : ma est devant un nom.'],
    ],
    rows: [
      ['Il § prêté un livre.', 'm’a', 'Il m’avait prêté un livre.', 'M’avait fonctionne : on écrit m’a avec une apostrophe.'],
      ['Je ferme § trousse.', 'ma', 'Je ferme ta trousse.', 'Ta peut remplacer ma devant trousse. Je ferme m’avait trousse ne se dit pas : on écrit ma.'],
      ['Elle § montré le chemin.', 'm’a', 'Elle m’avait montré le chemin.', 'M’avait fonctionne : on écrit m’a.'],
      ['Je cherche § clé.', 'ma', 'Je cherche ta clé.', 'Ta fonctionne devant clé, mais m’avait ne convient pas : on écrit ma.'],
    ],
  },
  {
    id: 'ta', label: 'ta / t’a',
    method: 'Essaie t’avait. Si la phrase se dit, écris t’a : il y a le verbe avoir. Devant une chose qui t’appartient, essaie ma à la place de ta.',
    rule: 'T’a contient le pronom te et le verbe avoir. Ta accompagne un nom féminin singulier pour exprimer la possession.',
    examples: [
      ['Il t’a répondu.', 'Il t’avait répondu.', true, 'T’avait fonctionne : on écrit t’a.'],
      ['Tu prends ta veste.', 'Tu prends t’avait veste.', false, 'On peut dire tu prends ma veste : on écrit ta devant le nom.'],
    ],
    rows: [
      ['Nora § appelé hier.', 't’a', 'Nora t’avait appelé hier.', 'T’avait fonctionne : on écrit t’a.'],
      ['Range § chambre avant de sortir.', 'ta', 'Range ma chambre avant de sortir.', 'Ma fonctionne devant chambre; t’avait ne convient pas : on écrit ta.'],
      ['Ton ami § donné un conseil.', 't’a', 'Ton ami t’avait donné un conseil.', 'T’avait fonctionne : c’est le verbe avoir, donc t’a.'],
      ['As-tu retrouvé § casquette ?', 'ta', 'As-tu retrouvé ma casquette ?', 'Ma fonctionne devant casquette, mais t’avait ne convient pas : on écrit ta.'],
    ],
  },
  {
    id: 'la', label: 'la / là / l’a / l’as',
    method: 'Pour un lieu, essaie ici : là prend un accent. Devant un nom féminin, la peut devenir une. Pour le verbe avoir, essaie l’avait avec il ou elle (l’a), ou l’avais avec tu (l’as). La peut aussi remplacer une chose : je la vois → je le vois pour un nom masculin.',
    rule: 'Là indique notamment un lieu. La est un déterminant ou un pronom. L’a et l’as contiennent le pronom le ou la et le verbe avoir : il l’a, tu l’as.',
    examples: [
      ['Je ferme la porte.', 'Je ferme une porte.', true, 'Une fonctionne devant porte : la sans accent et sans apostrophe.'],
      ['Pose ton sac là.', 'Pose ton sac ici.', true, 'Ici indique aussi un lieu : là avec un accent.'],
      ['Elle l’a trouvé.', 'Elle l’avait trouvé.', true, 'Avec elle, l’avait permet de reconnaître l’a.'],
      ['Tu l’as trouvé.', 'Tu l’avais trouvé.', true, 'Avec tu, on écrit as avec un s : l’as.'],
    ],
    rows: [
      ['Ferme § porte, s’il te plaît.', 'la', 'Ferme une porte, s’il te plaît.', 'Une fonctionne devant porte : on écrit la sans accent.'],
      ['Attends-moi §, près du banc.', 'là', 'Attends-moi ici, près du banc.', 'Ici fonctionne pour indiquer le lieu : on écrit là avec un accent.'],
      ['Ce livre, elle § déjà lu.', 'l’a', 'Ce livre, elle l’avait déjà lu.', 'L’avait fonctionne et le sujet est elle : on écrit l’a.'],
      ['Ce film, tu § déjà vu.', 'l’as', 'Ce film, tu l’avais déjà vu.', 'L’avais fonctionne et le sujet est tu : on écrit l’as avec un s.'],
      ['Ta sœur arrive : je § vois.', 'la', 'Ton frère arrive : je le vois.', 'La remplace ta sœur, comme le remplace ton frère. Il n’y a pas le verbe avoir : on écrit la.'],
      ['Reste § pendant que je cherche.', 'là', 'Reste ici pendant que je cherche.', 'On peut remplacer le lieu par ici : on écrit là.'],
      ['Mon crayon, il § retrouvé.', 'l’a', 'Mon crayon, il l’avait retrouvé.', 'Avec il, l’avait fonctionne : on écrit l’a.'],
      ['Cette chanson, tu § entendue hier.', 'l’as', 'Cette chanson, tu l’avais entendue hier.', 'Avec tu, l’avais fonctionne : on écrit l’as.'],
    ],
  },
  {
    id: 'mes', label: 'mes / mais / met / mets',
    method: 'Pour mes affaires, essaie tes. Pour opposer deux idées, essaie cependant à la place de mais. Pour mettre, change le temps : je mets → je mettais; il met → il mettait.',
    rule: 'Mes indique la possession devant un nom pluriel. Mais relie deux idées en exprimant une opposition. Met et mets sont des formes du verbe mettre au présent : je mets, tu mets, il ou elle met.',
    examples: [
      ['Je range mes livres.', 'Je range tes livres.', true, 'Tes fonctionne devant livres : mes est un déterminant possessif.'],
      ['Il pleut, mais je sors.', 'Il pleut, cependant je sors.', true, 'Cependant exprime aussi l’opposition : on écrit mais.'],
      ['Elle met son manteau.', 'Elle mettait son manteau.', true, 'C’est mettre avec elle : met sans s.'],
      ['Tu mets ton manteau.', 'Tu mettais ton manteau.', true, 'C’est mettre avec tu : mets avec un s.'],
    ],
    rows: [
      ['Je range § crayons.', 'mes', 'Je range tes crayons.', 'Tes fonctionne devant le nom pluriel crayons : on écrit mes.'],
      ['Voici § nouvelles chaussures.', 'mes', 'Voici tes nouvelles chaussures.', 'Tes fonctionne devant nouvelles chaussures : on écrit mes.'],
      ['Il pleut, § nous sortons quand même.', 'mais', 'Il pleut, cependant nous sortons quand même.', 'Cependant fonctionne pour opposer les idées : on écrit mais.'],
      ['J’aimerais venir, § je suis malade.', 'mais', 'J’aimerais venir, cependant je suis malade.', 'Cependant exprime aussi l’opposition : on écrit mais.'],
      ['Elle § la table.', 'met', 'Elle mettait la table.', 'Mettait fonctionne : c’est mettre au présent avec elle, donc met.'],
      ['Mon frère § ses chaussures.', 'met', 'Mon frère mettait ses chaussures.', 'Mon frère peut être remplacé par il : il met, sans s.'],
      ['Je § mes bottes.', 'mets', 'Je mettais mes bottes.', 'Mettais fonctionne : c’est mettre avec je, donc mets avec un s.'],
      ['Tu § ton manteau.', 'mets', 'Tu mettais ton manteau.', 'Mettais fonctionne : c’est mettre avec tu, donc mets avec un s.'],
    ],
  },
  {
    id: 'peu', label: 'peu / peut / peux',
    method: 'Pour une petite quantité, essaie beaucoup à la place de peu. Pour pouvoir, change le temps : je ou tu peux → pouvais; il ou elle peut → pouvait.',
    rule: 'Peu exprime une petite quantité. Peux et peut sont des formes du verbe pouvoir : je peux, tu peux, il ou elle peut.',
    examples: [
      ['Il reste peu de pain.', 'Il reste beaucoup de pain.', true, 'Le sens de la quantité change, mais la phrase se construit bien : on écrit peu.'],
      ['Il peut venir.', 'Il pouvait venir.', true, 'Pouvait fonctionne avec il : on écrit peut avec un t.'],
      ['Tu peux venir.', 'Tu pouvais venir.', true, 'Pouvais fonctionne avec tu : on écrit peux avec un x.'],
    ],
    rows: [
      ['Il reste § de temps.', 'peu', 'Il reste beaucoup de temps.', 'Beaucoup fonctionne à la même place pour parler de la quantité : on écrit peu.'],
      ['Cette plante demande § d’eau.', 'peu', 'Cette plante demande beaucoup d’eau.', 'Beaucoup peut remplacer le mot de quantité : on écrit peu.'],
      ['Elle § venir demain.', 'peut', 'Elle pouvait venir demain.', 'Pouvait fonctionne avec elle : c’est pouvoir, donc peut.'],
      ['Mon frère § nous aider.', 'peut', 'Mon frère pouvait nous aider.', 'Mon frère correspond à il : il peut avec un t.'],
      ['Je § essayer encore.', 'peux', 'Je pouvais essayer encore.', 'Pouvais fonctionne avec je : on écrit peux avec un x.'],
      ['Tu § prendre ce livre.', 'peux', 'Tu pouvais prendre ce livre.', 'Pouvais fonctionne avec tu : on écrit peux avec un x.'],
    ],
  },
  {
    id: 'leur', label: 'leur / leurs',
    method: 'Près d’un verbe, essaie lui : si cela fonctionne, leur est un pronom et ne prend pas de s. Devant un nom, regarde ce nom : leur livre au singulier, leurs livres au pluriel.',
    rule: 'Le pronom leur est invariable. Le déterminant possessif leur ou leurs s’accorde avec le nom qui suit, et non avec le nombre de personnes qui possèdent.',
    examples: [
      ['Je leur parle.', 'Je lui parle.', true, 'Lui fonctionne : le pronom leur ne prend jamais de s.'],
      ['Ils rangent leurs vélos.', 'Ils rangent leur vélo.', true, 'Le nombre de vélos change : vélos au pluriel demande leurs; vélo au singulier demande leur.'],
    ],
    rows: [
      ['Je § donne un conseil.', 'leur', 'Je lui donne un conseil.', 'Lui fonctionne devant le verbe donne : leur est un pronom sans s.'],
      ['Nous § parlons du projet.', 'leur', 'Nous lui parlons du projet.', 'Lui fonctionne : le pronom leur ne prend pas de s, même si on parle à plusieurs personnes.'],
      ['Les élèves ouvrent § livre.', 'leur', 'Les élèves ouvrent leurs livres.', 'Livre au singulier demande leur livre. Si on parlait de livres au pluriel, on écrirait leurs livres. On regarde livre, pas élèves.'],
      ['Les voisins ferment § porte.', 'leur', 'Les voisins ferment leurs portes.', 'Porte au singulier demande leur porte. Portes au pluriel demanderait leurs portes.'],
      ['Les élèves rangent § cahiers.', 'leurs', 'Les élèves rangent leur cahier.', 'Cahiers au pluriel demande leurs cahiers. Avec un nom au singulier, ce serait leur cahier.'],
      ['Les cyclistes vérifient § vélos.', 'leurs', 'Les cyclistes vérifient leur vélo.', 'Vélos au pluriel demande leurs vélos. Avec un nom au singulier, ce serait leur vélo.'],
    ],
  },
  {
    id: 'sans', label: 'sans / s’en',
    method: 'Sans exprime une absence : sans manteau signifie qu’on n’a pas de manteau. Pour s’en devant un verbe, change il ou elle pour je : il s’en va → je m’en vais.',
    rule: 'Sans est une préposition qui exprime une absence. S’en contient les pronoms se et en et accompagne un verbe pronominal.',
    examples: [
      ['Il sort sans manteau.', 'Il sort et il n’a pas de manteau.', true, 'On exprime une absence : sans en un seul mot.'],
      ['Il s’en va.', 'Je m’en vais.', true, 'S’en devient m’en avec je : on écrit s’en avec une apostrophe.'],
    ],
    rows: [
      ['Il sort § manteau.', 'sans', 'Il sort et il n’a pas de manteau.', 'On parle de l’absence de manteau : sans en un mot.'],
      ['Elle marche § bruit.', 'sans', 'Elle marche et elle ne fait aucun bruit.', 'Il n’y a pas de bruit : on écrit sans.'],
      ['Il § va après le repas.', 's’en', 'Je m’en vais après le repas.', 'Avec je, s’en va devient m’en vais : on écrit s’en.'],
      ['Elle § souvient très bien.', 's’en', 'Je m’en souviens très bien.', 'Avec je, on dit m’en souviens : avec elle, on écrit s’en souvient.'],
    ],
  },
  {
    id: 'dans', label: 'dans / d’en',
    method: 'Pour un lieu, reformule dans avec à l’intérieur de. D’en contient de et en : retrouve ce que en remplace. Envie d’en manger → envie de manger du gâteau.',
    rule: 'Dans est une préposition qui indique notamment un lieu ou un délai. D’en contient de, élidé devant le pronom en.',
    examples: [
      ['Le livre est dans le sac.', 'Le livre est à l’intérieur du sac.', true, 'On indique un lieu : dans en un mot.'],
      ['Du gâteau ? J’ai envie d’en manger.', 'J’ai envie de manger du gâteau.', true, 'En remplace du gâteau et on garde de après envie : d’en avec une apostrophe.'],
    ],
    rows: [
      ['Je range mon cahier § mon sac.', 'dans', 'Je range mon cahier à l’intérieur de mon sac.', 'À l’intérieur de fonctionne pour le lieu : on écrit dans.'],
      ['Le chat dort § la boîte.', 'dans', 'Le chat dort à l’intérieur de la boîte.', 'On peut dire à l’intérieur de la boîte : on écrit dans.'],
      ['Il reste du gâteau. J’ai envie § manger.', 'd’en', 'J’ai envie de manger du gâteau.', 'En remplace du gâteau : de et en donnent d’en.'],
      ['Voici des livres. Je te propose § choisir un.', 'd’en', 'Je te propose de choisir un de ces livres.', 'En renvoie aux livres; de est nécessaire après propose : on écrit d’en.'],
    ],
  },
];

const homophones = homophoneGroups.flatMap(group =>
  group.rows.map(([phrase, answer, example, conclusion, cue], index) => ({
    id: 'homophone-' + group.id + '-' + index,
    skill: 'homophone-' + group.id, format: 'fill',
    title: 'Choisis le bon homophone', prompt: phrase,
    note: group.label + ' ? Écris seulement le mot ou le groupe de mots manquant.' + (cue ? ' ' + cue : ''),
    answer, sentence: phrase.replace('§', '{' + answer + '}'),
    chain: [group.label, answer], rule: group.rule,
    tip: {method: group.method, example, conclusion, examples: group.examples},
  })),
);

export const questions = [...standalone, ...contextual, ...adjectives, ...subjects, ...endings, ...homophones];

export const skillLabels = {
  ...Object.fromEntries(Object.entries(tenses).map(([id, label]) => ['verb-' + id, label])),
  adjective: 'Accord de l’adjectif',
  subject: 'Accord du verbe avec son sujet',
  ending: 'Infinitif ou participe passé',
  ...Object.fromEntries(homophoneGroups.map(group => ['homophone-' + group.id, 'Homophones : ' + group.label])),
};
