import { storage } from "./storage";
import { LOCAL_USER_ID } from "./replit_integrations/auth/replitAuth";

/**
 * Seeds the Kannada script course: the full varnamale as units of related
 * letters, split into short lessons. Challenges are generated in both
 * directions (glyph → sound, sound → glyph) as SELECT challenges so the
 * existing lesson UI runs them without changes.
 *
 * Letter data is public factual content (Unicode Kannada block, ISO 15919
 * transliterations).
 */

type Letter = { glyph: string; sound: string };

const LETTERS: Letter[] = [
  // Swaragalu (vowels), anusvara & visarga
  { glyph: "ಅ", sound: "a" },
  { glyph: "ಆ", sound: "ā" },
  { glyph: "ಇ", sound: "i" },
  { glyph: "ಈ", sound: "ī" },
  { glyph: "ಉ", sound: "u" },
  { glyph: "ಊ", sound: "ū" },
  { glyph: "ಋ", sound: "r̥" },
  { glyph: "ಎ", sound: "e" },
  { glyph: "ಏ", sound: "ē" },
  { glyph: "ಐ", sound: "ai" },
  { glyph: "ಒ", sound: "o" },
  { glyph: "ಓ", sound: "ō" },
  { glyph: "ಔ", sound: "au" },
  { glyph: "ಅಂ", sound: "aṁ" },
  { glyph: "ಅಃ", sound: "aḥ" },
  // Ka-varga (velars)
  { glyph: "ಕ", sound: "ka" },
  { glyph: "ಖ", sound: "kha" },
  { glyph: "ಗ", sound: "ga" },
  { glyph: "ಘ", sound: "gha" },
  { glyph: "ಙ", sound: "ṅa" },
  // Ca-varga (palatals)
  { glyph: "ಚ", sound: "ca" },
  { glyph: "ಛ", sound: "cha" },
  { glyph: "ಜ", sound: "ja" },
  { glyph: "ಝ", sound: "jha" },
  { glyph: "ಞ", sound: "ña" },
  // Ṭa-varga (retroflexes)
  { glyph: "ಟ", sound: "ṭa" },
  { glyph: "ಠ", sound: "ṭha" },
  { glyph: "ಡ", sound: "ḍa" },
  { glyph: "ಢ", sound: "ḍha" },
  { glyph: "ಣ", sound: "ṇa" },
  // Ta-varga (dentals)
  { glyph: "ತ", sound: "ta" },
  { glyph: "ಥ", sound: "tha" },
  { glyph: "ದ", sound: "da" },
  { glyph: "ಧ", sound: "dha" },
  { glyph: "ನ", sound: "na" },
  // Pa-varga (labials)
  { glyph: "ಪ", sound: "pa" },
  { glyph: "ಫ", sound: "pha" },
  { glyph: "ಬ", sound: "ba" },
  { glyph: "ಭ", sound: "bha" },
  { glyph: "ಮ", sound: "ma" },
  // Avargīya (semivowels, sibilants, and more)
  { glyph: "ಯ", sound: "ya" },
  { glyph: "ರ", sound: "ra" },
  { glyph: "ಲ", sound: "la" },
  { glyph: "ವ", sound: "va" },
  { glyph: "ಶ", sound: "śa" },
  { glyph: "ಷ", sound: "ṣa" },
  { glyph: "ಸ", sound: "sa" },
  { glyph: "ಹ", sound: "ha" },
  { glyph: "ಳ", sound: "ḷa" },
];

const byGlyph = new Map(LETTERS.map((l) => [l.glyph, l]));
const pick = (glyphs: string[]) => glyphs.map((g) => byGlyph.get(g)!);

const UNITS: { title: string; description: string; letters: Letter[] }[] = [
  {
    title: "Vowels I",
    description: "The first six swaragalu",
    letters: pick(["ಅ", "ಆ", "ಇ", "ಈ", "ಉ", "ಊ"]),
  },
  {
    title: "Vowels II",
    description: "Remaining vowels, anusvara & visarga",
    letters: pick(["ಋ", "ಎ", "ಏ", "ಐ", "ಒ", "ಓ", "ಔ", "ಅಂ", "ಅಃ"]),
  },
  {
    title: "Ka & Ca varga",
    description: "Velar and palatal consonants",
    letters: pick(["ಕ", "ಖ", "ಗ", "ಘ", "ಙ", "ಚ", "ಛ", "ಜ", "ಝ", "ಞ"]),
  },
  {
    title: "Ṭa & Ta varga",
    description: "Retroflex and dental consonants",
    letters: pick(["ಟ", "ಠ", "ಡ", "ಢ", "ಣ", "ತ", "ಥ", "ದ", "ಧ", "ನ"]),
  },
  {
    title: "Pa varga & semivowels",
    description: "Labial consonants and ya-ra-la-va",
    letters: pick(["ಪ", "ಫ", "ಬ", "ಭ", "ಮ", "ಯ", "ರ", "ಲ", "ವ"]),
  },
  {
    title: "Sibilants & more",
    description: "śa, ṣa, sa, ha and the retroflex ḷa",
    letters: pick(["ಶ", "ಷ", "ಸ", "ಹ", "ಳ"]),
  },
];

const LESSON_SIZE = 5;

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Three distractors, preferring letters from the same unit. */
function distractors(target: Letter, unitLetters: Letter[]): Letter[] {
  const local = unitLetters.filter((l) => l.glyph !== target.glyph);
  const global = LETTERS.filter(
    (l) => l.glyph !== target.glyph && !unitLetters.includes(l)
  );
  return [...shuffle(local), ...shuffle(global)].slice(0, 3);
}

export async function seedKannadaCourse() {
  const existing = (await storage.getCourses()).find(
    (c) => c.title === "Kannada"
  );

  let courseId: number;
  if (existing) {
    courseId = existing.id;
  } else {
    console.log("🌱 Seeding Kannada script course...");
    const course = await storage.createCourse({
      title: "Kannada",
      imageSrc: "/kn.svg",
    });
    courseId = course.id;

    for (let unitIndex = 0; unitIndex < UNITS.length; unitIndex++) {
      const unitDef = UNITS[unitIndex];
      const unit = await storage.createUnit({
        courseId,
        title: unitDef.title,
        description: unitDef.description,
        order: unitIndex + 1,
      });

      // Split unit letters into short lessons.
      for (
        let lessonStart = 0, lessonOrder = 1;
        lessonStart < unitDef.letters.length;
        lessonStart += LESSON_SIZE, lessonOrder++
      ) {
        const lessonLetters = unitDef.letters.slice(
          lessonStart,
          lessonStart + LESSON_SIZE
        );
        const lesson = await storage.createLesson({
          unitId: unit.id,
          title: `Letters: ${lessonLetters.map((l) => l.glyph).join(" ")}`,
          order: lessonOrder,
        });

        // Two challenges per letter, recognition then recall, interleaved
        // so the same letter isn't asked back-to-back.
        const rounds: { letter: Letter; reverse: boolean }[] = [
          ...lessonLetters.map((letter) => ({ letter, reverse: false })),
          ...shuffle(lessonLetters).map((letter) => ({
            letter,
            reverse: true,
          })),
        ];

        for (let order = 0; order < rounds.length; order++) {
          const { letter, reverse } = rounds[order];
          const challenge = await storage.createChallenge({
            lessonId: lesson.id,
            type: "SELECT",
            question: reverse
              ? `Which letter makes the sound “${letter.sound}”?`
              : `What sound does ${letter.glyph} make?`,
            order: order + 1,
          });

          const options = shuffle([letter, ...distractors(letter, unitDef.letters)]);
          for (const option of options) {
            await storage.createChallengeOption({
              challengeId: challenge.id,
              text: reverse ? option.glyph : option.sound,
              correct: option.glyph === letter.glyph,
            });
          }
        }
      }
    }
    console.log(`  ✓ Kannada course seeded (${UNITS.length} units)`);
  }

  // In local mode, make Kannada the active course for the dev user so the
  // Learn page opens on it directly.
  if (process.env.AUTH_MODE === "local") {
    await storage.upsertUserProgress({
      userId: LOCAL_USER_ID,
      activeCourseId: courseId,
    });
  }
}
