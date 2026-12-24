import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface ServerLesson {
  id: number;
  title: string;
  order: number;
  completed: boolean;
  percentage: number;
}

interface ServerUnit {
  id: number;
  title: string;
  description: string;
  order: number;
  courseId: number;
  lessons: ServerLesson[];
}

export interface Lesson extends ServerLesson {
  unlocked: boolean;
}

export interface Unit extends Omit<ServerUnit, 'lessons'> {
  lessons: Lesson[];
}

function withUnlockState(units: ServerUnit[]): Unit[] {
  let previousCompleted = true;
  return units.map((unit) => ({
    ...unit,
    lessons: unit.lessons.map((lesson) => {
      const unlocked = previousCompleted;
      previousCompleted = lesson.completed;
      return { ...lesson, unlocked };
    }),
  }));
}

export function useUnits(courseId: number | null | undefined) {
  return useQuery({
    queryKey: ['units', courseId],
    queryFn: async () => {
      if (!courseId) return [];
      const units = await api.get<ServerUnit[]>(`/units?courseId=${courseId}`);
      return withUnlockState(units);
    },
    enabled: !!courseId,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}
