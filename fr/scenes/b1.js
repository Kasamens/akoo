/* Akoo Français, level B1 (weeks 17-24): one rule a week, as painted 3D worlds.
 * Uses the engine in shared/app.js and the shared kit in shared/kit.js (window.GK).
 * B1 goal: tell a story, give your opinion with reasons, talk about wishes and what-ifs.
 * All example sentences are original. Typography: a thin space ( ) goes before ? ! : ; as in French print.
 */
(function () {
  'use strict';
  const { ex, table, R, chipScene } = window.GK;
  const B1_TRY = 'B1 goal: tell a story, give your opinion with reasons, and talk about wishes and what-ifs.';
  const opts = (list, lab) => list.map(v => ({ v, label: lab ? lab[v] : v }));
  const QM = ' ?';
  const vowel = w => /^[aeiouyhàâéèêëîïôûù]/i.test(w);

  const PERS = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
  const PERS_LAB = { je: 'je', tu: 'tu', il: 'il/elle/on', nous: 'nous', vous: 'vous', ils: 'ils/elles' };
  const PERS_EN = { je: 'I', tu: 'you', il: 'he', nous: 'we', vous: 'you', ils: 'they' };
  const subjTok = (key, p, next) => (p === 'je' && vowel(next)) ? { t: [key, 'j’', 'subj'], tight: true } : { t: [key, p, 'subj'], tight: false };

  // =====================================================================
  // Week 17 (B1): Le subjonctif présent
  // =====================================================================
  const TRIG = {
    faut: { w: 'il faut', en: 'it’s necessary that', lab: 'il faut que' },
    important: { w: 'c’est important', en: 'it’s important that', lab: 'c’est important que' },
    veut: { w: 'ma mère veut', en: 'my mother wants', lab: 'ma mère veut que' },
  };
  const SUBJ_END = ['e', 'es', 'e', 'ions', 'iez', 'ent'];
  const SV = {
    parler: { stem: 'parl', ils: 'parlent', rest: 'à Ama', en: 'speak to Ama' },
    finir: { stem: 'finiss', ils: 'finissent', rest: 'ce soir', en: 'finish tonight' },
    faire: { f: ['fasse', 'fasses', 'fasse', 'fassions', 'fassiez', 'fassent'], rest: 'les courses', en: 'do the shopping', irr: 'fass-' },
    être: { f: ['sois', 'sois', 'soit', 'soyons', 'soyez', 'soient'], rest: 'à l’heure', en: 'be on time', irr: 'irregular' },
    aller: { f: ['aille', 'ailles', 'aille', 'allions', 'alliez', 'aillent'], rest: 'chez le médecin', en: 'go to the doctor', irr: 'aill- / all-' },
  };

  MM.register({
    id: 'subjonctif', day: 17, week: 3,
    vocab: [
      ['il faut que', 'it’s necessary that, (someone) must'], ['vouloir que', 'to want (someone) to'], ['bien que', 'although'],
      ['avant que', 'before'], ['pour que', 'so that'], ['le médecin', 'doctor', 'm'], ['à l’heure', 'on time'],
    ],
    title: 'Le subjonctif',
    tagline: 'After il faut que, je veux que and other wishes or needs, the verb switches mood: que tu fasses.',
    prompt: 'Pick a trigger, a person and a verb. The verb after que changes into the subjunctive.',
    body: `
<section>
  <p class="rule">Need, wish or feeling + que → subjunctive.</p>
  <p>The subjunctive is a second set of verb forms for things that aren’t stated as facts: what must happen, what someone wants, how someone feels about it. It always comes after <b>que</b>, after expressions like <i>il faut que, je veux que, je suis content(e) que, bien que, pour que, avant que</i>. To build it, take the <b>ils</b> form of the present, remove <b>-ent</b>, and add <b>-e, -es, -e, -ions, -iez, -ent</b>: <i>ils finissent → que je finisse</i>. A few common verbs are irregular: <i>être, avoir, faire, aller, pouvoir, savoir, vouloir</i>.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['que …', 'parler', 'finir', 'faire', 'être'], [
    ['que je', `parl${R('verb', 'e')}`, `finiss${R('verb', 'e')}`, 'fasse', 'sois'],
    ['que tu', `parl${R('verb', 'es')}`, `finiss${R('verb', 'es')}`, 'fasses', 'sois'],
    ['qu’il / qu’elle', `parl${R('verb', 'e')}`, `finiss${R('verb', 'e')}`, 'fasse', 'soit'],
    ['que nous', `parl${R('verb', 'ions')}`, `finiss${R('verb', 'ions')}`, 'fassions', 'soyons'],
    ['que vous', `parl${R('verb', 'iez')}`, `finiss${R('verb', 'iez')}`, 'fassiez', 'soyez'],
    ['qu’ils / qu’elles', `parl${R('verb', 'ent')}`, `finiss${R('verb', 'ent')}`, 'fassent', 'soient'],
  ])}
  <p>When both parts have the same subject, French uses the infinitive instead: <i>Je veux <b>partir</b></i>, never <s>je veux que je parte</s>. Statements of fact and belief take the normal indicative: <i>Je pense qu’il <b>est</b> là.</i></p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Il faut que tu finisses ce dossier avant vendredi.', 'You have to finish this file before Friday.'],
    ['Ma mère veut que je sois à l’heure.', 'My mother wants me to be on time.'],
    ['Je suis content que vous soyez là.', 'I’m glad you’re here.'],
    ['Bien qu’il fasse froid, on sort.', 'Although it’s cold, we’re going out.'],
    ['Parle lentement pour qu’Ama comprenne.', 'Speak slowly so that Ama understands.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Il faut que tu fais les courses.</s> → Il faut que tu <b>fasses</b> les courses.</li>
    <li><s>Je veux que je pars.</s> → Je veux <b>partir</b>. Same subject: use the infinitive.</li>
    <li><s>Je pense qu’il soit malade.</s> → Je pense qu’il <b>est</b> malade. A belief stated as fact takes the indicative.</li>
    <li>For <i>-er</i> verbs, je, tu, il and ils sound the same as the present: the difference shows in irregular verbs and with nous and vous.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Parler: advice for a friend</h3>
    <p>${B1_TRY} A friend is moving to France. Give four pieces of advice:</p>
    <ul>
      <li>Il faut que tu … (apprendre / trouver / faire)</li>
      <li>C’est important que tu sois …</li>
      <li>Je voudrais que tu …</li>
      <li>Avant que tu partes, …</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Il faut que nous ___ à l’heure.', opts: ['soyons', 'sommes', 'serons'], a: 0, why: 'il faut que → subjunctive: <em>soyons</em>.' },
      { type: 'pick', q: 'Je veux que tu ___ tes devoirs.', opts: ['fasses', 'fais', 'feras'], a: 0, why: 'faire is irregular: que tu <em>fasses</em>.' },
      { type: 'pick', q: 'Je veux ___ tôt demain.', opts: ['partir', 'que je parte', 'que je pars'], a: 0, why: 'Same subject: use the <em>infinitive</em>.' },
      { type: 'pick', q: 'Je pense qu’elle ___ raison.', opts: ['a', 'ait', 'avait eu'], a: 0, why: 'penser que states a belief: indicative <em>a</em>.' },
      { type: 'order', q: 'Build: “You have to finish tonight”', tiles: ['Il', 'faut', 'que', 'tu', 'finisses', 'ce', 'soir'], a: 'Il faut que tu finisses ce soir', why: 'il faut que + subjunctive <em>finisses</em>.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { t: 'faut', p: 'tu', v: 'faire' },
        chips: [
          { label: 'Trigger', key: 't', opts: Object.keys(TRIG).map(k => ({ v: k, label: TRIG[k].lab })) },
          { label: 'Person', key: 'p', opts: opts(PERS, PERS_LAB) },
          { label: 'Verbe', key: 'v', opts: opts(Object.keys(SV)) },
        ],
        build({ t, p, v }) {
          const T = TRIG[t], D = SV[v], i = PERS.indexOf(p);
          const form = D.f ? D.f[i] : D.stem + SUBJ_END[i];
          const qEl = vowel(p);                         // que il -> qu’il
          const s = subjTok('S', p, form);
          const tight = [].concat(qEl ? ['S'] : [], s.tight ? ['V'] : []);
          return {
            tokens: [['T', T.w, 'plain'], ['Q', qEl ? 'qu’' : 'que', 'conn'], s.t, ['V', form, 'verb'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['T', 'Q', 'S', 'V', 'O', 'd'], pop: ['V'], tight,
            tag: D.irr ? `${v}: ${D.irr}` : `${D.stem} + ${SUBJ_END[i]}`,
            en: `${T.en} ${PERS_EN[p]} + ${D.en}`,
            note: D.irr
              ? `<b>${v}</b> has an irregular subjunctive: <b class="r-verb">${form}</b>.`
              : `<i>ils ${D.ils}</i> minus <i>-ent</i> gives <b>${D.stem}-</b>, then the subjunctive ending <b class="r-verb">-${SUBJ_END[i]}</b>.` + (['nous', 'vous'].includes(p) ? ' With nous and vous it looks like the imparfait.' : ''),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 18 (B1): Le conditionnel présent
  // =====================================================================
  const IMP_END = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'];
  const CV = {
    vouloir: { stem: 'voudr', rest: 'un café', en: 'would like a coffee', irr: true },
    aimer: { stem: 'aimer', rest: 'voyager', en: 'would love to travel' },
    pouvoir: { stem: 'pourr', rest: 'venir demain', en: 'could come tomorrow', irr: true },
    devoir: { stem: 'devr', rest: 'partir plus tôt', en: 'should leave earlier', irr: true },
  };

  MM.register({
    id: 'conditionnel', day: 18, week: 3,
    vocab: [
      ['je voudrais', 'I would like'], ['j’aimerais', 'I would love'], ['pourriez-vous … ?', 'could you …?'], ['tu devrais', 'you should'],
      ['à ta place', 'if I were you'], ['le conseil', 'advice', 'm'], ['volontiers', 'gladly'],
    ],
    title: 'Le conditionnel',
    tagline: 'Polite requests, wishes and advice: future stem + imparfait endings. Je voudrais, tu devrais.',
    prompt: 'Pick a person and a verb. The stem is the future stem, the ending is the imparfait one.',
    body: `
<section>
  <p class="rule">Future stem + imparfait endings: -ais, -ais, -ait, -ions, -iez, -aient.</p>
  <p>The conditional is a mix of two forms you already know. Take the <b>future stem</b> (week 16: the infinitive, or an irregular stem like <i>voudr-, pourr-, devr-, ser-, aur-, ir-</i>) and add the <b>imparfait endings</b> (week 11). It softens what you say: <i>je veux</i> sounds blunt, <i>je <b>voudrais</b></i> is polite. It also gives advice (<i>tu <b>devrais</b> dormir</i>) and talks about wishes and imagined situations (<i>j’<b>aimerais</b> vivre à Paris</i>).</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'Ending', 'vouloir', 'aimer', 'pouvoir'], [
    ['je', '-ais', `voudr${R('verb', 'ais')}`, `aimer${R('verb', 'ais')} (j’aimerais)`, `pourr${R('verb', 'ais')}`],
    ['tu', '-ais', `voudr${R('verb', 'ais')}`, `aimer${R('verb', 'ais')}`, `pourr${R('verb', 'ais')}`],
    ['il / elle / on', '-ait', `voudr${R('verb', 'ait')}`, `aimer${R('verb', 'ait')}`, `pourr${R('verb', 'ait')}`],
    ['nous', '-ions', `voudr${R('verb', 'ions')}`, `aimer${R('verb', 'ions')}`, `pourr${R('verb', 'ions')}`],
    ['vous', '-iez', `voudr${R('verb', 'iez')}`, `aimer${R('verb', 'iez')}`, `pourr${R('verb', 'iez')}`],
    ['ils / elles', '-aient', `voudr${R('verb', 'aient')}`, `aimer${R('verb', 'aient')}`, `pourr${R('verb', 'aient')}`],
  ])}
  <p>Listen for the difference from the future: <i>je voudr<b>ai</b></i> (I will want) and <i>je voudr<b>ais</b></i> (I would like) differ by one letter, and in speech often not at all, so context decides.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Je voudrais un café et un croissant, s’il vous plaît.', 'I’d like a coffee and a croissant, please.'],
    [`Pourriez-vous parler plus lentement${QM}`, 'Could you speak more slowly?'],
    ['Tu devrais te reposer un peu.', 'You should rest a little.'],
    ['Nous aimerions visiter le Ghana un jour.', 'We’d love to visit Ghana one day.'],
    ['À ta place, je prendrais le train.', 'If I were you, I’d take the train.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Je veux un café.</s> in a shop sounds rude → Je <b>voudrais</b> un café.</li>
    <li><s>Je pouvrais venir.</s> → Je <b>pourrais</b> venir. pouvoir has the stem pourr-.</li>
    <li><s>Tu devras dormir plus.</s> (you will have to) → Tu <b>devrais</b> dormir plus (you should).</li>
    <li>Never put the conditional right after <i>si</i>: that’s next week’s rule.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Parler: polite and wishful</h3>
    <p>${B1_TRY} Say four sentences:</p>
    <ul>
      <li>Order something politely: Je voudrais …</li>
      <li>Ask a favour: Pourriez-vous …${QM}</li>
      <li>Give advice: Tu devrais …</li>
      <li>A dream: J’aimerais un jour …</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Je ___ une table pour deux, s’il vous plaît.', opts: ['voudrais', 'voudrai', 'veux'], a: 0, why: 'Polite request: conditional <em>voudrais</em>.' },
      { type: 'pick', q: `Tu ___ m’aider${QM}`, opts: ['pourrais', 'pouvrais', 'pourras'], a: 0, why: 'pouvoir: stem <em>pourr-</em> + <em>-ais</em>.' },
      { type: 'pick', q: 'Vous ___ dormir plus, vous avez l’air fatigué.', opts: ['devriez', 'devez', 'devrez'], a: 0, why: 'Advice: conditional <em>devriez</em>.' },
      { type: 'pick', q: 'Nous ___ vivre à la mer.', opts: ['aimerions', 'aimions', 'aimerons'], a: 0, why: 'A wish: <em>aimer-</em> + <em>-ions</em>.' },
      { type: 'order', q: 'Build: “I would like a coffee”', tiles: ['Je', 'voudrais', 'un', 'café'], a: 'Je voudrais un café', why: 'vouloir → <em>voudrais</em>.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'je', v: 'vouloir' },
        chips: [{ label: 'Person', key: 'p', opts: opts(PERS, PERS_LAB) }, { label: 'Verbe', key: 'v', opts: opts(Object.keys(CV)) }],
        build({ p, v }) {
          const D = CV[v], end = IMP_END[PERS.indexOf(p)], form = D.stem + end;
          const s = subjTok('S', p, form);
          return {
            tokens: [s.t, ['V', form, 'verb'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'V', 'O', 'd'], pop: ['V'], tight: s.tight ? ['V'] : [],
            tag: `${D.stem}- + ${end}`,
            en: `${PERS_EN[p]} + ${D.en}`,
            note: `Future stem <b>${D.stem}-</b>${D.irr ? ' (irregular)' : ' (the infinitive)'} plus the imparfait ending <b class="r-verb">-${end}</b>.`,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 19 (B1): Si … : real and imagined conditions
  // =====================================================================
  const SIT = {
    temps: { lab: 'avoir le temps → voyager', s1: 'je', real: ['ai', 'le temps'], unreal: ['avais', 'le temps'], m: { real: ['voyagerai', ''], unreal: ['voyagerais', ''] }, en: ['have time', 'travel'] },
    loto: { lab: 'gagner au loto → acheter une maison', s1: 'je', real: ['gagne', 'au loto'], unreal: ['gagnais', 'au loto'], m: { real: ['achèterai', 'une maison'], unreal: ['achèterais', 'une maison'] }, en: ['win the lottery', 'buy a house'] },
    pluie: { lab: 'pleuvoir → rester à la maison', s1: 'il', real: ['pleut', ''], unreal: ['pleuvait', ''], m: { real: ['resterai', 'à la maison'], unreal: ['resterais', 'à la maison'] }, en: ['rain', 'stay at home'] },
  };
  const SI_T = { real: 'possible: si + présent', unreal: 'imagined: si + imparfait' };

  MM.register({
    id: 'si-hypothese', day: 19, week: 3,
    vocab: [
      ['si', 'if'], ['s’il', 'if he / if it'], ['gagner au loto', 'to win the lottery'], ['pleuvoir', 'to rain'],
      ['avoir le temps', 'to have time'], ['la maison', 'house, home', 'f'], ['à ta place', 'if I were you'],
    ],
    title: 'Si … : hypothèses',
    tagline: 'Si + présent → futur for what may happen; si + imparfait → conditionnel for what you imagine.',
    prompt: 'Switch between a possible and an imagined situation. Both verbs change together.',
    body: `
<section>
  <p class="rule">si + présent, futur. si + imparfait, conditionnel.</p>
  <p>French pairs the tenses after <b>si</b> (if) strictly. For something that may really happen, use the <b>present</b> after si and the <b>future</b> in the result: <i>Si j’ai le temps, je voyagerai.</i> For something imagined or unlikely, use the <b>imparfait</b> after si and the <b>conditional</b> in the result: <i>Si j’avais le temps, je voyagerais.</i> The order of the two halves can swap, but the pairing never does. <b>si</b> shrinks only before <i>il</i> and <i>ils</i>: <i>s’il pleut</i>.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Situation', 'After si', 'Result', 'Example'], [
    ['possible', R('verb', 'présent'), R('verb2', 'futur'), 'Si j’ai le temps, je voyagerai.'],
    ['imagined', R('verb', 'imparfait'), R('verb2', 'conditionnel'), 'Si j’avais le temps, je voyagerais.'],
    ['general truth', R('verb', 'présent'), R('verb2', 'présent'), 'Si on chauffe l’eau, elle bout.'],
  ])}
  <p>The golden rule: <b>never a future or conditional right after si</b> when it means “if”. <s>Si j’aurais le temps</s> is one of the most common mistakes, even among French speakers.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['S’il fait beau demain, on ira à la plage.', 'If the weather’s nice tomorrow, we’ll go to the beach.'],
    ['Si j’étais riche, j’achèterais une maison à Accra.', 'If I were rich, I’d buy a house in Accra.'],
    ['Si tu veux, je t’aiderai.', 'If you like, I’ll help you.'],
    [`Qu’est-ce que tu ferais si tu gagnais au loto${QM}`, 'What would you do if you won the lottery?'],
    ['Si nous habitions plus près, nous nous verrions plus souvent.', 'If we lived closer, we’d see each other more often.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Si j’aurais le temps, je viendrais.</s> → Si j’<b>avais</b> le temps, je viendrais.</li>
    <li><s>Si il pleut …</s> → <b>S’il</b> pleut … si shrinks before il.</li>
    <li><s>Si j’ai de l’argent, j’achèterais …</s> → mix of types: <i>j’achèterai</i> (possible) or <i>si j’avais</i> (imagined).</li>
    <li><i>si</i> does not shrink before <i>elle</i> or <i>on</i>: <i>si elle vient, si on part</i>.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Parler: what would you do?</h3>
    <p>${B1_TRY} Finish each sentence, out loud:</p>
    <ul>
      <li>Si j’avais plus de temps, je …</li>
      <li>Si je parlais parfaitement français, je …</li>
      <li>S’il fait beau ce week-end, je …</li>
      <li>Si tu viens au Ghana, je te …</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Si j’___ le temps, je t’appellerais.', opts: ['avais', 'aurais', 'ai'], a: 0, why: 'Imagined: si + <em>imparfait</em>.' },
      { type: 'pick', q: 'S’il pleut, nous ___ à la maison.', opts: ['resterons', 'resterions', 'restions'], a: 0, why: 'Possible: si + présent → <em>futur</em>.' },
      { type: 'pick', q: 'Si tu étais riche, qu’est-ce que tu ___ ?', opts: ['ferais', 'feras', 'faisais'], a: 0, why: 'si + imparfait → <em>conditionnel</em>.' },
      { type: 'pick', q: '___ arrive tôt, on partira à huit heures.', opts: ['S’il', 'Si il', 'Si’l'], a: 0, why: 'si + il → <em>s’il</em>.' },
      { type: 'order', q: 'Build: “If I were rich, I would travel”', tiles: ['Si', 'j’étais', 'riche,', 'je', 'voyagerais'], a: 'Si j’étais riche, je voyagerais', why: 'Imagined: imparfait, then conditionnel.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { k: 'temps', t: 'real' },
        chips: [
          { label: 'Situation', key: 'k', opts: Object.keys(SIT).map(k => ({ v: k, label: SIT[k].lab })) },
          { label: 'Type', key: 't', opts: opts(Object.keys(SI_T), SI_T) },
        ],
        build({ k, t }) {
          const D = SIT[k], c = D[t], m = D.m[t];
          const siEl = D.s1 === 'il';
          const s1 = D.s1 === 'je' && vowel(c[0]) ? 'j’' : D.s1;
          const s2 = vowel(m[0]) ? 'j’' : 'je';
          const tokens = [['C', siEl ? 's’' : 'si', 'conn'], ['S1', s1, 'subj'], ['V1', c[0], 'verb']]
            .concat(c[1] ? [['O1', c[1], 'obj']] : [], [['k', ',', 'punct'], ['S2', s2, 'subj'], ['V2', m[0], 'verb2']], m[1] ? [['O2', m[1], 'obj']] : [], [['d', '.', 'punct']]);
          const tight = [].concat(siEl ? ['S1'] : [], s1 === 'j’' ? ['V1'] : [], s2 === 'j’' ? ['V2'] : []);
          return {
            tokens, keys: tokens.map(x => x[0]), pop: ['V1', 'V2'], tight,
            tag: t === 'real' ? 'présent → futur' : 'imparfait → conditionnel',
            en: t === 'real' ? `if ${D.s1 === 'il' ? 'it rains' : 'I ' + D.en[0]}, I will ${D.en[1]}` : `if ${D.s1 === 'il' ? 'it rained' : 'I ' + ({ 'have time': 'had time', 'win the lottery': 'won the lottery' })[D.en[0]]}, I would ${D.en[1]}`,
            note: t === 'real'
              ? `A real possibility: <b class="r-verb">${c[0]}</b> (present) after si, <b class="r-verb2">${m[0]}</b> (future) in the result.`
              : `An imagined situation: <b class="r-verb">${c[0]}</b> (imparfait) after si, <b class="r-verb2">${m[0]}</b> (conditional) in the result.` + (siEl ? ' <i>si</i> shrinks to <i>s’</i> before <i>il</i>.' : ''),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 20 (B1): Relative pronouns qui, que, où, dont
  // =====================================================================
  const REL = {
    qui: { ante: 'l’ami', two: [['il', 'subj'], ['habite à Lyon', 'verb']], one: [['qui', 'subj'], ['habite à Lyon', 'verb']], en: 'the friend who lives in Lyon', why: '<b>qui</b> is the subject of the second part: the friend lives in Lyon.' },
    que: { ante: 'l’ami', two: [['je l’ai rencontré à Lyon', 'verb']], one: [['que', 'obj'], ['j’ai rencontré à Lyon', 'verb']], en: 'the friend (that) I met in Lyon', why: '<b>que</b> is the object: I met him. Unlike English, it can never be left out.' },
    où: { ante: 'le café', two: [['je travaille dans ce café', 'verb']], one: [['où', 'conn'], ['je travaille', 'verb']], en: 'the café where I work', why: '<b>où</b> replaces a place (and also a time: <i>le jour où …</i>).' },
    dont: { ante: 'le livre', two: [['je t’ai parlé de ce livre', 'verb']], one: [['dont', 'conn'], ['je t’ai parlé', 'verb']], en: 'the book I told you about', why: '<b>dont</b> replaces <i>de</i> + the noun: parler <b>de</b> quelque chose.' },
  };
  const RF = { two: 'two sentences', one: 'one sentence' };

  MM.register({
    id: 'relatifs', day: 20, week: 3,
    vocab: [
      ['qui', 'who, which (subject)'], ['que', 'that, whom (object)'], ['où', 'where, when'], ['dont', 'of which, whose, about which'],
      ['rencontrer', 'to meet'], ['l’ami', 'friend', 'm'], ['le livre', 'book', 'm'],
    ],
    title: 'Qui, que, où, dont',
    tagline: 'Join two sentences into one: c’est l’ami qui habite à Lyon, le livre dont je t’ai parlé.',
    prompt: 'Pick a relative pronoun, then join the two sentences. Watch the repeated part collapse into one small block.',
    body: `
<section>
  <p class="rule">qui = subject, que = object, où = place or time, dont = de + noun.</p>
  <p>Relative pronouns join two sentences that share a noun. Which one you use depends on the job the shared noun does in the second sentence. If it’s the <b>subject</b> (<i>il habite …</i>), use <b>qui</b>. If it’s the <b>object</b> (<i>je l’ai rencontré</i>), use <b>que</b>. For a <b>place or time</b>, use <b>où</b>. If the verb needs <b>de</b> (<i>parler de, avoir besoin de</i>), use <b>dont</b>.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Two sentences', 'Pronoun', 'One sentence'], [
    ['C’est l’ami. <b>Il</b> habite à Lyon.', R('subj', 'qui'), 'C’est l’ami <b>qui</b> habite à Lyon.'],
    ['C’est l’ami. Je <b>l’</b>ai rencontré.', R('obj', 'que'), 'C’est l’ami <b>que</b> j’ai rencontré.'],
    ['C’est le café. Je travaille <b>dans ce café</b>.', R('conn', 'où'), 'C’est le café <b>où</b> je travaille.'],
    ['C’est le livre. Je t’ai parlé <b>de ce livre</b>.', R('conn', 'dont'), 'C’est le livre <b>dont</b> je t’ai parlé.'],
  ])}
  <p><b>que</b> shrinks to <b>qu’</b> before a vowel (<i>le film qu’on a vu</i>); <b>qui</b> never does (<i>l’ami qui arrive</i>).</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['J’ai une sœur qui habite à Kumasi.', 'I have a sister who lives in Kumasi.'],
    ['Le gâteau que tu as fait est délicieux.', 'The cake you made is delicious.'],
    ['C’est la ville où je suis né.', 'It’s the town where I was born.'],
    ['Voilà l’outil dont j’ai besoin.', 'Here’s the tool I need.'],
    ['Je me souviens du jour où on s’est rencontrés.', 'I remember the day we met.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>C’est l’ami je t’ai parlé.</s> → C’est l’ami <b>dont</b> je t’ai parlé. The pronoun can’t be left out.</li>
    <li><s>Le film qui j’ai vu.</s> → Le film <b>que</b> j’ai vu. “I” is the subject, so the film is the object.</li>
    <li><s>Le livre que j’ai besoin.</s> → Le livre <b>dont</b> j’ai besoin. avoir besoin <b>de</b>.</li>
    <li><s>l’ami qu’habite …</s> → l’ami <b>qui</b> habite. qui never shrinks.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Écrire: describe your town</h3>
    <p>${B1_TRY} Write four sentences, each with a different pronoun:</p>
    <ul>
      <li>C’est une ville qui …</li>
      <li>Le plat que je préfère, c’est …</li>
      <li>Il y a un café où …</li>
      <li>La chose dont je suis le plus fier / fière, c’est …</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'J’ai un collègue ___ parle cinq langues.', opts: ['qui', 'que', 'dont'], a: 0, why: 'The colleague speaks: subject → <em>qui</em>.' },
      { type: 'pick', q: 'Le film ___ nous avons vu était long.', opts: ['que', 'qui', 'où'], a: 0, why: 'We saw it: object → <em>que</em>.' },
      { type: 'pick', q: 'C’est le restaurant ___ on a dîné samedi.', opts: ['où', 'que', 'dont'], a: 0, why: 'A place → <em>où</em>.' },
      { type: 'pick', q: 'Voilà le livre ___ j’ai besoin.', opts: ['dont', 'que', 'qui'], a: 0, why: 'avoir besoin de → <em>dont</em>.' },
      { type: 'order', q: 'Build: “It’s the café where I work”', tiles: ['C’est', 'le', 'café', 'où', 'je', 'travaille'], a: 'C’est le café où je travaille', why: 'A place → <em>où</em>.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { r: 'qui', f: 'two' },
        chips: [
          { label: 'Pronom', key: 'r', opts: opts(Object.keys(REL)) },
          { label: 'Form', key: 'f', opts: opts(Object.keys(RF), RF) },
        ],
        build({ r, f }) {
          const D = REL[r];
          const head = [['A', 'c’est', 'plain'], ['N', D.ante, 'obj']];
          if (f === 'two') {
            const rest = D.two.map((x, i) => [`B${i}`, i ? x[0] : x[0].charAt(0).toUpperCase() + x[0].slice(1), x[1]]); // a new sentence
            const tokens = head.concat([['d1', '.', 'punct']], rest, [['d', '.', 'punct']]);
            return {
              tokens, keys: tokens.map(x => x[0]), pop: ['N'],
              tag: 'two sentences', en: D.en.replace(/^the /, 'it’s the '),
              note: `<i>${D.ante}</i> is named twice. Switch to <b>one sentence</b> to replace the second mention with <b>${r}</b>.`,
            };
          }
          const rest = D.one.map((x, i) => [`J${i}`, x[0], x[1]]);
          const tokens = head.concat(rest, [['d', '.', 'punct']]);
          return {
            tokens, keys: tokens.map(x => x[0]), pop: ['J0'],
            tag: `${r}`, en: `it’s ${D.en}`,
            note: D.why,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 21 (B1): Le plus-que-parfait
  // =====================================================================
  const AV_IMP = ['avais', 'avais', 'avait', 'avions', 'aviez', 'avaient'];
  const ET_IMP = ['étais', 'étais', 'était', 'étions', 'étiez', 'étaient'];
  const PQ = {
    manger: { pp: 'mangé', aux: 'avoir', rest: 'le gâteau', en: 'had already eaten the cake' },
    finir: { pp: 'fini', aux: 'avoir', rest: 'le travail', en: 'had already finished work' },
    partir: { pp: 'parti', aux: 'être', rest: '', en: 'had already left' },
    rentrer: { pp: 'rentré', aux: 'être', rest: 'à la maison', en: 'had already gone home' },
  };

  MM.register({
    id: 'plus-que-parfait', day: 21, week: 3,
    vocab: [
      ['déjà', 'already'], ['avant', 'before'], ['quand', 'when'], ['rentrer', 'to go / come home'],
      ['le gâteau', 'cake', 'm'], ['le travail', 'work', 'm'],
    ],
    title: 'Le plus-que-parfait',
    tagline: 'The past before the past: avoir or être in the imparfait + participle. Il était déjà parti.',
    prompt: 'Ama arrived at a certain moment. Pick a person and an action that had already happened before that.',
    body: `
<section>
  <p class="rule">avoir / être in the imparfait + past participle.</p>
  <p>When you tell a story in the past, the plus-que-parfait goes one step further back: something that had <b>already</b> happened before the moment you’re describing. It’s built exactly like the passé composé, with the auxiliary in the <b>imparfait</b> instead of the present: <i>j’ai mangé → j’<b>avais</b> mangé</i>, <i>il est parti → il <b>était</b> parti</i>. The same verbs take être, and the same agreement rules apply.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'avoir', 'être', 'Example'], [
    ['je', R('verb', 'avais'), R('verb', 'étais'), 'j’avais mangé / j’étais parti(e)'],
    ['tu', R('verb', 'avais'), R('verb', 'étais'), 'tu avais fini'],
    ['il / elle', R('verb', 'avait'), R('verb', 'était'), 'elle était rentrée'],
    ['nous', R('verb', 'avions'), R('verb', 'étions'), 'nous avions vu'],
    ['vous', R('verb', 'aviez'), R('verb', 'étiez'), 'vous étiez arrivés'],
    ['ils / elles', R('verb', 'avaient'), R('verb', 'étaient'), 'ils étaient partis'],
  ])}
  <p><b>déjà</b> (already) sits between the auxiliary and the participle: <i>j’avais <b>déjà</b> mangé</i>. The plus-que-parfait is also used after <i>si</i> for regrets: <i>Si j’avais su …</i> (If I had known …).</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Quand je suis arrivé à la gare, le train était déjà parti.', 'When I got to the station, the train had already left.'],
    ['Elle m’a dit qu’elle avait fini le livre.', 'She told me she had finished the book.'],
    ['Nous avions déjà mangé quand ils ont appelé.', 'We had already eaten when they called.'],
    ['Je n’avais jamais vu la mer avant ce voyage.', 'I had never seen the sea before that trip.'],
    ['Si j’avais su, je serais venu plus tôt.', 'If I had known, I would have come earlier.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Quand Ama est arrivée, Kofi est déjà parti.</s> → Kofi <b>était</b> déjà parti. The earlier action needs the plus-que-parfait.</li>
    <li><s>J’avais déjà partie.</s> → J’<b>étais</b> déjà parti(e). partir takes être.</li>
    <li><s>J’avais mangé déjà.</s> → J’avais <b>déjà</b> mangé. déjà comes before the participle.</li>
    <li>In speech French often simplifies with the passé composé when the order is obvious; in writing, keep the plus-que-parfait.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Écrire: too late</h3>
    <p>${B1_TRY} Write a short story of four sentences about arriving too late:</p>
    <ul>
      <li>Hier, je suis arrivé(e) à … à … heures.</li>
      <li>Mais le film / le train / la fête avait déjà …</li>
      <li>Mes amis étaient déjà …</li>
      <li>Je n’avais pas …</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Quand je suis arrivé, le train ___ déjà parti.', opts: ['était', 'avait', 'est'], a: 0, why: 'partir takes être; earlier past: <em>était</em> parti.' },
      { type: 'pick', q: 'Nous ___ déjà mangé quand Ama a appelé.', opts: ['avions', 'avons', 'étions'], a: 0, why: 'avoir in the imparfait: <em>avions</em>.' },
      { type: 'pick', q: 'Elle m’a dit qu’elle ___ le livre.', opts: ['avait lu', 'a lu', 'lisait'], a: 0, why: 'She had read it before she said so: <em>avait lu</em>.' },
      { type: 'pick', q: 'Where does déjà go?', opts: ['J’avais déjà fini.', 'J’avais fini déjà.', 'Déjà j’avais fini.'], a: 0, why: 'Between the auxiliary and the participle.' },
      { type: 'order', q: 'Build: “They had already left”', tiles: ['Ils', 'étaient', 'déjà', 'partis'], a: 'Ils étaient déjà partis', why: 'être in the imparfait + <em>partis</em> (agreement).' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'il', v: 'partir' },
        chips: [{ label: 'Person', key: 'p', opts: opts(PERS, PERS_LAB) }, { label: 'Verbe', key: 'v', opts: opts(Object.keys(PQ)) }],
        build({ p, v }) {
          const D = PQ[v], i = PERS.indexOf(p);
          const aux = (D.aux === 'être' ? ET_IMP : AV_IMP)[i];
          const pp = D.aux === 'être' && ['nous', 'vous', 'ils'].includes(p) ? D.pp + 's' : D.pp;
          const s = subjTok('S', p, aux);
          const tokens = [['Q', 'quand Ama est arrivée,', 'conn'], s.t, ['A', aux, 'verb'], ['D', 'déjà', 'plain'], ['PP', pp, 'verb2']]
            .concat(D.rest ? [['O', D.rest, 'obj']] : [], [['d', '.', 'punct']]);
          return {
            tokens, keys: tokens.map(x => x[0]), pop: ['A'], tight: s.tight ? ['A'] : [],
            tag: `${D.aux} in the imparfait: ${aux}`,
            en: `when Ama arrived, ${PERS_EN[p]} ${D.en}`,
            note: `First <i>${PERS_EN[p]} ${D.en.replace('had already ', '')}</i>, then Ama arrived. The earlier action takes <b class="r-verb">${aux}</b> + <b class="r-verb2">${pp}</b>.` + (pp !== D.pp ? ' With être the participle agrees: plural <i>-s</i>.' : ''),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 22 (B1): Le gérondif
  // =====================================================================
  const GER = {
    écouter: { nous: 'écoutons', ant: 'écoutant', rest: 'des podcasts', en: 'by listening to podcasts' },
    lire: { nous: 'lisons', ant: 'lisant', rest: 'des livres', en: 'by reading books' },
    faire: { nous: 'faisons', ant: 'faisant', rest: 'des erreurs', en: 'by making mistakes' },
    voyager: { nous: 'voyageons', ant: 'voyageant', rest: '', en: 'by travelling' },
    parler: { nous: 'parlons', ant: 'parlant', rest: 'avec Ama', en: 'by talking with Ama' },
  };
  const GP = { end: 'after the main clause', start: 'at the start' };

  MM.register({
    id: 'gerondif', day: 22, week: 3,
    vocab: [
      ['en écoutant', 'while / by listening'], ['en même temps', 'at the same time'], ['l’erreur', 'mistake', 'f'],
      ['apprendre', 'to learn'], ['voyager', 'to travel'], ['le podcast', 'podcast', 'm'],
    ],
    title: 'Le gérondif',
    tagline: 'en + -ant says how or while: Kofi apprend le français en écoutant des podcasts.',
    prompt: 'Pick how Kofi learns. The verb takes en … -ant, built from the nous form.',
    body: `
<section>
  <p class="rule">en + (nous form − ons) + ant.</p>
  <p>The gérondif links two actions done by the <b>same person</b>. It says <b>how</b> something is done (<i>by</i> …) or <b>while</b> something else happens. Build it from the <b>nous</b> form: <i>nous écout<b>ons</b> → écout<b>ant</b></i>, and put <b>en</b> in front. It never changes for person or gender. Only three verbs are irregular: <i>être → étant, avoir → ayant, savoir → sachant</i>.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Infinitive', 'nous form', 'Gérondif'], [
    ['écouter', 'nous écout<b>ons</b>', `en écout${R('verb', 'ant')}`],
    ['finir', 'nous finiss<b>ons</b>', `en finiss${R('verb', 'ant')}`],
    ['faire', 'nous fais<b>ons</b>', `en fais${R('verb', 'ant')}`],
    ['voyager', 'nous voyage<b>ons</b>', `en voyage${R('verb', 'ant')}`],
    ['être / avoir / savoir', '(irregular)', 'en étant / en ayant / en sachant'],
  ])}
  <p>Add <b>tout</b> to stress that two things happen at once, often with a contrast: <i>Il travaille <b>tout en</b> écoutant de la musique.</i></p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['On apprend beaucoup en voyageant.', 'You learn a lot by travelling.'],
    ['Je prends mon petit-déjeuner en lisant les nouvelles.', 'I have breakfast while reading the news.'],
    ['En arrivant à Paris, Ama a appelé sa mère.', 'When she arrived in Paris, Ama called her mother.'],
    ['Il s’est fait mal en jouant au foot.', 'He hurt himself playing football.'],
    ['Elle chante tout en cuisinant.', 'She sings while cooking.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Je mange en lire.</s> → Je mange en <b>lisant</b>. en + -ant form, not the infinitive.</li>
    <li><s>en faiant</s> → en <b>faisant</b>. Start from <i>nous faisons</i>.</li>
    <li><s>J’ai vu Ama en sortant du cinéma</s> means <i>I</i> was leaving. Both actions share the subject.</li>
    <li>English “-ing” after <i>love, start</i> is not a gérondif: <i>J’aime <b>lire</b></i>.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Parler: how you do things</h3>
    <p>${B1_TRY} Say four sentences with en + -ant:</p>
    <ul>
      <li>J’apprends le français en …</li>
      <li>Je me détends en …</li>
      <li>Le matin, je … en écoutant …</li>
      <li>En arrivant au travail, je …</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Il apprend le français en ___ des films.', opts: ['regardant', 'regarder', 'regardé'], a: 0, why: 'en + <em>-ant</em>.' },
      { type: 'pick', q: 'faire → en ___', opts: ['faisant', 'faiant', 'fairant'], a: 0, why: 'nous <em>fais</em>ons → faisant.' },
      { type: 'pick', q: 'être → en ___', opts: ['étant', 'êtant', 'soyant'], a: 0, why: 'être is irregular: <em>étant</em>.' },
      { type: 'pick', q: 'Elle s’est cassé le bras en ___ du vélo.', opts: ['faisant', 'faire', 'fait'], a: 0, why: 'While doing: <em>en faisant</em>.' },
      { type: 'order', q: 'Build: “I learn by reading”', tiles: ['J’apprends', 'en', 'lisant'], a: 'J’apprends en lisant', why: 'nous lisons → <em>lisant</em>.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { v: 'écouter', pos: 'end' },
        chips: [
          { label: 'Comment ?', key: 'v', opts: opts(Object.keys(GER)) },
          { label: 'Position', key: 'pos', opts: opts(Object.keys(GP), GP) },
        ],
        build({ v, pos }) {
          const D = GER[v];
          const main = [['S', 'Kofi', 'subj'], ['V', 'apprend', 'verb'], ['O', 'le français', 'obj']];
          const ger = [['E', 'en', 'conn'], ['G', D.ant, 'verb2']].concat(D.rest ? [['R', D.rest, 'obj']] : []);
          const tokens = pos === 'start' ? ger.concat([['k', ',', 'punct']], main, [['d', '.', 'punct']]) : main.concat(ger, [['d', '.', 'punct']]);
          return {
            tokens, keys: tokens.map(x => x[0]), pop: ['G'],
            tag: `${D.nous.slice(0, -3)} + ant`,
            en: `Kofi learns French ${D.en}`,
            note: `<i>nous ${D.nous}</i> minus <i>-ons</i>, plus <b class="r-verb2">-ant</b>: <b>en ${D.ant}</b>. Kofi does both things.` + (pos === 'start' ? ' At the start, a comma separates it from the main clause.' : ''),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 23 (B1): Telling a story: passé composé or imparfait?
  // =====================================================================
  const BG = {
    pluie: { t: [['il', 'subj'], ['pleuvait', 'verb2']], en: 'it was raining' },
    dormir: { t: [['je', 'subj'], ['dormais', 'verb2']], en: 'I was asleep' },
    cafe: { t: [['nous', 'subj'], ['étions', 'verb2'], ['au café', 'obj']], en: 'we were at the café' },
  };
  const EV = {
    sonner: { t: [['le téléphone', 'subj'], ['a sonné', 'verb']], en: 'the phone rang' },
    arriver: { t: [['Ama', 'subj'], ['est arrivée', 'verb']], en: 'Ama arrived' },
    appeler: { t: [['mon frère', 'subj'], ['a appelé', 'verb']], en: 'my brother called' },
  };
  const BG_LAB = { pluie: 'il pleuvait', dormir: 'je dormais', cafe: 'nous étions au café' };
  const EV_LAB = { sonner: 'le téléphone a sonné', arriver: 'Ama est arrivée', appeler: 'mon frère a appelé' };

  MM.register({
    id: 'recit-passe', day: 23, week: 3,
    vocab: [
      ['soudain', 'suddenly'], ['tout à coup', 'all of a sudden'], ['pendant que', 'while'], ['d’habitude', 'usually'],
      ['sonner', 'to ring'], ['le téléphone', 'phone', 'm'],
    ],
    title: 'Raconter au passé',
    tagline: 'The imparfait sets the scene; the passé composé moves the story on. Il pleuvait quand Ama est arrivée.',
    prompt: 'Build a story moment: pick the background, then the event that interrupts it.',
    body: `
<section>
  <p class="rule">Background and habits: imparfait. Events: passé composé.</p>
  <p>You met both tenses at A2. In a story they work as a team. The <b>imparfait</b> is the stage set: weather, what was going on, how people felt, what usually happened. The <b>passé composé</b> is the action: single events, in order, that move the story forward. Ask yourself: is this the <b>scenery</b> (imparfait) or something that <b>happened</b> (passé composé)?</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Imparfait (scene)', 'Passé composé (event)'], [
    ['description: <i>Il faisait beau.</i>', 'one action: <i>Ama est arrivée.</i>'],
    ['ongoing: <i>Je dormais …</i>', 'interruption: <i>… quand le téléphone a sonné.</i>'],
    ['habit: <i>Le dimanche, on allait au marché.</i>', 'a series: <i>Je me suis levé, je me suis habillé et je suis parti.</i>'],
    ['feelings, age, time: <i>J’avais dix ans. Il était tard.</i>', 'a change: <i>Soudain, j’ai eu peur.</i>'],
  ])}
  <p>Signal words help: <i>d’habitude, souvent, tous les jours, pendant que</i> point to the imparfait; <i>soudain, tout à coup, un jour, ensuite</i> point to the passé composé.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Il était minuit et tout le monde dormait.', 'It was midnight and everyone was asleep.'],
    ['Soudain, quelqu’un a frappé à la porte.', 'Suddenly someone knocked at the door.'],
    ['Pendant que je cuisinais, Ama a mis la table.', 'While I was cooking, Ama set the table.'],
    ['Quand j’étais petit, j’allais à l’école à pied.', 'When I was little, I used to walk to school.'],
    ['Un jour, j’ai pris l’avion pour la première fois.', 'One day I took a plane for the first time.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Il a fait beau et nous sommes allés à la plage.</s> → Il <b>faisait</b> beau … The weather is scenery.</li>
    <li><s>Je regardais la télé quand le téléphone sonnait.</s> → … quand le téléphone <b>a sonné</b>. One sudden event.</li>
    <li><s>Quand j’ai été petit …</s> → Quand j’<b>étais</b> petit … Age and states are background.</li>
    <li>The same verb can take either tense: <i>j’<b>avais</b> peur</i> (I was scared) vs <i>j’<b>ai eu</b> peur</i> (I got a fright).</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Raconter: a memorable day</h3>
    <p>${B1_TRY} Tell a short story, about one minute long:</p>
    <ul>
      <li>Set the scene: C’était …, il faisait …, j’étais …</li>
      <li>Something happens: Soudain, … a / est …</li>
      <li>Then: Ensuite, j’ai …</li>
      <li>How it ended and how you felt: À la fin, …</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Hier, il ___ beau, alors on est sortis.', opts: ['faisait', 'a fait', 'fait'], a: 0, why: 'Weather is background: <em>faisait</em>.' },
      { type: 'pick', q: 'Je lisais quand soudain la lumière ___.', opts: ['s’est éteinte', 's’éteignait', 's’éteint'], a: 0, why: 'A sudden event: passé composé.' },
      { type: 'pick', q: 'Quand j’___ enfant, j’habitais à la campagne.', opts: ['étais', 'ai été', 'suis'], a: 0, why: 'Age and states: <em>étais</em>.' },
      { type: 'pick', q: 'Ce matin, je me suis levé, je ___ et je suis parti.', opts: ['me suis habillé', 'm’habillais', 'm’habille'], a: 0, why: 'A series of events: passé composé.' },
      { type: 'order', q: 'Build: “It was raining when Ama arrived”', tiles: ['Il', 'pleuvait', 'quand', 'Ama', 'est', 'arrivée'], a: 'Il pleuvait quand Ama est arrivée', why: 'Background <em>pleuvait</em>, event <em>est arrivée</em>.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { b: 'dormir', e: 'sonner' },
        chips: [
          { label: 'Scene (imparfait)', key: 'b', opts: opts(Object.keys(BG), BG_LAB) },
          { label: 'Event (passé composé)', key: 'e', opts: opts(Object.keys(EV), EV_LAB) },
        ],
        build({ b, e }) {
          const B = BG[b], E = EV[e];
          const tokens = B.t.map((x, i) => [`B${i}`, x[0], x[1]]).concat([['Q', 'quand', 'conn']], E.t.map((x, i) => [`E${i}`, x[0], x[1]]), [['d', '.', 'punct']]);
          return {
            tokens, keys: tokens.map(x => x[0]), pop: ['B1', 'E1'],
            tag: 'scene + quand + event',
            en: `${B.en} when ${E.en}`,
            note: `<b class="r-verb2">${B.t[1][0]}</b> (imparfait) is what was going on; <b class="r-verb">${E.t[1][0]}</b> (passé composé) is the event that broke in.`,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 24 (B1): Double object pronouns
  // =====================================================================
  const DO = {
    livre: { n: 'le livre', pr: 'le', en: 'the book', it: 'it' },
    clé: { n: 'la clé', pr: 'la', en: 'the key', it: 'it' },
    photos: { n: 'les photos', pr: 'les', en: 'the photos', it: 'them' },
  };
  const IO = {
    ama: { n: 'à Ama', pr: 'lui', first: false, en: 'Ama', him: 'her' },
    parents: { n: 'à mes parents', pr: 'leur', first: false, en: 'my parents', him: 'them' },
    toi: { n: null, pr: 'te', first: true, en: 'you', him: 'you' },
  };
  const DF = { nom: 'nouns', pronom: 'pronouns' };

  MM.register({
    id: 'pronoms-doubles', day: 24, week: 3,
    vocab: [
      ['donner', 'to give'], ['prêter', 'to lend'], ['envoyer', 'to send'], ['lui', 'to him / to her'],
      ['leur', 'to them'], ['la clé', 'key', 'f'], ['les parents', 'parents', 'm'],
    ],
    title: 'Je le lui donne',
    tagline: 'Two pronouns before one verb, in a fixed order: me/te/nous/vous, then le/la/les, then lui/leur.',
    prompt: 'Pick what and to whom, then switch to pronouns. Watch both pronouns line up in front of the verb.',
    body: `
<section>
  <p class="rule">me te nous vous → le la les → lui leur → verb.</p>
  <p>When a sentence has both a thing (<i>le livre</i>) and a person it goes to (<i>à Ama</i>), both can become pronouns, and both go before the verb. Their order is fixed. The person pronouns <b>me, te, nous, vous</b> come first, then <b>le, la, les</b>, then <b>lui, leur</b>. So: <i>Je <b>te le</b> donne</i>, but <i>Je <b>le lui</b> donne</i>. Notice that <i>lui</i> and <i>leur</i> come after <i>le</i>, while <i>te</i> comes before it.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Nouns', 'Pronouns'], [
    ['Je donne le livre à Ama.', `Je ${R('obj', 'le')} ${R('conn', 'lui')} donne.`],
    ['Je prête la clé à mes parents.', `Je ${R('obj', 'la')} ${R('conn', 'leur')} prête.`],
    ['Je te donne les photos.', `Je ${R('conn', 'te')} ${R('obj', 'les')} donne.`],
    ['Elle nous envoie le message.', `Elle ${R('conn', 'nous')} ${R('obj', 'l’')}envoie.`],
  ])}
  <p>In the passé composé, both pronouns go before the auxiliary, and the participle agrees with a <i>la</i> or <i>les</i> before it: <i>Je <b>les lui</b> ai donné<b>es</b>.</i> In a positive command, they go after the verb: <i>Donne-<b>le-moi</b>${QM.replace('?', '!')}</i></p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    [`Le livre${QM} Je te le prête demain.`, 'The book? I’ll lend it to you tomorrow.'],
    ['Ama veut les photos, alors je les lui envoie.', 'Ama wants the photos, so I’m sending them to her.'],
    ['Mes parents ont oublié la clé. Je la leur apporte.', 'My parents forgot the key. I’m bringing it to them.'],
    [`Tu nous le montres${QM}`, 'Will you show it to us?'],
    ['Je ne le lui ai pas encore dit.', 'I haven’t told him yet.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Je lui le donne.</s> → Je <b>le lui</b> donne. le comes before lui.</li>
    <li><s>Je le te donne.</s> → Je <b>te le</b> donne. te comes before le.</li>
    <li><s>Je le donne lui.</s> → Je le <b>lui</b> donne. Both pronouns go before the verb.</li>
    <li><i>lui</i> means both “to him” and “to her”: <i>Je le lui donne</i> works for Kofi and for Ama.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Parler: short answers</h3>
    <p>${B1_TRY} Answer each question with two pronouns:</p>
    <ul>
      <li>Tu donnes le cadeau à ta sœur${QM} Oui, je …</li>
      <li>Tu me prêtes ton vélo${QM} Oui, je …</li>
      <li>Tu envoies les photos à tes parents${QM} Oui, je …</li>
      <li>Tu as dit la nouvelle à Kofi${QM} Non, je ne …</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Le livre, je ___ donne demain. (à Ama)', opts: ['le lui', 'lui le', 'la lui'], a: 0, why: 'le before lui.' },
      { type: 'pick', q: 'La clé, je ___ prête. (à toi)', opts: ['te la', 'la te', 'te le'], a: 0, why: 'te before la.' },
      { type: 'pick', q: 'Les photos, je ___ envoie. (à mes parents)', opts: ['les leur', 'leur les', 'les lui'], a: 0, why: 'les before leur.' },
      { type: 'pick', q: 'Which is right?', opts: ['Je ne le lui ai pas dit.', 'Je ne lui le ai pas dit.', 'Je le ne lui ai pas dit.'], a: 0, why: 'ne + le + lui + auxiliary + pas.' },
      { type: 'order', q: 'Build: “I give it to her”', tiles: ['Je', 'le', 'lui', 'donne'], a: 'Je le lui donne', why: '<em>le</em> then <em>lui</em>, before the verb.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { o: 'livre', i: 'ama', f: 'nom' },
        chips: [
          { label: 'Quoi', key: 'o', opts: Object.keys(DO).map(k => ({ v: k, label: DO[k].n })) },
          { label: 'À qui', key: 'i', opts: Object.keys(IO).map(k => ({ v: k, label: IO[k].n || 'à toi (te)' })) },
          { label: 'Form', key: 'f', opts: opts(Object.keys(DF), DF) },
        ],
        build({ o, i, f }) {
          const O = DO[o], I = IO[i];
          let tokens, note, tag;
          if (f === 'nom') {
            tokens = I.first
              ? [['S', 'je', 'subj'], ['P1', I.pr, 'conn'], ['V', 'donne', 'verb'], ['O', O.n, 'obj']]
              : [['S', 'je', 'subj'], ['V', 'donne', 'verb'], ['O', O.n, 'obj'], ['I', I.n, 'conn']];
            tag = 'nouns after the verb';
            note = I.first ? '<i>te</i> is already a pronoun. Switch to <b>pronouns</b> to replace the thing too.' : 'Thing after the verb, then the person with <i>à</i>. Switch to <b>pronouns</b>.';
          } else {
            const pair = I.first ? [['P1', I.pr, 'conn'], ['P2', O.pr, 'obj']] : [['P2', O.pr, 'obj'], ['P1', I.pr, 'conn']];
            tokens = [['S', 'je', 'subj']].concat(pair, [['V', 'donne', 'verb']]);
            tag = I.first ? `${I.pr} before ${O.pr}` : `${O.pr} before ${I.pr}`;
            note = `<b>${O.n}</b> → <b class="r-obj">${O.pr}</b>, ${I.n ? `<b>${I.n}</b> → ` : ''}<b class="r-conn">${I.pr}</b>. ` + (I.first ? '<i>te</i> belongs to the first group, so it comes before <i>' + O.pr + '</i>.' : `<i>${I.pr}</i> belongs to the last group, so it comes after <i>${O.pr}</i>.`);
          }
          tokens.push(['d', '.', 'punct']);
          return {
            tokens, keys: tokens.map(x => x[0]), pop: f === 'nom' ? ['O'] : ['P1', 'P2'], tag,
            en: f === 'nom' ? `I give ${O.en} to ${I.en}` : `I give ${O.it} to ${I.him}`,
            note,
          };
        },
      });
    },
  });
})();
