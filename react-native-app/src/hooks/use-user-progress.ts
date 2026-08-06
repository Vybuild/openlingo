import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface UserProgress {
  userId: string;
  activeCourseId: number | null;
  hearts: number;
  points: number;
  currentStreak: number;
  longestStreak: number;
  lastPracticeDate: string | null;
  dailyGoalXp: number;
  dailyXp: number;
}

export function useUserProgress() {
  return useQuery({
    queryKey: ['userProgress'],
    queryFn: async () => {
      return api.get<UserProgress>('/user-progress');
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
