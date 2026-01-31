import { db } from "./db";
import { 
  courses, units, lessons, challenges, challengeOptions, userProgress, challengeProgress, lessonProgress,
  type Course, type Unit, type Lesson, type Challenge, type ChallengeOption, type UserProgress, type LessonProgress
} from "@shared/schema";
import { eq, and, asc, sql } from "drizzle-orm";

export interface IStorage {
  // Courses
  getCourses(): Promise<Course[]>;
  getCourse(id: number): Promise<Course | undefined>;
  
  // Units & Lessons
  getUnits(courseId: number, userId?: string): Promise<(Unit & { lessons: (Lesson & { completed: boolean; percentage: number })[] })[]>;
  getLesson(id: number): Promise<(Lesson & { 
    challenges: (Challenge & { challengeOptions: ChallengeOption[] })[] 
  }) | undefined>;
  
  // Progress
  getUserProgress(userId: string): Promise<UserProgress | undefined>;
  upsertUserProgress(progress: Partial<UserProgress> & { userId: string }): Promise<UserProgress>;
  updateUserHearts(userId: string, delta: number): Promise<UserProgress | undefined>;
  updateUserPoints(userId: string, points: number): Promise<UserProgress | undefined>;
  updateStreak(userId: string): Promise<UserProgress | undefined>;
  
  // Lesson Progress
  getLessonProgress(userId: string, lessonId: number): Promise<LessonProgress | undefined>;
  completeLessonProgress(userId: string, lessonId: number, score: number, xp: number): Promise<LessonProgress>;
  
  // Challenge Progress
  updateChallengeProgress(userId: string, challengeId: number, correct: boolean): Promise<void>;
  
  // Seeding/Admin
  createCourse(course: typeof courses.$inferInsert): Promise<Course>;
  createUnit(unit: typeof units.$inferInsert): Promise<Unit>;
  createLesson(lesson: typeof lessons.$inferInsert): Promise<Lesson>;
  createChallenge(challenge: typeof challenges.$inferInsert): Promise<Challenge>;
  createChallengeOption(option: typeof challengeOptions.$inferInsert): Promise<ChallengeOption>;
}

export class DatabaseStorage implements IStorage {
  async getCourses(): Promise<Course[]> {
    return await db.select().from(courses);
  }

  async getCourse(id: number): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async getUnits(courseId: number, userId?: string): Promise<(Unit & { lessons: (Lesson & { completed: boolean; percentage: number })[] })[]> {
    const courseUnits = await db.select().from(units).where(eq(units.courseId, courseId)).orderBy(units.order);
    
    // Get lesson progress for user if provided
    let lessonProgressMap = new Map<number, LessonProgress>();
    if (userId) {
      const allLessonProgress = await db.select().from(lessonProgress).where(eq(lessonProgress.userId, userId));
      allLessonProgress.forEach(lp => lessonProgressMap.set(lp.lessonId, lp));
    }
    
    const result = [];
    for (const unit of courseUnits) {
      const unitLessons = await db.select().from(lessons).where(eq(lessons.unitId, unit.id)).orderBy(lessons.order);
      result.push({
        ...unit,
        lessons: unitLessons.map(l => {
          const progress = lessonProgressMap.get(l.id);
          return {
            ...l,
            completed: progress?.completed ?? false,
            percentage: progress?.bestScore ?? 0
          };
        })
      });
    }
    return result;
  }

  async getLesson(id: number): Promise<(Lesson & { challenges: (Challenge & { challengeOptions: ChallengeOption[] })[] }) | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    if (!lesson) return undefined;

    const lessonChallenges = await db.select().from(challenges).where(eq(challenges.lessonId, id)).orderBy(challenges.order);
    
    const challengesWithOptions = [];
    for (const challenge of lessonChallenges) {
      const options = await db.select().from(challengeOptions).where(eq(challengeOptions.challengeId, challenge.id));
      challengesWithOptions.push({
        ...challenge,
        challengeOptions: options
      });
    }

    return {
      ...lesson,
      challenges: challengesWithOptions
    };
  }

  async getUserProgress(userId: string): Promise<UserProgress | undefined> {
    const [progress] = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
    return progress;
  }

  async upsertUserProgress(progress: Partial<UserProgress> & { userId: string }): Promise<UserProgress> {
    const [saved] = await db.insert(userProgress).values(progress as any)
      .onConflictDoUpdate({
        target: userProgress.userId,
        set: { ...progress, updatedAt: new Date() }
      })
      .returning();
    return saved;
  }

  async updateUserHearts(userId: string, delta: number): Promise<UserProgress | undefined> {
    const current = await this.getUserProgress(userId);
    if (!current) return undefined;
    
    const newHearts = Math.max(0, Math.min(current.maxHearts, current.hearts + delta));
    const [updated] = await db.update(userProgress)
      .set({ hearts: newHearts, updatedAt: new Date() })
      .where(eq(userProgress.userId, userId))
      .returning();
    return updated;
  }

  async updateUserPoints(userId: string, points: number): Promise<UserProgress | undefined> {
    const [updated] = await db.update(userProgress)
      .set({ 
        points: sql`${userProgress.points} + ${points}`,
        dailyXpEarned: sql`${userProgress.dailyXpEarned} + ${points}`,
        updatedAt: new Date()
      })
      .where(eq(userProgress.userId, userId))
      .returning();
    return updated;
  }

  async updateStreak(userId: string): Promise<UserProgress | undefined> {
    const current = await this.getUserProgress(userId);
    if (!current) return undefined;
    
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const lastPractice = current.lastPracticeDate 
      ? new Date(current.lastPracticeDate.getFullYear(), current.lastPracticeDate.getMonth(), current.lastPracticeDate.getDate())
      : null;
    
    let newStreak = current.currentStreak;
    
    if (!lastPractice) {
      // First time practicing
      newStreak = 1;
    } else {
      const daysDiff = Math.floor((today.getTime() - lastPractice.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 0) {
        // Already practiced today, no change
      } else if (daysDiff === 1) {
        // Practiced yesterday, increment streak
        newStreak = current.currentStreak + 1;
      } else {
        // Missed days, reset streak
        newStreak = 1;
      }
    }
    
    const longestStreak = Math.max(current.longestStreak, newStreak);
    
    const [updated] = await db.update(userProgress)
      .set({ 
        currentStreak: newStreak,
        longestStreak,
        lastPracticeDate: now,
        dailyXpEarned: lastPractice && lastPractice.getTime() === today.getTime() 
          ? current.dailyXpEarned 
          : 0, // Reset daily XP if new day
        updatedAt: now
      })
      .where(eq(userProgress.userId, userId))
      .returning();
    return updated;
  }

  async getLessonProgress(userId: string, lessonId: number): Promise<LessonProgress | undefined> {
    const [progress] = await db.select().from(lessonProgress)
      .where(and(
        eq(lessonProgress.userId, userId),
        eq(lessonProgress.lessonId, lessonId)
      ));
    return progress;
  }

  async completeLessonProgress(userId: string, lessonId: number, score: number, xp: number): Promise<LessonProgress> {
    const existing = await this.getLessonProgress(userId, lessonId);
    
    if (existing) {
      const [updated] = await db.update(lessonProgress)
        .set({
          completed: true,
          completedAt: new Date(),
          timesCompleted: existing.timesCompleted + 1,
          bestScore: Math.max(existing.bestScore ?? 0, score),
          xpEarned: existing.xpEarned + xp
        })
        .where(eq(lessonProgress.id, existing.id))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(lessonProgress).values({
      userId,
      lessonId,
      completed: true,
      completedAt: new Date(),
      timesCompleted: 1,
      bestScore: score,
      xpEarned: xp
    }).returning();
    return created;
  }

  async updateChallengeProgress(userId: string, challengeId: number, correct: boolean): Promise<void> {
    const [existing] = await db.select().from(challengeProgress)
      .where(and(
        eq(challengeProgress.userId, userId),
        eq(challengeProgress.challengeId, challengeId)
      ));
    
    if (existing) {
      await db.update(challengeProgress)
        .set({
          completed: existing.completed || correct,
          correctCount: correct ? existing.correctCount + 1 : existing.correctCount,
          incorrectCount: correct ? existing.incorrectCount : existing.incorrectCount + 1,
          lastAttemptAt: new Date()
        })
        .where(eq(challengeProgress.id, existing.id));
    } else {
      await db.insert(challengeProgress).values({
        userId,
        challengeId,
        completed: correct,
        correctCount: correct ? 1 : 0,
        incorrectCount: correct ? 0 : 1,
        lastAttemptAt: new Date()
      });
    }
  }

  async createCourse(course: typeof courses.$inferInsert) {
    const [newCourse] = await db.insert(courses).values(course).returning();
    return newCourse;
  }

  async createUnit(unit: typeof units.$inferInsert) {
    const [newUnit] = await db.insert(units).values(unit).returning();
    return newUnit;
  }

  async createLesson(lesson: typeof lessons.$inferInsert) {
    const [newLesson] = await db.insert(lessons).values(lesson).returning();
    return newLesson;
  }

  async createChallenge(challenge: typeof challenges.$inferInsert) {
    const [newChallenge] = await db.insert(challenges).values(challenge).returning();
    return newChallenge;
  }

  async createChallengeOption(option: typeof challengeOptions.$inferInsert) {
    const [newOption] = await db.insert(challengeOptions).values(option).returning();
    return newOption;
  }
}

export const storage = new DatabaseStorage();
