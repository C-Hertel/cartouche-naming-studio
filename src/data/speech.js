/** Everything the deck says by itself, in the language of the room. English and German are written side by side, each one from scratch. */
const low = s => s.charAt(0).toLowerCase() + s.slice(1), first = s => s.charAt(0).toUpperCase() + s.slice(1);

export const SPEECH = {
  en: {
    cover: 'A new name.', coverRoutes: 'Ways to a name.', ours: 'What we say we are.', theirs: 'So do they.', shared: 'Good words for a brochure. At the top of the company they make us sound like everybody else.',
    about: 'It is all about', strengths: 'Two strengths that need each other.', risk: (r, other) => `Alone it can look ${low(r)}. ${other} cures it.`, client: 'What the customer gets out of it.', storyThere: 'The story is already there.', story: 'The story in one sentence.',
    case: 'Why a new name.', looked: 'What else we looked at.', recommend: 'Our recommendation.', from: 'Where it comes from', source: 'Word for word, from the material.', catalogue: 'It was in the catalogue all along.', along: 'It was there all along.', use: 'Said out loud.', ads: 'What it lets us write.',
    why: n => `Why ${n}.`, reasons: ['It carries the story', 'What it already says', 'It sounds right', 'It stands apart', 'It can grow', 'What to watch'], against: 'What people will say against it.', more: 'And this.', system: 'One name, every line.', status: 'Where the checks stand.',
    searches: 'Web searches', done: n => `${n} of 2 done`, checked: 'Checked by a person', open: 'Open', counsel: 'Trademark counsel', before: 'Before registration', close: n => `What does ${n} mean to you?`, closeRoutes: 'Which one made you sit up?', routes: 'The routes.', or: 'or', kinds: { literal: 'literal', fiction: 'fiction' }, objection: 'Against it: ',
    as: {},
    letters: { count: (n, s) => `${n} letters, about ${s} syllable${s === 1 ? '' : 's'}`, same: 'Reads the same backwards', almost: 'One letter away from reading the same backwards', turns: 'Vowels and consonants take turns, so most people can say it at first sight', straight: 'Straight lines only: easy to cut, stamp and print small', mirror: 'Every capital is symmetrical', twice: xs => `${xs.join(' and ')} ${xs.length > 1 ? 'come' : 'comes'} back and gives it a rhythm` },
  },
  de: {
    cover: 'Ein neuer Name.', coverRoutes: 'Wege zu einem Namen.', ours: 'Was wir \u00fcber uns sagen.', theirs: 'Das sagen die anderen auch.', shared: 'Gute W\u00f6rter f\u00fcr eine Brosch\u00fcre. Ganz oben klingen wir damit wie alle anderen.',
    about: 'Worum es geht', strengths: 'Zwei St\u00e4rken, die einander brauchen.', risk: (r, other) => `F\u00fcr sich allein wirkt das ${low(r)}. Dagegen hilft ${other}.`, client: 'Was der Kunde davon hat.', storyThere: 'Die Geschichte ist l\u00e4ngst da.', story: 'Die Geschichte in einem Satz.',
    case: 'Warum ein neuer Name.', looked: 'Was wir au\u00dferdem gepr\u00fcft haben.', recommend: 'Unsere Empfehlung.', from: 'Woher er kommt', source: 'W\u00f6rtlich aus den Unterlagen.', catalogue: 'Er stand die ganze Zeit im Katalog.', along: 'Er war die ganze Zeit da.', use: 'Laut gesagt.', ads: 'Was wir damit schreiben k\u00f6nnen.',
    why: n => `Warum ${n}.`, reasons: ['Er tr\u00e4gt die Geschichte', 'Das steckt schon drin', 'Er klingt richtig', 'Er hebt sich ab', 'Er w\u00e4chst mit', 'Worauf wir achten m\u00fcssen'], against: 'Was dagegen gesagt wird.', more: 'Und das.', system: 'Ein Name f\u00fcr jede Sparte.', status: 'Wo die Pr\u00fcfung steht.',
    searches: 'Suchen im Netz', done: n => `${n} von 2 erledigt`, checked: 'Von einem Menschen gepr\u00fcft', open: 'Offen', counsel: 'Markenanwalt', before: 'Vor der Anmeldung', close: n => `Was bedeutet ${n} f\u00fcr Sie?`, closeRoutes: 'Bei welchem haben Sie aufgehorcht?', routes: 'Die Wege.', or: 'oder', kinds: { literal: 'w\u00f6rtlich', fiction: 'Fiktion' }, objection: 'Dagegen spricht: ',
    as: { noun: 'Substantiv', verb: 'Verb', adjective: 'Adjektiv', adverb: 'Adverb', origin: 'Herkunft', unit: 'Einheit', everyday: 'Alltag', 'in the products': 'In den Produkten' },
    letters: { count: (n, s) => `${n} Buchstaben, etwa ${s} ${s === 1 ? 'Silbe' : 'Silben'}`, same: 'Liest sich r\u00fcckw\u00e4rts genauso', almost: 'Ein Buchstabe fehlt, und er l\u00e4se sich r\u00fcckw\u00e4rts genauso', turns: 'Vokale und Konsonanten wechseln sich ab, fast jeder kann ihn auf Anhieb sagen', straight: 'Nur gerade Linien: gut zu fr\u00e4sen, zu stempeln und klein zu drucken', mirror: 'Jeder Gro\u00dfbuchstabe ist symmetrisch', twice: xs => `${xs.join(' und ')} ${xs.length > 1 ? 'kehren' : 'kehrt'} wieder und gibt ihm Rhythmus` },
  },
};
export const speech = lang => SPEECH[lang] ?? SPEECH.en;

/** The ways a route can work, for a German room. */
export const WAY_DE = { unit: 'Die kleinste Einheit', activity: 'Die T\u00e4tigkeit', quality: 'Die eine Eigenschaft', moment: 'Der Moment', people: 'Die Menschen', place: 'Ein Ort', object: 'Ein Gegenstand', nature: 'Die Natur', tale: 'Eine Geschichte, die jeder kennt', founder: 'Die eigene Geschichte' };

/** The case for a new name, written for a German board. */
export const CASE_DE = [
  { id: 'phone', title: 'Der Name kostet jeden Tag einen zweiten Satz', text: 'Z\u00e4hlen Sie, wie oft ihn jemand am Telefon buchstabiert, berichtigt oder erkl\u00e4rt. Das kostet der alte Name.' },
  { id: 'list', title: 'Er geht in der Liste unter', text: 'Stellen Sie ihn zwischen Ihre f\u00fcnf n\u00e4chsten Wettbewerber und lesen Sie laut vor. Wo Sie sich selbst nicht finden, findet Sie auch kein Kunde.' },
  { id: 'grown', title: 'Die Arbeit ist weitergegangen', text: 'Der Name verspricht noch, was die Firma bei ihrer Gr\u00fcndung getan hat. Das Beste, was Sie heute verkaufen, passt nicht mehr darunter.' },
  { id: 'border', title: 'Er endet an einer Grenze', text: 'Ein Ort, eine Technik oder eine Sprache steckt im Namen und schlie\u00dft einen Markt, bevor jemand dort angerufen hat.' },
  { id: 'two', title: 'Zwei Namen machen zwei Firmen', text: 'Jede Rechnung, jeder Wagen und jede Stellenanzeige unter einem zweiten Namen l\u00e4sst den Kunden fragen, mit wem er es zu tun hat.' },
  { id: 'inside', title: 'Die eigenen Leute meiden ihn', text: 'H\u00f6ren Sie zu, wie sie die Firma unter sich nennen. Ist es ein anderes Wort, haben sie l\u00e4ngst entschieden.' },
  { id: 'owner', title: 'Da wohnt schon jemand', text: 'Eine Marke, die Sie nicht sch\u00fctzen k\u00f6nnen, oder eine Firma, die genauso klingt, macht aus einem Teil Ihrer Werbung fremde Werbung.' },
  { id: 'waiting', title: 'Warten macht es teurer', text: 'Jedes neue Produkt, jedes Land und jeder Vertrag unter dem alten Namen kommt auf die Liste der Dinge, die sp\u00e4ter zu \u00e4ndern sind.' },
];

/** Headings of the dossier in German. */
const DOC = {
  Decision: 'Entscheidung', Evidence: 'Belege', Brief: 'Briefing', Reasoning: 'Herleitung', Routes: 'Wege', Shortlist: 'Auswahl', Proof: 'Probe', Clearance: 'Pr\u00fcfung', 'Name story': 'Geschichte des Namens', Introduction: 'Vorstellung', 'Message to the team': 'Nachricht an das Team', 'Press paragraph': 'Presseabsatz', Wordmark: 'Wortmarke', 'Questions people will ask': 'Fragen, die kommen werden', 'Where the evidence sets a limit': 'Wo die Belege eine Grenze setzen',
  'decided by': 'entschieden von', Audience: 'Zielgruppe', 'Why now': 'Warum jetzt', 'Winning looks like': 'Erfolg hei\u00dft', 'We have': 'Das haben wir', 'We need': 'Das fehlt uns', 'The name has to say': 'Das soll der Name sagen', 'Never to be seen as': 'So wollen wir nie gesehen werden', Rejected: 'Abgelehnt', 'Words the rivals use as well': 'W\u00f6rter, die auch die Wettbewerber verwenden', 'It is all about': 'Es geht um', 'Can look': 'Kann wirken', Together: 'Zusammen', Story: 'Geschichte', Claim: 'Claim', 'Basic units': 'Kleinste Einheiten', Lead: 'Vorschlag', Against: 'Dagegen', From: 'Aus', Already: 'Schon da', Contains: 'Steckt darin', Sentences: 'S\u00e4tze', hold: 'tragen', break: 'brechen', open: 'offen', Rule: 'Regel', Answer: 'Antwort', 'Lets us write': 'Damit k\u00f6nnen wir schreiben', Status: 'Stand', Search: 'Suche', 'Registers checked': 'Gepr\u00fcfte Register', 'none yet': 'noch keine',
  'Preliminary clearance only. Final registration needs trademark counsel.': 'Vorl\u00e4ufige Pr\u00fcfung. Vor der Anmeldung geh\u00f6rt der Name zum Markenanwalt.',
};
export const docWord = lang => s => (lang === 'de' ? DOC[s] ?? s : s);
export { first, low };
