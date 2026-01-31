import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { z } from "zod";

// XP reward constants
const LESSON_XP_REWARD = 10;
const PERFECT_LESSON_BONUS = 5;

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
    if (!req.isAuthenticated()) return res.status(401).send();
    // @ts-ignore
    const userId = req.user.claims.sub;
    
    // Get user's active course instead of hardcoded value
    const progress = await storage.getUserProgress(userId);
    const courseId = progress?.activeCourseId ?? 1; // Default to 1 only if no progress
    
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
    if (!req.isAuthenticated()) return res.status(401).send();
    // @ts-ignore
    const userId = req.user.claims.sub;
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
    if (!req.isAuthenticated()) return res.status(401).send();
    // @ts-ignore
    const userId = req.user.claims.sub;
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
    if (!req.isAuthenticated()) return res.status(401).send();
    // @ts-ignore
    const userId = req.user.claims.sub;
    
    const progress = await storage.getUserProgress(userId);
    if (!progress) return res.status(404).json({ message: "Progress not found" });
    
    // Refill hearts to max
    const updated = await storage.updateUserHearts(userId, progress.maxHearts - progress.hearts);
    res.json(updated);
  });

  app.get(api.userProgress.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    // @ts-ignore
    const userId = req.user.claims.sub;
    
    let progress = await storage.getUserProgress(userId);
    
    // If no progress, create initial progress
    if (!progress) {
      progress = await storage.upsertUserProgress({
        userId,
        // @ts-ignore
        userName: req.user.claims.first_name || "User",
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
    if (!req.isAuthenticated()) return res.status(401).send();
    // @ts-ignore
    const userId = req.user.claims.sub;
    
    const input = { ...req.body, userId };
    const progress = await storage.upsertUserProgress(input);
    res.json(progress);
  });

  // === SEED DATA ===
  // Auto-seed on startup if database is empty
  const { seedDatabase } = await import("./seed");
  await seedDatabase();

  return httpServer;
}
