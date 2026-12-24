import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export interface UserStats {
  totalXp: number;
  lessonsCompleted: number;
  perfectLessons: number;
  currentStreak: number;
  longestStreak: number;
  totalPracticeTime: number;
  accuracyRate: number;
  languagesLearning: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconSrc: string;
  unlockedAt: Date | null;
  progress: number;
  target: number;
}

export function useStats() {
  return useQuery<UserStats>({
    queryKey: ["stats"],
    queryFn: async () => {
      const res = await fetch(api.stats.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
  });
}

export function useAchievements() {
  return useQuery<Achievement[]>({
    queryKey: ["achievements"],
    queryFn: async () => {
      const res = await fetch(api.achievements.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch achievements");
      return res.json();
    },
  });
}
