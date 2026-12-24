import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface ServerLeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  userImageSrc: string;
  points: number;
  currentStreak: number;
}

export interface LeaderboardEntry {
  id: string;
  displayName: string;
  totalXp: number;
  currentStreak: number;
}

export function useLeaderboard(limit: number = 50) {
  return useQuery({
    queryKey: ['leaderboard', limit],
    queryFn: async () => {
      const rows = await api.get<ServerLeaderboardEntry[]>(`/leaderboard?limit=${limit}`);
      return rows.map((row) => ({
        id: row.userId,
        displayName: row.userName,
        totalXp: row.points,
        currentStreak: row.currentStreak,
      })) satisfies LeaderboardEntry[];
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}
