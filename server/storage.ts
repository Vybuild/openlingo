import { db } from "./db";
import { 
  courses, units, lessons, challenges, challengeOptions, userProgress, challengeProgress,
  type Course, type Unit, type Lesson, type Challenge, type ChallengeOption, type UserProgress
} from "@shared/schema";
import { eq, and, asc } from "drizzle-orm";

export interface IStorage {
  // Courses
  getCourses(): Promise<Course[]>;
  getCourse(id: number): Promise<Course | undefined>;
  
  // Units & Lessons
  getUnits(courseId: number): Promise<(Unit & { lessons: (Lesson & { completed: boolean })[] })[]>;
  getLesson(id: number): Promise<(Lesson & { 
    challenges: (Challenge & { challengeOptions: ChallengeOption[] })[] 
  }) | undefined>;
  
  // Progress
  getUserProgress(userId: string): Promise<UserProgress | undefined>;
  upsertUserProgress(progress: UserProgress): Promise<UserProgress>;
  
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

  async getUnits(courseId: number): Promise<(Unit & { lessons: (Lesson & { completed: boolean })[] })[]> {
    // Ideally we join with user progress to check completion, 
    // for MVP we'll just return all lessons as uncompleted or fetch simply.
    // Let's keep it simple: fetch units, then lessons.
    const courseUnits = await db.select().from(units).where(eq(units.courseId, courseId)).orderBy(units.order);
    
    const result = [];
    for (const unit of courseUnits) {
      const unitLessons = await db.select().from(lessons).where(eq(lessons.unitId, unit.id)).orderBy(lessons.order);
      result.push({
        ...unit,
        lessons: unitLessons.map(l => ({ ...l, completed: false })) // TODO: Implement real completion check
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

  async upsertUserProgress(progress: UserProgress): Promise<UserProgress> {
    const [saved] = await db.insert(userProgress).values(progress)
      .onConflictDoUpdate({
        target: userProgress.userId,
        set: progress
      })
      .returning();
    return saved;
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
