import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface Lesson {
  id: number;
  title: string;
  order: number;
  unlocked: boolean;
  completed: boolean;
}

interface Unit {
  id: number;
  title: string;
  description: string;
  order: number;
  courseId: number;
  lessons: Lesson[];
}

export function useUnits(courseId: number | null | undefined) {
  return useQuery({
    queryKey: ['units', courseId],
    queryFn: async () => {
      if (!courseId) return [];
      return api.get<Unit[]>(`/units?courseId=${courseId}`);
    },
    enabled: !!courseId,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}
