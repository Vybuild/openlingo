import { seedScriptCourse, setActiveCourse, type Letter, type UnitDef } from "./seed-script";

// Kannada varnamale. Public factual content (Unicode Kannada block, ISO 15919).
const LETTERS: Letter[] = [
  // Swaragalu (vowels), anusvara & visarga
  { glyph: "ಅ", sound: "a" }, { glyph: "ಆ", sound: "ā" }, { glyph: "ಇ", sound: "i" },
  { glyph: "ಈ", sound: "ī" }, { glyph: "ಉ", sound: "u" }, { glyph: "ಊ", sound: "ū" },
  { glyph: "ಋ", sound: "r̥" }, { glyph: "ಎ", sound: "e" }, { glyph: "ಏ", sound: "ē" },
  { glyph: "ಐ", sound: "ai" }, { glyph: "ಒ", sound: "o" }, { glyph: "ಓ", sound: "ō" },
  { glyph: "ಔ", sound: "au" }, { glyph: "ಅಂ", sound: "aṁ" }, { glyph: "ಅಃ", sound: "aḥ" },
  // Ka-varga (velars)
  { glyph: "ಕ", sound: "ka" }, { glyph: "ಖ", sound: "kha" }, { glyph: "ಗ", sound: "ga" },
  { glyph: "ಘ", sound: "gha" }, { glyph: "ಙ", sound: "ṅa" },
  // Ca-varga (palatals)
  { glyph: "ಚ", sound: "ca" }, { glyph: "ಛ", sound: "cha" }, { glyph: "ಜ", sound: "ja" },
  { glyph: "ಝ", sound: "jha" }, { glyph: "ಞ", sound: "ña" },
  // Ṭa-varga (retroflexes)
  { glyph: "ಟ", sound: "ṭa" }, { glyph: "ಠ", sound: "ṭha" }, { glyph: "ಡ", sound: "ḍa" },
  { glyph: "ಢ", sound: "ḍha" }, { glyph: "ಣ", sound: "ṇa" },
  // Ta-varga (dentals)
  { glyph: "ತ", sound: "ta" }, { glyph: "ಥ", sound: "tha" }, { glyph: "ದ", sound: "da" },
  { glyph: "ಧ", sound: "dha" }, { glyph: "ನ", sound: "na" },
  // Pa-varga (labials)
  { glyph: "ಪ", sound: "pa" }, { glyph: "ಫ", sound: "pha" }, { glyph: "ಬ", sound: "ba" },
  { glyph: "ಭ", sound: "bha" }, { glyph: "ಮ", sound: "ma" },
  // Avargīya (semivowels, sibilants, and more)
  { glyph: "ಯ", sound: "ya" }, { glyph: "ರ", sound: "ra" }, { glyph: "ಲ", sound: "la" },
  { glyph: "ವ", sound: "va" }, { glyph: "ಶ", sound: "śa" }, { glyph: "ಷ", sound: "ṣa" },
  { glyph: "ಸ", sound: "sa" }, { glyph: "ಹ", sound: "ha" }, { glyph: "ಳ", sound: "ḷa" },
];

const UNITS: UnitDef[] = [
  { title: "Vowels I", description: "The first six swaragalu", glyphs: ["ಅ", "ಆ", "ಇ", "ಈ", "ಉ", "ಊ"] },
  { title: "Vowels II", description: "Remaining vowels, anusvara & visarga", glyphs: ["ಋ", "ಎ", "ಏ", "ಐ", "ಒ", "ಓ", "ಔ", "ಅಂ", "ಅಃ"] },
  { title: "Ka & Ca varga", description: "Velar and palatal consonants", glyphs: ["ಕ", "ಖ", "ಗ", "ಘ", "ಙ", "ಚ", "ಛ", "ಜ", "ಝ", "ಞ"] },
  { title: "Ṭa & Ta varga", description: "Retroflex and dental consonants", glyphs: ["ಟ", "ಠ", "ಡ", "ಢ", "ಣ", "ತ", "ಥ", "ದ", "ಧ", "ನ"] },
  { title: "Pa varga & semivowels", description: "Labial consonants and ya-ra-la-va", glyphs: ["ಪ", "ಫ", "ಬ", "ಭ", "ಮ", "ಯ", "ರ", "ಲ", "ವ"] },
  { title: "Sibilants & more", description: "śa, ṣa, sa, ha and the retroflex ḷa", glyphs: ["ಶ", "ಷ", "ಸ", "ಹ", "ಳ"] },
];

export async function seedKannadaCourse() {
  const courseId = await seedScriptCourse({
    courseName: "Kannada",
    imageSrc: "/kn.svg",
    letters: LETTERS,
    units: UNITS,
  });
  // Kannada is the default active course for the local dev user.
  await setActiveCourse(courseId);
}
