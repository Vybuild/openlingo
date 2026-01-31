import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  userImageSrc: string;
  points: number;
  currentStreak: number;
  weeklyXp?: number;
}

export function useLeaderboard(limit = 50) {
  return useQuery<LeaderboardEntry[]>({
    queryKey: ["leaderboard", limit],
    queryFn: async () => {
      const res = await fetch(`${api.leaderboard.get.path}?limit=${limit}`);
      if (!res.ok) throw new Error("Failed to fetch leaderboard");
      return res.json();
    },
  });
}

export function useWeeklyLeaderboard(limit = 50) {
  return useQuery<LeaderboardEntry[]>({
    queryKey: ["leaderboard-weekly", limit],
    queryFn: async () => {
      const res = await fetch(`${api.leaderboard.weekly.path}?limit=${limit}`);
      if (!res.ok) throw new Error("Failed to fetch weekly leaderboard");
      return res.json();
    },
  });
}
