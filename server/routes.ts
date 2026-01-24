import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { z } from "zod";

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
    // For MVP, just getting units for the first course or active course
    // In a real app, userId comes from session
    const units = await storage.getUnits(1); // Hardcoded course ID 1 for MVP
    res.json(units);
  });

  app.get(api.lessons.get.path, async (req, res) => {
    const lesson = await storage.getLesson(Number(req.params.id));
    if (!lesson) return res.status(404).json({ message: "Lesson not found" });
    res.json(lesson);
  });

  app.post(api.lessons.complete.path, async (req, res) => {
    // Update user points
    // Mock response for now
    res.json({ message: "Lesson completed", points: 10 });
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
        points: 0,
      });
    }
    
    res.json(progress);
  });

  app.post(api.userProgress.upsert.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    
    const input = api.userProgress.upsert.input.parse(req.body);
    const progress = await storage.upsertUserProgress(input);
    res.json(progress);
  });

  // === SEED DATA ===
  // Simple check to seed if empty
  const existingCourses = await storage.getCourses();
  if (existingCourses.length === 0) {
    console.log("Seeding database...");
    const course = await storage.createCourse({
      title: "Spanish",
      imageSrc: "/es.svg",
    });

    const unit = await storage.createUnit({
      courseId: course.id,
      title: "Unit 1",
      description: "Learn the basics of Spanish",
      order: 1,
    });

    const lesson = await storage.createLesson({
      unitId: unit.id,
      title: "Nouns",
      order: 1,
    });

    const challenge1 = await storage.createChallenge({
      lessonId: lesson.id,
      type: "SELECT",
      question: "Which one of these is 'the man'?",
      order: 1,
    });

    await storage.createChallengeOption({ challengeId: challenge1.id, text: "el hombre", correct: true, imageSrc: "/man.svg", audioSrc: "/es_man.mp3" });
    await storage.createChallengeOption({ challengeId: challenge1.id, text: "la mujer", correct: false, imageSrc: "/woman.svg", audioSrc: "/es_woman.mp3" });
    await storage.createChallengeOption({ challengeId: challenge1.id, text: "el niño", correct: false, imageSrc: "/boy.svg", audioSrc: "/es_boy.mp3" });

    const challenge2 = await storage.createChallenge({
      lessonId: lesson.id,
      type: "ASSIST",
      question: "The man",
      order: 2,
    });
    
    await storage.createChallengeOption({ challengeId: challenge2.id, text: "el", correct: true, audioSrc: "/es_el.mp3" });
    await storage.createChallengeOption({ challengeId: challenge2.id, text: "hombre", correct: true, audioSrc: "/es_hombre.mp3" });
    await storage.createChallengeOption({ challengeId: challenge2.id, text: "la", correct: false, audioSrc: "/es_la.mp3" });
    await storage.createChallengeOption({ challengeId: challenge2.id, text: "mujer", correct: false, audioSrc: "/es_mujer.mp3" });
    
    console.log("Database seeded!");
  }

  return httpServer;
}
