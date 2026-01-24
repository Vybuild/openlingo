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

export const api = {
  courses: {
    list: {
      method: 'GET' as const,
      path: '/api/courses',
      responses: {
        200: z.array(z.custom<typeof courses.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/courses/:id',
      responses: {
        200: z.custom<typeof courses.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  userProgress: {
    get: {
      method: 'GET' as const,
      path: '/api/user-progress',
      responses: {
        200: z.custom<typeof userProgress.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    upsert: {
      method: 'POST' as const,
      path: '/api/user-progress',
      input: insertUserProgressSchema,
      responses: {
        200: z.custom<typeof userProgress.$inferSelect>(),
      },
    },
  },
  units: {
    list: {
      method: 'GET' as const,
      path: '/api/units',
      responses: {
        200: z.array(z.custom<typeof units.$inferSelect & { lessons: (typeof lessons.$inferSelect & { completed: boolean })[] }>()),
      },
    },
  },
  lessons: {
    get: {
      method: 'GET' as const,
      path: '/api/lessons/:id',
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
      path: '/api/lessons/:id/complete', // Actually handling challenge progress in bulk or just marking lesson as done? Duolingo does per challenge.
      // Keeping it simple: user finishes lesson, points added.
      responses: {
        200: z.object({ message: z.string(), points: z.number() }),
      },
    },
  },
};
