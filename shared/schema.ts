import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth"; // Import auth users

export * from "./models/auth"; // Re-export auth models

// === COURSES ===
export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  imageSrc: text("image_src").notNull(),
});

export const coursesRelations = relations(courses, ({ many }) => ({
  units: many(units),
  userProgress: many(userProgress),
}));

// === UNITS ===
export const units = pgTable("units", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(), // e.g. "Unit 1"
  description: text("description").notNull(), // e.g. "Learn the basics"
  courseId: integer("course_id").references(() => courses.id).notNull(),
  order: integer("order").notNull(),
});

export const unitsRelations = relations(units, ({ one, many }) => ({
  course: one(courses, {
    fields: [units.courseId],
    references: [courses.id],
  }),
  lessons: many(lessons),
}));

// === LESSONS ===
export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(), // e.g. "Nouns"
  unitId: integer("unit_id").references(() => units.id).notNull(),
  order: integer("order").notNull(),
});

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  unit: one(units, {
    fields: [lessons.unitId],
    references: [units.id],
  }),
  challenges: many(challenges),
}));

// === CHALLENGES (Exercises) ===
// Types: SELECT = multiple choice, ASSIST = translate with helpers
export const challengesEnum = z.enum(["SELECT", "ASSIST"]);

export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id").references(() => lessons.id).notNull(),
  type: text("type").notNull(), // SELECT or ASSIST
  question: text("question").notNull(),
  order: integer("order").notNull(),
});

export const challengesRelations = relations(challenges, ({ one, many }) => ({
  lesson: one(lessons, {
    fields: [challenges.lessonId],
    references: [lessons.id],
  }),
  challengeOptions: many(challengeOptions),
  challengeProgress: many(challengeProgress),
}));

// === CHALLENGE OPTIONS ===
export const challengeOptions = pgTable("challenge_options", {
  id: serial("id").primaryKey(),
  challengeId: integer("challenge_id").references(() => challenges.id).notNull(),
  text: text("text").notNull(),
  correct: boolean("correct").notNull(),
  imageSrc: text("image_src"),
  audioSrc: text("audio_src"),
});

export const challengeOptionsRelations = relations(challengeOptions, ({ one }) => ({
  challenge: one(challenges, {
    fields: [challengeOptions.challengeId],
    references: [challenges.id],
  }),
}));

// === USER PROGRESS ===
export const userProgress = pgTable("user_progress", {
  userId: text("user_id").references(() => users.id).primaryKey(), // One progress per user (simplified for MVP, usually per course)
  userName: text("user_name").notNull().default("User"),
  userImageSrc: text("user_image_src").notNull().default("/mascot.svg"),
  activeCourseId: integer("active_course_id").references(() => courses.id),
  hearts: integer("hearts").notNull().default(5),
  points: integer("points").notNull().default(0),
});

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  activeCourse: one(courses, {
    fields: [userProgress.activeCourseId],
    references: [courses.id],
  }),
}));

// === CHALLENGE PROGRESS ===
export const challengeProgress = pgTable("challenge_progress", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  challengeId: integer("challenge_id").references(() => challenges.id).notNull(),
  completed: boolean("completed").notNull().default(false),
});

export const challengeProgressRelations = relations(challengeProgress, ({ one }) => ({
  challenge: one(challenges, {
    fields: [challengeProgress.challengeId],
    references: [challenges.id],
  }),
}));

// === SCHEMAS ===
export const insertCourseSchema = createInsertSchema(courses);
export const insertUnitSchema = createInsertSchema(units);
export const insertLessonSchema = createInsertSchema(lessons);
export const insertChallengeSchema = createInsertSchema(challenges);
export const insertChallengeOptionSchema = createInsertSchema(challengeOptions);
export const insertUserProgressSchema = createInsertSchema(userProgress);
export const insertChallengeProgressSchema = createInsertSchema(challengeProgress);

// === TYPES ===
export type Course = typeof courses.$inferSelect;
export type Unit = typeof units.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type Challenge = typeof challenges.$inferSelect;
export type ChallengeOption = typeof challengeOptions.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type ChallengeProgress = typeof challengeProgress.$inferSelect;

// Composite types for frontend
export type UnitWithLessons = Unit & {
  lessons: (Lesson & { completed: boolean })[];
};
