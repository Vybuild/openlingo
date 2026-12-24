import type { Express, Response } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { z } from "zod";
import {
  getAuthenticatedFirstName,
  getAuthenticatedUserId,
  type AuthenticatedRequest,
} from "./auth/request-user";

function requireUserId(req: AuthenticatedRequest, res: Response): string | null {
  const userId = getAuthenticatedUserId(req);
  if (!userId) {
    res.status(401).json({ message: "Unauthorized" });
    return null;
  }
  return userId;
}

// XP reward constants
const LESSON_XP_REWARD = 10;
const PERFECT_LESSON_BONUS = 5;
const PRACTICE_XP_PER_CORRECT = 5;
const PRACTICE_HEART_RESTORE_THRESHOLD = 5; // Correct answers to restore 1 heart

// Heart regeneration interval (30 minutes in milliseconds)
const HEART_REGEN_INTERVAL = 30 * 60 * 1000;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Set up Replit Auth first
  await setupAuth(app);
  registerAuthRoutes(app);

  // === API ROUTES ===

  app.get(api.courses.list.path, async (req, res) => {
    const courses = await storage.getCourses();
    res.json(courses);
  });

  app.get(api.courses.get.path, async (req, res) => {
    const course = await storage.getCourse(Number(req.params.id));
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  });

  app.get(api.units.list.path, async (req, res) => {
    const userId = requireUserId(req as AuthenticatedRequest, res);
    if (!userId) return;

    const progress = await storage.getUserProgress(userId);
    const requestedCourseId = Number(req.query.courseId);
    // Mobile clients pass ?courseId=; the web app uses the user's active course.
    const courseId =
      Number.isInteger(requestedCourseId) && requestedCourseId > 0
        ? requestedCourseId
        : (progress?.activeCourseId ?? 1);

    const units = await storage.getUnits(courseId, userId);
    res.json(units);
  });

  app.get(api.lessons.get.path, async (req, res) => {
    const lesson = await storage.getLesson(Number(req.params.id));
    if (!lesson) return res.status(404).json({ message: "Lesson not found" });
    res.json(lesson);
  });

  // Challenge answer endpoint - handles hearts and progress
  app.post(api.challenges.answer.path, async (req, res) => {
    const userId = requireUserId(req as AuthenticatedRequest, res);
    if (!userId) return;
    const challengeId = Number(req.params.id);
    const { correct } = req.body;
    
    // Update challenge progress
    await storage.updateChallengeProgress(userId, challengeId, correct);
    
    // Deduct heart on wrong answer
    if (!correct) {
      const progress = await storage.getUserProgress(userId);
      if (progress && progress.hearts > 0) {
        await storage.updateUserHearts(userId, -1);
      }
    }
    
    const updatedProgress = await storage.getUserProgress(userId);
    res.json({ 
      correct,
      hearts: updatedProgress?.hearts ?? 0,
      message: correct ? "Correct!" : "Incorrect"
    });
  });

  app.post(api.lessons.complete.path, async (req, res) => {
    const userId = requireUserId(req as AuthenticatedRequest, res);
    if (!userId) return;
    const lessonId = Number(req.params.id);
    const { score = 100 } = req.body; // Score out of 100
    
    // Calculate XP reward
    let xpEarned = LESSON_XP_REWARD;
    if (score === 100) {
      xpEarned += PERFECT_LESSON_BONUS; // Bonus for perfect score
    }
    
    // Update lesson progress
    await storage.completeLessonProgress(userId, lessonId, score, xpEarned);
    
    // Update user points
    await storage.updateUserPoints(userId, xpEarned);
    
    // Update streak
    await storage.updateStreak(userId);
    
    const updatedProgress = await storage.getUserProgress(userId);
    
    res.json({ 
      message: "Lesson completed!",
      xpEarned,
      totalPoints: updatedProgress?.points ?? 0,
      currentStreak: updatedProgress?.currentStreak ?? 0,
      dailyXpEarned: updatedProgress?.dailyXpEarned ?? 0,
      dailyGoalXp: updatedProgress?.dailyGoalXp ?? 20
    });
  });

  // Refill hearts endpoint
  app.post(api.userProgress.refillHearts.path, async (req, res) => {
    const userId = requireUserId(req as AuthenticatedRequest, res);
    if (!userId) return;
    
    const progress = await storage.getUserProgress(userId);
    if (!progress) return res.status(404).json({ message: "Progress not found" });
    
    // Refill hearts to max
    const updated = await storage.updateUserHearts(userId, progress.maxHearts - progress.hearts);
    res.json(updated);
  });

  app.get(api.userProgress.get.path, async (req, res) => {
    const userId = requireUserId(req as AuthenticatedRequest, res);
    if (!userId) return;
    
    let progress = await storage.getUserProgress(userId);
    
    // If no progress, create initial progress
    if (!progress) {
      progress = await storage.upsertUserProgress({
        userId,
        userName: getAuthenticatedFirstName(req as AuthenticatedRequest) || "User",
        userImageSrc: "/mascot.svg",
        activeCourseId: 1,
        hearts: 5,
        maxHearts: 5,
        points: 0,
        currentStreak: 0,
        longestStreak: 0,
        dailyGoalXp: 20,
        dailyXpEarned: 0
      });
    }
    
    res.json(progress);
  });

  app.post(api.userProgress.upsert.path, async (req, res) => {
    const userId = requireUserId(req as AuthenticatedRequest, res);
    if (!userId) return;
    
    const input = { ...req.body, userId };
    const progress = await storage.upsertUserProgress(input);
    res.json(progress);
  });

  // === LEADERBOARD ROUTES ===
  app.get(api.leaderboard.get.path, async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const leaderboard = await storage.getLeaderboard(limit);
    res.json(leaderboard);
  });

  app.get(api.leaderboard.weekly.path, async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const leaderboard = await storage.getWeeklyLeaderboard(limit);
    res.json(leaderboard);
  });

  // === PRACTICE MODE ROUTES ===
  app.post(api.practice.generate.path, async (req, res) => {
    const userId = requireUserId(req as AuthenticatedRequest, res);
    if (!userId) return;
    const { type = 'random', unitId } = req.body;
    
    let challenges;
    
    switch (type) {
      case 'due':
        challenges = await storage.getDueChallenges(userId, 15);
        break;
      case 'weakest':
        challenges = await storage.getWeakestChallenges(userId, 10);
        break;
      case 'unit':
        if (!unitId) {
          return res.status(400).json({ message: "unitId required for unit practice" });
        }
        challenges = await storage.getUnitChallenges(unitId, 10);
        break;
      case 'random':
      default:
        const progress = await storage.getUserProgress(userId);
        const courseId = progress?.activeCourseId ?? 1;
        challenges = await storage.getRandomChallenges(courseId, 10);
    }
    
    if (challenges.length === 0) {
      return res.status(404).json({ message: "No challenges found for practice" });
    }
    
    res.json({ challenges });
  });

  app.get(api.practice.dueCount.path, async (req, res) => {
    const userId = requireUserId(req as AuthenticatedRequest, res);
    if (!userId) return;
    const count = await storage.getDueCount(userId);
    res.json({ count });
  });

  app.post(api.practice.complete.path, async (req, res) => {
    const userId = requireUserId(req as AuthenticatedRequest, res);
    if (!userId) return;
    const { correctCount, totalCount } = req.body;
    
    // Calculate XP earned
    const xpEarned = correctCount * PRACTICE_XP_PER_CORRECT;
    
    // Calculate hearts to restore
    const heartsRestored = Math.floor(correctCount / PRACTICE_HEART_RESTORE_THRESHOLD);
    
    // Update user progress
    if (xpEarned > 0) {
      await storage.updateUserPoints(userId, xpEarned);
    }
    
    if (heartsRestored > 0) {
      await storage.updateUserHearts(userId, heartsRestored);
    }
    
    // Update streak
    await storage.updateStreak(userId);
    
    res.json({ xpEarned, heartsRestored });
  });

  // === ACHIEVEMENTS ROUTE ===
  app.get(api.achievements.list.path, async (req, res) => {
    const userId = requireUserId(req as AuthenticatedRequest, res);
    if (!userId) return;
    
    const achievements = await storage.getUserAchievements(userId);
    res.json(achievements);
  });

  // === STATS ROUTE ===
  app.get(api.stats.get.path, async (req, res) => {
    const userId = requireUserId(req as AuthenticatedRequest, res);
    if (!userId) return;
    
    const stats = await storage.getUserStats(userId);
    res.json(stats);
  });

  // === SEED DATA ===
  // Auto-seed on startup if database is empty
  const { seedDatabase } = await import("./seed");
  await seedDatabase();

  // Indic script courses (idempotent)
  const { seedKannadaCourse } = await import("./seed-kannada");
  await seedKannadaCourse();
  const { seedTeluguCourse } = await import("./seed-telugu");
  await seedTeluguCourse();

  return httpServer;
}
