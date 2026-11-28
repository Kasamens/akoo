/* Akoo Français, level A2 (weeks 9-16): one rule a week, as painted 3D worlds.
 * Uses the engine in shared/app.js and the shared kit in shared/kit.js (window.GK).
 * A2 goal: tell a short story about the past, describe your routine and make plans.
 * All example sentences are original. Typography: a thin space ( ) goes before ? ! : ; as in French print.
 */
(function () {
  'use strict';
  const { ex, table, R, chipScene } = window.GK;
  const A2_TRY = 'A2 goal: tell a short story about the past, describe your routine and make plans.';
  const opts = (list, lab) => list.map(v => ({ v, label: lab ? lab[v] : v }));
  const QM = ' ?';                                  // French question mark with its thin space
  const vowel = w => /^[aeiouyhàâéèêëîïôûù]/i.test(w);   // the words used here all start with a silent h

  const PERS = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
  const PERS_LAB = { je: 'je', tu: 'tu', il: 'il/elle/on', nous: 'nous', vous: 'vous', ils: 'ils/elles' };
  const PERS_EN = { je: 'I', tu: 'you', il: 'he', nous: 'we', vous: 'you', ils: 'they' };
  const PHRASE = { aff: 'affirmative', neg: 'ne … pas' };

  // je + vowel -> j’ (glued to the next block)
  function subjTokens(p, next) {
    if (p === 'je' && vowel(next)) return { S: ['S', 'j’', 'subj'], tight: true };
    return { S: ['S', p, 'subj'], tight: false };
  }

  // =====================================================================
  // Week 9 (A2): Le passé composé with avoir
  // =====================================================================
  const AVOIR = ['ai', 'as', 'a', 'avons', 'avez', 'ont'];
  const PC = {
    manger: { pp: 'mangé', rest: 'une pizza', negRest: 'de pizza', en: 'ate a pizza', neg: 'eat a pizza', how: '-er → -é' },
    finir: { pp: 'fini', rest: 'le livre', en: 'finished the book', neg: 'finish the book', how: '-ir → -i' },
    prendre: { pp: 'pris', rest: 'le bus', en: 'took the bus', neg: 'take the bus', irr: true },
    faire: { pp: 'fait', rest: 'les courses', en: 'did the shopping', neg: 'do the shopping', irr: true },
    voir: { pp: 'vu', rest: 'un film', negRest: 'de film', en: 'saw a film', neg: 'see a film', irr: true },
  };

  MM.register({
    id: 'passe-compose', day: 9, week: 2,
    vocab: [
      ['hier', 'yesterday'], ['le week-end dernier', 'last weekend'], ['manger', 'to eat'], ['finir', 'to finish'],
      ['prendre', 'to take'], ['faire les courses', 'to do the shopping'], ['voir', 'to see'],
      ['le film', 'film', 'm'],
    ],
    title: 'Le passé composé',
    tagline: 'For finished actions in the past: avoir + past participle. J’ai mangé, nous avons fini.',
    prompt: 'Pick a person and a verb, then add ne … pas. Watch which block the negation wraps.',
    body: `
<section>
  <p class="rule">avoir in the present + the past participle.</p>
  <p>The passé composé tells what happened: one finished event. It has two parts. The first is <b>avoir</b>, conjugated as in the present (<i>j’ai, tu as, il a …</i>). The second is the <b>past participle</b>, which never changes with avoir. Regular verbs are easy: <b>-er → -é</b> (<i>manger → mangé</i>) and <b>-ir → -i</b> (<i>finir → fini</i>). Many common verbs are irregular and are learned one by one.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'avoir', 'Participle', 'Meaning'], [
    ['je', R('verb', 'ai') + ' (j’ai)', R('verb2', 'mangé'), 'I ate / I have eaten'],
    ['tu', R('verb', 'as'), R('verb2', 'fini'), 'you finished'],
    ['il / elle / on', R('verb', 'a'), R('verb2', 'pris'), 'he / she took'],
    ['nous', R('verb', 'avons'), R('verb2', 'fait'), 'we did'],
    ['vous', R('verb', 'avez'), R('verb2', 'vu'), 'you saw'],
    ['ils / elles', R('verb', 'ont'), R('verb2', 'bu'), 'they drank'],
  ])}
  <p><b>ne … pas</b> wraps the <b>auxiliary only</b>, never the participle: <i>Je <b>n’</b>ai <b>pas</b> mangé.</i> Other irregular participles to know: <i>avoir → eu, être → été, boire → bu, lire → lu, écrire → écrit, mettre → mis.</i></p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Hier, j’ai mangé chez Ama.', 'Yesterday I ate at Ama’s.'],
    ['Nous avons pris le train de huit heures.', 'We took the eight o’clock train.'],
    [`Tu as vu le film${QM}`, 'Did you see the film?'],
    ['Ils ont fini le travail à six heures.', 'They finished work at six.'],
    ['Je n’ai pas fait les courses.', 'I didn’t do the shopping.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Je mangé une pizza.</s> → J’<b>ai</b> mangé une pizza. The auxiliary is never left out.</li>
    <li><s>Je n’ai mangé pas.</s> → Je n’ai <b>pas</b> mangé. pas sits right after the auxiliary.</li>
    <li><s>J’ai prendu le bus.</s> → J’ai <b>pris</b> le bus. prendre has an irregular participle.</li>
    <li><s>Je n’ai pas vu un film.</s> → Je n’ai pas vu <b>de</b> film. After a negation, un / une / des become de.</li>
    <li>English uses “I ate” and “I have eaten”. French uses <i>j’ai mangé</i> for both.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Parler: your weekend</h3>
    <p>${A2_TRY} Say four things you did last weekend:</p>
    <ul>
      <li>Samedi, j’ai … (fait les courses / vu un film).</li>
      <li>J’ai mangé … avec …</li>
      <li>Dimanche, nous avons …</li>
      <li>Je n’ai pas … (travaillé / regardé la télé).</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Hier, nous ___ fini à cinq heures.', opts: ['avons', 'sommes', 'avez'], a: 0, why: 'finir takes avoir: nous <em>avons</em> fini.' },
      { type: 'pick', q: 'Elle a ___ le bus.', opts: ['pris', 'prendu', 'prendre'], a: 0, why: 'prendre is irregular: <em>pris</em>.' },
      { type: 'pick', q: 'Tu as ___ la pizza.', opts: ['mangé', 'manger', 'mange'], a: 0, why: '-er verbs make their participle with <em>-é</em>.' },
      { type: 'pick', q: 'Which negation is right?', opts: ['Je n’ai pas vu le film.', 'Je n’ai vu pas le film.', 'Je ne pas ai vu le film.'], a: 0, why: 'ne … pas wraps the auxiliary <em>ai</em>.' },
      { type: 'order', q: 'Build: “We did the shopping”', tiles: ['Nous', 'avons', 'fait', 'les', 'courses'], a: 'Nous avons fait les courses', why: 'avoir + participle: <em>avons fait</em>.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'je', v: 'manger', n: 'aff' },
        chips: [
          { label: 'Person', key: 'p', opts: opts(PERS, PERS_LAB) },
          { label: 'Verbe', key: 'v', opts: opts(Object.keys(PC)) },
          { label: 'Phrase', key: 'n', opts: opts(Object.keys(PHRASE), PHRASE) },
        ],
        build({ p, v, n }) {
          const D = PC[v], aux = AVOIR[PERS.indexOf(p)];
          const how = D.irr ? `${v} → ${D.pp} (irregular)` : `${D.how}: ${D.pp}`;
          if (n === 'neg') {
            return {
              tokens: [['S', p, 'subj'], ['N', 'n’', 'neg'], ['A', aux, 'verb'], ['P', 'pas', 'neg'], ['PP', D.pp, 'verb2'], ['O', D.negRest || D.rest, 'obj'], ['d', '.', 'punct']],
              keys: ['S', 'N', 'A', 'P', 'PP', 'O', 'd'], pop: ['N', 'P'], tight: ['A'],
              tag: 'ne … pas around avoir',
              en: `${PERS_EN[p]} didn’t + ${D.neg}`,
              note: `<b class="r-neg">n’</b> and <b class="r-neg">pas</b> wrap the auxiliary <b class="r-verb">${aux}</b>. The participle <b class="r-verb2">${D.pp}</b> comes after them.` + (D.negRest ? ` After pas, <i>${D.rest.split(' ')[0]}</i> becomes <b>de</b>, as you saw in week 7.` : ''),
            };
          }
          const s = subjTokens(p, aux);
          return {
            tokens: [s.S, ['A', aux, 'verb'], ['PP', D.pp, 'verb2'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'A', 'PP', 'O', 'd'], pop: ['PP'], tight: s.tight ? ['A'] : [],
            tag: how,
            en: `${PERS_EN[p]} + ${D.en}`,
            note: `avoir in the present (<b class="r-verb">${aux}</b>) plus the participle <b class="r-verb2">${D.pp}</b>. The participle stays the same for every person.`,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 10 (A2): Le passé composé with être
  // =====================================================================
  const EP = {
    'je·m': { s: 'je', aux: 'suis', g: '', lab: 'je (Kofi)', en: 'I' },
    'je·f': { s: 'je', aux: 'suis', g: 'e', lab: 'je (Ama)', en: 'I' },
    il: { s: 'il', aux: 'est', g: '', lab: 'il', en: 'he' },
    elle: { s: 'elle', aux: 'est', g: 'e', lab: 'elle', en: 'she' },
    nous: { s: 'nous', aux: 'sommes', g: 's', lab: 'nous (Kofi + Ama)', en: 'we' },
    elles: { s: 'elles', aux: 'sont', g: 'es', lab: 'elles', en: 'they' },
  };
  const EV = {
    aller: { pp: 'allé', rest: 'au marché', en: 'went to the market' },
    arriver: { pp: 'arrivé', rest: 'à Paris', en: 'arrived in Paris' },
    partir: { pp: 'parti', rest: 'à huit heures', en: 'left at eight' },
    rester: { pp: 'resté', rest: 'à la maison', en: 'stayed at home' },
    venir: { pp: 'venu', rest: 'en bus', en: 'came by bus' },
  };
  const G_LAB = { '': 'no ending (masculine singular)', e: '+ e (feminine)', s: '+ s (plural)', es: '+ es (feminine plural)' };

  MM.register({
    id: 'passe-compose-etre', day: 10, week: 2,
    vocab: [
      ['aller', 'to go'], ['venir', 'to come'], ['arriver', 'to arrive'], ['partir', 'to leave'],
      ['rester', 'to stay'], ['naître', 'to be born'], ['le marché', 'market', 'm'],
      ['la gare', 'station', 'f'],
    ],
    title: 'Le passé composé avec être',
    tagline: 'Verbs of coming and going use être, and the participle agrees: elle est allée.',
    prompt: 'Pick who did it and what. Watch the participle grow an ending to match the subject.',
    body: `
<section>
  <p class="rule">Movement and change verbs take être. Their participle agrees with the subject.</p>
  <p>About 15 verbs make the passé composé with <b>être</b> instead of avoir. Most describe moving from one place to another, or a change of state: <i>aller, venir, arriver, partir, entrer, sortir, monter, descendre, tomber, rester, naître, mourir</i>, plus <i>retourner, revenir</i> and <i>devenir</i>. With être, the participle behaves like an adjective: add <b>-e</b> for a woman, <b>-s</b> for a group, <b>-es</b> for a group of women. You usually can’t hear it, but you write it.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Subject', 'être', 'aller', 'Ending'], [
    ['je (man)', R('verb', 'suis'), 'allé', '—'],
    ['je (woman)', R('verb', 'suis'), `allé${R('verb2', 'e')}`, '-e'],
    ['il', R('verb', 'est'), 'allé', '—'],
    ['elle', R('verb', 'est'), `allé${R('verb2', 'e')}`, '-e'],
    ['nous (mixed or men)', R('verb', 'sommes'), `allé${R('verb2', 's')}`, '-s'],
    ['elles', R('verb', 'sont'), `allé${R('verb2', 'es')}`, '-es'],
  ])}
  <p>A mixed group of men and women takes <b>-s</b>, the masculine plural. All reflexive verbs also use être: <i>je me suis levé(e)</i>, which you’ll meet in week 12.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Ama est arrivée à la gare à midi.', 'Ama arrived at the station at noon.'],
    ['Kofi est parti tôt ce matin.', 'Kofi left early this morning.'],
    ['Nous sommes allés au marché ensemble.', 'We went to the market together.'],
    ['Elles sont restées à la maison.', 'They stayed at home.'],
    [`Tu es venu en bus${QM}`, 'Did you come by bus?'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>J’ai allé au marché.</s> → Je <b>suis</b> allé au marché. aller takes être.</li>
    <li><s>Elle est arrivé.</s> → Elle est arrivé<b>e</b>. With être, the participle agrees.</li>
    <li><s>Elle a arrivée.</s> → Elle <b>est</b> arrivée. Agreement only happens with être here.</li>
    <li>A mixed group is masculine plural: <i>Kofi et Ama sont partis</i>.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Écrire: a trip</h3>
    <p>${A2_TRY} Write four sentences about a trip, real or imagined:</p>
    <ul>
      <li>Je suis parti(e) de … à … heures.</li>
      <li>Je suis arrivé(e) à … le soir.</li>
      <li>Nous sommes allé(e)s …</li>
      <li>Je suis resté(e) … jours.</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Hier, je ___ allé au cinéma.', opts: ['suis', 'ai', 'es'], a: 0, why: 'aller takes être: je <em>suis</em> allé.' },
      { type: 'pick', q: 'Ama est ___ à Paris.', opts: ['arrivée', 'arrivé', 'arrivés'], a: 0, why: 'Ama is a woman: add <em>-e</em>.' },
      { type: 'pick', q: 'Kofi et Ama sont ___ tôt.', opts: ['partis', 'parties', 'parti'], a: 0, why: 'A mixed group takes the masculine plural <em>-s</em>.' },
      { type: 'pick', q: 'Which verb uses avoir, not être?', opts: ['manger', 'venir', 'rester'], a: 0, why: 'manger isn’t a movement verb: <em>j’ai mangé</em>.' },
      { type: 'order', q: 'Build: “She stayed at home”', tiles: ['Elle', 'est', 'restée', 'à', 'la', 'maison'], a: 'Elle est restée à la maison', why: 'être + participle with <em>-e</em> for elle.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'je·m', v: 'aller' },
        chips: [
          { label: 'Who', key: 'p', opts: Object.keys(EP).map(k => ({ v: k, label: EP[k].lab })) },
          { label: 'Verbe', key: 'v', opts: opts(Object.keys(EV)) },
        ],
        build({ p, v }) {
          const P = EP[p], D = EV[v], pp = D.pp + P.g;
          return {
            tokens: [['S', P.s, 'subj'], ['A', P.aux, 'verb'], ['PP', pp, 'verb2'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'A', 'PP', 'O', 'd'], pop: ['PP'],
            tag: P.g ? `${D.pp} + ${P.g}` : `${D.pp} (no ending)`,
            en: `${P.en} + ${D.en}`,
            note: `<b>${v}</b> takes <b class="r-verb">être</b>, so the participle agrees with <b>${P.lab}</b>: ${G_LAB[P.g]}. Said aloud, <i>${D.pp}</i> and <i>${pp}</i> sound the same.`,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 11 (A2): L’imparfait
  // =====================================================================
  const IMP_END = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'];
  const IV = {
    parler: { stem: 'parl', nous: 'parlons', rest: 'au téléphone', en: 'was talking on the phone' },
    finir: { stem: 'finiss', nous: 'finissons', rest: 'tard', en: 'used to finish late' },
    faire: { stem: 'fais', nous: 'faisons', rest: 'du vélo', en: 'used to go cycling' },
    être: { stem: 'ét', nous: 'sommes', rest: 'à la plage', en: 'was at the beach', irr: true },
  };

  MM.register({
    id: 'imparfait', day: 11, week: 2,
    vocab: [
      ['quand j’étais petit(e)', 'when I was little'], ['autrefois', 'in the past, formerly'], ['tous les jours', 'every day'],
      ['souvent', 'often'], ['le téléphone', 'phone', 'm'], ['le vélo', 'bike', 'm'], ['la plage', 'beach', 'f'],
    ],
    title: 'L’imparfait',
    tagline: 'For the background of a story and past habits: je parlais, nous finissions.',
    prompt: 'Pick a person and a verb. The stem comes from the nous form, and only the ending changes.',
    body: `
<section>
  <p class="rule">nous form − ons + -ais, -ais, -ait, -ions, -iez, -aient.</p>
  <p>The imparfait paints the scene: what <i>was happening</i>, what things <i>were like</i>, and what you <i>used to do</i>. The passé composé tells the events that move the story on. To build the imparfait, take the <b>nous</b> form of the present, remove <b>-ons</b>, and add the endings. <i>nous parlons → parl- → je parlais</i>. Only <b>être</b> is irregular, with the stem <b>ét-</b>.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'Ending', 'parler', 'finir', 'être'], [
    ['je', '-ais', `parl${R('verb', 'ais')}`, `finiss${R('verb', 'ais')}`, `ét${R('verb', 'ais')} (j’étais)`],
    ['tu', '-ais', `parl${R('verb', 'ais')}`, `finiss${R('verb', 'ais')}`, `ét${R('verb', 'ais')}`],
    ['il / elle / on', '-ait', `parl${R('verb', 'ait')}`, `finiss${R('verb', 'ait')}`, `ét${R('verb', 'ait')}`],
    ['nous', '-ions', `parl${R('verb', 'ions')}`, `finiss${R('verb', 'ions')}`, `ét${R('verb', 'ions')}`],
    ['vous', '-iez', `parl${R('verb', 'iez')}`, `finiss${R('verb', 'iez')}`, `ét${R('verb', 'iez')}`],
    ['ils / elles', '-aient', `parl${R('verb', 'aient')}`, `finiss${R('verb', 'aient')}`, `ét${R('verb', 'aient')}`],
  ])}
  <p>As in the present, <i>-ais, -ait</i> and <i>-aient</i> all sound the same. A classic pairing: <i>Je <b>regardais</b> la télé quand le téléphone <b>a sonné</b>.</i> The imparfait is the background, the passé composé the interruption.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Quand j’étais petit, j’habitais à Kumasi.', 'When I was little, I lived in Kumasi.'],
    ['Tous les dimanches, nous faisions du vélo.', 'Every Sunday we used to go cycling.'],
    ['Il faisait beau et la plage était calme.', 'The weather was nice and the beach was quiet.'],
    ['Je parlais au téléphone quand Ama est arrivée.', 'I was on the phone when Ama arrived.'],
    [`Tu finissais tard le vendredi${QM}`, 'Did you use to finish late on Fridays?'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Je finais tard.</s> → Je <b>finiss</b>ais tard. The stem comes from <i>nous finissons</i>.</li>
    <li><s>J’ai été fatigué toute la journée.</s> → J’<b>étais</b> fatigué. Describing a state uses the imparfait.</li>
    <li><s>Hier, je mangeais une pizza.</s> → Hier, j’<b>ai mangé</b> une pizza. One finished event takes the passé composé.</li>
    <li>-ger verbs keep their e before a: <i>je mang<b>e</b>ais</i>, as in <i>nous mangeons</i>.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Parler: when you were little</h3>
    <p>${A2_TRY} Describe your childhood in four sentences:</p>
    <ul>
      <li>Quand j’étais petit(e), j’habitais à …</li>
      <li>Tous les jours, je …</li>
      <li>Mon/Ma meilleur(e) ami(e) s’appelait …</li>
      <li>Le week-end, nous …</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Quand j’___ petite, j’aimais le chocolat.', opts: ['étais', 'ai été', 'suis'], a: 0, why: 'A description of the past: <em>j’étais</em>.' },
      { type: 'pick', q: 'Nous ___ au téléphone tous les soirs.', opts: ['parlions', 'parlons', 'parlaient'], a: 0, why: 'nous takes <em>-ions</em>.' },
      { type: 'pick', q: 'Ils ___ du vélo le dimanche.', opts: ['faisaient', 'faisait', 'font'], a: 0, why: 'ils takes <em>-aient</em>: a past habit.' },
      { type: 'pick', q: 'Je dormais quand le téléphone ___.', opts: ['a sonné', 'sonnait', 'sonne'], a: 0, why: 'The interruption is one event: passé composé.' },
      { type: 'order', q: 'Build: “It was nice weather”', tiles: ['Il', 'faisait', 'beau'], a: 'Il faisait beau', why: 'Weather in the past is background: <em>faisait</em>.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'je', v: 'parler' },
        chips: [{ label: 'Person', key: 'p', opts: opts(PERS, PERS_LAB) }, { label: 'Verbe', key: 'v', opts: opts(Object.keys(IV)) }],
        build({ p, v }) {
          const D = IV[v], end = IMP_END[PERS.indexOf(p)], form = D.stem + end;
          const s = subjTokens(p, form);
          return {
            tokens: [s.S, ['V', form, 'verb'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'V', 'O', 'd'], pop: ['V'], tight: s.tight ? ['V'] : [],
            tag: `${D.stem} + ${end}` + (s.tight ? ' · je → j’' : ''),
            en: `${PERS_EN[p]} + ${D.en}`,
            note: D.irr
              ? `<b>être</b> is the one irregular stem: <b>ét-</b>, then the normal ending <b class="r-verb">-${end}</b>.`
              : `<i>nous ${D.nous}</i> minus <i>-ons</i> gives the stem <b>${D.stem}-</b>, then the ending <b class="r-verb">-${end}</b>.`,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 12 (A2): Les verbes pronominaux
  // =====================================================================
  const REFL = { je: 'me', tu: 'te', il: 'se', nous: 'nous', vous: 'vous', ils: 'se' };
  const REFL_EL = { me: 'm’', te: 't’', se: 's’' };
  const RV = {
    'se lever': { f: ['lève', 'lèves', 'lève', 'levons', 'levez', 'lèvent'], rest: 'à sept heures', en: 'get up at seven' },
    'se coucher': { f: ['couche', 'couches', 'couche', 'couchons', 'couchez', 'couchent'], rest: 'tard', en: 'go to bed late' },
    's’habiller': { f: ['habille', 'habilles', 'habille', 'habillons', 'habillez', 'habillent'], rest: 'vite', en: 'get dressed quickly' },
    's’appeler': { f: ['appelle', 'appelles', 'appelle', 'appelons', 'appelez', 'appellent'], rest: 'Martin', en: 'be called Martin' },
  };

  MM.register({
    id: 'pronominaux', day: 12, week: 2,
    vocab: [
      ['se lever', 'to get up'], ['se coucher', 'to go to bed'], ['s’habiller', 'to get dressed'], ['se laver', 'to wash (yourself)'],
      ['s’appeler', 'to be called'], ['se reposer', 'to rest'], ['le matin', 'morning', 'm'],
    ],
    title: 'Les verbes pronominaux',
    tagline: 'Some verbs come with a pronoun for “yourself”: je me lève, nous nous couchons.',
    prompt: 'Pick a person and a routine verb, then add ne … pas. The small pronoun always stays next to the verb.',
    body: `
<section>
  <p class="rule">Subject + me / te / se / nous / vous / se + verb.</p>
  <p>Reflexive verbs carry an extra pronoun that points back at the subject. In the dictionary they start with <b>se</b>: <i>se lever</i> (to get up, literally “to raise oneself”). The pronoun matches the person and sits <b>right before the verb</b>. Before a vowel, <i>me, te, se</i> shrink to <b>m’, t’, s’</b>. They’re everywhere in daily routines, and they’re how you say your name: <i>Je m’appelle …</i></p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'Pronoun', 'se lever', 's’habiller'], [
    ['je', R('obj', 'me / m’'), 'je me lève', 'je m’habille'],
    ['tu', R('obj', 'te / t’'), 'tu te lèves', 'tu t’habilles'],
    ['il / elle / on', R('obj', 'se / s’'), 'il se lève', 'il s’habille'],
    ['nous', R('obj', 'nous'), 'nous nous levons', 'nous nous habillons'],
    ['vous', R('obj', 'vous'), 'vous vous levez', 'vous vous habillez'],
    ['ils / elles', R('obj', 'se / s’'), 'ils se lèvent', 'ils s’habillent'],
  ])}
  <p>With <b>ne … pas</b>, the pronoun stays glued to the verb inside the negation: <i>Je <b>ne</b> me lève <b>pas</b>.</i> In the passé composé these verbs always take être: <i>Elle s’est levée à sept heures.</i></p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Je me lève à six heures et demie.', 'I get up at half past six.'],
    ['Les enfants se couchent à huit heures.', 'The children go to bed at eight.'],
    ['Nous nous habillons vite le matin.', 'We get dressed quickly in the morning.'],
    [`Comment tu t’appelles${QM}`, 'What’s your name?'],
    ['Le dimanche, je ne me lève pas tôt.', 'On Sundays I don’t get up early.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Je lève à sept heures.</s> → Je <b>me</b> lève à sept heures. Without me, you lift something else.</li>
    <li><s>Je me ne lève pas.</s> → Je <b>ne me</b> lève pas. ne comes before the pronoun.</li>
    <li><s>Nous se levons.</s> → Nous <b>nous</b> levons. The pronoun matches the person.</li>
    <li><s>Je me habille.</s> → Je <b>m’</b>habille. me shrinks before a vowel.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Parler: your morning</h3>
    <p>${A2_TRY} Describe your routine in four steps:</p>
    <ul>
      <li>Je me réveille à … et je me lève à …</li>
      <li>Je me lave et je m’habille.</li>
      <li>Le soir, je me couche à …</li>
      <li>Le week-end, je ne me lève pas avant …</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Nous ___ levons à sept heures.', opts: ['nous', 'se', 'vous'], a: 0, why: 'nous takes the pronoun <em>nous</em>.' },
      { type: 'pick', q: 'Elle ___ habille vite.', opts: ['s’', 'se', 'si'], a: 0, why: 'se shrinks to <em>s’</em> before a vowel.' },
      { type: 'pick', q: 'Which negation is right?', opts: ['Je ne me couche pas tard.', 'Je me ne couche pas tard.', 'Je ne couche me pas tard.'], a: 0, why: 'ne goes before the pronoun, pas after the verb.' },
      { type: 'pick', q: `Comment vous ___${QM}`, opts: ['vous appelez', 'appelez', 's’appelez'], a: 0, why: 'vous takes the pronoun <em>vous</em>.' },
      { type: 'order', q: 'Build: “I go to bed late”', tiles: ['Je', 'me', 'couche', 'tard'], a: 'Je me couche tard', why: 'The pronoun <em>me</em> goes right before the verb.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'je', v: 'se lever', n: 'aff' },
        chips: [
          { label: 'Person', key: 'p', opts: opts(PERS, PERS_LAB) },
          { label: 'Verbe', key: 'v', opts: opts(Object.keys(RV)) },
          { label: 'Phrase', key: 'n', opts: opts(Object.keys(PHRASE), PHRASE) },
        ],
        build({ p, v, n }) {
          const D = RV[v], form = D.f[PERS.indexOf(p)];
          const base = REFL[p], el = vowel(form) && REFL_EL[base], pr = el || base;
          const neg = n === 'neg';
          const tokens = [['S', p, 'subj']].concat(neg ? [['N', 'ne', 'neg']] : [], [['R', pr, 'obj'], ['V', form, 'verb']], neg ? [['P', 'pas', 'neg']] : [], [['O', D.rest, 'obj'], ['d', '.', 'punct']]);
          return {
            tokens, keys: tokens.map(t => t[0]), pop: neg ? ['N', 'P'] : ['R'], tight: el ? ['V'] : [],
            tag: neg ? 'ne + pronoun + verb + pas' : `${p} → ${pr}` + (el ? ` (before a vowel)` : ''),
            en: `${PERS_EN[p]} ${neg ? 'don’t ' : ''}+ ${D.en}`,
            note: `<b>${p}</b> takes the pronoun <b class="r-obj">${pr}</b>${el ? `, shortened from <i>${base}</i> because <i>${form}</i> starts with a vowel` : ''}.` + (neg ? ' The pronoun stays next to the verb, inside <b class="r-neg">ne … pas</b>.' : ''),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 13 (A2): Direct object pronouns le, la, les
  // =====================================================================
  const COD = {
    film: { n: 'le film', pr: 'le', en: 'the film', g: 'masculine' },
    série: { n: 'la série', pr: 'la', en: 'the series', g: 'feminine' },
    photos: { n: 'les photos', pr: 'les', en: 'the photos', g: 'plural' },
  };
  const CV = { regarder: { je: 'regarde', en: 'watch' }, aimer: { je: 'aime', en: 'like' } };
  const CF = { nom: 'noun', pronom: 'pronoun', neg: 'pronoun + ne … pas' };

  MM.register({
    id: 'pronoms-cod', day: 13, week: 2,
    vocab: [
      ['le', 'it, him (masculine)'], ['la', 'it, her (feminine)'], ['les', 'them'], ['regarder', 'to watch, look at'],
      ['aimer', 'to like, love'], ['la série', 'TV series', 'f'], ['la photo', 'photo', 'f'],
    ],
    title: 'Le, la, les: object pronouns',
    tagline: 'Replace the object with le, la or les, and move it in front of the verb: je le regarde.',
    prompt: 'Switch from the noun to the pronoun and watch the object jump in front of the verb.',
    body: `
<section>
  <p class="rule">The object pronoun goes before the verb.</p>
  <p>To avoid repeating a noun, French replaces it with <b>le</b> (masculine), <b>la</b> (feminine) or <b>les</b> (plural). The big change from English: the pronoun moves <b>in front of the verb</b>. <i>Je regarde le film → Je <b>le</b> regarde</i> (literally “I it watch”). Before a vowel, <i>le</i> and <i>la</i> both become <b>l’</b>: <i>Je <b>l’</b>aime.</i></p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Noun', 'Pronoun', 'Sentence'], [
    ['le film', R('obj', 'le'), `Je ${R('obj', 'le')} regarde.`],
    ['la série', R('obj', 'la'), `Je ${R('obj', 'la')} regarde.`],
    ['les photos', R('obj', 'les'), `Je ${R('obj', 'les')} regarde.`],
    ['le film (aimer)', R('obj', 'l’'), `Je ${R('obj', 'l’')}aime.`],
  ])}
  <p>The other object pronouns work the same way: <i>me, te, nous, vous</i>. <i>Tu <b>m’</b>appelles${QM} Je <b>vous</b> écoute.</i> With ne … pas, the pronoun stays next to the verb: <i>Je <b>ne le</b> regarde <b>pas</b>.</i></p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    [`Tu connais Ama${QM} Oui, je la connais bien.`, 'Do you know Ama? Yes, I know her well.'],
    ['Ce film, je l’ai vu deux fois.', 'That film, I’ve seen it twice.'],
    [`Les clés${QM} Je les cherche partout.`, 'The keys? I’m looking for them everywhere.'],
    ['Ton message, je ne le comprends pas.', 'Your message, I don’t understand it.'],
    [`Ton café, tu le prends avec du sucre${QM}`, 'Your coffee, do you take it with sugar?'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Je regarde le.</s> → Je <b>le</b> regarde. The pronoun goes before the verb.</li>
    <li><s>Je le aime.</s> → Je <b>l’</b>aime. le shrinks before a vowel.</li>
    <li><s>Je le ne regarde pas.</s> → Je <b>ne le</b> regarde pas. ne comes first.</li>
    <li><b>les</b> never shrinks: <i>je les aime</i>, with a z sound linking les and aime.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Parler: answer without repeating</h3>
    <p>${A2_TRY} Answer each question with a pronoun:</p>
    <ul>
      <li>Tu regardes la télé le soir${QM} Oui, je la …</li>
      <li>Tu aimes le café${QM} Oui, je l’… / Non, je ne l’… pas.</li>
      <li>Tu fais les courses le samedi${QM}</li>
      <li>Tu connais mes amis${QM}</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: `La série${QM} Je ___ regarde tous les soirs.`, opts: ['la', 'le', 'les'], a: 0, why: 'la série is feminine: <em>la</em>.' },
      { type: 'pick', q: `Les photos${QM} Je ___ aime beaucoup.`, opts: ['les', 'l’', 'la'], a: 0, why: 'Plural: <em>les</em>, which never shrinks.' },
      { type: 'pick', q: `Le film${QM} Je ___ aime.`, opts: ['l’', 'le', 'la'], a: 0, why: 'le becomes <em>l’</em> before a vowel.' },
      { type: 'pick', q: 'Which sentence is right?', opts: ['Je ne le regarde pas.', 'Je le ne regarde pas.', 'Je ne regarde le pas.'], a: 0, why: 'ne + pronoun + verb + pas.' },
      { type: 'order', q: 'Build: “I watch it” (the film)', tiles: ['Je', 'le', 'regarde'], a: 'Je le regarde', why: 'The pronoun goes before the verb.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { o: 'film', v: 'regarder', f: 'nom' },
        chips: [
          { label: 'Objet', key: 'o', opts: Object.keys(COD).map(k => ({ v: k, label: COD[k].n })) },
          { label: 'Verbe', key: 'v', opts: opts(Object.keys(CV)) },
          { label: 'Form', key: 'f', opts: opts(Object.keys(CF), CF) },
        ],
        build({ o, v, f }) {
          const O = COD[o], V = CV[v];
          if (f === 'nom') {
            const s = subjTokens('je', V.je);
            return {
              tokens: [s.S, ['V', V.je, 'verb'], ['O', O.n, 'obj'], ['d', '.', 'punct']],
              keys: ['S', 'V', 'O', 'd'], pop: ['O'], tight: s.tight ? ['V'] : [],
              tag: 'object after the verb', en: `I ${V.en} ${O.en}`,
              note: `With a noun, the object comes after the verb, as in English. Now switch to <b>pronoun</b>.`,
            };
          }
          const el = vowel(V.je) && O.pr !== 'les', pr = el ? 'l’' : O.pr, neg = f === 'neg';
          const tokens = [['S', 'je', 'subj']].concat(neg ? [['N', 'ne', 'neg']] : [], [['O', pr, 'obj'], ['V', V.je, 'verb']], neg ? [['P', 'pas', 'neg']] : [], [['d', '.', 'punct']]);
          return {
            tokens, keys: tokens.map(t => t[0]), pop: ['O'], tight: el ? ['V'] : [],
            tag: `${O.n} → ${pr}`,
            en: `I ${neg ? 'don’t ' : ''}${V.en} ${o === 'photos' ? 'them' : 'it'}`,
            note: `<b>${O.n}</b> is ${O.g}, so it becomes <b class="r-obj">${pr}</b>${el ? ` (shortened before the vowel of <i>${V.je}</i>)` : ''} and moves in front of the verb.` + (neg ? ' ne … pas wraps the pronoun and the verb together.' : ''),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 14 (A2): y and en
  // =====================================================================
  const YE = {
    paris: { q: `Tu vas à Paris${QM}`, full: ['vais', 'à Paris'], pr: 'y', v: 'vais', after: '', en: 'go there', what: '<i>à Paris</i> (a place)' },
    france: { q: `Tu habites en France${QM}`, full: ['habite', 'en France'], pr: 'y', v: 'habite', after: '', en: 'live there', what: '<i>en France</i> (a place)' },
    cafe: { q: `Tu veux du café${QM}`, full: ['veux', 'du café'], pr: 'en', v: 'veux', after: '', en: 'want some', what: '<i>du café</i> (some of something)' },
    freres: { q: `Tu as des frères${QM}`, full: ['ai', 'deux frères'], pr: 'en', v: 'ai', after: 'deux', en: 'have two (of them)', what: '<i>deux frères</i> (a number of something)' },
  };
  const YE_LAB = { paris: 'aller à Paris', france: 'habiter en France', cafe: 'du café', freres: 'des frères' };
  const YF = { full: 'full answer', pron: 'with y / en', neg: 'non + ne … pas' };

  MM.register({
    id: 'y-en', day: 14, week: 2,
    vocab: [
      ['y', 'there (replaces à / en + place)'], ['en', 'some, of it, of them'], ['aller', 'to go'], ['vouloir', 'to want'],
      ['le frère', 'brother', 'm'], ['la sœur', 'sister', 'f'], ['beaucoup', 'a lot'],
    ],
    title: 'Y et en',
    tagline: 'Two tiny words that save repeating: y replaces a place, en replaces “some”. J’y vais. J’en veux.',
    prompt: 'Pick a question, then answer it in full and with y or en. Watch the long phrase collapse into one block.',
    body: `
<section>
  <p class="rule">y = there (a place). en = some / of it. Both go before the verb.</p>
  <p><b>y</b> replaces a place introduced by <i>à, en, chez, dans</i>: <i>Je vais à Paris → J’<b>y</b> vais.</i> <b>en</b> replaces anything introduced by <i>du, de la, des, de</i>, or a quantity: <i>Je veux du café → J’<b>en</b> veux. J’ai deux frères → J’<b>en</b> ai deux.</i> With a number, the number stays at the end. Like le / la / les, they sit right <b>before the verb</b>, and <i>je</i> and <i>ne</i> shrink before them: <i>j’y, n’en</i>.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Question', 'Full answer', 'Short answer'], [
    [`Tu vas à Paris${QM}`, 'Oui, je vais à Paris.', `Oui, j’${R('obj', 'y')} vais.`],
    [`Tu habites en France${QM}`, 'Oui, j’habite en France.', `Oui, j’${R('obj', 'y')} habite.`],
    [`Tu veux du café${QM}`, 'Oui, je veux du café.', `Oui, j’${R('obj', 'en')} veux.`],
    [`Tu as des frères${QM}`, 'Oui, j’ai deux frères.', `Oui, j’${R('obj', 'en')} ai deux.`],
  ])}
  <p>Two fixed phrases you’ll hear all the time: <b>Il y a</b> (there is / there are) and <b>On y va${QM}</b> (Shall we go?). With a negation: <i>Non, je <b>n’y</b> vais <b>pas</b>. Non, je <b>n’en</b> veux <b>pas</b>.</i></p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    [`Tu vas au marché${QM} Oui, j’y vais demain.`, 'Are you going to the market? Yes, I’m going (there) tomorrow.'],
    [`Il reste du pain${QM} Oui, il en reste un peu.`, 'Is there any bread left? Yes, there’s a little left.'],
    [`Accra${QM} J’y habite depuis dix ans.`, 'Accra? I’ve lived there for ten years.'],
    [`Des enfants${QM} Ils en ont trois.`, 'Children? They have three.'],
    [`On y va${QM}`, 'Shall we go?'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Je vais y.</s> → J’<b>y</b> vais. y goes before the verb.</li>
    <li><s>J’ai deux.</s> → J’<b>en</b> ai deux. With a number, en is required.</li>
    <li><s>Je y vais.</s> → <b>J’y</b> vais. je shrinks before y and en.</li>
    <li><s>Je ne y vais pas.</s> → Je <b>n’y</b> vais pas. ne shrinks too.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Parler: quick answers</h3>
    <p>${A2_TRY} Answer with y or en, out loud:</p>
    <ul>
      <li>Tu vas au travail en bus${QM} Oui, j’y …</li>
      <li>Tu bois du thé${QM} Oui, j’en … / Non, je n’en … pas.</li>
      <li>Tu as des cousins${QM} J’en ai …</li>
      <li>Tu es déjà allé(e) à Paris${QM}</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: `Tu vas à Lyon${QM} Oui, j’___ vais.`, opts: ['y', 'en', 'le'], a: 0, why: 'à Lyon is a place: <em>y</em>.' },
      { type: 'pick', q: `Tu veux de l’eau${QM} Oui, j’___ veux.`, opts: ['en', 'y', 'la'], a: 0, why: 'de l’eau (some water): <em>en</em>.' },
      { type: 'pick', q: `Tu as des sœurs${QM} Oui, j’en ai ___.`, opts: ['deux', 'deux sœurs', 'les deux'], a: 0, why: 'en replaces <em>sœurs</em>; the number stays.' },
      { type: 'pick', q: 'Which negation is right?', opts: ['Je n’y vais pas.', 'Je ne vais y pas.', 'Je n’y pas vais.'], a: 0, why: 'n’ + y + verb + pas.' },
      { type: 'order', q: 'Build: “Yes, I want some”', tiles: ['Oui,', 'j’en', 'veux'], a: 'Oui, j’en veux', why: 'je + en becomes <em>j’en</em>, before the verb.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { k: 'paris', f: 'pron' },
        chips: [
          { label: 'Question', key: 'k', opts: opts(Object.keys(YE), YE_LAB) },
          { label: 'Answer', key: 'f', opts: opts(Object.keys(YF), YF) },
        ],
        build({ k, f }) {
          const D = YE[k];
          if (f === 'full') {
            const s = subjTokens('je', D.full[0]);
            return {
              tokens: [['Y', 'oui,', 'conn'], s.S, ['V', D.full[0], 'verb'], ['O', D.full[1], 'obj'], ['d', '.', 'punct']],
              keys: ['Y', 'S', 'V', 'O', 'd'], pop: ['O'], tight: s.tight ? ['V'] : [],
              tag: D.q, en: 'the full answer repeats ' + (D.pr === 'y' ? 'the place' : 'the thing'),
              note: `The answer repeats ${D.what}. Switch to <b>with y / en</b> to shorten it.`,
            };
          }
          const neg = f === 'neg';
          const tokens = neg
            ? [['Y', 'non,', 'conn'], ['S', 'je', 'subj'], ['N', 'n’', 'neg'], ['O', D.pr, 'obj'], ['V', D.v, 'verb'], ['P', 'pas', 'neg']]
            : [['Y', 'oui,', 'conn'], ['S', 'j’', 'subj'], ['O', D.pr, 'obj'], ['V', D.v, 'verb']];
          if (D.after && !neg) tokens.push(['A', D.after, 'plain']);
          tokens.push(['d', '.', 'punct']);
          return {
            tokens, keys: tokens.map(t => t[0]), pop: ['O'], tight: ['O'],
            tag: `${D.what.replace(/<[^>]+>/g, '').replace(/ \(.*/, '')} → ${D.pr}`,
            en: neg ? `no, I don’t ${D.en.replace(/ \(.*/, '').replace('have two', 'have any')}` : `yes, I ${D.en}`,
            note: `<b class="r-obj">${D.pr}</b> replaces ${D.what} and sits before the verb. <i>${neg ? 'ne' : 'je'}</i> shrinks to <i>${neg ? 'n’' : 'j’'}</i> in front of it.` + (D.after && !neg ? ' The number <b>deux</b> stays at the end.' : '') + (D.after && neg ? ' With a negation the number goes: <i>je n’en ai pas</i> = I don’t have any.' : ''),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 15 (A2): Comparing: plus, moins, aussi … que, and the superlative
  // =====================================================================
  const CMP = { plus: 'plus … que', moins: 'moins … que', aussi: 'aussi … que', sup: 'le plus …' };
  const CADJ = {
    rapide: { en: 'fast', enC: { plus: 'faster', moins: 'less fast', aussi: 'as fast', sup: 'the fastest' } },
    cher: { en: 'expensive', enC: { plus: 'more expensive', moins: 'less expensive', aussi: 'as expensive', sup: 'the most expensive' } },
    confortable: { en: 'comfortable', enC: { plus: 'more comfortable', moins: 'less comfortable', aussi: 'as comfortable', sup: 'the most comfortable' } },
    bon: { en: 'good', enC: { plus: 'better', moins: 'not as good', aussi: 'as good', sup: 'the best' } },
  };

  MM.register({
    id: 'comparatif', day: 15, week: 2,
    vocab: [
      ['plus … que', 'more … than'], ['moins … que', 'less … than'], ['aussi … que', 'as … as'], ['meilleur', 'better'],
      ['rapide', 'fast'], ['cher', 'expensive'], ['le train', 'train', 'm'], ['la voiture', 'car', 'f'],
    ],
    title: 'Comparer: plus, moins, aussi',
    tagline: 'Plus rapide que, moins cher que, aussi bon que, and le plus rapide for the top.',
    prompt: 'Compare the train with the bus. Try bon with plus to see the one big exception.',
    body: `
<section>
  <p class="rule">plus / moins / aussi + adjective + que.</p>
  <p>French doesn’t add endings like English “-er”: it puts a word in front. <b>plus</b> (more), <b>moins</b> (less) or <b>aussi</b> (as) goes before the adjective, and <b>que</b> introduces the second thing. For the very top, add the article: <b>le plus</b>, <b>la plus</b>, <b>les plus</b>. The adjective still agrees as usual: <i>La voiture est plus chèr<b>e</b>.</i></p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Meaning', 'French', 'Example'], [
    ['more … than', R('conn', 'plus') + ' … ' + R('conn', 'que'), 'Le train est plus rapide que le bus.'],
    ['less … than', R('conn', 'moins') + ' … ' + R('conn', 'que'), 'Le bus est moins cher que le taxi.'],
    ['as … as', R('conn', 'aussi') + ' … ' + R('conn', 'que'), 'Le thé est aussi bon que le café.'],
    ['the most …', R('conn', 'le / la / les plus'), 'C’est le train le plus rapide.'],
    ['better / the best', R('obj', 'meilleur / le meilleur'), 'Ce café est meilleur que l’autre.'],
  ])}
  <p><b>bon</b> is irregular: never <i>plus bon</i>, always <b>meilleur</b> (better) and <b>le meilleur</b> (the best). <i>moins bon</i> and <i>aussi bon</i> are fine. <i>que</i> shrinks before a vowel: <i>plus grand <b>qu’</b>Ama</i>.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Le train est plus rapide que la voiture.', 'The train is faster than the car.'],
    ['À Accra, il fait plus chaud qu’à Paris.', 'It’s hotter in Accra than in Paris.'],
    ['Mon frère est aussi grand que moi.', 'My brother is as tall as me.'],
    ['C’est le meilleur restaurant du quartier.', 'It’s the best restaurant in the neighbourhood.'],
    ['Ce livre est moins intéressant que le film.', 'This book is less interesting than the film.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Le train est plus bon.</s> → Le train est <b>meilleur</b>. bon has its own comparative.</li>
    <li><s>plus rapide de le bus</s> → plus rapide <b>que</b> le bus. Comparisons use que.</li>
    <li><s>Elle est plus grand.</s> → Elle est plus grand<b>e</b>. The adjective still agrees.</li>
    <li>“in” after a superlative is <b>de</b>: <i>le plus grand <b>de</b> la ville</i>.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Écrire: two places</h3>
    <p>${A2_TRY} Compare your town with another one in four sentences:</p>
    <ul>
      <li>… est plus grand(e) que …</li>
      <li>La vie est moins chère à …</li>
      <li>Le climat est aussi … que …</li>
      <li>Le meilleur restaurant de ma ville, c’est …</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Le train est ___ rapide que le bus.', opts: ['plus', 'meilleur', 'le plus'], a: 0, why: 'more … than: <em>plus … que</em>.' },
      { type: 'pick', q: 'Ce gâteau est ___ que l’autre.', opts: ['meilleur', 'plus bon', 'bon plus'], a: 0, why: 'bon becomes <em>meilleur</em>.' },
      { type: 'pick', q: 'Le bus est moins cher ___ le taxi.', opts: ['que', 'de', 'comme'], a: 0, why: 'Comparisons use <em>que</em>.' },
      { type: 'pick', q: 'Ama est ___ grande que Kofi.', opts: ['aussi', 'autant', 'si'], a: 0, why: 'as … as with an adjective: <em>aussi … que</em>.' },
      { type: 'order', q: 'Build: “The car is less fast than the train”', tiles: ['La', 'voiture', 'est', 'moins', 'rapide', 'que', 'le', 'train'], a: 'La voiture est moins rapide que le train', why: '<em>moins</em> + adjective + <em>que</em>.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { c: 'plus', a: 'rapide' },
        chips: [
          { label: 'Compare', key: 'c', opts: opts(Object.keys(CMP), CMP) },
          { label: 'Adjectif', key: 'a', opts: opts(Object.keys(CADJ)) },
        ],
        build({ c, a }) {
          const A = CADJ[a], best = a === 'bon' && (c === 'plus' || c === 'sup');
          const sup = c === 'sup';
          let tokens, tag, note;
          if (best) {
            tokens = [['S', 'le train', 'subj'], ['V', 'est', 'verb'], ['A', sup ? 'le meilleur' : 'meilleur', 'obj']].concat(sup ? [] : [['Q', 'que', 'conn'], ['O', 'le bus', 'subj']]);
            tag = sup ? 'le plus bon → le meilleur' : 'plus bon → meilleur';
            note = `<b>bon</b> never takes plus: it becomes <b class="r-obj">${sup ? 'le meilleur' : 'meilleur'}</b>, like English “good → better → best”.`;
          } else if (sup) {
            tokens = [['S', 'le train', 'subj'], ['V', 'est', 'verb'], ['C', 'le plus', 'conn'], ['A', a, 'obj']];
            tag = 'le plus + adjective';
            note = `For the very top, put the article before <b class="r-conn">plus</b>. No <i>que</i>: nothing is being compared one to one.`;
          } else {
            tokens = [['S', 'le train', 'subj'], ['V', 'est', 'verb'], ['C', c, 'conn'], ['A', a, 'obj'], ['Q', 'que', 'conn'], ['O', 'le bus', 'subj']];
            tag = `${c} + ${a} + que`;
            note = `<b class="r-conn">${c}</b> goes before the adjective and <b class="r-conn">que</b> introduces the bus. The adjective itself doesn’t change.`;
          }
          tokens.push(['d', '.', 'punct']);
          return {
            tokens, keys: tokens.map(t => t[0]), pop: best ? ['A'] : ['C'],
            tag, en: `the train is ${A.enC[c]}${sup ? '' : /^(as|not as) /.test(A.enC[c]) ? ' as the bus' : ' than the bus'}`,
            note,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 16 (A2): Le futur simple
  // =====================================================================
  const FUT_END = ['ai', 'as', 'a', 'ons', 'ez', 'ont'];
  const FV = {
    parler: { stem: 'parler', rest: 'à Ama', en: 'will speak to Ama', how: 'infinitive + ending' },
    finir: { stem: 'finir', rest: 'demain', en: 'will finish tomorrow', how: 'infinitive + ending' },
    prendre: { stem: 'prendr', rest: 'le train', en: 'will take the train', how: '-re verbs drop the final e' },
    être: { stem: 'ser', rest: 'en retard', en: 'will be late', irr: true },
    aller: { stem: 'ir', rest: 'à Paris', en: 'will go to Paris', irr: true },
  };

  MM.register({
    id: 'futur-simple', day: 16, week: 2,
    vocab: [
      ['demain', 'tomorrow'], ['l’année prochaine', 'next year', 'f'], ['un jour', 'one day'], ['bientôt', 'soon'],
      ['en retard', 'late'], ['les vacances', 'holidays', 'f'], ['le voyage', 'trip', 'm'],
    ],
    title: 'Le futur simple',
    tagline: 'For plans and predictions: the whole infinitive + an ending. Je parlerai, nous finirons.',
    prompt: 'Pick a person and a verb. The infinitive stays whole, and an avoir-like ending is added.',
    body: `
<section>
  <p class="rule">Infinitive + -ai, -as, -a, -ons, -ez, -ont.</p>
  <p>In week 6 you met <i>aller + infinitive</i> for the near future (<i>je vais partir</i>). The <b>futur simple</b> is one word, for plans further ahead, promises and predictions. Take the <b>whole infinitive</b> and add endings that look like the present of avoir: <i>parler → je parler<b>ai</b></i>. Verbs ending in <b>-re</b> drop the final e: <i>prendre → je prendr<b>ai</b></i>. A handful have irregular stems, but the endings never change.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'Ending', 'parler', 'être (ser-)', 'aller (ir-)'], [
    ['je', '-ai', `parler${R('verb', 'ai')}`, `ser${R('verb', 'ai')}`, `ir${R('verb', 'ai')} (j’irai)`],
    ['tu', '-as', `parler${R('verb', 'as')}`, `ser${R('verb', 'as')}`, `ir${R('verb', 'as')}`],
    ['il / elle / on', '-a', `parler${R('verb', 'a')}`, `ser${R('verb', 'a')}`, `ir${R('verb', 'a')}`],
    ['nous', '-ons', `parler${R('verb', 'ons')}`, `ser${R('verb', 'ons')}`, `ir${R('verb', 'ons')}`],
    ['vous', '-ez', `parler${R('verb', 'ez')}`, `ser${R('verb', 'ez')}`, `ir${R('verb', 'ez')}`],
    ['ils / elles', '-ont', `parler${R('verb', 'ont')}`, `ser${R('verb', 'ont')}`, `ir${R('verb', 'ont')}`],
  ])}
  <p>Irregular stems worth learning: <i>avoir → aur-, faire → fer-, venir → viendr-, pouvoir → pourr-, vouloir → voudr-, voir → verr-</i>. Every future stem ends in <b>r</b>, which is the sound to listen for.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['L’année prochaine, je parlerai mieux français.', 'Next year I’ll speak better French.'],
    ['Nous prendrons le train de midi.', 'We’ll take the noon train.'],
    [`Tu seras à la maison ce soir${QM}`, 'Will you be home tonight?'],
    ['Un jour, ils iront au Ghana.', 'One day they’ll go to Ghana.'],
    ['Je t’appellerai demain.', 'I’ll call you tomorrow.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Je prendreai le train.</s> → Je <b>prendr</b>ai le train. -re verbs drop the e.</li>
    <li><s>J’allerai à Paris.</s> → <b>J’irai</b> à Paris. aller has the stem ir-.</li>
    <li><s>Je parlai demain.</s> → Je <b>parlerai</b> demain. Keep the whole infinitive.</li>
    <li>After <i>quand</i> about the future, French uses the future too: <i>Quand je <b>serai</b> à Paris, je t’appellerai.</i></li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Parler: your plans</h3>
    <p>${A2_TRY} Say four things about your future:</p>
    <ul>
      <li>L’année prochaine, je …</li>
      <li>Cet été, nous irons à …</li>
      <li>Dans cinq ans, je serai …</li>
      <li>Un jour, j’aurai …</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Demain, nous ___ le bus.', opts: ['prendrons', 'prendreons', 'prenons'], a: 0, why: 'prendre drops its e: <em>prendr-ons</em>.' },
      { type: 'pick', q: 'L’année prochaine, je ___ en France.', opts: ['serai', 'étais', 'suis'], a: 0, why: 'être has the future stem <em>ser-</em>.' },
      { type: 'pick', q: 'Un jour, ils ___ au Ghana.', opts: ['iront', 'alleront', 'vont'], a: 0, why: 'aller has the future stem <em>ir-</em>.' },
      { type: 'pick', q: 'Tu ___ ton travail ce soir.', opts: ['finiras', 'finissais', 'finis'], a: 0, why: 'Infinitive <em>finir</em> + <em>-as</em>.' },
      { type: 'order', q: 'Build: “I will speak to Ama”', tiles: ['Je', 'parlerai', 'à', 'Ama'], a: 'Je parlerai à Ama', why: 'parler + <em>-ai</em>.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'je', v: 'parler' },
        chips: [{ label: 'Person', key: 'p', opts: opts(PERS, PERS_LAB) }, { label: 'Verbe', key: 'v', opts: opts(Object.keys(FV)) }],
        build({ p, v }) {
          const D = FV[v], end = FUT_END[PERS.indexOf(p)], form = D.stem + end;
          const s = subjTokens(p, form);
          return {
            tokens: [s.S, ['V', form, 'verb'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'V', 'O', 'd'], pop: ['V'], tight: s.tight ? ['V'] : [],
            tag: `${D.stem}- + ${end}` + (s.tight ? ' · je → j’' : ''),
            en: `${PERS_EN[p]} + ${D.en}`,
            note: D.irr
              ? `<b>${v}</b> has the irregular future stem <b>${D.stem}-</b>, then the normal ending <b class="r-verb">-${end}</b>.`
              : `${D.how}: <b>${D.stem}-</b> + <b class="r-verb">-${end}</b>.`,
          };
        },
      });
    },
  });
})();
