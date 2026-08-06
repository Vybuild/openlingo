import { seedScriptCourse, type Letter, type UnitDef } from "./seed-script";

// Telugu varnamala. Public factual content (Unicode Telugu block, ISO 15919).
const LETTERS: Letter[] = [
  // Achulu (vowels), sunna & visarga
  { glyph: "అ", sound: "a" }, { glyph: "ఆ", sound: "ā" }, { glyph: "ఇ", sound: "i" },
  { glyph: "ఈ", sound: "ī" }, { glyph: "ఉ", sound: "u" }, { glyph: "ఊ", sound: "ū" },
  { glyph: "ఋ", sound: "r̥" }, { glyph: "ఎ", sound: "e" }, { glyph: "ఏ", sound: "ē" },
  { glyph: "ఐ", sound: "ai" }, { glyph: "ఒ", sound: "o" }, { glyph: "ఓ", sound: "ō" },
  { glyph: "ఔ", sound: "au" }, { glyph: "అం", sound: "aṁ" }, { glyph: "అః", sound: "aḥ" },
  // Ka-varga (velars)
  { glyph: "క", sound: "ka" }, { glyph: "ఖ", sound: "kha" }, { glyph: "గ", sound: "ga" },
  { glyph: "ఘ", sound: "gha" }, { glyph: "ఙ", sound: "ṅa" },
  // Ca-varga (palatals)
  { glyph: "చ", sound: "ca" }, { glyph: "ఛ", sound: "cha" }, { glyph: "జ", sound: "ja" },
  { glyph: "ఝ", sound: "jha" }, { glyph: "ఞ", sound: "ña" },
  // Ṭa-varga (retroflexes)
  { glyph: "ట", sound: "ṭa" }, { glyph: "ఠ", sound: "ṭha" }, { glyph: "డ", sound: "ḍa" },
  { glyph: "ఢ", sound: "ḍha" }, { glyph: "ణ", sound: "ṇa" },
  // Ta-varga (dentals)
  { glyph: "త", sound: "ta" }, { glyph: "థ", sound: "tha" }, { glyph: "ద", sound: "da" },
  { glyph: "ధ", sound: "dha" }, { glyph: "న", sound: "na" },
  // Pa-varga (labials)
  { glyph: "ప", sound: "pa" }, { glyph: "ఫ", sound: "pha" }, { glyph: "బ", sound: "ba" },
  { glyph: "భ", sound: "bha" }, { glyph: "మ", sound: "ma" },
  // Avargiya (semivowels, sibilants, and more)
  { glyph: "య", sound: "ya" }, { glyph: "ర", sound: "ra" }, { glyph: "ల", sound: "la" },
  { glyph: "వ", sound: "va" }, { glyph: "శ", sound: "śa" }, { glyph: "ష", sound: "ṣa" },
  { glyph: "స", sound: "sa" }, { glyph: "హ", sound: "ha" }, { glyph: "ళ", sound: "ḷa" },
];

const UNITS: UnitDef[] = [
  { title: "Vowels I", description: "The first six achulu", glyphs: ["అ", "ఆ", "ఇ", "ఈ", "ఉ", "ఊ"] },
  { title: "Vowels II", description: "Remaining vowels, sunna & visarga", glyphs: ["ఋ", "ఎ", "ఏ", "ఐ", "ఒ", "ఓ", "ఔ", "అం", "అః"] },
  { title: "Ka & Ca varga", description: "Velar and palatal consonants", glyphs: ["క", "ఖ", "గ", "ఘ", "ఙ", "చ", "ఛ", "జ", "ఝ", "ఞ"] },
  { title: "Ṭa & Ta varga", description: "Retroflex and dental consonants", glyphs: ["ట", "ఠ", "డ", "ఢ", "ణ", "త", "థ", "ద", "ధ", "న"] },
  { title: "Pa varga & semivowels", description: "Labial consonants and ya-ra-la-va", glyphs: ["ప", "ఫ", "బ", "భ", "మ", "య", "ర", "ల", "వ"] },
  { title: "Sibilants & more", description: "śa, ṣa, sa, ha and the retroflex ḷa", glyphs: ["శ", "ష", "స", "హ", "ళ"] },
];

export async function seedTeluguCourse() {
  await seedScriptCourse({
    courseName: "Telugu",
    imageSrc: "/te.svg",
    letters: LETTERS,
    units: UNITS,
  });
}
