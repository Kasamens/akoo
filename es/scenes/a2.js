/* Akoo Español, level A2 (weeks 9-16): one rule a week, as painted 3D worlds.
 * Uses the engine in shared/app.js and the shared kit in shared/kit.js (window.GK).
 * A2 goal: tell a short story about the past, describe your routine and compare things.
 * All example sentences are original. Typography: questions open with ¿ and exclamations with ¡, glued to the first word.
 */
(function () {
  'use strict';
  const { ex, table, R, chipScene } = window.GK;
  const A2_TRY = 'A2 goal: tell a short story about the past, describe your routine and compare things.';
  const opts = (list, lab) => list.map(v => ({ v, label: lab ? lab[v] : v }));
  const SPERS = ['yo', 'tú', 'él', 'nosotros', 'ellos'];
  const SPERS_LAB = { yo: 'yo', tú: 'tú', él: 'él/ella/usted', nosotros: 'nosotros', ellos: 'ellos/ustedes' };
  const PERS_EN = { yo: 'I', tú: 'you', él: 'he', nosotros: 'we', ellos: 'they' };
  const idx = p => SPERS.indexOf(p);

  // =====================================================================
  // Week 9 (A2): Reflexive verbs
  // =====================================================================
  const REFL = { yo: 'me', tú: 'te', él: 'se', nosotros: 'nos', ellos: 'se' };
  const RV = {
    levantarse: { f: ['levanto', 'levantas', 'levanta', 'levantamos', 'levantan'], rest: 'temprano', en: 'get up early' },
    ducharse: { f: ['ducho', 'duchas', 'ducha', 'duchamos', 'duchan'], rest: 'por la mañana', en: 'shower in the morning' },
    acostarse: { f: ['acuesto', 'acuestas', 'acuesta', 'acostamos', 'acuestan'], rest: 'a las once', en: 'go to bed at eleven', stem: 'o → ue' },
    vestirse: { f: ['visto', 'vistes', 'viste', 'vestimos', 'visten'], rest: 'rápido', en: 'get dressed quickly', stem: 'e → i' },
  };

  MM.register({
    id: 'reflexivos', day: 9, week: 2,
    vocab: [
      ['levantarse', 'to get up'], ['ducharse', 'to have a shower'], ['acostarse', 'to go to bed'], ['vestirse', 'to get dressed'],
      ['despertarse', 'to wake up'], ['temprano', 'early'], ['tarde', 'late'],
    ],
    title: 'Los verbos reflexivos',
    tagline: 'Reflexive verbs carry a small pronoun that matches the person: me levanto, te levantas, se levanta.',
    prompt: 'Pick a person and a daily-routine verb. Watch the pronoun and the verb change together.',
    body: `
<section>
  <p class="rule">me / te / se / nos / os / se + the verb, both matching the person.</p>
  <p>Many everyday routine verbs are <b>reflexive</b>: you do the action to yourself. In the dictionary they end in <b>-se</b>: <i>levantarse</i> (to get up, literally “to raise oneself”). When you use them, the <b>-se</b> moves in front of the verb and changes with the person: <i>me levanto, te levantas, se levanta</i>. Some are also stem-changing, such as <i>acostarse</i> (me acuesto) and <i>vestirse</i> (me visto).</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'pronoun', 'levantarse', 'acostarse (o → ue)'], [
    ['yo', R('conn', 'me'), 'me levanto', 'me acuesto'],
    ['tú', R('conn', 'te'), 'te levantas', 'te acuestas'],
    ['él / ella / usted', R('conn', 'se'), 'se levanta', 'se acuesta'],
    ['nosotros', R('conn', 'nos'), 'nos levantamos', 'nos acostamos'],
    ['vosotros', R('conn', 'os'), 'os levantáis', 'os acostáis'],
    ['ellos / ellas / ustedes', R('conn', 'se'), 'se levantan', 'se acuestan'],
  ])}
  <p>With an infinitive, the pronoun can join the end: <i>Voy a levantar<b>me</b> temprano</i> or <i><b>Me</b> voy a levantar temprano</i>. Both are correct.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Me levanto a las seis y media.', 'I get up at half past six.'],
    ['¿A qué hora te acuestas?', 'What time do you go to bed?'],
    ['Mi hermano se ducha por la noche.', 'My brother showers in the evening.'],
    ['Los niños se visten solos.', 'The children get dressed by themselves.'],
    ['Mañana voy a levantarme tarde.', 'Tomorrow I’m going to get up late.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Levanto a las siete.</s> → <b>Me</b> levanto a las siete. Without me, it means you lift something.</li>
    <li><s>Me levantas.</s> → <b>Te</b> levantas. The pronoun and the ending match the same person.</li>
    <li><s>Me acosto.</s> → Me <b>acuesto</b>. acostarse changes o to ue.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: your morning</h3>
    <p>${A2_TRY} Describe your weekday routine in five steps: <i>Me despierto a las … Me levanto … Me ducho … Me visto … Me acuesto …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: '¿A qué hora ___ levantas?', opts: ['te', 'me', 'se'], a: 0, why: 'tú takes <em>te</em>.' },
      { type: 'pick', q: 'Nosotros ___ duchamos por la mañana.', opts: ['nos', 'se', 'os'], a: 0, why: 'nosotros takes <em>nos</em>.' },
      { type: 'pick', q: 'Yo me ___ a las once.', opts: ['acuesto', 'acosto', 'acuesta'], a: 0, why: 'acostarse is o → ue: me <em>acuesto</em>.' },
      { type: 'pick', q: 'Mis padres ___ levantan temprano.', opts: ['se', 'les', 'nos'], a: 0, why: 'ellos takes <em>se</em>.' },
      { type: 'order', q: 'Build: “I get up early”', tiles: ['Me', 'levanto', 'temprano'], a: 'Me levanto temprano', why: 'The pronoun goes before the conjugated verb.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'yo', v: 'levantarse' },
        chips: [{ label: 'Person', key: 'p', opts: opts(SPERS, SPERS_LAB) }, { label: 'Verbo', key: 'v', opts: opts(Object.keys(RV)) }],
        build({ p, v }) {
          const D = RV[v], form = D.f[idx(p)], pr = REFL[p];
          return {
            tokens: [['S', p, 'subj'], ['P', pr, 'conn'], ['V', form, 'verb'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'P', 'V', 'O', 'd'], pop: ['P', 'V'],
            tag: `${pr} + ${form}`,
            en: `${PERS_EN[p]} + ${D.en}`,
            note: `The <i>-se</i> of <b>${v}</b> becomes <b class="r-conn">${pr}</b> for <b>${p}</b>, and the verb takes the ${p} ending: <b class="r-verb">${form}</b>.`
              + (D.stem && p !== 'nosotros' ? ` The stem changes too (${D.stem}).` : ''),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 10 (A2): Estar + gerundio
  // =====================================================================
  const ESTAR = { yo: 'estoy', tú: 'estás', él: 'está', nosotros: 'estamos', ellos: 'están' };
  const GV = {
    hablar: { g: 'hablando', rest: 'por teléfono', en: 'talking on the phone', how: '-ar → -ando' },
    comer: { g: 'comiendo', rest: 'una pizza', en: 'eating a pizza', how: '-er → -iendo' },
    escribir: { g: 'escribiendo', rest: 'un correo', en: 'writing an email', how: '-ir → -iendo' },
    leer: { g: 'leyendo', rest: 'un libro', en: 'reading a book', how: 'leer → leyendo (i becomes y between vowels)' },
  };

  MM.register({
    id: 'gerundio', day: 10, week: 2,
    vocab: [
      ['estar + gerundio', 'to be doing'], ['ahora', 'now'], ['ahora mismo', 'right now'], ['leer', 'to read'],
      ['escribir', 'to write'], ['correo', 'email', 'm'], ['en este momento', 'at the moment'],
    ],
    title: 'Estar + gerundio',
    tagline: 'For what is happening right now, use estar plus the -ando / -iendo form: estoy comiendo.',
    prompt: 'Pick a person and an activity. estar changes for the person; the -ando / -iendo form stays the same.',
    body: `
<section>
  <p class="rule">estar (for the person) + gerundio (-ando / -iendo, never changes).</p>
  <p>To say what someone is doing <b>right now</b>, Spanish uses <b>estar</b> plus the <b>gerundio</b>, just like English “to be + -ing”: <i>Estoy comiendo</i> (I’m eating). Make the gerundio from the stem: <b>-ar</b> verbs add <b>-ando</b> (habl<b>ando</b>), <b>-er</b> and <b>-ir</b> verbs add <b>-iendo</b> (com<b>iendo</b>, escrib<b>iendo</b>). When the stem ends in a vowel, the i becomes y: <i>leer → leyendo</i>.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'estar', 'gerundio'], [
    ['yo', R('verb', 'estoy'), `habl${R('verb2', 'ando')}`],
    ['tú', R('verb', 'estás'), `com${R('verb2', 'iendo')}`],
    ['él / ella / usted', R('verb', 'está'), `escrib${R('verb2', 'iendo')}`],
    ['nosotros', R('verb', 'estamos'), `le${R('verb2', 'yendo')}`],
    ['vosotros', R('verb', 'estáis'), `trabaj${R('verb2', 'ando')}`],
    ['ellos / ellas / ustedes', R('verb', 'están'), `viv${R('verb2', 'iendo')}`],
  ])}
  <p>Use it for actions in progress. For habits, use the simple present: <i>Trabajo en un banco</i> (I work in a bank), but <i>Ahora estoy trabajando en casa</i> (right now I’m working from home).</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['¿Qué estás haciendo?', 'What are you doing?'],
    ['Estoy cocinando la cena.', 'I’m cooking dinner.'],
    ['Los niños están durmiendo.', 'The children are sleeping.'],
    ['Está lloviendo mucho.', 'It’s raining hard.'],
    ['Estamos leyendo el mismo libro.', 'We’re reading the same book.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Soy comiendo.</s> → <b>Estoy</b> comiendo. Always estar, never ser.</li>
    <li><s>Estoy comando.</s> → Estoy <b>comiendo</b>. -er and -ir verbs take -iendo.</li>
    <li><s>Estoy leiendo.</s> → Estoy <b>leyendo</b>. Between two vowels, i becomes y.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: right now</h3>
    <p>${A2_TRY} Say what you and three people you know are probably doing right now: <i>Ahora estoy … Mi madre está … Mis amigos están …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Ahora ___ trabajando.', opts: ['estoy', 'soy', 'tengo'], a: 0, why: 'Always <em>estar</em> + gerundio.' },
      { type: 'pick', q: 'Ella está ___ un correo.', opts: ['escribiendo', 'escribando', 'escribe'], a: 0, why: '-ir verbs take <em>-iendo</em>.' },
      { type: 'pick', q: 'Estamos ___ el periódico.', opts: ['leyendo', 'leiendo', 'leando'], a: 0, why: 'Between vowels the i becomes y: <em>leyendo</em>.' },
      { type: 'pick', q: '¿Qué ___ haciendo tus hijos?', opts: ['están', 'estás', 'son'], a: 0, why: 'ellos: <em>están</em>.' },
      { type: 'order', q: 'Build: “I’m eating a pizza”', tiles: ['Estoy', 'comiendo', 'una', 'pizza'], a: 'Estoy comiendo una pizza', why: 'estar + gerundio.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'yo', v: 'hablar' },
        chips: [{ label: 'Person', key: 'p', opts: opts(SPERS, SPERS_LAB) }, { label: 'Verbo', key: 'v', opts: opts(Object.keys(GV)) }],
        build({ p, v }) {
          const D = GV[v], form = ESTAR[p];
          return {
            tokens: [['S', p, 'subj'], ['V', form, 'verb'], ['G', D.g, 'verb2'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'V', 'G', 'O', 'd'], pop: ['V', 'G'],
            tag: `${form} + ${D.g}`,
            en: `${PERS_EN[p]} + is/are ${D.en}`,
            note: `<b class="r-verb">${form}</b> is estar for <b>${p}</b>. <b class="r-verb2">${D.g}</b> is the gerundio of ${v} (${D.how}); it stays the same for every person.`,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 11 (A2): Pretérito perfecto (he comido)
  // =====================================================================
  const HABER = { yo: 'he', tú: 'has', él: 'ha', nosotros: 'hemos', ellos: 'han' };
  const PP = {
    comer: { pp: 'comido', rest: 'paella', en: 'eaten paella' },
    viajar: { pp: 'viajado', rest: 'a Perú', en: 'travelled to Peru' },
    vivir: { pp: 'vivido', rest: 'en Londres', en: 'lived in London' },
    hacer: { pp: 'hecho', rest: 'los deberes', en: 'done the homework', irr: true },
    ver: { pp: 'visto', rest: 'esa película', en: 'seen that film', irr: true },
  };

  MM.register({
    id: 'perfecto', day: 11, week: 2,
    vocab: [
      ['haber', 'to have (helper verb)'], ['ya', 'already'], ['todavía no', 'not yet'], ['nunca', 'never'],
      ['hoy', 'today'], ['esta semana', 'this week'], ['alguna vez', 'ever'],
    ],
    title: 'He comido',
    tagline: 'The perfect tense is haber + a past participle: he comido, has viajado. It links the past to now.',
    prompt: 'Pick a person and a verb. haber changes; the participle stays the same.',
    body: `
<section>
  <p class="rule">haber (for the person) + participle (-ado / -ido, never changes).</p>
  <p>The <b>pretérito perfecto</b> works like English “have done”: <i>He comido</i> (I have eaten). The helper is <b>haber</b> (he, has, ha, hemos, habéis, han), never <i>tener</i>. Make the participle from the stem: <b>-ar → -ado</b> (viaj<b>ado</b>), <b>-er / -ir → -ido</b> (com<b>ido</b>, viv<b>ido</b>). A few common ones are irregular: <i>hecho</i> (done), <i>visto</i> (seen), <i>escrito</i> (written), <i>dicho</i> (said), <i>puesto</i> (put), <i>vuelto</i> (come back).</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'haber', 'participle'], [
    ['yo', R('verb', 'he'), `viaj${R('verb2', 'ado')}`],
    ['tú', R('verb', 'has'), `com${R('verb2', 'ido')}`],
    ['él / ella / usted', R('verb', 'ha'), `viv${R('verb2', 'ido')}`],
    ['nosotros', R('verb', 'hemos'), R('verb2', 'hecho')],
    ['vosotros', R('verb', 'habéis'), R('verb2', 'visto')],
    ['ellos / ellas / ustedes', R('verb', 'han'), R('verb2', 'escrito')],
  ])}
  <p>In Spain it’s the usual tense for things that happened <b>today, this week</b> or <b>ever</b>: <i>Hoy he trabajado mucho.</i> ¿Has estado alguna vez en México? Much of Latin America prefers the simple past (next week’s lesson) for these too. Nothing goes between haber and the participle: <i>No lo he visto.</i></p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Hoy he trabajado mucho.', 'I’ve worked a lot today.'],
    ['¿Has estado alguna vez en México?', 'Have you ever been to Mexico?'],
    ['Todavía no hemos comido.', 'We haven’t eaten yet.'],
    ['Ya he hecho los deberes.', 'I’ve already done the homework.'],
    ['Nunca he visto la nieve.', 'I’ve never seen snow.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Tengo comido.</s> → <b>He</b> comido. The helper is always haber.</li>
    <li><s>He hacido.</s> → He <b>hecho</b>. hacer has an irregular participle.</li>
    <li><s>He ya comido.</s> → <b>Ya he</b> comido. Nothing goes between he and the participle.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: your week so far</h3>
    <p>${A2_TRY} Say three things you’ve done this week and one you haven’t done yet: <i>Esta semana he … También he … Todavía no he …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Nosotros ___ viajado a Perú.', opts: ['hemos', 'han', 'tenemos'], a: 0, why: 'haber: nosotros <em>hemos</em>.' },
      { type: 'pick', q: '¿Has ___ esa película?', opts: ['visto', 'veído', 'vido'], a: 0, why: 'ver has the irregular participle <em>visto</em>.' },
      { type: 'pick', q: 'Hoy ellos ___ comido en casa.', opts: ['han', 'ha', 'he'], a: 0, why: 'haber: ellos <em>han</em>.' },
      { type: 'pick', q: 'Ya he ___ los deberes.', opts: ['hecho', 'hacido', 'hacho'], a: 0, why: 'hacer → <em>hecho</em>.' },
      { type: 'order', q: 'Build: “I have never seen snow”', tiles: ['Nunca', 'he', 'visto', 'la', 'nieve'], a: 'Nunca he visto la nieve', why: 'nunca before haber, nothing between he and visto.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'yo', v: 'comer' },
        chips: [{ label: 'Person', key: 'p', opts: opts(SPERS, SPERS_LAB) }, { label: 'Verbo', key: 'v', opts: opts(Object.keys(PP)) }],
        build({ p, v }) {
          const D = PP[v], form = HABER[p];
          return {
            tokens: [['S', p, 'subj'], ['V', form, 'verb'], ['P', D.pp, 'verb2'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'V', 'P', 'O', 'd'], pop: ['V', 'P'],
            tag: `${form} + ${D.pp}`,
            en: `${PERS_EN[p]} + have/has ${D.en}`,
            note: `<b class="r-verb">${form}</b> is haber for <b>${p}</b>. ` + (D.irr ? `<b class="r-verb2">${D.pp}</b> is irregular: learn it by heart.`
              : `<b class="r-verb2">${D.pp}</b> is ${v} with ${v.endsWith('ar') ? '-ar → -ado' : '-er / -ir → -ido'}, the same for every person.`),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 12 (A2): Pretérito indefinido, regular verbs
  // =====================================================================
  const IV = {
    trabajar: { f: ['trabajé', 'trabajaste', 'trabajó', 'trabajamos', 'trabajaron'], stem: 'trabaj', rest: 'en casa', en: 'worked at home' },
    comer: { f: ['comí', 'comiste', 'comió', 'comimos', 'comieron'], stem: 'com', rest: 'en un restaurante', en: 'ate in a restaurant' },
    escribir: { f: ['escribí', 'escribiste', 'escribió', 'escribimos', 'escribieron'], stem: 'escrib', rest: 'una carta', en: 'wrote a letter' },
  };
  const WHEN = { ayer: 'yesterday', 'el lunes': 'on Monday', 'el año pasado': 'last year' };

  MM.register({
    id: 'indefinido', day: 12, week: 2,
    vocab: [
      ['ayer', 'yesterday'], ['anoche', 'last night'], ['el año pasado', 'last year'], ['la semana pasada', 'last week'],
      ['hace dos días', 'two days ago'], ['en 2020', 'in 2020'], ['carta', 'letter', 'f'],
    ],
    title: 'El pretérito indefinido',
    tagline: 'For finished actions at a set time in the past, Spanish uses the simple past: ayer trabajé, comí, escribí.',
    prompt: 'Pick a person, a verb and a time. Watch the past ending, and its accent, change.',
    body: `
<section>
  <p class="rule">Stem + past ending. -er and -ir verbs share one set of endings.</p>
  <p>The <b>pretérito indefinido</b> (also called <i>pretérito perfecto simple</i>) is the past tense for a finished action at a set time: <i>ayer, el lunes, en 2020, hace dos años</i>. Take the stem and add the past endings. Watch the accents: <i>trabajo</i> (I work) but <i>trabajó</i> (he worked). The nosotros form of -ar and -ir verbs looks the same as the present: context tells you which.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'trabajar', 'comer', 'escribir'], [
    ['yo', `trabaj${R('verb', 'é')}`, `com${R('verb', 'í')}`, `escrib${R('verb', 'í')}`],
    ['tú', `trabaj${R('verb', 'aste')}`, `com${R('verb', 'iste')}`, `escrib${R('verb', 'iste')}`],
    ['él / ella / usted', `trabaj${R('verb', 'ó')}`, `com${R('verb', 'ió')}`, `escrib${R('verb', 'ió')}`],
    ['nosotros', `trabaj${R('verb', 'amos')}`, `com${R('verb', 'imos')}`, `escrib${R('verb', 'imos')}`],
    ['vosotros', `trabaj${R('verb', 'asteis')}`, `com${R('verb', 'isteis')}`, `escrib${R('verb', 'isteis')}`],
    ['ellos / ellas / ustedes', `trabaj${R('verb', 'aron')}`, `com${R('verb', 'ieron')}`, `escrib${R('verb', 'ieron')}`],
  ])}
  <p>Spelling changes keep the sound in the yo form: <i>llegar → llegué</i>, <i>buscar → busqué</i>, <i>empezar → empecé</i>.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Ayer trabajé hasta las ocho.', 'Yesterday I worked until eight.'],
    ['¿Qué comiste anoche?', 'What did you eat last night?'],
    ['Mi abuela nació en Kumasi.', 'My grandmother was born in Kumasi.'],
    ['El año pasado viajamos a Cuba.', 'Last year we travelled to Cuba.'],
    ['Llegué tarde a clase.', 'I arrived late to class.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Ayer trabajo mucho.</s> → Ayer <b>trabajé</b> mucho. A finished past action needs the past tense.</li>
    <li><s>Él trabajo.</s> → Él <b>trabajó</b>. The accent is the past: trabajo is “I work”.</li>
    <li><s>Llegé tarde.</s> → <b>Llegué</b> tarde. g becomes gu before e.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: yesterday</h3>
    <p>${A2_TRY} Tell the story of yesterday in five sentences, in order: <i>Ayer me levanté a las … Desayuné … Trabajé / Estudié … Comí … Por la noche …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Ayer yo ___ en un restaurante.', opts: ['comí', 'como', 'comió'], a: 0, why: 'yo, past: <em>comí</em>.' },
      { type: 'pick', q: 'Ella ___ hasta las ocho el lunes.', opts: ['trabajó', 'trabajo', 'trabajé'], a: 0, why: 'ella, past: <em>trabajó</em>, with the accent.' },
      { type: 'pick', q: '¿Qué ___ tú anoche?', opts: ['comiste', 'comistes', 'comió'], a: 0, why: 'tú, past: <em>comiste</em>, with no final -s.' },
      { type: 'pick', q: 'Mis padres ___ una carta.', opts: ['escribieron', 'escribiron', 'escribió'], a: 0, why: 'ellos, -ir verb: <em>-ieron</em>.' },
      { type: 'order', q: 'Build: “Yesterday I arrived late”', tiles: ['Ayer', 'llegué', 'tarde'], a: 'Ayer llegué tarde', why: 'llegar → <em>llegué</em> in the yo form.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'yo', v: 'trabajar', t: 'ayer' },
        chips: [
          { label: 'Person', key: 'p', opts: opts(SPERS, SPERS_LAB) },
          { label: 'Verbo', key: 'v', opts: opts(Object.keys(IV)) },
          { label: 'When', key: 't', opts: opts(Object.keys(WHEN)) },
        ],
        build({ p, v, t }) {
          const D = IV[v], form = D.f[idx(p)], end = form.slice(D.stem.length);
          return {
            tokens: [['T', t, 'plain'], ['V', form, 'verb'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['T', 'V', 'O', 'd'], pop: ['V'],
            tag: `${D.stem} + ${end}`,
            en: `${WHEN[t]}, ${PERS_EN[p]} ${D.en}`,
            note: `Stem <b>${D.stem}-</b> plus the past ending for <b>${p}</b>: <b class="r-verb">-${end}</b>. The subject is dropped, as usual: the ending says who.`
              + (p === 'nosotros' && v !== 'comer' ? ' This form looks like the present; <i>' + t + '</i> makes it past.' : ''),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 13 (A2): Pretérito indefinido, irregular verbs
  // =====================================================================
  const XV = {
    ir: { f: ['fui', 'fuiste', 'fue', 'fuimos', 'fueron'], rest: 'a la playa', en: 'went to the beach', note: '<b>ir</b> and <b>ser</b> share the same past forms: <i>fui</i> means “I went” or “I was”.' },
    tener: { f: ['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvieron'], rest: 'un problema', en: 'had a problem', note: 'Stem <b>tuv-</b> with the irregular endings -e, -iste, -o, -imos, -ieron. No accents.' },
    hacer: { f: ['hice', 'hiciste', 'hizo', 'hicimos', 'hicieron'], rest: 'la cena', en: 'made dinner', note: 'Stem <b>hic-</b>; the él form is spelled <i>hizo</i> to keep the sound.' },
    estar: { f: ['estuve', 'estuviste', 'estuvo', 'estuvimos', 'estuvieron'], rest: 'en Madrid', en: 'was in Madrid', note: 'Stem <b>estuv-</b>, the same endings as tener.' },
  };

  MM.register({
    id: 'indefinido-irregular', day: 13, week: 2,
    vocab: [
      ['fui', 'I went / I was'], ['tuve', 'I had'], ['hice', 'I did, I made'], ['estuve', 'I was (somewhere)'],
      ['playa', 'beach', 'f'], ['cena', 'dinner', 'f'], ['las vacaciones', 'holidays'],
    ],
    title: 'Fui, tuve, hice',
    tagline: 'The most common verbs are irregular in the simple past: fui, tuve, hice, estuve. They share their own set of endings.',
    prompt: 'Pick a person and a verb. Watch the irregular stem stay the same while the ending changes.',
    body: `
<section>
  <p class="rule">Irregular stem + -e, -iste, -o, -imos, -isteis, -ieron (no accents).</p>
  <p>Many everyday verbs have an irregular stem in the simple past: <b>tener → tuv-</b>, <b>estar → estuv-</b>, <b>hacer → hic-</b>, <b>poder → pud-</b>, <b>querer → quis-</b>, <b>venir → vin-</b>. They all take the same endings, with no accents. <b>ser</b> and <b>ir</b> are fully irregular and identical: <i>fui, fuiste, fue …</i>. Context tells you which one: <i>Fui a Madrid</i> (I went), <i>Fue increíble</i> (it was).</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'ser / ir', 'tener', 'hacer', 'estar'], [
    ['yo', 'fui', `tuv${R('verb', 'e')}`, `hic${R('verb', 'e')}`, `estuv${R('verb', 'e')}`],
    ['tú', 'fuiste', `tuv${R('verb', 'iste')}`, `hic${R('verb', 'iste')}`, `estuv${R('verb', 'iste')}`],
    ['él / ella / usted', 'fue', `tuv${R('verb', 'o')}`, `hiz${R('verb', 'o')}`, `estuv${R('verb', 'o')}`],
    ['nosotros', 'fuimos', `tuv${R('verb', 'imos')}`, `hic${R('verb', 'imos')}`, `estuv${R('verb', 'imos')}`],
    ['vosotros', 'fuisteis', `tuv${R('verb', 'isteis')}`, `hic${R('verb', 'isteis')}`, `estuv${R('verb', 'isteis')}`],
    ['ellos / ellas / ustedes', 'fueron', `tuv${R('verb', 'ieron')}`, `hic${R('verb', 'ieron')}`, `estuv${R('verb', 'ieron')}`],
  ])}
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['El verano pasado fuimos a la playa.', 'Last summer we went to the beach.'],
    ['La fiesta fue muy divertida.', 'The party was great fun.'],
    ['Ayer tuve un examen.', 'I had an exam yesterday.'],
    ['¿Qué hiciste el fin de semana?', 'What did you do at the weekend?'],
    ['Estuvimos dos semanas en Lima.', 'We were in Lima for two weeks.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Yo tení un problema.</s> → Yo <b>tuve</b> un problema. tener is irregular.</li>
    <li><s>Él hició la cena.</s> → Él <b>hizo</b> la cena.</li>
    <li><s>Yo tuvé.</s> → Yo <b>tuve</b>. Irregular past forms have no accent.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: your last holiday</h3>
    <p>${A2_TRY} Tell someone about your last trip: <i>Fui a … Estuve … días. Hice … Tuve … Fue …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'El año pasado yo ___ a México.', opts: ['fui', 'fue', 'iba'], a: 0, why: 'ir, yo, simple past: <em>fui</em>.' },
      { type: 'pick', q: '¿Qué ___ tú el sábado?', opts: ['hiciste', 'haciste', 'hizo'], a: 0, why: 'hacer: tú <em>hiciste</em>.' },
      { type: 'pick', q: 'Ella ___ la cena.', opts: ['hizo', 'hició', 'hice'], a: 0, why: 'hacer: ella <em>hizo</em>.' },
      { type: 'pick', q: 'Nosotros ___ dos semanas en Lima.', opts: ['estuvimos', 'estamos', 'estábamos'], a: 0, why: 'A set, finished period: <em>estuvimos</em>.' },
      { type: 'order', q: 'Build: “The party was great fun”', tiles: ['La', 'fiesta', 'fue', 'muy', 'divertida'], a: 'La fiesta fue muy divertida', why: 'ser: <em>fue</em>, the same form as ir.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'yo', v: 'ir' },
        chips: [{ label: 'Person', key: 'p', opts: opts(SPERS, SPERS_LAB) }, { label: 'Verbo', key: 'v', opts: opts(Object.keys(XV)) }],
        build({ p, v }) {
          const D = XV[v], form = D.f[idx(p)];
          return {
            tokens: [['S', p, 'subj'], ['V', form, 'verb'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'V', 'O', 'd'], pop: ['V'],
            tag: `${v}: irregular · ${form}`,
            en: `${PERS_EN[p]} ${p === 'yo' || p === 'él' ? D.en : D.en.replace(/^was /, 'were ')}`,
            note: `<b class="r-verb">${form}</b>. ${D.note}`,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 14 (A2): Pretérito imperfecto
  // =====================================================================
  const MV = {
    jugar: { f: ['jugaba', 'jugabas', 'jugaba', 'jugábamos', 'jugaban'], rest: 'al fútbol', en: 'used to play football', how: '-ar → -aba' },
    vivir: { f: ['vivía', 'vivías', 'vivía', 'vivíamos', 'vivían'], rest: 'en el campo', en: 'used to live in the countryside', how: '-er / -ir → -ía' },
    ir: { f: ['iba', 'ibas', 'iba', 'íbamos', 'iban'], rest: 'a la playa', en: 'used to go to the beach', how: 'irregular: iba' },
    ser: { f: ['era', 'eras', 'era', 'éramos', 'eran'], rest: { sg: 'muy tímido', pl: 'muy tímidos' }, en: 'used to be very shy', how: 'irregular: era' },
  };

  MM.register({
    id: 'imperfecto', day: 14, week: 2,
    vocab: [
      ['de niño / de niña', 'as a child'], ['antes', 'before, in the past'], ['siempre', 'always'], ['todos los días', 'every day'],
      ['a menudo', 'often'], ['campo', 'countryside', 'm'], ['tímido', 'shy'],
    ],
    title: 'El imperfecto',
    tagline: 'The imperfect describes the past: what used to happen and what things were like. De niño jugaba al fútbol.',
    prompt: 'Pick a person and a verb. Watch the -aba / -ía ending appear.',
    body: `
<section>
  <p class="rule">-ar → -aba. -er / -ir → -ía. Only ser, ir and ver are irregular.</p>
  <p>The <b>imperfecto</b> is the past for <b>habits</b> (“used to”), <b>descriptions</b> (what things were like) and <b>background</b> (what was going on). It is the easiest past tense to form: -ar verbs add <b>-aba</b>, -er and -ir verbs add <b>-ía</b>. Only three verbs are irregular: <b>ser</b> (era), <b>ir</b> (iba) and <b>ver</b> (veía).</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'jugar', 'vivir', 'ser', 'ir'], [
    ['yo', `jug${R('verb', 'aba')}`, `viv${R('verb', 'ía')}`, 'era', 'iba'],
    ['tú', `jug${R('verb', 'abas')}`, `viv${R('verb', 'ías')}`, 'eras', 'ibas'],
    ['él / ella / usted', `jug${R('verb', 'aba')}`, `viv${R('verb', 'ía')}`, 'era', 'iba'],
    ['nosotros', `jug${R('verb', 'ábamos')}`, `viv${R('verb', 'íamos')}`, 'éramos', 'íbamos'],
    ['vosotros', `jug${R('verb', 'abais')}`, `viv${R('verb', 'íais')}`, 'erais', 'ibais'],
    ['ellos / ellas / ustedes', `jug${R('verb', 'aban')}`, `viv${R('verb', 'ían')}`, 'eran', 'iban'],
  ])}
  <p><b>Imperfecto or indefinido?</b> The imperfecto sets the scene; the indefinido moves the story on: <i>Llovía</i> (it was raining) <i>cuando <b>llegué</b></i> (when I arrived).</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['De niño, vivía en un pueblo pequeño.', 'As a child, I lived in a small village.'],
    ['Siempre íbamos a la playa en agosto.', 'We always went to the beach in August.'],
    ['Mi abuelo era muy alto.', 'My grandfather was very tall.'],
    ['Antes no me gustaba el café.', 'I didn’t use to like coffee.'],
    ['Llovía cuando salí de casa.', 'It was raining when I left home.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>De niño jugué al fútbol todos los días.</s> → De niño <b>jugaba</b> al fútbol todos los días. A habit uses the imperfecto.</li>
    <li><s>Yo vivaba.</s> → Yo <b>vivía</b>. -ir verbs take -ía.</li>
    <li><s>jugabamos</s> → <b>jugábamos</b>. The nosotros form has an accent.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: when you were little</h3>
    <p>${A2_TRY} Describe your childhood in five sentences: <i>De niño/a vivía en … Mi casa era … Todos los días … Los domingos íbamos … Me gustaba …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'De niña, ella ___ en el campo.', opts: ['vivía', 'vivaba', 'vivió'], a: 0, why: 'A long-lasting past situation: <em>vivía</em>.' },
      { type: 'pick', q: 'Siempre ___ a la playa en verano. (nosotros)', opts: ['íbamos', 'fuimos', 'ibamos'], a: 0, why: 'A habit: imperfecto, with an accent: <em>íbamos</em>.' },
      { type: 'pick', q: 'Mi abuelo ___ muy alto.', opts: ['era', 'fue', 'estaba'], a: 0, why: 'A description in the past: <em>era</em>.' },
      { type: 'pick', q: '___ cuando salí de casa.', opts: ['Llovía', 'Llovió', 'Llueve'], a: 0, why: 'The background scene: imperfecto.' },
      { type: 'order', q: 'Build: “I used to play football”', tiles: ['Jugaba', 'al', 'fútbol'], a: 'Jugaba al fútbol', why: '-ar verb: <em>-aba</em>.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'yo', v: 'jugar' },
        chips: [{ label: 'Person', key: 'p', opts: opts(SPERS, SPERS_LAB) }, { label: 'Verbo', key: 'v', opts: opts(Object.keys(MV)) }],
        build({ p, v }) {
          const D = MV[v], form = D.f[idx(p)], pl = p === 'nosotros' || p === 'ellos';
          const rest = typeof D.rest === 'string' ? D.rest : D.rest[pl ? 'pl' : 'sg'];
          return {
            tokens: [['S', p, 'subj'], ['V', form, 'verb'], ['O', rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'V', 'O', 'd'], pop: ['V'],
            tag: `imperfecto · ${D.how}`,
            en: `${PERS_EN[p]} ${D.en}`,
            note: `<b class="r-verb">${form}</b>: ${D.how}. It describes a habit or a state that lasted, not a single finished event.`
              + (p === 'nosotros' ? ' The nosotros form carries an accent.' : ''),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 15 (A2): Direct object pronouns lo, la, los, las
  // =====================================================================
  const DO = {
    'el pan': { p: 'lo', en: 'the bread', it: 'it' },
    'la leche': { p: 'la', en: 'the milk', it: 'it' },
    'los tomates': { p: 'los', en: 'the tomatoes', it: 'them' },
    'las naranjas': { p: 'las', en: 'the oranges', it: 'them' },
  };
  const DO_MODE = { full: 'the noun', pron: 'pronoun', inf: 'with ir a + infinitive' };

  MM.register({
    id: 'lo-la', day: 15, week: 2,
    vocab: [
      ['lo', 'him, it (masculine)'], ['la', 'her, it (feminine)'], ['los / las', 'them'], ['comprar', 'to buy'],
      ['pan', 'bread', 'm'], ['leche', 'milk', 'f'], ['naranja', 'orange', 'f'],
    ],
    title: 'Lo, la, los, las',
    tagline: 'To avoid repeating a noun, swap it for lo, la, los or las, and put it before the verb: lo compro.',
    prompt: 'Pick a thing, then switch between the noun, the pronoun, and ir a + infinitive. Watch the pronoun move.',
    body: `
<section>
  <p class="rule">lo / la / los / las go before the conjugated verb, or on the end of an infinitive.</p>
  <p>A <b>direct object</b> is the thing that receives the action: <i>Compro <b>el pan</b></i>. To avoid repeating it, use a pronoun that matches its gender and number: <b>lo</b> (m), <b>la</b> (f), <b>los</b> (m pl), <b>las</b> (f pl). Unlike English, the pronoun goes <b>before</b> the verb: <i><b>Lo</b> compro</i> (I buy it). With an infinitive, it can attach to the end: <i>Voy a comprar<b>lo</b></i>.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Noun', 'Pronoun', 'Present', 'With an infinitive'], [
    ['el pan', R('obj', 'lo'), `${R('obj', 'Lo')} compro.`, `Voy a comprar${R('obj', 'lo')}.`],
    ['la leche', R('obj', 'la'), `${R('obj', 'La')} compro.`, `Voy a comprar${R('obj', 'la')}.`],
    ['los tomates', R('obj', 'los'), `${R('obj', 'Los')} compro.`, `Voy a comprar${R('obj', 'los')}.`],
    ['las naranjas', R('obj', 'las'), `${R('obj', 'Las')} compro.`, `Voy a comprar${R('obj', 'las')}.`],
  ])}
  <p>The same pronouns work for people: <i>¿Conoces a Ana? Sí, <b>la</b> conozco.</i> In a negative sentence, no comes first: <i><b>No lo</b> sé.</i></p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['¿Dónde está el libro? No lo encuentro.', 'Where’s the book? I can’t find it.'],
    ['¿Conoces a María? Sí, la conozco.', 'Do you know María? Yes, I know her.'],
    ['Las llaves, las tengo yo.', 'The keys, I’ve got them.'],
    ['Voy a llamarlos mañana.', 'I’m going to call them tomorrow.'],
    ['No lo sé.', 'I don’t know.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Compro lo.</s> → <b>Lo</b> compro. Before a conjugated verb.</li>
    <li><s>La compro</s> (for <i>el pan</i>) → <b>Lo</b> compro. Match the noun’s gender.</li>
    <li><s>Voy a lo comprar.</s> → Voy a comprar<b>lo</b>, or <b>Lo</b> voy a comprar.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: the shopping list</h3>
    <p>${A2_TRY} Ask and answer about five things on a shopping list, without repeating the noun: <i>¿Tienes el pan? Sí, lo tengo. ¿Y las naranjas? No, voy a comprarlas.</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: '¿El café? Sí, ___ tomo cada día.', opts: ['lo', 'la', 'le'], a: 0, why: '<em>el café</em> is masculine: lo.' },
      { type: 'pick', q: '¿Las llaves? No ___ encuentro.', opts: ['las', 'los', 'la'], a: 0, why: 'Feminine plural: <em>las</em>.' },
      { type: 'pick', q: 'Which is correct?', opts: ['Voy a comprarlo.', 'Voy a lo comprar.', 'Voy lo a comprar.'], a: 0, why: 'On the end of the infinitive, or before <em>voy</em>.' },
      { type: 'pick', q: '¿Conoces a mis hermanos? Sí, ___ conozco.', opts: ['los', 'les', 'lo'], a: 0, why: 'Several people, masculine: <em>los</em>.' },
      { type: 'order', q: 'Build: “I don’t know (it)”', tiles: ['No', 'lo', 'sé'], a: 'No lo sé', why: 'no, then the pronoun, then the verb.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { n: 'el pan', m: 'full' },
        chips: [{ label: 'Thing', key: 'n', opts: opts(Object.keys(DO)) }, { label: 'Say it with', key: 'm', opts: opts(Object.keys(DO_MODE), DO_MODE) }],
        build({ n, m }) {
          const D = DO[n];
          if (m === 'full') return {
            tokens: [['V', 'compro', 'verb'], ['O', n, 'obj'], ['d', '.', 'punct']],
            keys: ['V', 'O', 'd'], pop: ['O'],
            tag: 'the noun, after the verb', en: `I buy ${D.en}`,
            note: `<i>${n}</i> is the direct object. Switch to the pronoun to replace it.`,
          };
          if (m === 'pron') return {
            tokens: [['O', D.p, 'obj'], ['V', 'compro', 'verb'], ['d', '.', 'punct']],
            keys: ['O', 'V', 'd'], pop: ['O'],
            tag: `${n} → ${D.p}`, en: `I buy ${D.it}`,
            note: `<b class="r-obj">${D.p}</b> replaces <i>${n}</i> and jumps in front of the verb.`,
          };
          return {
            tokens: [['V', 'voy', 'verb'], ['A', 'a', 'conn'], ['I', 'comprar', 'verb2'], ['O', D.p, 'obj'], ['d', '.', 'punct']],
            keys: ['V', 'A', 'I', 'O', 'd'], pop: ['O'], tight: ['O'],
            tag: `comprar + ${D.p}`, en: `I’m going to buy ${D.it}`,
            note: `With an infinitive, <b class="r-obj">${D.p}</b> joins its end as one word: <i>comprar${D.p}</i>. <i>${D.p[0].toUpperCase() + D.p.slice(1)} voy a comprar</i> is also correct.`,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 16 (A2): Comparatives
  // =====================================================================
  const CP = {
    tren: { a: 'el tren', b: 'el autobús', adj: 'rápido', en: ['the train', 'the bus', 'fast', 'faster'] },
    madrid: { a: 'Madrid', b: 'Sevilla', adj: 'grande', en: ['Madrid', 'Seville', 'big', 'bigger'] },
    ana: { a: 'Ana', b: 'su hermano', adj: 'alta', en: ['Ana', 'her brother', 'tall', 'taller'] },
  };
  const CP_LAB = { tren: 'tren / autobús', madrid: 'Madrid / Sevilla', ana: 'Ana / su hermano' };
  const CM = { mas: 'más … que', menos: 'menos … que', tan: 'tan … como', mejor: 'mejor que' };

  MM.register({
    id: 'comparativos', day: 16, week: 2,
    vocab: [
      ['más … que', 'more … than'], ['menos … que', 'less … than'], ['tan … como', 'as … as'], ['mejor', 'better'],
      ['peor', 'worse'], ['mayor', 'older'], ['menor', 'younger'],
    ],
    title: 'Más que, menos que',
    tagline: 'Compare with más … que (more than), menos … que (less than) and tan … como (as … as).',
    prompt: 'Pick two things and a comparison. Watch the frame around the adjective change.',
    body: `
<section>
  <p class="rule">más / menos + adjective + que. tan + adjective + como.</p>
  <p>Spanish compares by putting a word before the adjective and another after it: <b>más</b> rápido <b>que</b> (faster than), <b>menos</b> caro <b>que</b> (less expensive than), <b>tan</b> alto <b>como</b> (as tall as). The adjective still agrees with the first thing: <i>Ana es más alt<b>a</b> que su hermano.</i> Four common comparisons are single words: <b>mejor</b> (better), <b>peor</b> (worse), <b>mayor</b> (older), <b>menor</b> (younger).</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['', 'Spanish', 'English'], [
    ['more', `El tren es ${R('conn', 'más')} rápido ${R('conn', 'que')} el autobús.`, 'The train is faster than the bus.'],
    ['less', `El autobús es ${R('conn', 'menos')} rápido ${R('conn', 'que')} el tren.`, 'The bus is less fast than the train.'],
    ['as … as', `El tren es ${R('conn', 'tan')} cómodo ${R('conn', 'como')} el avión.`, 'The train is as comfortable as the plane.'],
    ['better', `Este café es ${R('conn', 'mejor')} ${R('conn', 'que')} ese.`, 'This coffee is better than that one.'],
  ])}
  <p>With a verb, not an adjective: <i>Trabajo <b>más que</b> tú. Ella come <b>tanto como</b> yo.</i></p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Mi hermana es mayor que yo.', 'My sister is older than me.'],
    ['El tren es más cómodo que el avión.', 'The train is more comfortable than the plane.'],
    ['Hoy hace menos calor que ayer.', 'It’s less hot today than yesterday.'],
    ['Este restaurante es mejor que el otro.', 'This restaurant is better than the other one.'],
    ['No soy tan alto como mi padre.', 'I’m not as tall as my father.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>más bueno que</s> → <b>mejor que</b>. bueno has its own comparative.</li>
    <li><s>tan alto que</s> → tan alto <b>como</b>. tan pairs with como.</li>
    <li><s>más grande de Sevilla</s> → más grande <b>que</b> Sevilla. Compare with que.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: compare your town</h3>
    <p>${A2_TRY} Compare where you live now with another place you know: <i>… es más grande que … El clima es mejor/peor … La comida es tan buena como … La vida es menos cara …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'El avión es más rápido ___ el tren.', opts: ['que', 'como', 'de'], a: 0, why: 'más … <em>que</em>.' },
      { type: 'pick', q: 'Ana es tan alta ___ su madre.', opts: ['como', 'que', 'tan'], a: 0, why: 'tan … <em>como</em>.' },
      { type: 'pick', q: 'Esta película es ___ que la otra.', opts: ['mejor', 'más buena', 'más mejor'], a: 0, why: 'bueno → <em>mejor</em>.' },
      { type: 'pick', q: 'Mi hermano tiene 20 años y yo 25. Él es ___ que yo.', opts: ['menor', 'mayor', 'peor'], a: 0, why: 'Younger: <em>menor</em>.' },
      { type: 'order', q: 'Build: “Madrid is bigger than Seville”', tiles: ['Madrid', 'es', 'más', 'grande', 'que', 'Sevilla'], a: 'Madrid es más grande que Sevilla', why: 'más + adjective + que.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { c: 'tren', m: 'mas' },
        chips: [{ label: 'Compare', key: 'c', opts: opts(Object.keys(CP), CP_LAB) }, { label: 'How', key: 'm', opts: opts(Object.keys(CM), CM) }],
        build({ c, m }) {
          const D = CP[c], [ea, eb, eadj, emore] = D.en;
          const t = [['A', D.a, 'subj'], ['V', 'es', 'verb']];
          let pop, tag, en, note;
          if (m === 'mejor') {
            t.push(['M', 'mejor', 'conn'], ['Q', 'que', 'conn']); pop = ['M', 'Q']; tag = 'mejor que';
            en = `${ea} is better than ${eb}`; note = '<b class="r-conn">mejor</b> replaces <i>más bueno</i>: no adjective needed.';
          } else {
            const pre = { mas: 'más', menos: 'menos', tan: 'tan' }[m], post = m === 'tan' ? 'como' : 'que';
            t.push(['M', pre, 'conn'], ['J', D.adj, 'obj'], ['Q', post, 'conn']); pop = ['M', 'Q']; tag = `${pre} … ${post}`;
            en = `${ea} is ${m === 'mas' ? emore + ' than' : m === 'menos' ? 'less ' + eadj + ' than' : 'as ' + eadj + ' as'} ${eb}`;
            note = `<b class="r-conn">${pre}</b> before the adjective and <b class="r-conn">${post}</b> after it.` + (c === 'ana' ? ' <i>alta</i> agrees with Ana.' : '');
          }
          t.push(['B', D.b, 'obj'], ['d', '.', 'punct']);
          return { tokens: t, keys: t.map(x => x[0]), pop, tag, en, note };
        },
      });
    },
  });
})();
