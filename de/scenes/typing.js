/* Typing practice for each German week (the engine is shared/typing.js; the words round uses the lesson's own vocab).
 *
 * An item is [English, German, options].
 *   German   word/role: s subject, v verb, w verb at the end of its clause, x second verb part, o object, c connector or
 *            question word, n negation; no role = plain. A * marks the word the label points at (otherwise the verb).
 *            Sentences end in . ? or !, phrases don't.
 *   options  tag: label shown when it's right · note: one line shown when it's right · lead: how many words the "Start with" hint gives
 *            h: { word: why } shown when something else is typed in that word's place
 */
(function () {
  'use strict';
  if (!window.MM || !window.MM.lessons) return; // the page generator only collects the lessons themselves
  const D = {
    praesens: {
      parts: [
        ['I live', 'ich/s wohne/v'], ['you live (to a friend)', 'du/s wohnst/v'], ['she works', 'sie/s arbeitet/v'], ['we are learning', 'wir/s lernen/v'],
        ['I am tired', 'ich/s bin/v müde', { h: { bin: '<b>sein</b> is irregular: ich …, du bist, er ist.' } }], ['you have time (to a friend)', 'du/s hast/v Zeit/o', { h: { hast: '<b>haben</b> loses its b with du and er.' } }],
      ],
      sentences: [
        ['I live in Hamburg.', 'Ich/s wohne/v in Hamburg.', { tag: 'ich → -e' }],
        ['Where do you live? (to a friend)', 'Wo/c wohnst/v du/s?', { tag: 'du → -st' }],
        ['She works in Hamburg.', 'Sie/s arbeitet/v in Hamburg.', { tag: 'sie → -et', note: 'The stem ends in t, so an extra <b>e</b> makes it easier to say.' }],
        ['We are learning German.', 'Wir/s lernen/v Deutsch/o.', { tag: 'wir → -en' }],
        ['I am hungry.', 'Ich/s habe/v Hunger/o.', { tag: 'ich → -e', note: 'German <b>has</b> hunger.' }],
        ['She is a teacher.', 'Sie/s ist/v Lehrerin/o.', { note: 'No article with a job.', h: { ist: '<b>sein</b> is irregular: ich bin, du bist, sie …', Lehrerin: 'Jobs take no article in German.' } }],
        ['Are you tired? (to a friend)', 'Bist/v du/s müde?', { h: { Bist: 'A yes/no question starts with the verb: <b>sein</b> with du.' } }],
        ['We have no time today.', 'Wir/s haben/v heute keine/n Zeit/o.', { tag: 'wir → -en' }],
      ],
    },
    artikel: {
      parts: [
        ['a table', 'ein Tisch/s', { h: { ein: '<b>Tisch</b> is der, so: ein.' } }], ['a lamp', 'eine Lampe/s', { h: { eine: '<b>Lampe</b> is die, so ein gets an <b>-e</b>.' } }],
        ['a room', 'ein Zimmer/s', { h: { ein: '<b>Zimmer</b> is das, so: ein.' } }], ['the books', 'die Bücher/s', { h: { die: 'In the plural every noun takes the same article.' } }], ['the chairs', 'die Stühle/s', { h: { die: 'In the plural every noun takes the same article.' } }],
      ],
      sentences: [
        ['That is the station.', 'Das ist/v der* Bahnhof/s.', { tag: 'der (m)', h: { der: '<b>Bahnhof</b> is masculine.' } }],
        ['Here is a pharmacy.', 'Hier ist/v eine* Apotheke/s.', { tag: 'die → eine', h: { eine: '<b>Apotheke</b> is die, so ein gets an <b>-e</b>.' } }],
        ['The room is small.', 'Das* Zimmer/s ist/v klein.', { tag: 'das (n)', start: false, h: { Das: '<b>Zimmer</b> is neuter.' } }],
        ['The lamp is new.', 'Die* Lampe/s ist/v neu.', { tag: 'die (f)', start: false, h: { Die: '<b>Lampe</b> is feminine.' } }],
        ['The girl is tired.', 'Das* Mädchen/s ist/v müde.', { tag: '-chen → das', start: false, note: 'Every word in <b>-chen</b> is das.', h: { Das: 'Words in <b>-chen</b> are always neuter.' } }],
        ['The books are new.', 'Die* Bücher/s sind/v neu.', { tag: 'plural → die', start: false, h: { Die: 'The plural article is the same for every noun.', sind: 'Plural: they are.' } }],
        ['Is that a table?', 'Ist/v das ein* Tisch/s?', { tag: 'der → ein', h: { ein: '<b>Tisch</b> is der, so: ein.' } }],
      ],
    },
    satzbau: {
      parts: [
        ['on Monday', 'am Montag/o'], ['my aunt', 'meine Tante/s'], ['until six o’clock', 'bis sechs Uhr/o'], ['I work', 'ich/s arbeite/v'], ['he drinks', 'er/s trinkt/v'], ['you come (to a friend)', 'du/s kommst/v'],
      ],
      sentences: [
        ['He’s drinking coffee tomorrow.', 'Er/s trinkt/v morgen Kaffee/o.', { tag: 'Position 2' }],
        ['Tomorrow he’s drinking coffee.', 'Morgen trinkt/v er/s Kaffee/o.', { tag: 'Position 2', note: 'Same words, new start. The verb didn’t move, <b>er</b> did.' }],
        ['Is he drinking coffee tomorrow?', 'Trinkt/v er/s morgen Kaffee/o?', { tag: 'Position 1', note: 'Yes/no question: the verb goes first.' }],
        ['What is he drinking tomorrow?', 'Was/c trinkt/v er/s morgen?', { tag: 'Position 2' }],
        ['Today I work until six o’clock.', 'Heute arbeite/v ich/s bis sechs Uhr.', { tag: 'Position 2' }],
        ['Where are you from? (to a friend)', 'Woher/c kommst/v du/s?', { tag: 'Position 2' }],
        ['My aunt lives in Kumasi.', 'In Kumasi wohnt/v meine/s Tante/s.', { tag: 'Position 2', lead: 2, note: '<b>In Kumasi</b> is two words but one position.' }],
        ['Do you speak English? (formal)', 'Sprechen/v Sie/s Englisch/o?', { tag: 'Position 1' }],
      ],
    },
    akkusativ: {
      parts: [
        ['a tea (as the object)', 'einen Tee/o', { h: { einen: '<b>Tee</b> is der. As the object, ein grows an ending.' } }], ['an apple (as the object)', 'einen Apfel/o', { h: { einen: '<b>Apfel</b> is der. As the object, ein grows an ending.' } }],
        ['the backpack (as the object)', 'den Rucksack/o', { h: { den: '<b>Rucksack</b> is der. As the object, der changes.' } }], ['a soup (as the object)', 'eine Suppe/o', { h: { eine: '<b>Suppe</b> is die, and feminine never changes here.' } }], ['the car (as the object)', 'das Auto/o', { h: { das: '<b>Auto</b> is das, and neuter never changes here.' } }],
      ],
      sentences: [
        ['I’ll have a tea.', 'Ich/s nehme/v einen* Tee/o.', { tag: 'ein → einen', h: { einen: '<b>Tee</b> is der and it’s the object: accusative.' } }],
        ['I’ll have a soup.', 'Ich/s nehme/v eine* Suppe/o.', { tag: 'no change', h: { eine: '<b>Suppe</b> is die: no change in the accusative.' } }],
        ['We need a table.', 'Wir/s brauchen/v einen* Tisch/o.', { tag: 'ein → einen', h: { einen: '<b>Tisch</b> is der and it’s the object: accusative.' } }],
        ['We need a car.', 'Wir/s brauchen/v ein* Auto/o.', { tag: 'no change', h: { ein: '<b>Auto</b> is das: no change in the accusative.' } }],
        ['Do you have the backpack? (to a friend)', 'Hast/v du/s den* Rucksack/o?', { tag: 'der → den', h: { den: '<b>Rucksack</b> is der and it’s the object: accusative.' } }],
        ['He is buying the bread.', 'Er/s kauft/v das* Brot/o.', { tag: 'no change', h: { das: '<b>Brot</b> is das: no change in the accusative.' } }],
        ['The apple is good.', 'Der* Apfel/s ist/v gut.', { tag: 'subject → der', start: false, note: 'Here the apple is the <b>subject</b>, so der stays.', h: { Der: 'The apple isn’t the object here, it’s the subject.' } }],
        ['I’m buying it. (the apple)', 'Ich/s kaufe/v ihn*/o.', { tag: 'er → ihn', h: { ihn: 'The apple is der, so “it” is er. As the object it changes.' } }],
      ],
    },
    'nicht-kein': {
      parts: [
        ['no hunger', 'keinen/n Hunger/o', { note: 'As an object: Ich habe keinen Hunger.', h: { keinen: '<b>Hunger</b> is der. As the object: kein + <b>-en</b>.' } }], ['no time', 'keine/n Zeit/o', { h: { keine: '<b>Zeit</b> is die: kein + <b>-e</b>.' } }],
        ['no car', 'kein/n Auto/o', { h: { kein: '<b>Auto</b> is das: no ending.' } }], ['not expensive', 'nicht/n teuer', { h: { nicht: 'An adjective takes nicht, not kein.' } }], ['no brothers and sisters', 'keine/n Geschwister/o', { h: { keine: 'Plural: kein + <b>-e</b>.' } }],
      ],
      sentences: [
        ['I have no time.', 'Ich/s habe/v keine*/n Zeit/o.', { tag: 'die → keine', h: { keine: 'A noun without an article takes kein. <b>Zeit</b> is die.' } }],
        ['I’m not hungry.', 'Ich/s habe/v keinen*/n Hunger/o.', { tag: 'der → keinen', h: { keinen: '<b>Hunger</b> is der and it’s the object: accusative.' } }],
        ['The hotel is not expensive.', 'Das Hotel/s ist/v nicht*/n teuer.', { tag: 'adjective → nicht', h: { nicht: 'An adjective takes nicht.' } }],
        ['I don’t understand that.', 'Ich/s verstehe/v das/o nicht*/n.', { tag: 'nicht at the end', note: 'nicht comes after the object.' }],
        ['That is not a problem.', 'Das/s ist/v kein*/n Problem/o.', { tag: 'ein → kein', h: { kein: 'Not <i>nicht ein</i>: German has one word for it.' } }],
        ['We don’t have a car.', 'Wir/s haben/v kein*/n Auto/o.', { tag: 'ein → kein', h: { kein: 'Not <i>nicht ein</i>. <b>Auto</b> is das.' } }],
        ['He has no brothers and sisters.', 'Er/s hat/v keine*/n Geschwister/o.', { tag: 'plural → keine', h: { keine: 'Plural: kein + <b>-e</b>.' } }],
        ['Yes, I do have time! (after “Hast du keine Zeit?”)', 'Doch,*/c ich/s habe/v Zeit/o!', { tag: 'doch = yes, I do', start: false, h: { 'Doch': '“Yes” to a negative question has its own word.' } }],
      ],
    },
    modalverben: {
      parts: [
        ['I can', 'ich/s kann/v', { h: { kann: 'Modals change their vowel with ich, and take no -e.' } }], ['you must (to a friend)', 'du/s musst/v', { h: { musst: '<b>müssen</b> loses its dots with ich, du and er.' } }], ['he wants', 'er/s will/v', { h: { will: 'Modals take no -t with er: <b>wollen</b> changes its vowel.' } }],
        ['we are allowed to', 'wir/s dürfen/v'], ['I would like', 'ich/s möchte/v'], ['play football', 'Fußball/o spielen/x'],
      ],
      sentences: [
        ['I can cook well.', 'Ich/s kann/v gut kochen/x.', { tag: 'modal: position 2' }],
        ['I must get up tomorrow at six.', 'Ich/s muss/v morgen um sechs aufstehen/x.', { tag: 'modal: position 2', note: 'After a modal, aufstehen stays in one piece.' }],
        ['He wants to play football.', 'Er/s will/v Fußball/o spielen/x.', { tag: 'modal: position 2' }],
        ['Would you like to drink a coffee? (to a friend)', 'Möchtest/v du/s einen Kaffee/o trinken/x?', { h: { einen: '<b>Kaffee</b> is der and it’s the object: accusative.' } }],
        ['We have to be in the office today.', 'Wir/s müssen/v heute im Büro sein/x.', { tag: 'modal: position 2' }],
        ['You’re not allowed to smoke here. (use “man”)', 'Hier darf/v man/s nicht/n rauchen/x.', { tag: 'modal: position 2', note: '<b>nicht dürfen</b> is “must not”.' }],
        ['Can you drive today? (to a friend)', 'Kannst/v du/s heute fahren/x?'],
      ],
    },
    'trennbare-verben': {
      parts: [
        ['I get up', 'ich/s stehe/v auf/x'], ['he phones', 'er/s ruft/v an/x'], ['we go shopping', 'wir/s kaufen/v ein/x'], ['it begins', 'es/s fängt/v an/x', { h: { fängt: '<b>anfangen</b> changes its vowel with er, sie and es: a → ä.' } }], ['she watches TV', 'sie/s sieht/v fern/x', { h: { sieht: '<b>fernsehen</b> changes its vowel with er and sie: e → ie.' } }],
      ],
      sentences: [
        ['I get up at seven.', 'Ich/s stehe/v um sieben auf*/x.', { tag: 'prefix: last' }],
        ['We are going shopping in the supermarket.', 'Wir/s kaufen/v im Supermarkt ein*/x.', { tag: 'prefix: last' }],
        ['When does the course begin?', 'Wann/c fängt/v der/s Kurs/s an*/x?', { tag: 'prefix: last', h: { 'fängt': 'a → ä with er, sie and es.' } }],
        ['In the evening she watches TV.', 'Am Abend sieht/v sie/s fern*/x.', { tag: 'prefix: last', lead: 2 }],
        ['I’m inviting you to dinner. (to a friend, “zum Essen”)', 'Ich/s lade/v dich/o zum Essen ein*/x.', { tag: 'prefix: last' }],
        ['Are you phoning today? (to a friend)', 'Rufst/v du/s heute an*/x?', { tag: 'prefix: last' }],
        ['I would like to watch TV this evening. (“heute Abend”)', 'Ich/s möchte/v heute Abend fernsehen*/x.', { tag: 'with a modal: one word', note: 'After a modal the two parts stay together.' }],
      ],
    },
    possessivartikel: {
      parts: [
        ['my mother', 'meine Mutter/s', { h: { meine: '<b>Mutter</b> is die: mein + <b>-e</b>.' } }], ['your father (to a friend)', 'dein Vater/s', { h: { dein: '<b>Vater</b> is der: no ending.' } }], ['his sister', 'seine Schwester/s', { h: { seine: 'his = sein, and <b>Schwester</b> is die.' } }],
        ['her child', 'ihr Kind/s', { h: { ihr: 'her = ihr, and <b>Kind</b> is das: no ending.' } }], ['our parents', 'unsere Eltern/s', { h: { unsere: 'our = unser, and plural takes <b>-e</b>.' } }], ['my dog (as the object)', 'meinen Hund/o', { h: { meinen: '<b>Hund</b> is der. As the object: <b>-en</b>, like einen.' } }],
      ],
      sentences: [
        ['That is my father.', 'Das ist/v mein* Vater/s.', { tag: 'der → mein', h: { mein: '<b>Vater</b> is der: no ending.' } }],
        ['That is my mother.', 'Das ist/v meine* Mutter/s.', { tag: 'die → meine', h: { meine: '<b>Mutter</b> is die: mein + <b>-e</b>.' } }],
        ['What is your brother’s name? (to a friend)', 'Wie/c heißt/v dein*/s Bruder/s?', { tag: 'der → dein', h: { dein: '<b>Bruder</b> is the subject and der: no ending.' } }],
        ['I’m visiting my brother.', 'Ich/s besuche/v meinen* Bruder/o.', { tag: 'object → meinen', h: { meinen: '<b>Bruder</b> is der and it’s the object: accusative.' } }],
        ['Ama is visiting her parents.', 'Ama/s besucht/v ihre* Eltern/o.', { tag: 'her → ihr-', h: { ihre: 'her = ihr, and plural takes <b>-e</b>.' } }],
        ['Kofi is looking for his dog.', 'Kofi/s sucht/v seinen* Hund/o.', { tag: 'his → sein-', h: { seinen: 'his = sein. <b>Hund</b> is der and it’s the object.' } }],
        ['Our daughter is tired.', 'Unsere*/s Tochter/s ist/v müde.', { tag: 'die → unsere', start: false, h: { Unsere: 'our = unser, and <b>Tochter</b> is die.' } }],
      ],
    },
    nebensaetze: {
      parts: [
        ['because I am tired', 'weil/c ich/s müde bin/w'], ['that he is coming', 'dass/c er/s kommt/w'], ['if the train has a delay', 'wenn/c der/s Zug/s Verspätung/o hat/w'], ['whether the weather is good', 'ob/c das/s Wetter/s gut ist/w'],
      ],
      sentences: [
        ['I’m staying at home because I am tired.', 'Ich/s bleibe/v zu Hause, weil/c ich/s müde bin*/w.', { tag: 'weil → verb last' }],
        ['I hope that the flat has a balcony.', 'Ich/s hoffe,/v dass/c die/s Wohnung/s einen Balkon/o hat*/w.', { tag: 'dass → verb last', h: { einen: '<b>Balkon</b> is der and it’s the object: accusative.' } }],
        ['I don’t know whether the train is coming.', 'Ich/s weiß/v nicht,/n ob/c der/s Zug/s kommt*/w.', { tag: 'ob → verb last', h: { ob: 'Not wenn: a yes/no question inside a sentence takes <b>ob</b>.' } }],
        ['If the weather is good, we’ll go to the lake. (“an den See”)', 'Wenn/c das/s Wetter/s gut ist,/w fahren*/v wir/s an den See.', { tag: 'clause = position 1', note: 'The whole wenn clause is position 1, so the verb comes next.' }],
        ['He takes the plane because he has no time.', 'Er/s nimmt/v das Flugzeug,/o weil/c er/s keine/n Zeit/o hat*/w.', { tag: 'weil → verb last' }],
        ['Because the train has a delay, I’m taking the bus.', 'Weil/c der/s Zug/s Verspätung/o hat,/w nehme*/v ich/s den Bus/o.', { tag: 'clause = position 1', h: { den: '<b>Bus</b> is der and it’s the object: accusative.' } }],
        ['I think that you are right. (to a friend, “recht haben”)', 'Ich/s glaube,/v dass/c du/s recht hast*/w.', { tag: 'dass → verb last' }],
      ],
    },
    'perfekt-praeteritum': {
      parts: [
        ['I went, travelled (Perfekt)', 'ich/s bin/v gefahren/x', { h: { bin: 'Going from A to B takes <b>sein</b>.' } }], ['he slept (Perfekt)', 'er/s hat/v geschlafen/x', { h: { hat: 'No movement, so <b>haben</b>.' } }], ['we flew (Perfekt)', 'wir/s sind/v geflogen/x', { h: { sind: 'Going from A to B takes <b>sein</b>.' } }],
        ['I was (Präteritum)', 'ich/s war/v'], ['we had (Präteritum)', 'wir/s hatten/v'],
      ],
      sentences: [
        ['Yesterday I went to Berlin. (by train or car)', 'Gestern bin/v ich/s nach Berlin gefahren*/x.', { tag: 'participle: last', h: { bin: 'Going from A to B takes <b>sein</b>.' } }],
        ['I slept well in the hotel.', 'Ich/s habe/v im Hotel gut geschlafen*/x.', { tag: 'participle: last', h: { habe: 'No movement, so <b>haben</b>.' } }],
        ['We flew to Ghana.', 'Wir/s sind/v nach Ghana geflogen*/x.', { tag: 'participle: last', h: { sind: 'Going from A to B takes <b>sein</b>.' } }],
        ['Have you had breakfast? (to a friend)', 'Hast/v du/s gefrühstückt*/x?', { tag: 'participle: last' }],
        ['The weather was good.', 'Das/s Wetter/s war/v gut.', { tag: 'sein → war', note: 'With sein and haben, people use the Präteritum in speech too.' }],
        ['We had no time.', 'Wir/s hatten/v keine/n Zeit/o.', { tag: 'haben → hatten' }],
        ['On the first day I was very tired.', 'Am ersten Tag war/v ich/s sehr müde.', { tag: 'Position 2', lead: 3 }],
        ['She walked home. (“gehen”)', 'Sie/s ist/v nach Hause gegangen*/x.', { tag: 'participle: last', h: { ist: 'Going from A to B takes <b>sein</b>.' } }],
      ],
    },
    wechselpraepositionen: {
      parts: [
        ['on the table (where?)', 'auf dem Tisch/o', { h: { dem: 'Where? Dative: der → …' } }], ['onto the table (where to?)', 'auf den Tisch/o', { h: { den: 'Where to? Accusative: der → …' } }], ['on the wall (where?)', 'an der Wand/o', { h: { an: 'On a vertical surface: not auf.', der: 'Where? Dative: die → …' } }],
        ['onto the wall (where to?)', 'an die Wand/o', { h: { an: 'On a vertical surface: not auf.', die: 'Where to? Accusative: die stays.' } }], ['under the chair (where?)', 'unter dem Stuhl/o', { h: { dem: 'Where? Dative: der → …' } }],
      ],
      sentences: [
        ['The cat is lying on the table.', 'Die/s Katze/s liegt/v auf dem* Tisch/o.', { tag: 'Wo? → Dativ', h: { dem: 'It’s already there. Wo? takes the dative.' } }],
        ['I’m putting the book on the table. (lying flat)', 'Ich/s lege/v das Buch/o auf den* Tisch/o.', { tag: 'Wohin? → Akkusativ', h: { lege: 'You put it flat: <b>legen</b>.', den: 'It’s moving there. Wohin? takes the accusative.' } }],
        ['The picture is hanging on the wall.', 'Das/s Bild/s hängt/v an der* Wand/o.', { tag: 'Wo? → Dativ', h: { der: 'Wo? takes the dative: die → …' } }],
        ['I’m hanging the picture on the wall.', 'Ich/s hänge/v das Bild/o an die* Wand/o.', { tag: 'Wohin? → Akkusativ', h: { die: 'Wohin? takes the accusative.' } }],
        ['The lamp is standing in the kitchen.', 'Die/s Lampe/s steht/v in der* Küche/o.', { tag: 'Wo? → Dativ', h: { der: 'Wo? takes the dative: die → …' } }],
        ['I’m putting the lamp in the kitchen. (standing)', 'Ich/s stelle/v die Lampe/o in die* Küche/o.', { tag: 'Wohin? → Akkusativ', h: { stelle: 'You put it upright: <b>stellen</b>.', die: 'Wohin? takes the accusative.' } }],
        ['The key is lying in the drawer.', 'Der/s Schlüssel/s liegt/v in der* Schublade/o.', { tag: 'Wo? → Dativ', h: { der: 'Wo? takes the dative: die → …' } }],
      ],
    },
    'reflexive-verben': {
      parts: [
        ['I’m looking forward to it', 'ich/s freue/v mich/o darauf', { h: { mich: 'The verb points back at ich.' } }], ['we are meeting', 'wir/s treffen/v uns/o', { h: { uns: 'The verb points back at wir.' } }], ['you are applying (to a friend)', 'du/s bewirbst/v dich/o', { h: { bewirbst: 'e → i with du and er.', dich: 'The verb points back at du.' } }],
        ['I’m brushing my teeth', 'ich/s putze/v mir die Zähne/o', { h: { mir: 'There’s already an object (die Zähne), so the pronoun is dative.' } }],
      ],
      sentences: [
        ['I’m looking forward to the weekend.', 'Ich/s freue/v mich* auf das Wochenende/o.', { tag: 'ich → mich', h: { mich: 'The verb points back at ich.' } }],
        ['We are meeting at the weekend.', 'Wir/s treffen/v uns* am Wochenende.', { tag: 'wir → uns', h: { uns: 'The verb points back at wir.' } }],
        ['He is applying to a company. (“bei”)', 'Er/s bewirbt/v sich* bei einer Firma/o.', { tag: 'er → sich', h: { sich: 'With er, sie and es the pronoun is always the same.', bewirbt: 'e → i with du and er.', einer: '<b>bei</b> takes the dative: eine → …' } }],
        ['I’m brushing my teeth.', 'Ich/s putze/v mir* die Zähne/o.', { tag: 'object → mir', h: { mir: '<b>die Zähne</b> is the object, so the pronoun is dative.', die: 'Not meine: German uses the article with parts of the body.' } }],
        ['I’m wishing for a new jacket.', 'Ich/s wünsche/v mir* eine neue Jacke/o.', { tag: 'object → mir', h: { mir: '<b>eine Jacke</b> is the object, so the pronoun is dative.' } }],
        ['Are you looking forward to the holiday? (to a friend, “Urlaub”)', 'Freust/v du/s dich* auf den Urlaub/o?', { tag: 'du → dich', h: { dich: 'The verb points back at du.', den: '<b>sich freuen auf</b> takes the accusative.' } }],
        ['I have settled in well.', 'Ich/s habe/v mich* gut eingelebt/x.', { tag: 'ich → mich', h: { mich: 'The verb points back at ich.' } }],
      ],
    },
    adjektivendungen: {
      parts: [
        ['the new table', 'der neue Tisch/s', { h: { neue: 'der already shows the gender: <b>-e</b>.' } }], ['a new table', 'ein neuer Tisch/s', { h: { neuer: 'ein doesn’t show der, so the adjective does.' } }], ['a new table (as the object)', 'einen neuen Tisch/o', { h: { neuen: 'Masculine accusative: <b>-en</b>, always.' } }],
        ['an old house', 'ein altes Haus/s', { h: { altes: 'ein doesn’t show das, so the adjective does.' } }], ['the old houses', 'die alten Häuser/s', { h: { alten: 'Plural after die: <b>-en</b>.' } }], ['a bright kitchen', 'eine helle Küche/s', { h: { helle: 'eine already shows the gender: <b>-e</b>.' } }],
      ],
      sentences: [
        ['The new colleague comes from Graz. (a man)', 'Der/s neue*/s Kollege/s kommt/v aus Graz.', { tag: 'der → -e', start: false, h: { neue: 'der already shows the gender: <b>-e</b>.' } }],
        ['We have a bright kitchen.', 'Wir/s haben/v eine helle* Küche/o.', { tag: 'eine → -e', h: { helle: 'eine already shows the gender: <b>-e</b>.' } }],
        ['I’m looking for a bright room.', 'Ich/s suche/v ein helles* Zimmer/o.', { tag: 'ein + das → -es', h: { helles: 'ein doesn’t show das, so the adjective does.' } }],
        ['He is buying a new table.', 'Er/s kauft/v einen neuen* Tisch/o.', { tag: 'einen → -en', h: { neuen: 'Masculine accusative: <b>-en</b>, always.' } }],
        ['They live in an old house.', 'Sie/s wohnen/v in einem alten* Haus/o.', { tag: 'Dativ → -en', h: { einem: 'Where? Dative: ein → …', alten: 'After an article in the dative: <b>-en</b>, always.' } }],
        ['That is an old house.', 'Das ist/v ein altes* Haus/s.', { tag: 'ein + das → -es', h: { altes: 'ein doesn’t show das, so the adjective does.' } }],
        ['The new bread rolls are good.', 'Die/s neuen*/s Brötchen/s sind/v gut.', { tag: 'plural → -en', start: false, h: { neuen: 'Plural after die: <b>-en</b>.' } }],
      ],
    },
    'komparativ-superlativ': {
      parts: [
        ['faster than', 'schneller als/c', { h: { als: 'After -er comes als, not wie.' } }], ['as big as', 'so groß wie/c', { h: { wie: 'With so comes wie, not als.' } }], ['more expensive than', 'teurer als/c', { h: { teurer: 'Not mehr teuer: add -er, and the second e drops out.', als: 'After -er comes als, not wie.' } }], ['the fastest (“am …”)', 'am schnellsten'],
      ],
      sentences: [
        ['The train is faster than the car.', 'Der/s Zug/s ist/v schneller* als/c das Auto.', { tag: '-er + als', h: { schneller: 'Not mehr schnell: add <b>-er</b>.', als: 'After -er comes als, not wie.' } }],
        ['The bicycle is not as fast as the train.', 'Das/s Fahrrad/s ist/v nicht/n so schnell* wie/c der Zug.', { tag: 'so … wie', h: { wie: 'With so comes wie, not als.' } }],
        ['The plane is the fastest. (“am …”)', 'Das/s Flugzeug/s ist/v am schnellsten*.', { tag: 'am -sten' }],
        ['My room is bigger than the kitchen.', 'Mein/s Zimmer/s ist/v größer* als/c die Küche.', { tag: 'o → ö, + -er', h: { 'größer': 'Short adjectives often take an umlaut.', als: 'After -er comes als, not wie.' } }],
        ['The plane is more expensive than the train.', 'Das/s Flugzeug/s ist/v teurer* als/c der Zug.', { tag: '-er + als', h: { teurer: 'Not mehr teuer: add -er, and the second e drops out.' } }],
        ['I prefer to take the train. (“fahren, mit”)', 'Ich/s fahre/v lieber* mit dem Zug.', { tag: 'gern → lieber', h: { lieber: 'gern has its own comparative.', dem: '<b>mit</b> takes the dative.' } }],
        ['In August the hotel is the most expensive. (“am …”)', 'Im August ist/v das/s Hotel/s am teuersten*.', { tag: 'am -sten', lead: 2 }],
      ],
    },
    'als-wenn-bevor-nachdem': {
      parts: [
        ['when I was small (once, in the past)', 'als/c ich/s klein war/w', { h: { als: 'One time or period in the past: not wenn.' } }], ['whenever I have time', 'wenn/c ich/s Zeit/o habe/w', { h: { wenn: 'Every time: not als.' } }], ['before we eat', 'bevor/c wir/s essen/w'], ['after I have eaten', 'nachdem/c ich/s gegessen/x habe/w'],
      ],
      sentences: [
        ['When I was small, I lived in Accra. (“habe … gewohnt”)', 'Als*/c ich/s klein war,/w habe/v ich/s in Accra gewohnt/x.', { tag: 'once, past → als', start: false, h: { Als: 'One period in the past: not wenn.' } }],
        ['When I have time, I go for a walk. (“machen”)', 'Wenn*/c ich/s Zeit/o habe,/w mache/v ich/s einen Spaziergang/o.', { tag: 'every time → wenn', start: false, h: { Wenn: 'Every time: not als.' } }],
        ['Before we move house, we have to paint the kitchen. (“streichen”)', 'Bevor*/c wir/s umziehen,/w müssen/v wir/s die Küche/o streichen/x.', { tag: 'first the kitchen', start: false, h: { umziehen: 'At the end of the clause the verb stays in one piece.' } }],
        ['After I have eaten, I drink a coffee.', 'Nachdem*/c ich/s gegessen/x habe,/w trinke/v ich/s einen Kaffee/o.', { tag: 'first the meal', start: false }],
        ['When I arrived, it was raining. (“ankam”, “hat … geregnet”)', 'Als*/c ich/s ankam,/w hat/v es/s geregnet/x.', { tag: 'once, past → als', start: false, h: { Als: 'One moment in the past: not wenn.' } }],
        ['I’ll phone you when I have finished work. (to a friend, “Feierabend haben”)', 'Ich/s rufe/v dich/o an,/x wenn*/c ich/s Feierabend/o habe/w.', { tag: 'future → wenn', h: { wenn: 'It’s about the future: not als.' } }],
      ],
    },
    relativsaetze: {
      parts: [
        ['the city that I like (“mögen”)', 'die Stadt,/o die/c ich/s mag/w', { h: { die: 'Match <b>Stadt</b>: die.' } }], ['the laptop that I need', 'der Laptop,/o den/c ich/s brauche/w', { h: { den: '<b>Laptop</b> is der, but it’s the object of the clause: accusative.' } }], ['the neighbour who is nice', 'der Nachbar,/o der/c nett ist/w', { h: { der: 'Match <b>Nachbar</b>, and it’s the subject of the clause.' } }],
        ['the colleague (woman) whom I help', 'die Kollegin,/o der/c ich/s helfe/w', { h: { der: '<b>helfen</b> takes the dative: die → …' } }],
      ],
      sentences: [
        ['I’m looking for a flat that has a balcony.', 'Ich/s suche/v eine Wohnung,/o die*/c einen Balkon/o hat/w.', { tag: 'subject: die', h: { die: 'Match <b>Wohnung</b>. It’s the subject of its clause.' } }],
        ['That is the laptop that I need.', 'Das ist/v der Laptop,/s den*/c ich/s brauche/w.', { tag: 'object: den', h: { den: '<b>Laptop</b> is der, but in its clause it’s the object.' } }],
        ['That is the neighbour whom I help. (a man)', 'Das ist/v der Nachbar,/s dem*/c ich/s helfe/w.', { tag: 'Dativ: dem', h: { dem: '<b>helfen</b> takes the dative: der → …' } }],
        ['The colleague who comes from Poland is nice. (a woman)', 'Die/s Kollegin,/s die*/c aus Polen kommt,/w ist/v nett.', { tag: 'subject: die', h: { die: 'Match <b>Kollegin</b>. She’s the subject of the clause.' } }],
        ['The city in which I live is small.', 'Die/s Stadt,/s in der*/c ich/s wohne,/w ist/v klein.', { tag: 'in + Dativ: der', lead: 2, h: { der: 'in + where? Dative: die → …' } }],
        ['We’re staying in a hotel that is on the beach. (“am Strand”)', 'Wir/s übernachten/v in einem Hotel,/o das*/c am Strand ist/w.', { tag: 'subject: das', h: { das: 'Match <b>Hotel</b>. Only its own clause decides the case.', einem: 'Where? Dative: ein → …' } }],
      ],
    },
    'infinitiv-mit-zu': {
      parts: [
        ['to find a flat (with “zu”)', 'eine Wohnung/o zu finden/x'], ['to do sport (with “zu”)', 'Sport/o zu machen/x'], ['to hand in the key (with “zu”)', 'den Schlüssel/o abzugeben/x', { h: { abzugeben: 'zu goes inside a separable verb: ab-zu-geben, one word.' } }], ['in order to learn German', 'um/c Deutsch/o zu lernen/x'],
      ],
      sentences: [
        ['I have begun to learn German.', 'Ich/s habe/v angefangen,/x Deutsch/o zu* lernen/x.', { tag: 'zu + infinitive' }],
        ['It is not easy to find a flat.', 'Es/s ist/v nicht/n leicht, eine Wohnung/o zu* finden/x.', { tag: 'zu + infinitive' }],
        ['I feel like doing sport. (“Lust haben”)', 'Ich/s habe/v Lust,/o Sport/o zu* machen/x.', { tag: 'zu + infinitive' }],
        ['I get up early in order to do sport.', 'Ich/s stehe/v früh auf,/x um*/c Sport/o zu machen/x.', { tag: 'um … zu = why' }],
        ['Don’t forget to hand in the key! (to a friend)', 'Vergiss/v nicht,/n den Schlüssel/o abzugeben*/x!', { tag: 'ab + zu + geben', h: { abzugeben: 'zu goes inside a separable verb, in one word.', Vergiss: 'Command to a friend: e → i, no ending.' } }],
        ['We are planning to go to Norway. (“vorhaben”, “fahren”)', 'Wir/s haben/v vor,/x nach Norwegen zu* fahren/x.', { tag: 'zu + infinitive' }],
        ['I can take the rubbish out today. (“rausbringen”)', 'Ich/s kann/v heute den Müll/o rausbringen*/x.', { tag: 'modal: no zu', note: 'After a modal there is no <b>zu</b>.', h: { rausbringen: 'After a modal there is no zu.' } }],
      ],
    },
    'konjunktiv-2': {
      parts: [
        ['I would have', 'ich/s hätte/v', { h: { 'hätte': 'hatte with two dots.' } }], ['it would be', 'es/s wäre/v', { h: { 'wäre': 'war + dots + -e.' } }], ['we would fly', 'wir/s würden/v fliegen/x'], ['you could (to a friend)', 'du/s könntest/v'], ['if I had money', 'wenn/c ich/s Geld/o hätte/w'],
      ],
      sentences: [
        ['I would like a double room. (“hätte gern”)', 'Ich/s hätte/v gern ein Doppelzimmer/o.', { tag: 'polite', h: { 'hätte': 'hatte with two dots.' } }],
        ['If I had more money, I would fly to Canada.', 'Wenn/c ich/s mehr Geld/o hätte,/w würde*/v ich/s nach Kanada fliegen/x.', { tag: 'würde + infinitive' }],
        ['If the rent were cheaper, we would live here.', 'Wenn/c die/s Miete/s billiger wäre,/w würden*/v wir/s hier wohnen/x.', { tag: 'würde + infinitive' }],
        ['Could you help me, please? (formal)', 'Könnten/v Sie/s mir/o bitte helfen/x?', { tag: 'polite', h: { mir: '<b>helfen</b> takes the dative.' } }],
        ['That would be nice. (“schön”)', 'Das/s wäre/v schön.', { tag: 'sein → wäre' }],
        ['In your place I would speak with the boss. (to a friend)', 'An deiner Stelle würde/v ich/s mit dem Chef sprechen/x.', { tag: 'advice', lead: 3, h: { dem: '<b>mit</b> takes the dative.' } }],
        ['I would have breakfast now. (“frühstücken”)', 'Ich/s würde/v jetzt frühstücken/x.', { tag: 'würde + infinitive' }],
      ],
    },
    passiv: {
      parts: [
        ['is being built', 'wird/v gebaut/x', { h: { wird: 'The passive uses <b>werden</b>, not sein.' } }], ['was repaired (Präteritum)', 'wurde/v repariert/x', { h: { wurde: 'The past of werden.', repariert: 'Verbs in -ieren take no ge-.' } }], ['are being delivered', 'werden/v geliefert/x'], ['must be paid', 'muss/v bezahlt/x werden/x', { h: { bezahlt: 'Verbs with be- take no ge-.' } }], ['by the company', 'von der Firma/o', { h: { von: 'The doer comes with von.', der: 'von takes the dative: die → …' } }],
      ],
      sentences: [
        ['The house is being built.', 'Das/s Haus/s wird/v gebaut/x.', { tag: 'werden + participle', h: { wird: 'The passive uses <b>werden</b>, not sein.' } }],
        ['The parcel is being delivered today.', 'Das/s Paket/s wird/v heute geliefert/x.', { tag: 'werden + participle', h: { wird: 'The passive uses <b>werden</b>, not sein.' } }],
        ['The house was built in 1990.', 'Das/s Haus/s wurde/v 1990 gebaut/x.', { tag: 'past: wurde', note: 'German puts the year without “in”.', h: { '1990': 'Just the year, without in.' } }],
        ['The printer was repaired.', 'Der/s Drucker/s wurde/v repariert/x.', { tag: 'past: wurde', h: { repariert: 'Verbs in -ieren take no ge-.' } }],
        ['The bill must be paid.', 'Die/s Rechnung/s muss/v bezahlt/x werden*/x.', { tag: 'modal: werden last', h: { bezahlt: 'Verbs with be- take no ge-.' } }],
        ['The flight was cancelled. (“Flug”)', 'Der/s Flug/s wurde/v storniert/x.', { tag: 'past: wurde', h: { storniert: 'Verbs in -ieren take no ge-.' } }],
        ['The parcel is being delivered by a company.', 'Das/s Paket/s wird/v von* einer Firma/o geliefert/x.', { tag: 'von + Dativ', h: { von: 'The doer comes with von.', einer: 'von takes the dative: eine → …' } }],
      ],
    },
    genitiv: {
      parts: [
        ['because of the weather', 'wegen/c des Wetters/o', { h: { des: 'Genitive of das.', Wetters: 'Neuter nouns add <b>-s</b>.' } }], ['despite the rain', 'trotz/c des Regens/o', { h: { des: 'Genitive of der.', Regens: 'Masculine nouns add <b>-s</b>.' } }], ['during the trip', 'während/c der Reise/o', { h: { der: 'Genitive of die.' } }], ['the office of my boss', 'das Büro/s meines Chefs/o', { h: { meines: 'mein + genitive ending, like des.', Chefs: 'Masculine nouns add <b>-s</b>.' } }],
      ],
      sentences: [
        ['Because of the weather we’re staying at home.', 'Wegen/c des* Wetters/o bleiben/v wir/s zu Hause.', { tag: 'das → des', h: { des: 'wegen takes the genitive: das → …', Wetters: 'Neuter nouns add <b>-s</b>.' } }],
        ['Despite the rent we live here.', 'Trotz/c der* Miete/o wohnen/v wir/s hier.', { tag: 'die → der', h: { der: 'trotz takes the genitive: die → …' } }],
        ['During the trip I learned a lot. (“habe … gelernt”)', 'Während/c der* Reise/o habe/v ich/s viel gelernt/x.', { tag: 'die → der', h: { der: 'während takes the genitive: die → …' } }],
        ['Because of the strike no train is running. (“fahren”)', 'Wegen/c des* Streiks/o fährt/v kein/s Zug/s.', { tag: 'der → des', h: { des: 'wegen takes the genitive: der → …', Streiks: 'Masculine nouns add <b>-s</b>.' } }],
        ['That is the office of my boss.', 'Das ist/v das Büro/s meines* Chefs/o.', { tag: 'mein → meines', h: { meines: 'Whose? Genitive, like des.', Chefs: 'Masculine nouns add <b>-s</b>.' } }],
        ['The flat of my sister is small.', 'Die/s Wohnung/s meiner* Schwester ist/v klein.', { tag: 'meine → meiner', h: { meiner: 'Whose? Genitive: die → der, so meine → …' } }],
        ['Despite the rain we’re going to the lake. (“an den See”)', 'Trotz/c des* Regens/o fahren/v wir/s an den See.', { tag: 'der → des', h: { des: 'trotz takes the genitive: der → …', Regens: 'Masculine nouns add <b>-s</b>.' } }],
      ],
    },
    'verben-mit-praepositionen': {
      parts: [
        ['to wait for the bus', 'auf den Bus/o warten/x', { h: { auf: 'Not für: the verb is warten <b>auf</b>.', den: 'warten auf takes the accusative.' } }], ['to dream of the holiday (“Urlaub”)', 'vom Urlaub/o träumen/x', { h: { vom: 'träumen <b>von</b> + dem = one word.' } }], ['for what? (with “warten”)', 'worauf/c', { h: { worauf: 'wo + r + auf.' } }], ['about it (with “sprechen”)', 'darüber', { h: { 'darüber': 'da + r + über.' } }],
      ],
      sentences: [
        ['I’m waiting for the bus.', 'Ich/s warte/v auf* den Bus/o.', { tag: 'warten auf', h: { auf: 'Not für: the verb brings its own preposition.', den: 'warten auf takes the accusative.' } }],
        ['What are you waiting for? (to a friend)', 'Worauf*/c wartest/v du/s?', { tag: 'wo + r + auf', h: { Worauf: 'Asking about a thing: wo(r) + the preposition.' } }],
        ['Whom are you waiting for? (to a friend)', 'Auf*/c wen/c wartest/v du/s?', { tag: 'person: auf wen', h: { Auf: 'For a person, not worauf: preposition + wen.', wen: 'warten auf takes the accusative.' } }],
        ['Are you thinking of the appointment? (to a friend)', 'Denkst/v du/s an* den Termin/o?', { tag: 'denken an', h: { an: 'denken brings <b>an</b>.', den: 'denken an takes the accusative.' } }],
        ['Yes, I’m thinking of it.', 'Ja, ich/s denke/v daran*.', { tag: 'da + r + an', h: { daran: 'For a thing: da(r) + the preposition.' } }],
        ['I’m interested in the job. (“Stelle”)', 'Ich/s interessiere/v mich/o für* die Stelle/o.', { tag: 'sich interessieren für', h: { 'für': 'Not in: the verb brings <b>für</b>.' } }],
        ['We are talking about the exam.', 'Wir/s sprechen/v über* die Prüfung/o.', { tag: 'sprechen über', h: { 'über': 'sprechen brings <b>über</b>.' } }],
      ],
    },
    konnektoren: {
      parts: [
        ['that’s why I’m staying', 'deshalb/c bleibe/v ich/s'], ['nevertheless he is coming', 'trotzdem/c kommt/v er/s'], ['although I am ill', 'obwohl/c ich/s krank bin/w'], ['because I am ill (with “denn”)', 'denn/c ich/s bin/v krank'],
      ],
      sentences: [
        ['I am ill, that’s why I’m staying at home.', 'Ich/s bin/v krank, deshalb/c bleibe*/v ich/s zu Hause.', { tag: 'deshalb = position 1' }],
        ['He is ill, nevertheless he is working.', 'Er/s ist/v krank, trotzdem/c arbeitet*/v er/s.', { tag: 'trotzdem = position 1' }],
        ['I’m working although I am ill.', 'Ich/s arbeite,/v obwohl/c ich/s krank bin*/w.', { tag: 'obwohl → verb last' }],
        ['I’m staying at home, because I am ill. (with “denn”)', 'Ich/s bleibe/v zu Hause, denn/c ich/s bin*/v krank.', { tag: 'denn changes nothing' }],
        ['We’re not taking the train but the car.', 'Wir/s nehmen/v nicht/n den Zug,/o sondern*/c das Auto/o.', { tag: 'nicht …, sondern', h: { sondern: 'After nicht, “but rather” isn’t aber.', den: '<b>Zug</b> is der and it’s the object: accusative.' } }],
        ['The train has a delay, that’s why we’re taking a taxi.', 'Der/s Zug/s hat/v Verspätung,/o deshalb/c nehmen*/v wir/s ein Taxi/o.', { tag: 'deshalb = position 1' }],
        ['Although he has no time, he is helping me.', 'Obwohl/c er/s keine/n Zeit/o hat,/w hilft*/v er/s mir/o.', { tag: 'clause = position 1', h: { mir: '<b>helfen</b> takes the dative.', hilft: 'e → i with er.' } }],
      ],
    },
    'zweiteilige-konnektoren': {
      parts: [
        ['either today or tomorrow', 'entweder/c heute oder/c morgen'], ['neither tea nor coffee', 'weder/c Tee/o noch/c Kaffee/o', { h: { noch: 'weder goes with noch, not oder.' } }], ['both friendly and competent', 'sowohl/c freundlich als/c auch/c kompetent'], ['the longer, the better', 'je/c länger, desto/c besser'],
      ],
      sentences: [
        ['We’re coming either today or tomorrow.', 'Wir/s kommen/v entweder*/c heute oder/c morgen.', { tag: 'entweder … oder' }],
        ['The hotel has neither a garden nor a balcony.', 'Das/s Hotel/s hat/v weder*/c einen Garten/o noch/c einen Balkon/o.', { tag: 'weder … noch', note: 'weder … noch is already negative: no kein.', h: { noch: 'weder goes with noch, not oder.', einen: 'Not keinen: weder is already negative. Accusative of ein.' } }],
        ['She speaks both German and English.', 'Sie/s spricht/v sowohl*/c Deutsch/o als/c auch/c Englisch/o.', { tag: 'sowohl … als auch', h: { als: 'sowohl goes with als auch, not und.' } }],
        ['The flat is admittedly expensive, but it is nice. (“schön”)', 'Die/s Wohnung/s ist/v zwar*/c teuer, aber/c sie/s ist/v schön.', { tag: 'zwar … aber', h: { sie: '<b>Wohnung</b> is die, so “it” is …' } }],
        ['He is not only friendly but also competent.', 'Er/s ist/v nicht*/c nur/c freundlich, sondern/c auch/c kompetent.', { tag: 'nicht nur … sondern auch', h: { sondern: 'After nicht nur comes sondern, not aber.' } }],
        ['The longer I wait, the more tired I get. (“werden”)', 'Je*/c länger ich/s warte,/w desto/c müder werde/v ich/s.', { tag: 'je: verb last · desto: verb next', h: { werde: 'After desto + comparative the verb comes straight away.' } }],
      ],
    },
    plusquamperfekt: {
      parts: [
        ['I had forgotten', 'ich/s hatte/v vergessen/x', { h: { vergessen: 'Verbs with ver- take no ge-.' } }], ['the train had left', 'der/s Zug/s war/v abgefahren/x', { h: { war: 'Movement: <b>sein</b>, in the past.', abgefahren: 'ge goes inside: ab-ge-fahren.' } }], ['she had arrived', 'sie/s war/v angekommen/x', { h: { war: 'Movement: <b>sein</b>, in the past.', angekommen: 'ge goes inside: an-ge-kommen.' } }], ['we had signed', 'wir/s hatten/v unterschrieben/x', { h: { unterschrieben: 'unter- stays on here, so no ge-.' } }],
      ],
      sentences: [
        ['The train had already left.', 'Der/s Zug/s war/v schon abgefahren/x.', { tag: 'war + participle', h: { war: 'Movement: <b>sein</b>, in the past.' } }],
        ['I had forgotten my passport.', 'Ich/s hatte/v meinen Pass/o vergessen/x.', { tag: 'hatte + participle', h: { meinen: '<b>Pass</b> is der and it’s the object: accusative.' } }],
        ['When we arrived, the train had already left. (“ankamen”)', 'Als/c wir/s ankamen,/w war*/v der/s Zug/s schon abgefahren/x.', { tag: 'earlier → war', h: { Als: 'One moment in the past: als.' } }],
        ['After I had signed the contract, I got the keys. (“bekam”)', 'Nachdem/c ich/s den Vertrag/o unterschrieben/x hatte,*/w bekam/v ich/s die Schlüssel/o.', { tag: 'earlier → hatte' }],
        ['We had already bought the tickets.', 'Wir/s hatten/v die Tickets/o schon gekauft/x.', { tag: 'hatte + participle' }],
        ['She had never been in Asia. (“noch nie”)', 'Sie/s war/v noch nie in Asien gewesen/x.', { tag: 'war + gewesen', h: { war: '<b>sein</b> builds its past with sein.' } }],
        ['I was late because I had forgotten the ticket. (“zu spät”)', 'Ich/s war/v zu spät, weil/c ich/s das Ticket/o vergessen/x hatte*/w.', { tag: 'weil → hatte last' }],
      ],
    },
    'n-deklination': {
      parts: [
        ['the colleague (as the object, a man)', 'den Kollegen/o', { h: { Kollegen: 'Every case but the nominative adds <b>-n</b>.' } }], ['with the customer', 'mit dem Kunden/o', { h: { dem: 'mit takes the dative.', Kunden: 'Every case but the nominative adds <b>-n</b>.' } }], ['the student’s room (“das Zimmer …”)', 'das Zimmer/s des Studenten/o', { h: { Studenten: 'Not -s: these nouns take <b>-en</b> in the genitive too.' } }], ['with Mr Schmidt', 'mit Herrn/o Schmidt/o', { h: { Herrn: 'mit takes the dative, and Herr adds <b>-n</b>.' } }],
      ],
      sentences: [
        ['The colleague is nice. (a man)', 'Der/s Kollege*/s ist/v nett.', { tag: 'subject: no -n', start: false, h: { Kollege: 'As the subject it takes no extra ending.' } }],
        ['I’m asking the colleague. (a man)', 'Ich/s frage/v den Kollegen*/o.', { tag: 'object: -n', h: { den: 'It’s the object: der → …', Kollegen: 'Object, so it adds <b>-n</b>.' } }],
        ['We’re sending the customer an offer. (“schicken”)', 'Wir/s schicken/v dem Kunden*/o ein Angebot/o.', { tag: 'Dativ: -n', h: { dem: 'To whom? Dative.', Kunden: 'Dative, so it adds <b>-n</b>.' } }],
        ['Do you know the neighbour? (to a friend, “kennen”)', 'Kennst/v du/s den Nachbarn*/o?', { tag: 'object: -n', h: { den: 'It’s the object: der → …', Nachbarn: 'Object, so it adds <b>-n</b>.' } }],
        ['I’m speaking with Mr Schmidt.', 'Ich/s spreche/v mit Herrn*/o Schmidt/o.', { tag: 'Herr → Herrn', h: { Herrn: 'mit takes the dative, and Herr adds <b>-n</b>.' } }],
        ['The student’s room is small. (“Das Zimmer …”)', 'Das/s Zimmer/s des Studenten* ist/v klein.', { tag: 'Genitiv: -en', lead: 2, h: { des: 'Whose? Genitive: der → …', Studenten: 'Not -s: these nouns take <b>-en</b> in the genitive too.' } }],
        ['The tourist is looking for the station.', 'Der/s Tourist*/s sucht/v den Bahnhof/o.', { tag: 'subject: no -en', start: false, h: { Tourist: 'As the subject it takes no extra ending.', den: '<b>Bahnhof</b> is der and it’s the object: accusative.' } }],
      ],
    },
  };
  window.MM.lessons().forEach(s => { if (D[s.id]) s.typing = D[s.id]; });
})();
