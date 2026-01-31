import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface LeaderboardEntry {
  id: string;
  displayName: string;
  totalXp: number;
  currentStreak: number;
}

export function useLeaderboard(limit: number = 50) {
  return useQuery({
    queryKey: ['leaderboard', limit],
    queryFn: async () => {
      return api.get<LeaderboardEntry[]>(`/leaderboard?limit=${limit}`);
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}
