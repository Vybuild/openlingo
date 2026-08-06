import { pgTable, text, serial, integer, boolean, timestamp, jsonb, real, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Re-export auth models
export * from "./models/auth";
import { users } from "./models/auth";

// ============================================================================
// ENUMS
// ============================================================================

export const scriptTypeEnum = pgEnum("script_type", [
  "latin", "devanagari", "arabic", "cyrillic", "tamil", "telugu", 
  "kannada", "malayalam", "bengali", "gujarati", "gurmukhi", "odia"
]);

export const challengeTypeEnum = pgEnum("challenge_type", [
  "SELECT",           // Multiple choice with images
  "ASSIST",           // Word bank sentence building
  "TRANSLATE",        // Free text translation
  "LISTEN",           // Listen and type
  "SPEAK",            // Speak and verify
  "MATCH",            // Match pairs
  "FILL_BLANK",       // Fill in the blank
  "REORDER"           // Reorder words/sentences
]);

export const contentCategoryEnum = pgEnum("content_category", [
  "standard",         // Regular curriculum
  "slang",            // Urban slang
  "formal",           // Formal/literary
  "colloquial",       // Everyday speech
  "regional",         // Regional dialect
  "archaic",          // Old/classical
  "technical"         // Domain-specific
]);

export const difficultyEnum = pgEnum("difficulty", [
  "beginner", "elementary", "intermediate", "upper_intermediate", "advanced", "native"
]);

export const frequencyBandEnum = pgEnum("frequency_band", [
  "top_100", "top_500", "top_1000", "top_2500", "top_5000", "top_10000", "rare"
]);

// ============================================================================
// LANGUAGES & LOCALIZATION
// ============================================================================

export const languages = pgTable("languages", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),           // ISO 639-1 (e.g., "hi", "ta", "te")
  name: text("name").notNull(),                    // "Hindi", "Tamil", "Telugu"
  nativeName: text("native_name").notNull(),       // "हिन्दी", "தமிழ்", "తెలుగు"
  scripts: text("scripts").array().notNull(),      // ["devanagari", "latin"]
  defaultScript: text("default_script").notNull(),
  flagEmoji: text("flag_emoji"),
  imageSrc: text("image_src"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dialects = pgTable("dialects", {
  id: serial("id").primaryKey(),
  languageId: integer("language_id").references(() => languages.id).notNull(),
  code: text("code").notNull(),                    // "hi-UP", "hi-MH" (Hindi variants)
  name: text("name").notNull(),                    // "Awadhi", "Marwari"
  region: text("region").notNull(),                // "Uttar Pradesh", "Rajasthan"
  description: text("description"),
  isDefault: boolean("is_default").notNull().default(false),
});

// ============================================================================
// COURSES (Enhanced)
// ============================================================================

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  sourceLanguageId: integer("source_language_id").references(() => languages.id).notNull(),
  targetLanguageId: integer("target_language_id").references(() => languages.id).notNull(),
  dialectId: integer("dialect_id").references(() => dialects.id),
  imageSrc: text("image_src").notNull(),
  difficulty: text("difficulty").notNull().default("beginner"),
  estimatedHours: integer("estimated_hours"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// UNITS & LESSONS (Enhanced)
// ============================================================================

export const units = pgTable("units", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").references(() => courses.id).notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  order: integer("order").notNull(),
  guidebookContent: jsonb("guidebook_content"),    // Tips & Notes markdown/json
  imageSrc: text("image_src"),
  themeColor: text("theme_color"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  unitId: integer("unit_id").references(() => units.id).notNull(),
  title: text("title").notNull(),
  order: integer("order").notNull(),
  xpReward: integer("xp_reward").notNull().default(10),
  type: text("type").notNull().default("standard"), // "standard", "review", "story", "checkpoint"
  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================================================
// CHALLENGES (Enhanced with more types)
// ============================================================================

export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id").references(() => lessons.id).notNull(),
  type: text("type").notNull(),                    // SELECT, ASSIST, TRANSLATE, LISTEN, SPEAK, MATCH, FILL_BLANK, REORDER
  question: text("question").notNull(),
  questionAudioSrc: text("question_audio_src"),    // For listen challenges
  hint: text("hint"),
  explanation: text("explanation"),                // Shown after wrong answer
  order: integer("order").notNull(),
  difficulty: text("difficulty").notNull().default("beginner"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const challengeOptions = pgTable("challenge_options", {
  id: serial("id").primaryKey(),
  challengeId: integer("challenge_id").references(() => challenges.id).notNull(),
  text: text("text").notNull(),
  transliteration: text("transliteration"),        // Romanized version
  correct: boolean("correct").notNull(),
  imageSrc: text("image_src"),
  audioSrc: text("audio_src"),
  order: integer("order").notNull().default(0),
});

// ============================================================================
// VOCABULARY & WORD BANK
// ============================================================================

export const vocabulary = pgTable("vocabulary", {
  id: serial("id").primaryKey(),
  languageId: integer("language_id").references(() => languages.id).notNull(),
  word: text("word").notNull(),
  transliteration: text("transliteration"),        // Latin script version
  pronunciation: text("pronunciation"),            // IPA notation
  audioSrc: text("audio_src"),
  imageSrc: text("image_src"),
  
  // Translations (as JSON for flexibility)
  translations: jsonb("translations").notNull(),   // { "en": "house", "hi": "घर" }
  
  // Categorization
  partOfSpeech: text("part_of_speech"),            // noun, verb, adjective, etc.
  gender: text("gender"),                          // For gendered languages
  number: text("number"),                          // singular, plural
  
  // Frequency & Difficulty
  frequencyRank: integer("frequency_rank"),        // 1 = most common
  frequencyBand: text("frequency_band"),           // top_100, top_500, etc.
  difficulty: text("difficulty").notNull().default("beginner"),
  
  // Content category
  category: text("category").notNull().default("standard"),  // standard, slang, formal, regional
  region: text("region"),                          // For regional words
  
  // Examples
  exampleSentences: jsonb("example_sentences"),    // [{ source: "...", target: "..." }]
  
  // Metadata
  notes: text("notes"),
  tags: text("tags").array(),                      // ["food", "greetings", "informal"]
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// PHRASES & COMMON SENTENCES
// ============================================================================

export const phraseCategories = pgTable("phrase_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),                    // "Greetings", "At the Restaurant"
  slug: text("slug").notNull().unique(),
  description: text("description"),
  imageSrc: text("image_src"),
  order: integer("order").notNull().default(0),
  parentId: integer("parent_id").references((): any => phraseCategories.id),
});

export const phrases = pgTable("phrases", {
  id: serial("id").primaryKey(),
  languageId: integer("language_id").references(() => languages.id).notNull(),
  categoryId: integer("category_id").references(() => phraseCategories.id),
  
  phrase: text("phrase").notNull(),
  transliteration: text("transliteration"),
  audioSrc: text("audio_src"),
  
  translations: jsonb("translations").notNull(),   // { "en": "How are you?" }
  
  // Context
  usageContext: text("usage_context"),             // "Casual greeting between friends"
  formalityLevel: text("formality_level"),         // formal, neutral, informal
  region: text("region"),
  
  // Categorization
  category: text("content_category").notNull().default("standard"),
  tags: text("tags").array(),
  
  // Frequency
  frequencyRank: integer("frequency_rank"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================================================
// FLASHCARDS & DECKS
// ============================================================================

export const flashcardDecks = pgTable("flashcard_decks", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id),  // null = system deck
  languageId: integer("language_id").references(() => languages.id).notNull(),
  
  name: text("name").notNull(),
  description: text("description"),
  imageSrc: text("image_src"),
  
  isPublic: boolean("is_public").notNull().default(false),
  isSystem: boolean("is_system").notNull().default(false),  // Pre-made decks
  
  cardCount: integer("card_count").notNull().default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const flashcards = pgTable("flashcards", {
  id: serial("id").primaryKey(),
  deckId: integer("deck_id").references(() => flashcardDecks.id).notNull(),
  vocabularyId: integer("vocabulary_id").references(() => vocabulary.id),  // Link to vocab if applicable
  
  front: text("front").notNull(),                  // Question/word
  back: text("back").notNull(),                    // Answer/translation
  frontAudioSrc: text("front_audio_src"),
  backAudioSrc: text("back_audio_src"),
  imageSrc: text("image_src"),
  
  hint: text("hint"),
  notes: text("notes"),
  tags: text("tags").array(),
  
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================================================
// SPACED REPETITION SYSTEM (SRS)
// ============================================================================

export const srsSchedule = pgTable("srs_schedule", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  
  // Polymorphic reference (can track cards, vocab, or challenges)
  itemType: text("item_type").notNull(),           // "flashcard", "vocabulary", "challenge"
  itemId: integer("item_id").notNull(),
  
  // FSRS Algorithm Fields (or SM-2)
  stability: real("stability").notNull().default(0),
  difficulty: real("difficulty").notNull().default(0.3),
  elapsedDays: integer("elapsed_days").notNull().default(0),
  scheduledDays: integer("scheduled_days").notNull().default(0),
  reps: integer("reps").notNull().default(0),
  lapses: integer("lapses").notNull().default(0),
  state: integer("state").notNull().default(0),    // 0=new, 1=learning, 2=review, 3=relearning
  
  lastReviewedAt: timestamp("last_reviewed_at"),
  nextReviewAt: timestamp("next_review_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// USER PROGRESS (Enhanced)
// ============================================================================

export const userProgress = pgTable("user_progress", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  courseId: integer("course_id").references(() => courses.id).notNull(),
  
  // Basic stats
  hearts: integer("hearts").notNull().default(5),
  maxHearts: integer("max_hearts").notNull().default(5),
  points: integer("points").notNull().default(0),
  
  // Streaks
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastPracticeDate: timestamp("last_practice_date"),
  
  // Progression
  currentUnitId: integer("current_unit_id").references(() => units.id),
  currentLessonId: integer("current_lesson_id").references(() => lessons.id),
  
  // Preferences
  dailyGoalXp: integer("daily_goal_xp").notNull().default(20),
  preferredScript: text("preferred_script"),
  
  // Premium
  isPremium: boolean("is_premium").notNull().default(false),
  premiumExpiresAt: timestamp("premium_expires_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const challengeProgress = pgTable("challenge_progress", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  challengeId: integer("challenge_id").references(() => challenges.id).notNull(),
  
  completed: boolean("completed").notNull().default(false),
  correctCount: integer("correct_count").notNull().default(0),
  incorrectCount: integer("incorrect_count").notNull().default(0),
  
  lastAttemptAt: timestamp("last_attempt_at"),
  masteredAt: timestamp("mastered_at"),            // When considered "learned"
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const lessonProgress = pgTable("lesson_progress", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  lessonId: integer("lesson_id").references(() => lessons.id).notNull(),
  
  completed: boolean("completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
  timesCompleted: integer("times_completed").notNull().default(0),
  bestScore: integer("best_score"),                // Percentage
  xpEarned: integer("xp_earned").notNull().default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================================================
// ACHIEVEMENTS & GAMIFICATION
// ============================================================================

export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  imageSrc: text("image_src"),
  
  type: text("type").notNull(),                    // "streak", "xp", "lessons", "perfect"
  threshold: integer("threshold").notNull(),       // e.g., 7 for 7-day streak
  xpReward: integer("xp_reward").notNull().default(0),
  
  isSecret: boolean("is_secret").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  achievementId: integer("achievement_id").references(() => achievements.id).notNull(),
  
  unlockedAt: timestamp("unlocked_at").defaultNow(),
});

// ============================================================================
// DAILY ACTIVITY & LEADERBOARDS
// ============================================================================

export const dailyActivity = pgTable("daily_activity", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  date: timestamp("date").notNull(),               // Truncated to day
  
  xpEarned: integer("xp_earned").notNull().default(0),
  lessonsCompleted: integer("lessons_completed").notNull().default(0),
  practiceMinutes: integer("practice_minutes").notNull().default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================================================
// CONTENT CONTRIBUTIONS (For community content)
// ============================================================================

export const contentContributions = pgTable("content_contributions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  
  contentType: text("content_type").notNull(),     // "vocabulary", "phrase", "correction"
  contentId: integer("content_id"),
  
  submittedContent: jsonb("submitted_content").notNull(),
  status: text("status").notNull().default("pending"),  // pending, approved, rejected
  
  reviewedBy: text("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  reviewNotes: text("review_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================================================
// RELATIONS
// ============================================================================

export const languagesRelations = relations(languages, ({ many }) => ({
  dialects: many(dialects),
  vocabulary: many(vocabulary),
  phrases: many(phrases),
}));

export const dialectsRelations = relations(dialects, ({ one }) => ({
  language: one(languages, {
    fields: [dialects.languageId],
    references: [languages.id],
  }),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  sourceLanguage: one(languages, {
    fields: [courses.sourceLanguageId],
    references: [languages.id],
  }),
  targetLanguage: one(languages, {
    fields: [courses.targetLanguageId],
    references: [languages.id],
  }),
  units: many(units),
  userProgress: many(userProgress),
}));

export const unitsRelations = relations(units, ({ one, many }) => ({
  course: one(courses, {
    fields: [units.courseId],
    references: [courses.id],
  }),
  lessons: many(lessons),
}));

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  unit: one(units, {
    fields: [lessons.unitId],
    references: [units.id],
  }),
  challenges: many(challenges),
  lessonProgress: many(lessonProgress),
}));

export const challengesRelations = relations(challenges, ({ one, many }) => ({
  lesson: one(lessons, {
    fields: [challenges.lessonId],
    references: [lessons.id],
  }),
  challengeOptions: many(challengeOptions),
  challengeProgress: many(challengeProgress),
}));

export const challengeOptionsRelations = relations(challengeOptions, ({ one }) => ({
  challenge: one(challenges, {
    fields: [challengeOptions.challengeId],
    references: [challenges.id],
  }),
}));

export const vocabularyRelations = relations(vocabulary, ({ one, many }) => ({
  language: one(languages, {
    fields: [vocabulary.languageId],
    references: [languages.id],
  }),
  flashcards: many(flashcards),
}));

export const flashcardDecksRelations = relations(flashcardDecks, ({ one, many }) => ({
  user: one(users, {
    fields: [flashcardDecks.userId],
    references: [users.id],
  }),
  language: one(languages, {
    fields: [flashcardDecks.languageId],
    references: [languages.id],
  }),
  flashcards: many(flashcards),
}));

export const flashcardsRelations = relations(flashcards, ({ one }) => ({
  deck: one(flashcardDecks, {
    fields: [flashcards.deckId],
    references: [flashcardDecks.id],
  }),
  vocabulary: one(vocabulary, {
    fields: [flashcards.vocabularyId],
    references: [vocabulary.id],
  }),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
  course: one(courses, {
    fields: [userProgress.courseId],
    references: [courses.id],
  }),
}));

// ============================================================================
// INSERT SCHEMAS
// ============================================================================

export const insertLanguageSchema = createInsertSchema(languages);
export const insertDialectSchema = createInsertSchema(dialects);
export const insertCourseSchema = createInsertSchema(courses);
export const insertUnitSchema = createInsertSchema(units);
export const insertLessonSchema = createInsertSchema(lessons);
export const insertChallengeSchema = createInsertSchema(challenges);
export const insertChallengeOptionSchema = createInsertSchema(challengeOptions);
export const insertVocabularySchema = createInsertSchema(vocabulary);
export const insertPhraseSchema = createInsertSchema(phrases);
export const insertFlashcardDeckSchema = createInsertSchema(flashcardDecks);
export const insertFlashcardSchema = createInsertSchema(flashcards);
export const insertUserProgressSchema = createInsertSchema(userProgress);
export const insertChallengeProgressSchema = createInsertSchema(challengeProgress);
export const insertLessonProgressSchema = createInsertSchema(lessonProgress);
export const insertAchievementSchema = createInsertSchema(achievements);
export const insertDailyActivitySchema = createInsertSchema(dailyActivity);

// ============================================================================
// TYPES
// ============================================================================

export type Language = typeof languages.$inferSelect;
export type Dialect = typeof dialects.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type Unit = typeof units.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type Challenge = typeof challenges.$inferSelect;
export type ChallengeOption = typeof challengeOptions.$inferSelect;
export type Vocabulary = typeof vocabulary.$inferSelect;
export type Phrase = typeof phrases.$inferSelect;
export type PhraseCategory = typeof phraseCategories.$inferSelect;
export type FlashcardDeck = typeof flashcardDecks.$inferSelect;
export type Flashcard = typeof flashcards.$inferSelect;
export type SrsSchedule = typeof srsSchedule.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type ChallengeProgress = typeof challengeProgress.$inferSelect;
export type LessonProgress = typeof lessonProgress.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type DailyActivity = typeof dailyActivity.$inferSelect;
export type ContentContribution = typeof contentContributions.$inferSelect;

// Composite types
export type UnitWithLessons = Unit & {
  lessons: (Lesson & { completed: boolean; percentage: number })[];
};

export type LessonWithChallenges = Lesson & {
  challenges: (Challenge & { challengeOptions: ChallengeOption[] })[];
};

export type VocabularyWithSrs = Vocabulary & {
  srsSchedule?: SrsSchedule;
};

export type FlashcardWithSrs = Flashcard & {
  srsSchedule?: SrsSchedule;
};
