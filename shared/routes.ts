import { z } from 'zod';
import { 
  insertCourseSchema, 
  insertUnitSchema, 
  insertLessonSchema, 
  insertChallengeSchema, 
  insertChallengeOptionSchema,
  insertUserProgressSchema,
  courses, units, lessons, challenges, challengeOptions, userProgress
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const API_VERSION = 'v1';
export const API_BASE = `/api/${API_VERSION}`;

export const api = {
  courses: {
    list: {
      method: 'GET' as const,
      path: `${API_BASE}/courses`,
      responses: {
        200: z.array(z.custom<typeof courses.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: `${API_BASE}/courses/:id`,
      responses: {
        200: z.custom<typeof courses.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  userProgress: {
    get: {
      method: 'GET' as const,
      path: `${API_BASE}/user-progress`,
      responses: {
        200: z.custom<typeof userProgress.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    upsert: {
      method: 'POST' as const,
      path: `${API_BASE}/user-progress`,
      input: insertUserProgressSchema.partial().extend({
        activeCourseId: z.number().optional(),
        dailyGoalXp: z.number().optional(),
      }),
      responses: {
        200: z.custom<typeof userProgress.$inferSelect>(),
      },
    },
    refillHearts: {
      method: 'POST' as const,
      path: `${API_BASE}/user-progress/refill-hearts`,
      responses: {
        200: z.custom<typeof userProgress.$inferSelect>(),
      },
    },
  },
  units: {
    list: {
      method: 'GET' as const,
      path: `${API_BASE}/units`,
      responses: {
        200: z.array(z.custom<typeof units.$inferSelect & { 
          lessons: (typeof lessons.$inferSelect & { completed: boolean; percentage: number })[] 
        }>()),
      },
    },
  },
  challenges: {
    answer: {
      method: 'POST' as const,
      path: `${API_BASE}/challenges/:id/answer`,
      input: z.object({
        correct: z.boolean(),
      }),
      responses: {
        200: z.object({
          correct: z.boolean(),
          hearts: z.number(),
          message: z.string(),
        }),
      },
    },
  },
  lessons: {
    get: {
      method: 'GET' as const,
      path: `${API_BASE}/lessons/:id`,
      responses: {
        200: z.custom<typeof lessons.$inferSelect & {
          challenges: (typeof challenges.$inferSelect & {
            challengeOptions: typeof challengeOptions.$inferSelect[]
          })[]
        }>(),
        404: errorSchemas.notFound,
      },
    },
    complete: {
      method: 'POST' as const,
      path: `${API_BASE}/lessons/:id/complete`,
      input: z.object({
        score: z.number().min(0).max(100).optional(),
      }),
      responses: {
        200: z.object({ 
          message: z.string(), 
          xpEarned: z.number(),
          totalPoints: z.number(),
          currentStreak: z.number(),
          dailyXpEarned: z.number(),
          dailyGoalXp: z.number(),
        }),
      },
    },
  },
};
