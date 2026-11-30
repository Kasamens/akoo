/* Akoo Español, level A1 (weeks 1-8, pilot): Spanish from zero, one rule a week, as painted 3D worlds.
 * Uses the engine in shared/app.js and the shared kit in shared/kit.js (window.GK).
 * A1 goal: introduce yourself and talk about your day, family and likes in short, simple sentences.
 * All example sentences are original. Typography: questions open with ¿ and exclamations with ¡, glued to the first word.
 */
(function () {
  'use strict';
  const { ex, table, R, chipScene } = window.GK;
  const A1_TRY = 'A1 goal: introduce yourself and talk about your day in short, simple sentences.';
  const opts = (list, lab) => list.map(v => ({ v, label: lab ? lab[v] : v }));

  const PERS = ['yo', 'tú', 'él', 'nosotros', 'vosotros', 'ellos'];
  const PERS_LAB = { yo: 'yo', tú: 'tú', él: 'él/ella/usted', nosotros: 'nosotros', vosotros: 'vosotros', ellos: 'ellos/ustedes' };
  const PERS_EN = { yo: 'I', tú: 'you (one friend)', él: 'he', nosotros: 'we', vosotros: 'you (several friends, Spain)', ellos: 'they' };

  // =====================================================================
  // Week 1 (A1): El presente: -ar, -er, -ir verbs, ser and tener
  // =====================================================================
  const VB = {
    hablar: { f: ['hablo', 'hablas', 'habla', 'hablamos', 'habláis', 'hablan'], rest: 'español', en: 'speak Spanish', stem: 'habl' },
    comer: { f: ['como', 'comes', 'come', 'comemos', 'coméis', 'comen'], rest: 'arroz', en: 'eat rice', stem: 'com' },
    vivir: { f: ['vivo', 'vives', 'vive', 'vivimos', 'vivís', 'viven'], rest: 'en Accra', en: 'live in Accra', stem: 'viv' },
    ser: { f: ['soy', 'eres', 'es', 'somos', 'sois', 'son'], rest: 'de Ghana', en: 'be from Ghana', irr: true },
    tener: { f: ['tengo', 'tienes', 'tiene', 'tenemos', 'tenéis', 'tienen'], rest: 'hambre', en: 'be hungry (have hunger)', irr: true },
  };

  MM.register({
    id: 'presente', day: 1, week: 1,
    vocab: [
      ['hablar', 'to speak'], ['comer', 'to eat'], ['vivir', 'to live'], ['trabajar', 'to work'],
      ['ser', 'to be'], ['tener', 'to have'], ['tener hambre', 'to be hungry'], ['profesora', 'teacher (woman)', 'f'],
    ],
    title: 'El presente',
    tagline: 'A Spanish verb changes its ending for each person: hablo, hablas, habla. The ending alone tells you who.',
    prompt: 'Pick a person and a verb. Watch the magenta verb block change its ending.',
    body: `
<section>
  <p class="rule">Stem + ending. The ending matches the person.</p>
  <p>Spanish verbs end in <b>-ar</b>, <b>-er</b> or <b>-ir</b> in the dictionary: <b>hablar</b> (to speak), <b>comer</b> (to eat), <b>vivir</b> (to live). Take off the last two letters and you have the stem, <b>habl-</b>. Then add the ending for the person. Every ending is spoken, so the verb already says who is doing it. That is why Spanish usually drops the subject: <i>Hablo español</i> is the normal way to say “I speak Spanish”. <b>ser</b> (to be) and <b>tener</b> (to have) are irregular: learn them by heart first.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'hablar', 'comer', 'vivir', 'ser', 'tener'], [
    ['yo (I)', `habl${R('verb', 'o')}`, `com${R('verb', 'o')}`, `viv${R('verb', 'o')}`, 'soy', 'tengo'],
    ['tú (you, informal)', `habl${R('verb', 'as')}`, `com${R('verb', 'es')}`, `viv${R('verb', 'es')}`, 'eres', 'tienes'],
    ['él / ella / usted (he / she / you, polite)', `habl${R('verb', 'a')}`, `com${R('verb', 'e')}`, `viv${R('verb', 'e')}`, 'es', 'tiene'],
    ['nosotros (we)', `habl${R('verb', 'amos')}`, `com${R('verb', 'emos')}`, `viv${R('verb', 'imos')}`, 'somos', 'tenemos'],
    ['vosotros (you, several: Spain)', `habl${R('verb', 'áis')}`, `com${R('verb', 'éis')}`, `viv${R('verb', 'ís')}`, 'sois', 'tenéis'],
    ['ellos / ellas / ustedes (they / you, several)', `habl${R('verb', 'an')}`, `com${R('verb', 'en')}`, `viv${R('verb', 'en')}`, 'son', 'tienen'],
  ])}
  <p><b>usted</b> is the polite “you” for one person and uses the él form: <i>¿Usted habla inglés?</i> In Latin America <b>ustedes</b> is the only plural “you”; <i>vosotros</i> is used in Spain.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Me llamo Kofi y soy de Ghana.', 'My name is Kofi and I’m from Ghana.'],
    ['¿Dónde vives?', 'Where do you live?'],
    ['Ella es profesora y trabaja en Madrid.', 'She is a teacher and works in Madrid.'],
    ['Tenemos hambre.', 'We’re hungry.'],
    ['¿Usted habla inglés?', 'Do you speak English?'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Yo hablar español.</s> → <b>Hablo</b> español. The -ar form is only for the dictionary.</li>
    <li><s>Soy 25 años.</s> → <b>Tengo</b> 25 años. Age uses tener: you “have” years.</li>
    <li><s>Soy hambre.</s> → <b>Tengo</b> hambre. Hunger, thirst and cold are “had” too: tengo sed, tengo frío.</li>
    <li>Spanish uses one present tense for both “I speak” and “I am speaking”: <i>hablo</i>.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: introduce yourself</h3>
    <p>${A1_TRY} Say four sentences about yourself, out loud:</p>
    <ul>
      <li>Me llamo … / Soy …</li>
      <li>Soy de … y vivo en …</li>
      <li>Hablo … y aprendo español.</li>
      <li>Tengo … (dos hermanos / un gato / 30 años).</li>
    </ul>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Tú ___ en Accra.', opts: ['vives', 'vive', 'vivo'], a: 0, why: 'tú takes <em>-es</em> with -er and -ir verbs.' },
      { type: 'pick', q: 'Nosotros ___ de Ghana.', opts: ['somos', 'son', 'sois'], a: 0, why: 'ser: nosotros <em>somos</em>.' },
      { type: 'pick', q: 'Yo ___ 30 años.', opts: ['tengo', 'soy', 'tiene'], a: 0, why: 'Age uses tener: <em>tengo</em> 30 años.' },
      { type: 'pick', q: '¿Usted ___ inglés?', opts: ['habla', 'hablas', 'hablo'], a: 0, why: 'usted uses the él form: <em>habla</em>.' },
      { type: 'order', q: 'Build: “I live in Accra”', tiles: ['Vivo', 'en', 'Accra'], a: 'Vivo en Accra', why: 'The ending <em>-o</em> already says “I”, so no <i>yo</i> is needed.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'yo', v: 'hablar' },
        chips: [{ label: 'Person', key: 'p', opts: opts(PERS, PERS_LAB) }, { label: 'Verbo', key: 'v', opts: opts(Object.keys(VB)) }],
        build({ p, v }) {
          const D = VB[v], i = PERS.indexOf(p), form = D.f[i];
          const end = D.irr ? null : form.slice(D.stem.length);
          return {
            tokens: [['S', p, 'subj'], ['V', form, 'verb'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'V', 'O', 'd'], pop: ['V'],
            tag: D.irr ? `${v}: irregular` : `${D.stem} + ${end}`,
            en: `${PERS_EN[p]} + ${D.en}`,
            note: (D.irr ? `<b>${v}</b> is irregular: <b class="r-verb">${form}</b> has to be learned as a whole word.`
              : `Stem <b>${D.stem}-</b> plus the <b>${p}</b> ending <b class="r-verb">-${end}</b>.`)
              + ` The ending already says who, so in real speech you can drop <i>${p}</i>.`,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 2 (A1): Gender and articles
  // =====================================================================
  const NOUN = {
    libro: { g: 'm', pl: 'libros', en: 'book', enPl: 'books' },
    casa: { g: 'f', pl: 'casas', en: 'house', enPl: 'houses' },
    amigo: { g: 'm', pl: 'amigos', en: 'friend', enPl: 'friends' },
    ciudad: { g: 'f', pl: 'ciudades', en: 'city', enPl: 'cities' },
    día: { g: 'm', pl: 'días', en: 'day', enPl: 'days' },
  };
  const ARTS = { def: { m: 'el', f: 'la', mpl: 'los', fpl: 'las' }, indef: { m: 'un', f: 'una', mpl: 'unos', fpl: 'unas' } };

  MM.register({
    id: 'articulos', day: 2, week: 1,
    vocab: [
      ['libro', 'book', 'm'], ['casa', 'house', 'f'], ['amigo', 'friend (man)', 'm'], ['amiga', 'friend (woman)', 'f'],
      ['ciudad', 'city', 'f'], ['día', 'day', 'm'], ['mesa', 'table', 'f'],
    ],
    title: 'El, la, un, una',
    tagline: 'Every Spanish noun is masculine or feminine, and the article shows which: el libro, la casa.',
    prompt: 'Pick a noun, then switch between “the” and “a”, and one or several.',
    body: `
<section>
  <p class="rule">Learn every noun with its article.</p>
  <p>Spanish nouns have a gender: <b>masculine</b> or <b>feminine</b>. Most nouns ending in <b>-o</b> are masculine (<i>el libro</i>) and most ending in <b>-a</b> are feminine (<i>la casa</i>). Nouns in <b>-dad</b> and <b>-ción</b> are feminine (<i>la ciudad</i>, <i>la estación</i>). There are exceptions, such as <i>el día</i> and <i>la mano</i>, so the safe habit is to learn the article with the noun.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['', 'masculine', 'feminine', 'masc. plural', 'fem. plural'], [
    ['the', `${R('conn', 'el')} libro`, `${R('conn', 'la')} casa`, `${R('conn', 'los')} libros`, `${R('conn', 'las')} casas`],
    ['a / some', `${R('conn', 'un')} libro`, `${R('conn', 'una')} casa`, `${R('conn', 'unos')} libros`, `${R('conn', 'unas')} casas`],
  ])}
  <p>Plural: add <b>-s</b> after a vowel (<i>libros</i>) and <b>-es</b> after a consonant (<i>ciudades</i>). A mixed group of men and women takes the masculine: <i>los amigos</i>.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['El libro está en la mesa.', 'The book is on the table.'],
    ['Tengo una casa en Kumasi.', 'I have a house in Kumasi.'],
    ['Los días son largos en verano.', 'The days are long in summer.'],
    ['Madrid es una ciudad grande.', 'Madrid is a big city.'],
    ['Tengo unos amigos en Sevilla.', 'I have some friends in Seville.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>la día</s> → <b>el</b> día. It ends in -a but is masculine.</li>
    <li><s>los ciudads</s> → <b>las ciudades</b>. Feminine, and -es after a consonant.</li>
    <li><s>Soy un profesor.</s> → Soy profesor. Jobs after <i>ser</i> take no article.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: around your home</h3>
    <p>${A1_TRY} Point at five things around you and name them with <i>el</i> or <i>la</i>. Look up any you don’t know, and say the article every time: <i>la puerta, el teléfono, la ventana …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: '___ casa es grande.', opts: ['La', 'El', 'Los'], a: 0, why: '<em>casa</em> is feminine: la casa.' },
      { type: 'pick', q: 'Hoy es ___ día bonito.', opts: ['un', 'una', 'unos'], a: 0, why: '<em>día</em> is masculine despite the -a: un día.' },
      { type: 'pick', q: 'Me gustan ___ ciudades grandes.', opts: ['las', 'los', 'la'], a: 0, why: '<em>ciudad</em> is feminine, so the plural is las ciudades.' },
      { type: 'pick', q: 'What is the plural of “el libro”?', opts: ['los libros', 'las libros', 'los libroes'], a: 0, why: 'Masculine plural <em>los</em>, and -s after a vowel.' },
      { type: 'order', q: 'Build: “I have a house”', tiles: ['Tengo', 'una', 'casa'], a: 'Tengo una casa', why: 'Feminine noun, so <em>una</em>.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { n: 'libro', t: 'def', num: 'sg' },
        chips: [
          { label: 'Nombre', key: 'n', opts: opts(Object.keys(NOUN)) },
          { label: 'Article', key: 't', opts: opts(['def', 'indef'], { def: 'the (el/la)', indef: 'a (un/una)' }) },
          { label: 'Number', key: 'num', opts: opts(['sg', 'pl'], { sg: 'one', pl: 'several' }) },
        ],
        build({ n, t, num }) {
          const D = NOUN[n], pl = num === 'pl';
          const art = ARTS[t][D.g + (pl ? 'pl' : '')];
          const noun = pl ? D.pl : n;
          const g = D.g === 'm' ? 'masculine' : 'feminine';
          const enArt = t === 'def' ? 'the' : pl ? 'some' : 'a';
          return {
            tokens: [['A', art, 'conn'], ['N', noun, 'obj']],
            keys: ['A', 'N'], pop: ['A'],
            tag: `${g}${pl ? ' plural' : ''} · ${art}`,
            en: pl ? `${enArt} ${D.enPl}` : `${enArt} ${D.en}`,
            note: (n === 'día' ? '<i>día</i> ends in -a but is masculine: one of the exceptions to learn. '
              : n === 'ciudad' ? 'Nouns ending in <i>-dad</i> are feminine. ' : '')
              + (pl ? `In the plural the article is <b class="r-conn">${art}</b>, and the noun adds <i>${D.pl.endsWith('es') ? '-es' : '-s'}</i>.`
                : `<i>${n}</i> is ${g}: <b class="r-conn">${art}</b> ${n}. Learn them together.`),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 3 (A1): Ser and estar
  // =====================================================================
  const SE = {
    estudiante: { v: 'ser', sg: 'estudiante', pl: 'estudiantes', en: 'a student', enPl: 'students', why: 'who you are: identity and job' },
    'de Ghana': { v: 'ser', sg: 'de Ghana', pl: 'de Ghana', en: 'from Ghana', why: 'where you are from' },
    simpático: { v: 'ser', sg: 'simpático', pl: 'simpáticos', en: 'nice', why: 'what you are like: character' },
    cansado: { v: 'estar', sg: 'cansado', pl: 'cansados', en: 'tired', why: 'how you are right now' },
    'en casa': { v: 'estar', sg: 'en casa', pl: 'en casa', en: 'at home', why: 'where you are' },
    bien: { v: 'estar', sg: 'bien', pl: 'bien', en: 'well / fine', why: 'how you feel' },
  };
  const SER = { yo: 'soy', tú: 'eres', él: 'es', nosotros: 'somos', ellos: 'son' };
  const ESTAR = { yo: 'estoy', tú: 'estás', él: 'está', nosotros: 'estamos', ellos: 'están' };
  const SPERS = ['yo', 'tú', 'él', 'nosotros', 'ellos'];
  const SPERS_EN = { yo: 'I am', tú: 'you are', él: 'he is', nosotros: 'we are', ellos: 'they are' };

  MM.register({
    id: 'ser-estar', day: 3, week: 1,
    vocab: [
      ['ser', 'to be (who, what, from where)'], ['estar', 'to be (how, where)'], ['estudiante', 'student'],
      ['cansado', 'tired'], ['simpático', 'nice, friendly'], ['contento', 'happy'], ['en casa', 'at home'],
    ],
    title: 'Ser y estar',
    tagline: 'Spanish has two verbs for “to be”. Ser says what something is; estar says how or where it is.',
    prompt: 'Pick a person and something to say. Watch the verb switch between ser and estar.',
    body: `
<section>
  <p class="rule">Ser for what you are. Estar for how and where you are.</p>
  <p>Use <b>ser</b> for identity, jobs, origin, nationality and character: <i>Soy estudiante. Es de Ghana. Son simpáticos.</i> Use <b>estar</b> for feelings and states that can change, and for location: <i>Estoy cansado. Estamos en casa.</i> A quick test: if you can add “right now” or “at the moment”, it is usually <b>estar</b>.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'ser', 'estar'], [
    ['yo', 'soy', 'estoy'],
    ['tú', 'eres', 'estás'],
    ['él / ella / usted', 'es', 'está'],
    ['nosotros', 'somos', 'estamos'],
    ['vosotros', 'sois', 'estáis'],
    ['ellos / ellas / ustedes', 'son', 'están'],
  ])}
  <p>Adjectives agree with the person: <i>él está cansado</i>, <i>ella está cansada</i>, <i>ellos están cansados</i>.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Soy Ama y soy de Kumasi.', 'I’m Ama and I’m from Kumasi.'],
    ['Mi hermano es médico.', 'My brother is a doctor.'],
    ['Hoy estoy muy cansada.', 'I’m very tired today.'],
    ['¿Dónde está la estación?', 'Where is the station?'],
    ['¿Cómo estás? Estoy bien, gracias.', 'How are you? I’m fine, thanks.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Soy cansado.</s> → <b>Estoy</b> cansado. Tiredness is a state.</li>
    <li><s>Estoy de Ghana.</s> → <b>Soy</b> de Ghana. Origin uses ser.</li>
    <li><s>¿Dónde es el baño?</s> → ¿Dónde <b>está</b> el baño? Where something is uses estar.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: who and how</h3>
    <p>${A1_TRY} Say two sentences with <i>ser</i> about who you are, and two with <i>estar</i> about how and where you are today: <i>Soy … Soy de … Hoy estoy … Estoy en …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Hoy ___ muy cansado.', opts: ['estoy', 'soy', 'es'], a: 0, why: 'A state right now: <em>estar</em>.' },
      { type: 'pick', q: 'Ella ___ de Ghana.', opts: ['es', 'está', 'son'], a: 0, why: 'Origin: <em>ser</em>.' },
      { type: 'pick', q: '¿Dónde ___ la estación?', opts: ['está', 'es', 'estoy'], a: 0, why: 'Location: <em>estar</em>.' },
      { type: 'pick', q: 'Mis amigos ___ muy simpáticos.', opts: ['son', 'están', 'es'], a: 0, why: 'Character: <em>ser</em>.' },
      { type: 'order', q: 'Build: “We are at home”', tiles: ['Estamos', 'en', 'casa'], a: 'Estamos en casa', why: 'Where you are: <em>estar</em>.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'yo', c: 'estudiante' },
        chips: [{ label: 'Person', key: 'p', opts: opts(SPERS, { yo: 'yo', tú: 'tú', él: 'él/ella', nosotros: 'nosotros', ellos: 'ellos' }) }, { label: 'Say', key: 'c', opts: opts(Object.keys(SE)) }],
        build({ p, c }) {
          const D = SE[c], pl = p === 'nosotros' || p === 'ellos';
          const form = (D.v === 'ser' ? SER : ESTAR)[p];
          return {
            tokens: [['S', p, 'subj'], ['V', form, 'verb'], ['O', pl ? D.pl : D.sg, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'V', 'O', 'd'], pop: ['V'],
            tag: `${D.v} · ${D.why}`,
            en: `${SPERS_EN[p]} ${pl && D.enPl ? D.enPl : D.en}`,
            note: `<b class="r-verb">${form}</b> is <b>${D.v}</b>, because this says ${D.why}.`
              + (pl && D.pl !== D.sg ? ` The word agrees in the plural: <i>${D.pl}</i>.` : ''),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 4 (A1): Negation with no and nunca
  // =====================================================================
  const NV = {
    hablar: { f: { yo: 'hablo', tú: 'hablas', él: 'habla', nosotros: 'hablamos', ellos: 'hablan' }, rest: 'inglés', en: 'speak English' },
    comer: { f: { yo: 'como', tú: 'comes', él: 'come', nosotros: 'comemos', ellos: 'comen' }, rest: 'carne', en: 'eat meat' },
    trabajar: { f: { yo: 'trabajo', tú: 'trabajas', él: 'trabaja', nosotros: 'trabajamos', ellos: 'trabajan' }, rest: 'los domingos', en: 'work on Sundays' },
  };
  const NEG = { aff: null, no: { w: 'no', en: 'not' }, nunca: { w: 'nunca', en: 'never' }, nonunca: { w: 'no', w2: 'nunca', en: 'never' } };
  const NEG_LAB = { aff: 'yes (no negation)', no: 'no', nunca: 'nunca', nonunca: 'no … nunca' };

  MM.register({
    id: 'negacion', day: 4, week: 1,
    vocab: [
      ['no', 'not, no'], ['nunca', 'never'], ['nada', 'nothing'], ['nadie', 'nobody'],
      ['carne', 'meat', 'f'], ['domingo', 'Sunday', 'm'], ['trabajar', 'to work'],
    ],
    title: 'No',
    tagline: 'To say no in Spanish, put no straight before the verb: No hablo inglés.',
    prompt: 'Pick a person, a verb and a negation. Watch where the negative blocks land.',
    body: `
<section>
  <p class="rule">no goes right before the verb.</p>
  <p>Spanish negation is one small word: <b>no</b>, placed directly before the verb. <i>Hablo inglés</i> becomes <i>No hablo inglés</i>. There is no extra word like English “do”. <b>nunca</b> (never), <b>nada</b> (nothing) and <b>nadie</b> (nobody) can go before the verb on their own, or after it with <b>no</b> in front: Spanish happily uses a double negative.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['', 'Spanish', 'English'], [
    ['yes', 'Como carne.', 'I eat meat.'],
    ['no', `${R('neg', 'No')} como carne.`, 'I don’t eat meat.'],
    ['nunca, before', `${R('neg', 'Nunca')} como carne.`, 'I never eat meat.'],
    ['no … nunca', `${R('neg', 'No')} como carne ${R('neg', 'nunca')}.`, 'I never eat meat.'],
    ['no … nada', `${R('neg', 'No')} como ${R('neg', 'nada')}.`, 'I don’t eat anything.'],
  ])}
  <p>To answer a question with “no”, say it twice: <i>¿Hablas alemán? <b>No, no</b> hablo alemán.</i> The first no answers; the second makes the sentence negative.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['No entiendo.', 'I don’t understand.'],
    ['Mi madre no trabaja los domingos.', 'My mother doesn’t work on Sundays.'],
    ['Nunca bebo café por la noche.', 'I never drink coffee at night.'],
    ['No hay nadie en casa.', 'There’s nobody at home.'],
    ['No, no tengo hermanos.', 'No, I don’t have any brothers or sisters.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Hablo no inglés.</s> → <b>No hablo</b> inglés. no comes before the verb.</li>
    <li><s>No como algo.</s> → No como <b>nada</b>. After no, use the negative word.</li>
    <li><s>No nunca como carne.</s> → <b>Nunca</b> como carne, or <b>No</b> como carne <b>nunca</b>.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: what you don’t do</h3>
    <p>${A1_TRY} Say three true sentences about things you don’t do, and one about something you never do: <i>No hablo …, No como …, No trabajo …, Nunca …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Which is correct?', opts: ['No hablo francés.', 'Hablo no francés.', 'No hablo no francés.'], a: 0, why: '<em>no</em> goes right before the verb.' },
      { type: 'pick', q: 'No tengo ___ en la nevera.', opts: ['nada', 'algo', 'nunca'], a: 0, why: 'After no, use the negative word: <em>nada</em>.' },
      { type: 'pick', q: '___ bebo café por la noche.', opts: ['Nunca', 'No nunca', 'Nada'], a: 0, why: 'Before the verb, <em>nunca</em> stands alone.' },
      { type: 'pick', q: '¿Tienes hermanos? — No, ___ tengo hermanos.', opts: ['no', 'nada', 'nunca'], a: 0, why: 'The answer “no” plus the <em>no</em> before the verb.' },
      { type: 'order', q: 'Build: “I don’t understand”', tiles: ['No', 'entiendo'], a: 'No entiendo', why: '<em>no</em> before the verb, nothing else needed.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'yo', v: 'comer', n: 'no' },
        chips: [
          { label: 'Person', key: 'p', opts: opts(SPERS) },
          { label: 'Verbo', key: 'v', opts: opts(Object.keys(NV)) },
          { label: 'Not', key: 'n', opts: opts(Object.keys(NEG), NEG_LAB) },
        ],
        build({ p, v, n }) {
          const D = NV[v], form = D.f[p], G = NEG[n], pe = PERS_EN[p];
          if (!G) return {
            tokens: [['S', p, 'subj'], ['V', form, 'verb'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'V', 'O', 'd'], pop: ['V'],
            tag: 'affirmative', en: `${pe} + ${D.en}`,
            note: 'No negation yet. Pick a “not” and watch a block land in front of the verb.',
          };
          const tokens = [['S', p, 'subj'], ['N', G.w, 'neg'], ['V', form, 'verb'], ['O', D.rest, 'obj']];
          if (G.w2) tokens.push(['P', G.w2, 'neg']);
          tokens.push(['d', '.', 'punct']);
          return {
            tokens, keys: tokens.map(t => t[0]), pop: G.w2 ? ['N', 'P'] : ['N'],
            tag: G.w2 ? 'no … nunca' : G.w,
            en: `${pe} + ${G.en} + ${D.en}`,
            note: G.w2 ? '<b class="r-neg">no</b> before the verb and <b class="r-neg">nunca</b> at the end: a double negative is correct Spanish, and still means “never”.'
              : `<b class="r-neg">${G.w}</b> goes straight before the verb. Nothing else changes.`,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 5 (A1): Asking questions
  // =====================================================================
  const QS = {
    donde: { w: '¿Dónde', tu: 'vives', ud: 'vive', en: 'Where do you live?' },
    que: { w: '¿Qué', tu: 'comes', ud: 'come', en: 'What do you eat?' },
    cuando: { w: '¿Cuándo', tu: 'trabajas', ud: 'trabaja', en: 'When do you work?' },
    como: { w: '¿Cómo', tu: 'te llamas', ud: 'se llama', en: 'What is your name? (How are you called?)' },
    cuantos: { w: '¿Cuántos años', tu: 'tienes', ud: 'tiene', en: 'How old are you? (How many years do you have?)' },
    yesno: { w: '', tu: 'hablas', ud: 'habla', rest: 'español', en: 'Do you speak Spanish?' },
  };
  const QS_LAB = { donde: 'dónde (where)', que: 'qué (what)', cuando: 'cuándo (when)', como: 'cómo (how)', cuantos: 'cuántos (how many)', yesno: 'yes/no question' };

  MM.register({
    id: 'preguntas', day: 5, week: 1,
    vocab: [
      ['¿dónde?', 'where?'], ['¿qué?', 'what?'], ['¿cuándo?', 'when?'], ['¿cómo?', 'how?'],
      ['¿cuánto?', 'how much?'], ['¿por qué?', 'why?'], ['¿quién?', 'who?'],
    ],
    title: 'Preguntas',
    tagline: 'A Spanish question opens with ¿ and closes with ?. Question words carry an accent: dónde, qué, cómo.',
    prompt: 'Pick a question word, then switch between tú (a friend) and usted (polite). Watch the verb ending change.',
    body: `
<section>
  <p class="rule">¿ at the start, ? at the end. The question word comes first.</p>
  <p>Spanish marks a question at both ends: <b>¿</b>…<b>?</b>. The same goes for exclamations: <b>¡</b>Hola<b>!</b> For a question with a question word, put the word first and the verb straight after it: <i>¿Dónde vives?</i> A yes/no question can keep the normal word order; your voice rises at the end: <i>¿Hablas español?</i> Question words always have an accent: <b>dónde, qué, cuándo, cómo, cuánto, quién</b>.</p>
</section>
<section>
  <h2>Question words</h2>
  ${table(['Spanish', 'English', 'Example'], [
    ['¿Dónde?', 'Where?', '¿Dónde vives?'],
    ['¿Qué?', 'What?', '¿Qué haces?'],
    ['¿Cuándo?', 'When?', '¿Cuándo trabajas?'],
    ['¿Cómo?', 'How?', '¿Cómo estás?'],
    ['¿Cuánto? / ¿Cuántos?', 'How much? / How many?', '¿Cuánto cuesta?'],
    ['¿Por qué?', 'Why?', '¿Por qué aprendes español?'],
    ['¿Quién?', 'Who?', '¿Quién es?'],
  ])}
  <p><b>¿Por qué?</b> (why, two words, accent) is answered with <b>porque</b> (because, one word, no accent).</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['¿Cómo te llamas?', 'What’s your name?'],
    ['¿De dónde eres?', 'Where are you from?'],
    ['¿Cuánto cuesta el pan?', 'How much is the bread?'],
    ['¿Usted habla inglés?', 'Do you speak English? (polite)'],
    ['¿Por qué aprendes español? Porque me gusta.', 'Why are you learning Spanish? Because I like it.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Dónde vives?</s> → <b>¿</b>Dónde vives? Don’t forget the opening mark.</li>
    <li><s>¿Donde vives?</s> → ¿D<b>ó</b>nde vives? Question words take an accent.</li>
    <li><s>¿Dónde tú vives?</s> → ¿Dónde vives (tú)? The verb comes right after the question word.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: interview someone</h3>
    <p>${A1_TRY} Ask five questions you’d ask a new classmate, then answer them yourself: <i>¿Cómo te llamas? ¿De dónde eres? ¿Dónde vives? ¿Qué haces? ¿Por qué aprendes español?</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: '¿___ vives? — En Accra.', opts: ['Dónde', 'Cuándo', 'Qué'], a: 0, why: 'The answer is a place: <em>dónde</em>.' },
      { type: 'pick', q: '¿___ años tienes? — Veinte.', opts: ['Cuántos', 'Cómo', 'Quién'], a: 0, why: 'A number of years: <em>cuántos</em>.' },
      { type: 'pick', q: 'Which question is written correctly?', opts: ['¿Cómo te llamas?', 'Cómo te llamas?', '¿Como te llamas?'], a: 0, why: 'Opening <em>¿</em> and an accent on <em>cómo</em>.' },
      { type: 'pick', q: '¿Por qué estudias? — ___ me gusta.', opts: ['Porque', 'Por qué', 'Qué'], a: 0, why: '“Because” is one word without an accent: <em>porque</em>.' },
      { type: 'order', q: 'Build: “Where do you live?”', tiles: ['¿Dónde', 'vives?'], a: '¿Dónde vives?', why: 'Question word first, verb straight after it.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { q: 'donde', f: 'tu' },
        chips: [
          { label: 'Pregunta', key: 'q', opts: opts(Object.keys(QS), QS_LAB) },
          { label: 'You', key: 'f', opts: opts(['tu', 'ud'], { tu: 'tú (a friend)', ud: 'usted (polite)' }) },
        ],
        build({ q, f }) {
          const D = QS[q], form = D[f];
          const tokens = D.w ? [['Q', D.w, 'conn'], ['V', form, 'verb'], ['d', '?', 'punct']]
            : [['V', '¿' + form, 'verb'], ['O', D.rest, 'obj'], ['d', '?', 'punct']];
          return {
            tokens, keys: tokens.map(t => t[0]), pop: ['V'], cap: false,
            tag: (D.w ? 'question word + verb' : 'yes/no: normal order, rising voice') + ` · ${f === 'tu' ? 'tú' : 'usted'}`,
            en: D.en + (f === 'ud' ? ' (polite)' : ''),
            note: (D.w ? `<b class="r-conn">${D.w.replace('¿', '')}</b> comes first, and the verb follows straight after it.` : 'No question word: the order stays the same as a statement, and only ¿…? and your voice make it a question.')
              + (f === 'ud' ? ` For <i>usted</i> the verb takes the él form: <b class="r-verb">${form}</b>.` : ` For <i>tú</i> the verb ends in -s: <b class="r-verb">${form}</b>.`),
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 6 (A1): Ir a + infinitive (the near future)
  // =====================================================================
  const IR = { yo: 'voy', tú: 'vas', él: 'va', nosotros: 'vamos', ellos: 'van' };
  const FV = {
    comer: { inf: 'comer', rest: 'paella', en: 'eat paella' },
    viajar: { inf: 'viajar', rest: 'a México', en: 'travel to Mexico' },
    estudiar: { inf: 'estudiar', rest: 'esta noche', en: 'study tonight' },
    ver: { inf: 'ver', rest: 'una película', en: 'watch a film' },
  };

  MM.register({
    id: 'ir-a', day: 6, week: 1,
    vocab: [
      ['ir', 'to go'], ['viajar', 'to travel'], ['estudiar', 'to study'], ['ver', 'to see, to watch'],
      ['mañana', 'tomorrow'], ['esta noche', 'tonight'], ['película', 'film', 'f'],
    ],
    title: 'Ir a + infinitivo',
    tagline: 'To talk about plans, use ir + a + infinitive: Voy a comer. It is the everyday future.',
    prompt: 'Pick a person and a plan. ir changes for the person; the infinitive never does.',
    body: `
<section>
  <p class="rule">ir (for the person) + a + infinitive (never changes).</p>
  <p>The easiest way to talk about the future in Spanish is exactly like English “going to”: <b>voy a comer</b> means “I’m going to eat”. Only <b>ir</b> changes for the person. The little word <b>a</b> is always there, and the second verb stays in the infinitive (-ar, -er, -ir).</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Person', 'ir', '', 'infinitive'], [
    ['yo', R('verb', 'voy'), 'a', R('verb2', 'comer')],
    ['tú', R('verb', 'vas'), 'a', R('verb2', 'comer')],
    ['él / ella / usted', R('verb', 'va'), 'a', R('verb2', 'comer')],
    ['nosotros', R('verb', 'vamos'), 'a', R('verb2', 'comer')],
    ['vosotros', R('verb', 'vais'), 'a', R('verb2', 'comer')],
    ['ellos / ellas / ustedes', R('verb', 'van'), 'a', R('verb2', 'comer')],
  ])}
  <p>Without an infinitive, <b>ir a</b> just means “go to” a place: <i>Voy a Madrid</i>. Before <i>el</i>, <b>a + el</b> becomes <b>al</b>: <i>Vamos al cine.</i></p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Mañana voy a trabajar en casa.', 'Tomorrow I’m going to work at home.'],
    ['¿Qué vas a hacer el sábado?', 'What are you going to do on Saturday?'],
    ['Vamos a viajar a México en julio.', 'We’re going to travel to Mexico in July.'],
    ['Va a llover.', 'It’s going to rain.'],
    ['No voy a salir esta noche.', 'I’m not going to go out tonight.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Voy comer.</s> → Voy <b>a</b> comer. The a is never left out.</li>
    <li><s>Voy a como.</s> → Voy a <b>comer</b>. The second verb stays in the infinitive.</li>
    <li><s>Voy a el cine.</s> → Voy <b>al</b> cine. a + el merge.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: your weekend plans</h3>
    <p>${A1_TRY} Say four things you’re going to do this weekend, and one you’re not: <i>El sábado voy a … El domingo voy a … No voy a …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Mañana nosotros ___ a viajar.', opts: ['vamos', 'van', 'voy'], a: 0, why: 'ir: nosotros <em>vamos</em>.' },
      { type: 'pick', q: 'Voy a ___ una película.', opts: ['ver', 'veo', 'ves'], a: 0, why: 'After <em>ir a</em>, the infinitive: ver.' },
      { type: 'pick', q: '¿Qué ___ a hacer tú?', opts: ['vas', 'va', 'vais'], a: 0, why: 'ir: tú <em>vas</em>.' },
      { type: 'pick', q: 'Esta noche vamos ___ cine.', opts: ['al', 'a el', 'a la'], a: 0, why: 'a + el becomes <em>al</em>, and cine is masculine.' },
      { type: 'order', q: 'Build: “I’m going to eat”', tiles: ['Voy', 'a', 'comer'], a: 'Voy a comer', why: 'ir + a + infinitive.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'yo', v: 'comer' },
        chips: [{ label: 'Person', key: 'p', opts: opts(SPERS) }, { label: 'Plan', key: 'v', opts: opts(Object.keys(FV)) }],
        build({ p, v }) {
          const D = FV[v], form = IR[p];
          return {
            tokens: [['S', p, 'subj'], ['V', form, 'verb'], ['A', 'a', 'conn'], ['I', D.inf, 'verb2'], ['O', D.rest, 'obj'], ['d', '.', 'punct']],
            keys: ['S', 'V', 'A', 'I', 'O', 'd'], pop: ['V'],
            tag: `ir: ${form} + a + ${D.inf}`,
            en: `${PERS_EN[p]} + going to ${D.en}`,
            note: `<b class="r-verb">${form}</b> is ir for <b>${p}</b>. Then <b>a</b>, then <b class="r-verb2">${D.inf}</b>, which stays in the infinitive whoever is speaking.`,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 7 (A1): Gustar
  // =====================================================================
  const GP = { mí: 'me', ti: 'te', él: 'le', nosotros: 'nos', ellos: 'les' };
  const GP_EN = { mí: 'I like', ti: 'you like', él: 'he likes', nosotros: 'we like', ellos: 'they like' };
  const GT = {
    'el café': { pl: false, en: 'coffee' },
    'la música': { pl: false, en: 'music' },
    'los perros': { pl: true, en: 'dogs' },
    'las películas': { pl: true, en: 'films' },
    bailar: { pl: false, inf: true, en: 'dancing' },
  };

  MM.register({
    id: 'gustar', day: 7, week: 1,
    vocab: [
      ['gustar', 'to please (to like)'], ['me gusta', 'I like'], ['música', 'music', 'f'], ['perro', 'dog', 'm'],
      ['bailar', 'to dance'], ['encantar', 'to love (a thing)'], ['mucho', 'a lot'],
    ],
    title: 'Me gusta',
    tagline: 'In Spanish, what you like is the subject: me gusta el café means “coffee pleases me”.',
    prompt: 'Pick who likes it and what they like. Watch gusta turn into gustan for plural things.',
    body: `
<section>
  <p class="rule">me / te / le / nos / les + gusta (one thing) or gustan (several things).</p>
  <p><b>gustar</b> works back to front compared with English. <i>Me gusta el café</i> is literally “coffee pleases me”. The thing you like is the subject, so the verb agrees with <b>it</b>, not with you: <b>gusta</b> for one thing or an activity, <b>gustan</b> for several things. The person who likes it is shown by the small word in front: <b>me, te, le, nos, os, les</b>.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Who likes it', 'one thing / doing', 'several things'], [
    ['(a mí) me', `me ${R('verb', 'gusta')} el café`, `me ${R('verb', 'gustan')} los perros`],
    ['(a ti) te', `te ${R('verb', 'gusta')} bailar`, `te ${R('verb', 'gustan')} las películas`],
    ['(a él / ella / usted) le', `le ${R('verb', 'gusta')} la música`, `le ${R('verb', 'gustan')} los libros`],
    ['(a nosotros) nos', `nos ${R('verb', 'gusta')} viajar`, `nos ${R('verb', 'gustan')} las fiestas`],
    ['(a ellos / ustedes) les', `les ${R('verb', 'gusta')} el fútbol`, `les ${R('verb', 'gustan')} los gatos`],
  ])}
  <p>The <i>a mí, a ti …</i> part is optional; add it for emphasis or to make <i>le / les</i> clear: <i>A Ana le gusta el té.</i> With gustar, use the article: <i>Me gusta <b>el</b> café</i>, not <i>Me gusta café</i>.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Me gusta mucho la música.', 'I really like music.'],
    ['¿Te gustan los perros?', 'Do you like dogs?'],
    ['A mi madre le gusta cocinar.', 'My mother likes cooking.'],
    ['No nos gusta el frío.', 'We don’t like the cold.'],
    ['Me encantan las películas de miedo.', 'I love horror films.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>Yo gusto el café.</s> → <b>Me gusta</b> el café. The thing liked is the subject.</li>
    <li><s>Me gusta los perros.</s> → Me <b>gustan</b> los perros. Several things: gustan.</li>
    <li><s>Me gusta café.</s> → Me gusta <b>el</b> café. Keep the article.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: likes and dislikes</h3>
    <p>${A1_TRY} Say three things you like and two you don’t, mixing one thing and several: <i>Me gusta … Me gustan … No me gusta … No me gustan …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: 'Me ___ los gatos.', opts: ['gustan', 'gusta', 'gusto'], a: 0, why: 'Several things: <em>gustan</em>.' },
      { type: 'pick', q: '¿___ gusta bailar? (to a friend)', opts: ['Te', 'Tú', 'Le'], a: 0, why: 'For tú, the small word is <em>te</em>.' },
      { type: 'pick', q: 'A mi hermano ___ gusta el fútbol.', opts: ['le', 'me', 'les'], a: 0, why: 'One other person: <em>le</em>.' },
      { type: 'pick', q: 'Nos gusta ___.', opts: ['viajar', 'viajamos', 'viajan'], a: 0, why: 'An activity is an infinitive, and takes <em>gusta</em>.' },
      { type: 'order', q: 'Build: “I like coffee”', tiles: ['Me', 'gusta', 'el', 'café'], a: 'Me gusta el café', why: 'Keep the article: <em>el</em> café.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { p: 'mí', t: 'el café' },
        chips: [
          { label: 'Who likes it', key: 'p', opts: opts(Object.keys(GP), { mí: 'a mí', ti: 'a ti', él: 'a él/ella', nosotros: 'a nosotros', ellos: 'a ellos' }) },
          { label: 'What', key: 't', opts: opts(Object.keys(GT)) },
        ],
        build({ p, t }) {
          const D = GT[t], form = D.pl ? 'gustan' : 'gusta';
          return {
            tokens: [['P', GP[p], 'conn'], ['V', form, 'verb'], ['T', t, 'subj'], ['d', '.', 'punct']],
            keys: ['P', 'V', 'T', 'd'], pop: ['V'],
            tag: D.pl ? 'several things · gustan' : D.inf ? 'an activity · gusta' : 'one thing · gusta',
            en: `${GP_EN[p]} ${D.en}`,
            note: `<i>${t}</i> is the subject (blue): it “pleases” the person, so the verb agrees with it: <b class="r-verb">${form}</b>. <b class="r-conn">${GP[p]}</b> says who likes it.`,
          };
        },
      });
    },
  });

  // =====================================================================
  // Week 8 (A1): Possessives mi, tu, su, nuestro
  // =====================================================================
  const OWN = {
    yo: { sg: 'mi', pl: 'mis', en: 'my' },
    tú: { sg: 'tu', pl: 'tus', en: 'your' },
    él: { sg: 'su', pl: 'sus', en: 'his / her / your (polite)' },
    nosotros: { m: 'nuestro', f: 'nuestra', mpl: 'nuestros', fpl: 'nuestras', en: 'our' },
    ellos: { sg: 'su', pl: 'sus', en: 'their' },
  };
  const OWN_LAB = { yo: 'yo (my)', tú: 'tú (your)', él: 'él/ella (his/her)', nosotros: 'nosotros (our)', ellos: 'ellos (their)' };
  const PN = {
    casa: { g: 'f', pl: false, en: 'house' },
    libro: { g: 'm', pl: false, en: 'book' },
    amigos: { g: 'm', pl: true, en: 'friends' },
    hermanas: { g: 'f', pl: true, en: 'sisters' },
  };

  MM.register({
    id: 'posesivos', day: 8, week: 1,
    vocab: [
      ['mi', 'my'], ['tu', 'your'], ['su', 'his, her, their, your (polite)'], ['nuestro', 'our'],
      ['hermana', 'sister', 'f'], ['hermano', 'brother', 'm'], ['familia', 'family', 'f'],
    ],
    title: 'Mi, tu, su',
    tagline: 'Possessives agree with the thing owned, not the owner: mi casa, mis amigos.',
    prompt: 'Pick an owner and a thing. Watch the possessive add -s for several things.',
    body: `
<section>
  <p class="rule">The possessive agrees with what is owned.</p>
  <p><b>mi, tu, su</b> only change for number: add <b>-s</b> when there are several things (<i>mi libro, mis libros</i>). <b>nuestro</b> (our) also changes for gender: <i>nuestro libro, nuestra casa, nuestros amigos, nuestras hermanas</i>. What matters is the thing owned, not who owns it: a man says <i>mi casa</i> too, because <i>casa</i> is one thing.</p>
</section>
<section>
  <h2>Pattern</h2>
  ${table(['Owner', 'one thing', 'several things'], [
    ['yo', `${R('conn', 'mi')} casa`, `${R('conn', 'mis')} amigos`],
    ['tú', `${R('conn', 'tu')} casa`, `${R('conn', 'tus')} amigos`],
    ['él / ella / usted', `${R('conn', 'su')} casa`, `${R('conn', 'sus')} amigos`],
    ['nosotros', `${R('conn', 'nuestro')} libro, ${R('conn', 'nuestra')} casa`, `${R('conn', 'nuestros')} amigos, ${R('conn', 'nuestras')} hermanas`],
    ['ellos / ellas / ustedes', `${R('conn', 'su')} casa`, `${R('conn', 'sus')} amigos`],
  ])}
  <p><b>su</b> can mean his, her, its, their or your (polite). If it’s unclear, say <i>la casa de Ana</i> (Ana’s house). <b>tu</b> (your) has no accent; <b>tú</b> (you) does.</p>
</section>
<section>
  <h2>Examples</h2>
  ${ex([
    ['Mi familia vive en Tamale.', 'My family lives in Tamale.'],
    ['¿Cómo se llama tu hermano?', 'What’s your brother called?'],
    ['Sus hijos son muy simpáticos.', 'Her children are very nice.'],
    ['Nuestra casa es pequeña.', 'Our house is small.'],
    ['Estas son mis amigas, Ama y Efua.', 'These are my friends, Ama and Efua.'],
  ])}
</section>
<section>
  <h2>Common mistakes</h2>
  <ul class="mistakes">
    <li><s>mi amigos</s> → <b>mis</b> amigos. Several things: add -s.</li>
    <li><s>nuestro casa</s> → <b>nuestra</b> casa. nuestro agrees in gender too.</li>
    <li><s>el mi libro</s> → <b>mi</b> libro. No article before the possessive.</li>
  </ul>
</section>
<section>
  <h2>Quiz</h2>
  <div data-quiz></div>
</section>
<section>
  <div class="try">
    <h3>Hablar: your family</h3>
    <p>${A1_TRY} Describe four people or things that belong to you or your family: <i>Mi madre es … Mis hermanos viven en … Nuestra casa es … Su perro se llama …</i></p>
  </div>
</section>`,
    quiz: [
      { type: 'pick', q: '___ amigos viven en Accra. (my)', opts: ['Mis', 'Mi', 'Mío'], a: 0, why: 'Several friends: <em>mis</em>.' },
      { type: 'pick', q: '___ casa es grande. (our)', opts: ['Nuestra', 'Nuestro', 'Nuestros'], a: 0, why: '<em>casa</em> is feminine: nuestra.' },
      { type: 'pick', q: 'Ana y ___ hermano viven en Madrid. (her)', opts: ['su', 'sus', 'tu'], a: 0, why: 'One brother, her: <em>su</em>.' },
      { type: 'pick', q: '¿Dónde viven ___ padres? (your, to a friend)', opts: ['tus', 'tu', 'tús'], a: 0, why: 'Several parents: <em>tus</em>, no accent.' },
      { type: 'order', q: 'Build: “My family lives in Tamale”', tiles: ['Mi', 'familia', 'vive', 'en', 'Tamale'], a: 'Mi familia vive en Tamale', why: 'One family: <em>mi</em>, and <em>vive</em> agrees with familia.' },
    ],
    mount(ctx) {
      chipScene(ctx, {
        state: { o: 'yo', n: 'casa' },
        chips: [{ label: 'Owner', key: 'o', opts: opts(Object.keys(OWN), OWN_LAB) }, { label: 'Nombre', key: 'n', opts: opts(Object.keys(PN)) }],
        build({ o, n }) {
          const O = OWN[o], D = PN[n];
          const poss = O.m ? O[D.g + (D.pl ? 'pl' : '')] : O[D.pl ? 'pl' : 'sg'];
          const verb = D.pl ? 'Son' : 'Es';
          return {
            tokens: [['V', verb, 'verb'], ['P', poss, 'conn'], ['N', n, 'obj'], ['d', '.', 'punct']],
            keys: ['V', 'P', 'N', 'd'], pop: ['P'],
            tag: O.m ? `${D.g === 'm' ? 'masculine' : 'feminine'}${D.pl ? ' plural' : ''} · ${poss}` : `${D.pl ? 'several' : 'one'} · ${poss}`,
            en: `${D.pl ? 'They are' : 'It is'} ${O.en.split(' /')[0]} ${D.en}`,
            note: O.m ? `<b class="r-conn">${poss}</b> agrees with <i>${n}</i> in gender and number.`
              : `<b class="r-conn">${poss}</b>${D.pl ? ' adds -s because there are several' : ' is for one thing'}, whoever the owner is.`,
          };
        },
      });
    },
  });
})();
