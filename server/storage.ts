import { db } from "./db";
import { 
  courses, units, lessons, challenges, challengeOptions, userProgress, challengeProgress, lessonProgress,
  type Course, type Unit, type Lesson, type Challenge, type ChallengeOption, type UserProgress, type LessonProgress
} from "@shared/schema";
import { eq, and, asc, desc, sql, gte, lte, inArray } from "drizzle-orm";

// SM-2 spaced-repetition scheduler. Returns the next interval/ease and the
// absolute dueAt. Kept module-level so it's unit-testable and reused by any
// challenge type. On a miss the card resets to a short relearn step; on a hit
// the interval grows by the (adjusted) ease factor.
const DAY_MS = 24 * 60 * 60 * 1000;
export function computeSm2(
  prev: { ease: number; reps: number; lapses: number },
  correct: boolean
): { ease: number; reps: number; lapses: number; intervalDays: number; dueAt: Date } {
  let { ease, reps, lapses } = prev;
  let intervalDays: number;
  if (!correct) {
    ease = Math.max(1.3, ease - 0.2);
    lapses += 1;
    reps = 0;
    intervalDays = 0; // due again within the same session / next day
  } else {
    reps += 1;
    ease = Math.min(3.0, ease + 0.1);
    if (reps === 1) intervalDays = 1;
    else if (reps === 2) intervalDays = 3;
    else intervalDays = Math.round(prevInterval(reps) * ease);
    intervalDays = Math.min(intervalDays, 180);
  }
  return { ease, reps, lapses, intervalDays, dueAt: new Date(Date.now() + intervalDays * DAY_MS) };
}
// Approximate the prior interval from rep count (we don't persist it separately
// beyond intervalDays; this keeps growth roughly geometric: 1,3,~7,~17,…).
function prevInterval(reps: number): number {
  let i = 3;
  for (let r = 3; r < reps; r++) i = Math.round(i * 2.3);
  return i;
}

// Leaderboard entry type
export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  userImageSrc: string;
  points: number;
  currentStreak: number;
  weeklyXp?: number;
}

// User stats type
export interface UserStats {
  totalXp: number;
  lessonsCompleted: number;
  perfectLessons: number;
  currentStreak: number;
  longestStreak: number;
  totalPracticeTime: number;
  accuracyRate: number;
  languagesLearning: number;
}

// Achievement type
export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconSrc: string;
  unlockedAt: Date | null;
  progress: number;
  target: number;
}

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
  getDueChallenges(userId: string, limit?: number): Promise<(Challenge & { challengeOptions: ChallengeOption[] })[]>;
  getDueCount(userId: string): Promise<number>;

  // Leaderboard
  getLeaderboard(limit?: number): Promise<LeaderboardEntry[]>;
  getWeeklyLeaderboard(limit?: number): Promise<LeaderboardEntry[]>;
  
  // Practice Mode
  getWeakestChallenges(userId: string, limit?: number): Promise<(Challenge & { challengeOptions: ChallengeOption[] })[]>;
  getRandomChallenges(courseId: number, limit?: number): Promise<(Challenge & { challengeOptions: ChallengeOption[] })[]>;
  getUnitChallenges(unitId: number, limit?: number): Promise<(Challenge & { challengeOptions: ChallengeOption[] })[]>;
  
  // Stats & Achievements
  getUserStats(userId: string): Promise<UserStats>;
  getUserAchievements(userId: string): Promise<Achievement[]>;
  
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

    const prevEase = existing?.easeFactor ?? 2.5;
    const prevReps = existing?.reps ?? 0;
    const prevLapses = existing?.lapses ?? 0;
    const sched = computeSm2({ ease: prevEase, reps: prevReps, lapses: prevLapses }, correct);

    if (existing) {
      await db.update(challengeProgress)
        .set({
          completed: existing.completed || correct,
          correctCount: correct ? existing.correctCount + 1 : existing.correctCount,
          incorrectCount: correct ? existing.incorrectCount : existing.incorrectCount + 1,
          lastAttemptAt: new Date(),
          easeFactor: sched.ease,
          intervalDays: sched.intervalDays,
          reps: sched.reps,
          lapses: sched.lapses,
          dueAt: sched.dueAt,
        })
        .where(eq(challengeProgress.id, existing.id));
    } else {
      await db.insert(challengeProgress).values({
        userId,
        challengeId,
        completed: correct,
        correctCount: correct ? 1 : 0,
        incorrectCount: correct ? 0 : 1,
        lastAttemptAt: new Date(),
        easeFactor: sched.ease,
        intervalDays: sched.intervalDays,
        reps: sched.reps,
        lapses: sched.lapses,
        dueAt: sched.dueAt,
      });
    }
  }

  // Challenges whose next review is due (dueAt in the past), soonest first.
  async getDueChallenges(userId: string, limit = 15): Promise<(Challenge & { challengeOptions: ChallengeOption[] })[]> {
    const dueRows = await db.select({ challengeId: challengeProgress.challengeId })
      .from(challengeProgress)
      .where(and(
        eq(challengeProgress.userId, userId),
        lte(challengeProgress.dueAt, new Date())
      ))
      .orderBy(asc(challengeProgress.dueAt))
      .limit(limit);

    const ids = dueRows.map((r) => r.challengeId);
    if (ids.length === 0) return [];

    const rows = await db.select().from(challenges)
      .where(inArray(challenges.id, ids));
    const withOptions = await Promise.all(rows.map(async (challenge) => {
      const options = await db.select().from(challengeOptions)
        .where(eq(challengeOptions.challengeId, challenge.id));
      return { ...challenge, challengeOptions: options };
    }));
    // Preserve due order.
    withOptions.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    return withOptions;
  }

  async getDueCount(userId: string): Promise<number> {
    const [row] = await db.select({ count: sql<number>`COUNT(*)` })
      .from(challengeProgress)
      .where(and(
        eq(challengeProgress.userId, userId),
        lte(challengeProgress.dueAt, new Date())
      ));
    return Number(row?.count ?? 0);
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

  // === LEADERBOARD ===
  async getLeaderboard(limit = 50): Promise<LeaderboardEntry[]> {
    const results = await db.select({
      userId: userProgress.userId,
      userName: userProgress.userName,
      userImageSrc: userProgress.userImageSrc,
      points: userProgress.points,
      currentStreak: userProgress.currentStreak,
    })
      .from(userProgress)
      .orderBy(desc(userProgress.points))
      .limit(limit);
    
    return results.map((r, i) => ({
      ...r,
      rank: i + 1,
    }));
  }

  async getWeeklyLeaderboard(limit = 50): Promise<LeaderboardEntry[]> {
    // Get users ordered by daily XP earned (as proxy for weekly activity)
    const results = await db.select({
      userId: userProgress.userId,
      userName: userProgress.userName,
      userImageSrc: userProgress.userImageSrc,
      points: userProgress.points,
      currentStreak: userProgress.currentStreak,
      weeklyXp: userProgress.dailyXpEarned, // For now use daily, could add weekly column
    })
      .from(userProgress)
      .orderBy(desc(userProgress.dailyXpEarned))
      .limit(limit);
    
    return results.map((r, i) => ({
      ...r,
      rank: i + 1,
    }));
  }

  // === PRACTICE MODE ===
  async getWeakestChallenges(userId: string, limit = 10): Promise<(Challenge & { challengeOptions: ChallengeOption[] })[]> {
    // Find challenges where user has highest incorrectCount relative to correctCount
    const weakChallengeProgress = await db.select({
      challengeId: challengeProgress.challengeId,
    })
      .from(challengeProgress)
      .where(eq(challengeProgress.userId, userId))
      .orderBy(desc(sql`${challengeProgress.incorrectCount} - ${challengeProgress.correctCount}`))
      .limit(limit);
    
    const challengeIds = weakChallengeProgress.map(cp => cp.challengeId);
    
    if (challengeIds.length === 0) {
      // No progress yet, return random challenges
      return this.getRandomChallenges(1, limit);
    }
    
    const result: (Challenge & { challengeOptions: ChallengeOption[] })[] = [];
    for (const id of challengeIds) {
      const [challenge] = await db.select().from(challenges).where(eq(challenges.id, id));
      if (challenge) {
        const options = await db.select().from(challengeOptions).where(eq(challengeOptions.challengeId, id));
        result.push({ ...challenge, challengeOptions: options });
      }
    }
    return result;
  }

  async getRandomChallenges(courseId: number, limit = 10): Promise<(Challenge & { challengeOptions: ChallengeOption[] })[]> {
    // Get all lessons from the course
    const courseUnits = await db.select().from(units).where(eq(units.courseId, courseId));
    const unitIds = courseUnits.map(u => u.id);
    
    if (unitIds.length === 0) return [];
    
    // Get random challenges from these units
    const allChallenges = await db.select()
      .from(challenges)
      .innerJoin(lessons, eq(challenges.lessonId, lessons.id))
      .where(sql`${lessons.unitId} IN (${sql.join(unitIds.map(id => sql`${id}`), sql`, `)})`)
      .orderBy(sql`RANDOM()`)
      .limit(limit);
    
    const result: (Challenge & { challengeOptions: ChallengeOption[] })[] = [];
    for (const { challenges: challenge } of allChallenges) {
      const options = await db.select().from(challengeOptions).where(eq(challengeOptions.challengeId, challenge.id));
      result.push({ ...challenge, challengeOptions: options });
    }
    return result;
  }

  async getUnitChallenges(unitId: number, limit = 10): Promise<(Challenge & { challengeOptions: ChallengeOption[] })[]> {
    const unitLessons = await db.select().from(lessons).where(eq(lessons.unitId, unitId));
    const lessonIds = unitLessons.map(l => l.id);
    
    if (lessonIds.length === 0) return [];
    
    const allChallenges = await db.select()
      .from(challenges)
      .where(sql`${challenges.lessonId} IN (${sql.join(lessonIds.map(id => sql`${id}`), sql`, `)})`)
      .orderBy(sql`RANDOM()`)
      .limit(limit);
    
    const result: (Challenge & { challengeOptions: ChallengeOption[] })[] = [];
    for (const challenge of allChallenges) {
      const options = await db.select().from(challengeOptions).where(eq(challengeOptions.challengeId, challenge.id));
      result.push({ ...challenge, challengeOptions: options });
    }
    return result;
  }

  // === USER STATS ===
  async getUserStats(userId: string): Promise<UserStats> {
    const progress = await this.getUserProgress(userId);
    
    // Count completed lessons
    const completedLessons = await db.select({ count: sql<number>`count(*)` })
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.completed, true)));
    
    // Count perfect lessons (score = 100)
    const perfectLessons = await db.select({ count: sql<number>`count(*)` })
      .from(lessonProgress)
      .where(and(
        eq(lessonProgress.userId, userId), 
        eq(lessonProgress.completed, true),
        eq(lessonProgress.bestScore, 100)
      ));
    
    // Calculate accuracy rate from challenge progress
    const challengeStats = await db.select({
      totalCorrect: sql<number>`COALESCE(SUM(${challengeProgress.correctCount}), 0)`,
      totalIncorrect: sql<number>`COALESCE(SUM(${challengeProgress.incorrectCount}), 0)`,
    })
      .from(challengeProgress)
      .where(eq(challengeProgress.userId, userId));
    
    const totalCorrect = Number(challengeStats[0]?.totalCorrect ?? 0);
    const totalIncorrect = Number(challengeStats[0]?.totalIncorrect ?? 0);
    const totalAttempts = totalCorrect + totalIncorrect;
    const accuracyRate = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
    
    // Count unique courses with progress
    const activeCourses = progress?.activeCourseId ? 1 : 0;
    
    return {
      totalXp: progress?.points ?? 0,
      lessonsCompleted: Number(completedLessons[0]?.count ?? 0),
      perfectLessons: Number(perfectLessons[0]?.count ?? 0),
      currentStreak: progress?.currentStreak ?? 0,
      longestStreak: progress?.longestStreak ?? 0,
      totalPracticeTime: 0, // Would need session tracking to calculate
      accuracyRate,
      languagesLearning: activeCourses,
    };
  }

  // === ACHIEVEMENTS ===
  async getUserAchievements(userId: string): Promise<Achievement[]> {
    const stats = await this.getUserStats(userId);
    const progress = await this.getUserProgress(userId);
    
    // Define achievement criteria
    const achievements: Achievement[] = [
      {
        id: "first_lesson",
        title: "First Steps",
        description: "Complete your first lesson",
        iconSrc: "/achievements/first-lesson.svg",
        unlockedAt: stats.lessonsCompleted >= 1 ? new Date() : null,
        progress: Math.min(stats.lessonsCompleted, 1),
        target: 1,
      },
      {
        id: "streak_7",
        title: "Week Warrior",
        description: "Maintain a 7-day streak",
        iconSrc: "/achievements/streak-7.svg",
        unlockedAt: (progress?.longestStreak ?? 0) >= 7 ? new Date() : null,
        progress: Math.min(progress?.currentStreak ?? 0, 7),
        target: 7,
      },
      {
        id: "streak_30",
        title: "Month Master",
        description: "Maintain a 30-day streak",
        iconSrc: "/achievements/streak-30.svg",
        unlockedAt: (progress?.longestStreak ?? 0) >= 30 ? new Date() : null,
        progress: Math.min(progress?.currentStreak ?? 0, 30),
        target: 30,
      },
      {
        id: "perfect_10",
        title: "Perfectionist",
        description: "Complete 10 lessons with 100% accuracy",
        iconSrc: "/achievements/perfect-10.svg",
        unlockedAt: stats.perfectLessons >= 10 ? new Date() : null,
        progress: Math.min(stats.perfectLessons, 10),
        target: 10,
      },
      {
        id: "xp_1000",
        title: "XP Hunter",
        description: "Earn 1,000 total XP",
        iconSrc: "/achievements/xp-1000.svg",
        unlockedAt: stats.totalXp >= 1000 ? new Date() : null,
        progress: Math.min(stats.totalXp, 1000),
        target: 1000,
      },
      {
        id: "xp_10000",
        title: "XP Legend",
        description: "Earn 10,000 total XP",
        iconSrc: "/achievements/xp-10000.svg",
        unlockedAt: stats.totalXp >= 10000 ? new Date() : null,
        progress: Math.min(stats.totalXp, 10000),
        target: 10000,
      },
      {
        id: "lessons_25",
        title: "Quarter Century",
        description: "Complete 25 lessons",
        iconSrc: "/achievements/lessons-25.svg",
        unlockedAt: stats.lessonsCompleted >= 25 ? new Date() : null,
        progress: Math.min(stats.lessonsCompleted, 25),
        target: 25,
      },
      {
        id: "accuracy_90",
        title: "Sharp Mind",
        description: "Achieve 90% overall accuracy",
        iconSrc: "/achievements/accuracy-90.svg",
        unlockedAt: stats.accuracyRate >= 90 ? new Date() : null,
        progress: stats.accuracyRate,
        target: 90,
      },
    ];
    
    return achievements;
  }
}

export const storage = new DatabaseStorage();
