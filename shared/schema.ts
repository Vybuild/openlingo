import { pgTable, text, serial, integer, boolean, timestamp, jsonb, real } from "drizzle-orm/pg-core";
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
  userId: text("user_id").references(() => users.id).primaryKey(),
  userName: text("user_name").notNull().default("User"),
  userImageSrc: text("user_image_src").notNull().default("/mascot.svg"),
  activeCourseId: integer("active_course_id").references(() => courses.id),
  hearts: integer("hearts").notNull().default(5),
  maxHearts: integer("max_hearts").notNull().default(5),
  points: integer("points").notNull().default(0),
  // Streak tracking
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastPracticeDate: timestamp("last_practice_date"),
  // Daily goal
  dailyGoalXp: integer("daily_goal_xp").notNull().default(20),
  dailyXpEarned: integer("daily_xp_earned").notNull().default(0),
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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
  correctCount: integer("correct_count").notNull().default(0),
  incorrectCount: integer("incorrect_count").notNull().default(0),
  lastAttemptAt: timestamp("last_attempt_at"),
  // Spaced repetition (SM-2). dueAt drives the review queue.
  easeFactor: real("ease_factor").notNull().default(2.5),
  intervalDays: integer("interval_days").notNull().default(0),
  reps: integer("reps").notNull().default(0),
  lapses: integer("lapses").notNull().default(0),
  dueAt: timestamp("due_at"),
});

export const challengeProgressRelations = relations(challengeProgress, ({ one }) => ({
  challenge: one(challenges, {
    fields: [challengeProgress.challengeId],
    references: [challenges.id],
  }),
}));

// === LESSON PROGRESS ===
export const lessonProgress = pgTable("lesson_progress", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  lessonId: integer("lesson_id").references(() => lessons.id).notNull(),
  completed: boolean("completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
  timesCompleted: integer("times_completed").notNull().default(0),
  bestScore: integer("best_score"), // Percentage 0-100
  xpEarned: integer("xp_earned").notNull().default(0),
});

export const lessonProgressRelations = relations(lessonProgress, ({ one }) => ({
  lesson: one(lessons, {
    fields: [lessonProgress.lessonId],
    references: [lessons.id],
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
export const insertLessonProgressSchema = createInsertSchema(lessonProgress);

// === TYPES ===
export type Course = typeof courses.$inferSelect;
export type Unit = typeof units.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type Challenge = typeof challenges.$inferSelect;
export type ChallengeOption = typeof challengeOptions.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type ChallengeProgress = typeof challengeProgress.$inferSelect;
export type LessonProgress = typeof lessonProgress.$inferSelect;

// Composite types for frontend
export type UnitWithLessons = Unit & {
  lessons: (Lesson & { completed: boolean; percentage: number })[];
};

export type LessonWithChallenges = Lesson & {
  challenges: (Challenge & { challengeOptions: ChallengeOption[] })[];
};
