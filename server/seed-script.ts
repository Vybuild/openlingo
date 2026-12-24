import { storage } from "./storage";
import { LOCAL_USER_ID } from "./replit_integrations/auth/replitAuth";
import { resolveAuthMode } from "./config";

// Generic seeder for an abugida "learn the script" course (Kannada, Telugu, …).
// Each letter becomes two SELECT challenges — glyph→sound and sound→glyph —
// with 3 distractors preferring letters from the same unit. Idempotent by
// course title.

export type Letter = { glyph: string; sound: string };
export type UnitDef = { title: string; description: string; glyphs: string[] };
export type ScriptCourse = {
  courseName: string;
  imageSrc: string;
  letters: Letter[];
  units: UnitDef[];
};

const LESSON_SIZE = 5;

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function distractors(target: Letter, unitLetters: Letter[], all: Letter[]): Letter[] {
  const local = unitLetters.filter((l) => l.glyph !== target.glyph);
  const global = all.filter(
    (l) => l.glyph !== target.glyph && !unitLetters.some((u) => u.glyph === l.glyph)
  );
  return [...shuffle(local), ...shuffle(global)].slice(0, 3);
}

export async function seedScriptCourse(def: ScriptCourse) {
  const existing = (await storage.getCourses()).find((c) => c.title === def.courseName);
  let courseId: number;

  if (existing) {
    courseId = existing.id;
  } else {
    console.log(`🌱 Seeding ${def.courseName} script course...`);
    const byGlyph = new Map(def.letters.map((l) => [l.glyph, l]));
    const course = await storage.createCourse({ title: def.courseName, imageSrc: def.imageSrc });
    courseId = course.id;

    for (let unitIndex = 0; unitIndex < def.units.length; unitIndex++) {
      const unitDef = def.units[unitIndex];
      const unitLetters = unitDef.glyphs.map((g) => byGlyph.get(g)!);
      const unit = await storage.createUnit({
        courseId,
        title: unitDef.title,
        description: unitDef.description,
        order: unitIndex + 1,
      });

      for (
        let lessonStart = 0, lessonOrder = 1;
        lessonStart < unitLetters.length;
        lessonStart += LESSON_SIZE, lessonOrder++
      ) {
        const lessonLetters = unitLetters.slice(lessonStart, lessonStart + LESSON_SIZE);
        const lesson = await storage.createLesson({
          unitId: unit.id,
          title: `Letters: ${lessonLetters.map((l) => l.glyph).join(" ")}`,
          order: lessonOrder,
        });

        // Recognition then recall, interleaved so a letter isn't asked twice in a row.
        const rounds: { letter: Letter; reverse: boolean }[] = [
          ...lessonLetters.map((letter) => ({ letter, reverse: false })),
          ...shuffle(lessonLetters).map((letter) => ({ letter, reverse: true })),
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

          const options = shuffle([letter, ...distractors(letter, unitLetters, def.letters)]);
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
    console.log(`  ✓ ${def.courseName} course seeded (${def.units.length} units)`);
  }

  return courseId;
}

// In local mode, point the dev user's active course at the given id.
export async function setActiveCourse(courseId: number) {
  if (resolveAuthMode() === "local") {
    await storage.upsertUserProgress({ userId: LOCAL_USER_ID, activeCourseId: courseId });
  }
}
