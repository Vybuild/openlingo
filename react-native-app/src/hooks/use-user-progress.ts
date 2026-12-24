import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface ServerUserProgress {
  userId: string;
  activeCourseId: number | null;
  hearts: number;
  points: number;
  currentStreak: number;
  longestStreak: number;
  lastPracticeDate: string | null;
  dailyGoalXp: number;
  dailyXpEarned: number;
}

export interface UserProgress extends ServerUserProgress {
  dailyXp: number;
}

export function useUserProgress() {
  return useQuery({
    queryKey: ['userProgress'],
    queryFn: async () => {
      const progress = await api.get<ServerUserProgress>('/user-progress');
      return {
        ...progress,
        dailyXp: progress.dailyXpEarned ?? 0,
      } satisfies UserProgress;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
