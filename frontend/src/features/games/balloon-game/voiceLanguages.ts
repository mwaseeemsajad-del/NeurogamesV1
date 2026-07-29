import type { LanguagePack } from '../shared/voiceLanguage'

/**
 * Spoken vocabulary, one pack per language.
 *
 * Adding a language is adding an object here and nothing else — no type
 * changes, no matcher changes, no game changes.
 *
 * A term that is missing simply never matches; it does not break anything. That
 * matters, because everyday words for the high polygons do not exist in every
 * language and no speech recogniser will return a word its users never say.
 * Rather than invent something plausible and have it fail silently in play,
 * unknown terms are left out and the coverage is shown in the setup screen.
 *
 * `terms` are the forms the matcher accepts, written plainly — Latin packs keep
 * them mark-folded so any spelling the recogniser returns still lands. `display`
 * is what the player reads, and is only needed where the two differ.
 *
 * `verified` marks the packs whose wording has been checked by someone who
 * speaks the language. Everything else is a best effort and should be read by a
 * native speaker before it is trusted with an assessment.
 */

const LATIN = { wordBreaks: true, stripMarks: true } as const
const NO_STRIP = { wordBreaks: true, stripMarks: false } as const
const UNSPACED = { wordBreaks: false, stripMarks: false } as const

/** the three parts of a figure's name, in the order this language says them */
export type NamePart = 'finish' | 'color' | 'shape'

/** English, German, Hindi, Chinese …: adjectives lead — "shiny red circle" */
const ADJ_FIRST: NamePart[] = ['finish', 'color', 'shape']
/** Spanish, Arabic, Thai …: the noun leads — "círculo rojo brillante" */
const NOUN_FIRST: NamePart[] = ['shape', 'color', 'finish']

export interface BalloonLanguagePack extends LanguagePack {
  verified: boolean
  /** how the three attributes are read out together */
  order: NamePart[]
}

export const LANGUAGE_PACKS: BalloonLanguagePack[] = [
  {
    code: 'en-US', label: 'English', ...LATIN, verified: true, order: ADJ_FIRST,
    terms: {
      red: ['red'], blue: ['blue'], green: ['green'],
      circle: ['circle', 'circles'], oval: ['oval', 'ovals', 'ellipse'],
      square: ['square', 'squares'], rectangle: ['rectangle', 'rectangles'],
      triangle: ['triangle', 'triangles'], pentagon: ['pentagon', 'pentagons'],
      hexagon: ['hexagon', 'hexagons'], heptagon: ['heptagon', 'heptagons'],
      octagon: ['octagon', 'octagons'], nonagon: ['nonagon', 'nonagons', 'enneagon'],
      shiny: ['shiny', 'shining', 'bright', 'glowing'], matte: ['matte', 'matt', 'dull', 'flat'], transparent: ['transparent', 'clear', 'glass'],
    },
    display: {
      red: 'Red', blue: 'Blue', green: 'Green',
      circle: 'Circle', oval: 'Oval', square: 'Square', rectangle: 'Rectangle',
      triangle: 'Triangle', pentagon: 'Pentagon', hexagon: 'Hexagon',
      heptagon: 'Heptagon', octagon: 'Octagon', nonagon: 'Nonagon',
      shiny: 'Shiny', matte: 'Matte', transparent: 'Transparent',
    },
  },
  {
    code: 'es-ES', label: 'Español', ...LATIN, verified: true, order: NOUN_FIRST,
    terms: {
      red: ['rojo', 'roja', 'rojos', 'rojas'], blue: ['azul', 'azules'], green: ['verde', 'verdes'],
      circle: ['circulo', 'circulos'], oval: ['ovalo', 'ovalos', 'elipse'],
      square: ['cuadrado', 'cuadrados'], rectangle: ['rectangulo', 'rectangulos'],
      triangle: ['triangulo', 'triangulos'], pentagon: ['pentagono', 'pentagonos'],
      hexagon: ['hexagono', 'hexagonos'], heptagon: ['heptagono', 'heptagonos'],
      octagon: ['octagono', 'octogono', 'octagonos'], nonagon: ['nonagono', 'eneagono'],
      shiny: ['brillante', 'brillantes'], matte: ['mate', 'mates'], transparent: ['transparente', 'transparentes'],
    },
    display: {
      circle: 'círculo', oval: 'óvalo', rectangle: 'rectángulo', triangle: 'triángulo',
      pentagon: 'pentágono', hexagon: 'hexágono', heptagon: 'heptágono',
      octagon: 'octágono', nonagon: 'nonágono',
    },
  },
  {
    code: 'ca-ES', label: 'Català', ...LATIN, verified: false, order: NOUN_FIRST,
    terms: {
      red: ['vermell', 'vermella', 'vermells'], blue: ['blau', 'blava', 'blaus'], green: ['verd', 'verda', 'verds'],
      circle: ['cercle', 'cercles'], oval: ['oval', 'ovals', 'ellipse'],
      square: ['quadrat', 'quadrats'], rectangle: ['rectangle', 'rectangles'],
      triangle: ['triangle', 'triangles'], pentagon: ['pentagon', 'pentagons'],
      hexagon: ['hexagon', 'hexagons'], heptagon: ['heptagon'], octagon: ['octagon', 'octogon'],
      shiny: ['brillant', 'brillants'], matte: ['mat', 'mats'], transparent: ['transparent', 'transparents'],
    },
    display: { pentagon: 'pentàgon', hexagon: 'hexàgon', heptagon: 'heptàgon', octagon: 'octàgon' },
  },
  {
    code: 'pt-BR', label: 'Português', ...LATIN, verified: false, order: NOUN_FIRST,
    terms: {
      red: ['vermelho', 'vermelha', 'vermelhos'], blue: ['azul', 'azuis'], green: ['verde', 'verdes'],
      circle: ['circulo', 'circulos'], oval: ['oval', 'ovais', 'elipse'],
      square: ['quadrado', 'quadrados'], rectangle: ['retangulo', 'retangulos'],
      triangle: ['triangulo', 'triangulos'], pentagon: ['pentagono', 'pentagonos'],
      hexagon: ['hexagono', 'hexagonos'], heptagon: ['heptagono'], octagon: ['octogono', 'octagono'],
      shiny: ['brilhante', 'brilhantes'], matte: ['fosco', 'fosca'], transparent: ['transparente', 'transparentes'],
    },
    display: {
      circle: 'círculo', rectangle: 'retângulo', triangle: 'triângulo',
      pentagon: 'pentágono', hexagon: 'hexágono', heptagon: 'heptágono', octagon: 'octógono',
    },
  },
  {
    code: 'fr-FR', label: 'Français', ...LATIN, verified: false, order: NOUN_FIRST,
    terms: {
      red: ['rouge', 'rouges'], blue: ['bleu', 'bleue', 'bleus'], green: ['vert', 'verte', 'verts'],
      circle: ['cercle', 'cercles', 'rond'], oval: ['ovale', 'ovales', 'ellipse'],
      square: ['carre', 'carres'], rectangle: ['rectangle', 'rectangles'],
      triangle: ['triangle', 'triangles'], pentagon: ['pentagone', 'pentagones'],
      hexagon: ['hexagone', 'hexagones'], heptagon: ['heptagone'], octagon: ['octogone', 'octogones'],
      shiny: ['brillant', 'brillante', 'brillants'], matte: ['mat', 'mate'], transparent: ['transparent', 'transparente'],
    },
    display: { square: 'carré' },
  },
  {
    code: 'de-DE', label: 'Deutsch', ...LATIN, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['rot', 'rote', 'roter', 'rotes'], blue: ['blau', 'blaue', 'blauer', 'blaues'], green: ['grun', 'grune', 'gruner', 'grunes'],
      circle: ['kreis', 'kreise'], oval: ['oval', 'ovale', 'ellipse'],
      square: ['quadrat', 'quadrate'], rectangle: ['rechteck', 'rechtecke'],
      triangle: ['dreieck', 'dreiecke'], pentagon: ['funfeck', 'pentagon'],
      hexagon: ['sechseck', 'hexagon'], heptagon: ['siebeneck'], octagon: ['achteck', 'oktagon'],
      nonagon: ['neuneck'],
      shiny: ['glanzend', 'leuchtend'], matte: ['matt', 'matte'], transparent: ['transparent', 'durchsichtig'],
    },
    display: {
      green: 'grün', circle: 'Kreis', oval: 'Oval', square: 'Quadrat', rectangle: 'Rechteck',
      triangle: 'Dreieck', pentagon: 'Fünfeck', hexagon: 'Sechseck', heptagon: 'Siebeneck',
      octagon: 'Achteck', nonagon: 'Neuneck', shiny: 'glänzend',
    },
  },
  {
    code: 'it-IT', label: 'Italiano', ...LATIN, verified: false, order: NOUN_FIRST,
    terms: {
      red: ['rosso', 'rossa', 'rossi'], blue: ['blu', 'azzurro', 'azzurra'], green: ['verde', 'verdi'],
      circle: ['cerchio', 'cerchi'], oval: ['ovale', 'ovali', 'ellisse'],
      square: ['quadrato', 'quadrati'], rectangle: ['rettangolo', 'rettangoli'],
      triangle: ['triangolo', 'triangoli'], pentagon: ['pentagono', 'pentagoni'],
      hexagon: ['esagono', 'esagoni'], heptagon: ['ettagono'], octagon: ['ottagono', 'ottagoni'],
      // "opaco" is simply the Italian word for a matte finish — it is not the
      // English "opaque", which the game does not have.
      shiny: ['brillante', 'lucido'], matte: ['opaco', 'matto'], transparent: ['trasparente', 'trasparenti'],
    },
  },
  {
    code: 'nl-NL', label: 'Nederlands', ...LATIN, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['rood', 'rode'], blue: ['blauw', 'blauwe'], green: ['groen', 'groene'],
      circle: ['cirkel', 'cirkels'], oval: ['ovaal', 'ovalen', 'ellips'],
      square: ['vierkant', 'vierkanten'], rectangle: ['rechthoek', 'rechthoeken'],
      triangle: ['driehoek', 'driehoeken'], pentagon: ['vijfhoek'], hexagon: ['zeshoek'],
      heptagon: ['zevenhoek'], octagon: ['achthoek'], nonagon: ['negenhoek'],
      shiny: ['glanzend', 'glimmend'], matte: ['mat', 'matte'], transparent: ['transparant', 'doorzichtig'],
    },
  },
  {
    code: 'sv-SE', label: 'Svenska', ...LATIN, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['rod', 'rott', 'roda'], blue: ['bla', 'blatt'], green: ['gron', 'gront', 'grona'],
      circle: ['cirkel', 'cirklar'], oval: ['oval', 'ovaler'],
      square: ['kvadrat', 'fyrkant'], rectangle: ['rektangel', 'rektanglar'],
      triangle: ['triangel', 'trianglar'], pentagon: ['femhorning'], hexagon: ['sexhorning'],
      octagon: ['atthorning'],
      shiny: ['blank', 'glansig'], matte: ['matt'], transparent: ['transparent', 'genomskinlig'],
    },
    display: { red: 'röd', blue: 'blå', green: 'grön', pentagon: 'femhörning', hexagon: 'sexhörning', octagon: 'åtthörning' },
  },
  {
    code: 'nb-NO', label: 'Norsk', ...LATIN, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['rod', 'rodt'], blue: ['bla', 'blatt'], green: ['gronn', 'gront'],
      circle: ['sirkel', 'sirkler'], oval: ['oval', 'ovaler'],
      square: ['kvadrat', 'firkant'], rectangle: ['rektangel', 'rektangler'],
      triangle: ['trekant', 'trekanter'], pentagon: ['femkant'], hexagon: ['sekskant'],
      octagon: ['attekant'],
      shiny: ['blank', 'skinnende'], matte: ['matt'], transparent: ['transparent', 'gjennomsiktig'],
    },
    display: { red: 'rød', blue: 'blå', green: 'grønn', octagon: 'åttekant' },
  },
  {
    code: 'da-DK', label: 'Dansk', ...LATIN, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['rod', 'rodt'], blue: ['bla', 'blat'], green: ['gron', 'gront'],
      circle: ['cirkel', 'cirkler'], oval: ['oval', 'ovaler'],
      square: ['kvadrat', 'firkant'], rectangle: ['rektangel', 'rektangler'],
      triangle: ['trekant', 'trekanter'], pentagon: ['femkant'], hexagon: ['sekskant'],
      octagon: ['ottekant'],
      shiny: ['blank', 'skinnende'], matte: ['mat'], transparent: ['transparent', 'gennemsigtig'],
    },
    display: { red: 'rød', blue: 'blå', green: 'grøn' },
  },
  {
    code: 'fi-FI', label: 'Suomi', ...LATIN, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['punainen', 'punaista'], blue: ['sininen', 'sinista'], green: ['vihrea', 'vihreaa'],
      circle: ['ympyra', 'ympyran'], oval: ['soikio', 'ellipsi'],
      square: ['nelio', 'neliot'], rectangle: ['suorakulmio'],
      triangle: ['kolmio', 'kolmiot'], pentagon: ['viisikulmio'], hexagon: ['kuusikulmio'],
      heptagon: ['seitsenkulmio'], octagon: ['kahdeksankulmio'],
      shiny: ['kiiltava'], matte: ['matta'], transparent: ['lapinakyva'],
    },
    display: { green: 'vihreä', circle: 'ympyrä', square: 'neliö', shiny: 'kiiltävä', transparent: 'läpinäkyvä' },
  },
  {
    code: 'pl-PL', label: 'Polski', ...LATIN, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['czerwony', 'czerwona', 'czerwone'], blue: ['niebieski', 'niebieska', 'niebieskie'], green: ['zielony', 'zielona', 'zielone'],
      circle: ['kolo', 'okrag'], oval: ['owal', 'elipsa'],
      square: ['kwadrat', 'kwadraty'], rectangle: ['prostokat', 'prostokaty'],
      triangle: ['trojkat', 'trojkaty'], pentagon: ['pieciokat'], hexagon: ['szesciokat'],
      heptagon: ['siedmiokat'], octagon: ['osmiokat'],
      shiny: ['blyszczacy'], matte: ['matowy'], transparent: ['przezroczysty'],
    },
    display: {
      circle: 'koło', rectangle: 'prostokąt', triangle: 'trójkąt', pentagon: 'pięciokąt',
      hexagon: 'sześciokąt', heptagon: 'siedmiokąt', octagon: 'ośmiokąt', shiny: 'błyszczący',
    },
  },
  {
    code: 'cs-CZ', label: 'Čeština', ...LATIN, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['cerveny', 'cervena', 'cervene'], blue: ['modry', 'modra', 'modre'], green: ['zeleny', 'zelena', 'zelene'],
      circle: ['kruh', 'kruhy'], oval: ['oval', 'elipsa'],
      square: ['ctverec', 'ctverce'], rectangle: ['obdelnik'],
      triangle: ['trojuhelnik'], pentagon: ['petiuhelnik'], hexagon: ['sestiuhelnik'],
      octagon: ['osmiuhelnik'],
      shiny: ['leskly', 'zarici'], matte: ['matny'], transparent: ['pruhledny'],
    },
    display: {
      red: 'červený', blue: 'modrý', green: 'zelený', oval: 'ovál', square: 'čtverec',
      rectangle: 'obdélník', triangle: 'trojúhelník', pentagon: 'pětiúhelník',
      hexagon: 'šestiúhelník', octagon: 'osmiúhelník',
      shiny: 'lesklý', matte: 'matný', transparent: 'průhledný',
    },
  },
  {
    code: 'sk-SK', label: 'Slovenčina', ...LATIN, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['cerveny', 'cervena'], blue: ['modry', 'modra'], green: ['zeleny', 'zelena'],
      circle: ['kruh'], oval: ['oval', 'elipsa'],
      square: ['stvorec'], rectangle: ['obdlznik'],
      triangle: ['trojuholnik'], pentagon: ['patuholnik'], hexagon: ['sestuholnik'],
      octagon: ['osemuholnik'],
      shiny: ['leskly'], matte: ['matny'], transparent: ['priehladny'],
    },
    display: {
      red: 'červený', blue: 'modrý', green: 'zelený', oval: 'ovál', square: 'štvorec',
      rectangle: 'obdĺžnik', triangle: 'trojuholník', pentagon: 'päťuholník',
      hexagon: 'šesťuholník', octagon: 'osemuholník',
      shiny: 'lesklý', matte: 'matný', transparent: 'priehľadný',
    },
  },
  {
    code: 'hu-HU', label: 'Magyar', ...LATIN, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['piros', 'voros'], blue: ['kek'], green: ['zold'],
      circle: ['kor'], oval: ['ovalis', 'ellipszis'],
      square: ['negyzet'], rectangle: ['teglalap'],
      triangle: ['haromszog'], pentagon: ['otszog'], hexagon: ['hatszog'],
      heptagon: ['hetszog'], octagon: ['nyolcszog'], nonagon: ['kilencszog'],
      shiny: ['fenyes'], matte: ['matt'], transparent: ['atlatszo'],
    },
    display: {
      blue: 'kék', green: 'zöld', circle: 'kör', oval: 'ovális', square: 'négyzet',
      rectangle: 'téglalap', triangle: 'háromszög', pentagon: 'ötszög', hexagon: 'hatszög',
      heptagon: 'hétszög', octagon: 'nyolcszög', nonagon: 'kilencszög',
      shiny: 'fényes', transparent: 'átlátszó',
    },
  },
  {
    code: 'ro-RO', label: 'Română', ...LATIN, verified: false, order: NOUN_FIRST,
    terms: {
      red: ['rosu', 'rosie'], blue: ['albastru', 'albastra'], green: ['verde', 'verzi'],
      circle: ['cerc', 'cercuri'], oval: ['oval', 'elipsa'],
      square: ['patrat', 'patrate'], rectangle: ['dreptunghi'],
      triangle: ['triunghi', 'triunghiuri'], pentagon: ['pentagon'], hexagon: ['hexagon'],
      heptagon: ['heptagon'], octagon: ['octogon'],
      shiny: ['stralucitor'], matte: ['mat'], transparent: ['transparent'],
    },
    display: { red: 'roșu', square: 'pătrat', shiny: 'strălucitor' },
  },
  {
    code: 'el-GR', label: 'Ελληνικά', ...NO_STRIP, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['κόκκινο', 'κόκκινος'], blue: ['μπλε', 'γαλάζιο'], green: ['πράσινο', 'πράσινος'],
      circle: ['κύκλος', 'κύκλο'], oval: ['οβάλ', 'έλλειψη'],
      square: ['τετράγωνο'], rectangle: ['ορθογώνιο'],
      triangle: ['τρίγωνο'], pentagon: ['πεντάγωνο'], hexagon: ['εξάγωνο'],
      heptagon: ['επτάγωνο'], octagon: ['οκτάγωνο'], nonagon: ['εννεάγωνο'],
      shiny: ['γυαλιστερό'], matte: ['ματ'], transparent: ['διαφανές'],
    },
  },
  {
    code: 'tr-TR', label: 'Türkçe', ...LATIN, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['kirmizi'], blue: ['mavi'], green: ['yesil'],
      circle: ['daire', 'cember'], oval: ['oval', 'elips'],
      square: ['kare'], rectangle: ['dikdortgen'],
      triangle: ['ucgen'], pentagon: ['besgen'], hexagon: ['altigen'],
      heptagon: ['yedigen'], octagon: ['sekizgen'], nonagon: ['dokuzgen'],
      shiny: ['parlak'], matte: ['mat'], transparent: ['seffaf'],
    },
    display: {
      red: 'kırmızı', green: 'yeşil', rectangle: 'dikdörtgen', triangle: 'üçgen',
      pentagon: 'beşgen', hexagon: 'altıgen', transparent: 'şeffaf',
    },
  },
  {
    code: 'id-ID', label: 'Bahasa Indonesia', ...LATIN, verified: false, order: NOUN_FIRST,
    terms: {
      red: ['merah'], blue: ['biru'], green: ['hijau'],
      circle: ['lingkaran'], oval: ['oval', 'lonjong'],
      square: ['persegi', 'bujur sangkar'], rectangle: ['persegi panjang'],
      triangle: ['segitiga'], pentagon: ['segilima'], hexagon: ['segienam'],
      heptagon: ['segitujuh'], octagon: ['segidelapan'],
      shiny: ['mengkilap', 'berkilau'], matte: ['buram', 'doff'], transparent: ['transparan', 'bening'],
    },
  },
  {
    code: 'ms-MY', label: 'Bahasa Melayu', ...LATIN, verified: false, order: NOUN_FIRST,
    terms: {
      red: ['merah'], blue: ['biru'], green: ['hijau'],
      circle: ['bulatan'], oval: ['bujur', 'oval'],
      square: ['segi empat sama'], rectangle: ['segi empat tepat'],
      triangle: ['segi tiga'], pentagon: ['pentagon'], hexagon: ['heksagon'],
      octagon: ['oktagon'],
      shiny: ['berkilat'], matte: ['kusam'], transparent: ['lutsinar', 'telus'],
    },
  },
  {
    code: 'vi-VN', label: 'Tiếng Việt', ...NO_STRIP, verified: false, order: NOUN_FIRST,
    terms: {
      red: ['đỏ'], blue: ['xanh dương', 'xanh da trời'], green: ['xanh lá', 'xanh lá cây'],
      circle: ['hình tròn', 'tròn'], oval: ['hình bầu dục', 'elip'],
      square: ['hình vuông', 'vuông'], rectangle: ['hình chữ nhật'],
      triangle: ['hình tam giác', 'tam giác'], pentagon: ['ngũ giác'], hexagon: ['lục giác'],
      heptagon: ['thất giác'], octagon: ['bát giác'],
      shiny: ['bóng', 'sáng bóng'], matte: ['mờ'], transparent: ['trong suốt'],
    },
  },
  {
    code: 'ar-SA', label: 'العربية', ...NO_STRIP, rtl: true, verified: false, order: NOUN_FIRST,
    terms: {
      red: ['أحمر', 'حمراء'], blue: ['أزرق', 'زرقاء'], green: ['أخضر', 'خضراء'],
      circle: ['دائرة'], oval: ['بيضاوي', 'إهليلج'],
      square: ['مربع'], rectangle: ['مستطيل'],
      triangle: ['مثلث'], pentagon: ['خماسي'], hexagon: ['سداسي'],
      heptagon: ['سباعي'], octagon: ['ثماني'], nonagon: ['تساعي'],
      shiny: ['لامع'], matte: ['غير لامع'], transparent: ['شفاف'],
    },
  },
  {
    code: 'he-IL', label: 'עברית', ...NO_STRIP, rtl: true, verified: false, order: NOUN_FIRST,
    terms: {
      red: ['אדום'], blue: ['כחול'], green: ['ירוק'],
      circle: ['עיגול', 'מעגל'], oval: ['אליפסה', 'סגלגל'],
      square: ['ריבוע'], rectangle: ['מלבן'],
      triangle: ['משולש'], pentagon: ['מחומש'], hexagon: ['משושה'],
      heptagon: ['משובע'], octagon: ['מתומן'],
      shiny: ['מבריק'], matte: ['מט'], transparent: ['שקוף'],
    },
  },
  {
    code: 'hi-IN', label: 'हिन्दी', ...NO_STRIP, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['लाल'], blue: ['नीला', 'नीली'], green: ['हरा', 'हरी'],
      circle: ['वृत्त', 'गोल'], oval: ['अंडाकार'],
      square: ['वर्ग', 'चौकोर'], rectangle: ['आयत'],
      triangle: ['त्रिभुज'], pentagon: ['पंचभुज'], hexagon: ['षट्भुज'],
      octagon: ['अष्टभुज'],
      shiny: ['चमकदार'], matte: ['मैट'], transparent: ['पारदर्शी'],
    },
  },
  {
    code: 'bn-IN', label: 'বাংলা', ...NO_STRIP, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['লাল'], blue: ['নীল'], green: ['সবুজ'],
      circle: ['বৃত্ত', 'গোল'], oval: ['ডিম্বাকার'],
      square: ['বর্গ', 'বর্গক্ষেত্র'], rectangle: ['আয়তক্ষেত্র'],
      triangle: ['ত্রিভুজ'], pentagon: ['পঞ্চভুজ'], hexagon: ['ষড়ভুজ'],
      octagon: ['অষ্টভুজ'],
      shiny: ['চকচকে'], matte: ['ম্যাট'], transparent: ['স্বচ্ছ'],
    },
  },
  {
    code: 'ur-PK', label: 'اردو', ...NO_STRIP, rtl: true, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['سرخ', 'لال'], blue: ['نیلا', 'نیلی'], green: ['ہرا', 'سبز'],
      circle: ['دائرہ', 'گول'], oval: ['بیضوی'],
      square: ['مربع', 'چوکور'], rectangle: ['مستطیل'],
      triangle: ['مثلث'], pentagon: ['پنج ضلعی'], hexagon: ['شش ضلعی'],
      octagon: ['ہشت ضلعی'],
      shiny: ['چمکدار'], matte: ['میٹ'], transparent: ['شفاف'],
    },
  },
  {
    code: 'zh-CN', label: '简体中文', ...UNSPACED, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['红色', '红'], blue: ['蓝色', '蓝'], green: ['绿色', '绿'],
      circle: ['圆形', '圆'], oval: ['椭圆形', '椭圆'],
      square: ['正方形', '方形'], rectangle: ['长方形', '矩形'],
      triangle: ['三角形'], pentagon: ['五边形'], hexagon: ['六边形'],
      heptagon: ['七边形'], octagon: ['八边形'], nonagon: ['九边形'],
      shiny: ['发光', '亮'], matte: ['哑光', '暗'], transparent: ['透明'],
    },
  },
  {
    code: 'zh-TW', label: '繁體中文', ...UNSPACED, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['紅色', '紅'], blue: ['藍色', '藍'], green: ['綠色', '綠'],
      circle: ['圓形', '圓'], oval: ['橢圓形', '橢圓'],
      square: ['正方形', '方形'], rectangle: ['長方形', '矩形'],
      triangle: ['三角形'], pentagon: ['五邊形'], hexagon: ['六邊形'],
      heptagon: ['七邊形'], octagon: ['八邊形'], nonagon: ['九邊形'],
      shiny: ['發光', '亮'], matte: ['霧面', '暗'], transparent: ['透明'],
    },
  },
  {
    code: 'ja-JP', label: '日本語', ...UNSPACED, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['赤', 'あか'], blue: ['青', 'あお'], green: ['緑', 'みどり'],
      circle: ['円', 'まる'], oval: ['楕円', 'だえん'],
      square: ['正方形', 'しかく'], rectangle: ['長方形'],
      triangle: ['三角形', 'さんかく'], pentagon: ['五角形'], hexagon: ['六角形'],
      heptagon: ['七角形'], octagon: ['八角形'], nonagon: ['九角形'],
      shiny: ['光沢', 'ひかる'], matte: ['マット'], transparent: ['透明'],
    },
  },
  {
    code: 'ko-KR', label: '한국어', ...NO_STRIP, verified: false, order: ADJ_FIRST,
    terms: {
      red: ['빨간', '빨강', '빨간색'], blue: ['파란', '파랑', '파란색'], green: ['초록', '초록색', '녹색'],
      circle: ['원', '동그라미'], oval: ['타원'],
      square: ['정사각형', '사각형'], rectangle: ['직사각형'],
      triangle: ['삼각형'], pentagon: ['오각형'], hexagon: ['육각형'],
      heptagon: ['칠각형'], octagon: ['팔각형'], nonagon: ['구각형'],
      shiny: ['빛나는', '광택'], matte: ['무광'], transparent: ['투명'],
    },
  },
  {
    code: 'th-TH', label: 'ไทย', ...UNSPACED, verified: false, order: NOUN_FIRST,
    terms: {
      red: ['สีแดง', 'แดง'], blue: ['สีน้ำเงิน', 'น้ำเงิน'], green: ['สีเขียว', 'เขียว'],
      circle: ['วงกลม'], oval: ['วงรี'],
      square: ['สี่เหลี่ยมจัตุรัส'], rectangle: ['สี่เหลี่ยมผืนผ้า'],
      triangle: ['สามเหลี่ยม'], pentagon: ['ห้าเหลี่ยม'], hexagon: ['หกเหลี่ยม'],
      heptagon: ['เจ็ดเหลี่ยม'], octagon: ['แปดเหลี่ยม'],
      shiny: ['เงา', 'มันวาว'], matte: ['ด้าน'], transparent: ['โปร่งใส'],
    },
  },
]

export const PACK_BY_CODE = new Map(LANGUAGE_PACKS.map(p => [p.code, p]))

/** every concept a full pack would name */
export const ALL_TERMS = [
  'red', 'blue', 'green',
  'circle', 'oval', 'square', 'rectangle', 'triangle',
  'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon',
  'shiny', 'matte', 'transparent',
]

/** how much of the vocabulary a pack actually covers */
export function packCoverage(pack: BalloonLanguagePack): { have: number; total: number } {
  const have = ALL_TERMS.filter(t => (pack.terms[t]?.length ?? 0) > 0).length
  return { have, total: ALL_TERMS.length }
}

/** shapes this pack can name — a round should not ask for what cannot be said */
export function sayableShapes(pack: BalloonLanguagePack, shapeIds: string[]): string[] {
  return shapeIds.filter(id => (pack.terms[id]?.length ?? 0) > 0)
}
