import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export interface Challenge {
  id: number;
  lessonId: number;
  type: string;
  question: string;
  order: number;
  challengeOptions: {
    id: number;
    challengeId: number;
    text: string;
    correct: boolean;
    imageSrc?: string;
    audioSrc?: string;
  }[];
}

export interface PracticeSession {
  challenges: Challenge[];
}

export type PracticeType = "weakest" | "random" | "unit";

export function usePracticeGenerate() {
  const queryClient = useQueryClient();

  return useMutation<
    PracticeSession,
    Error,
    { type?: PracticeType; unitId?: number }
  >({
    mutationFn: async ({ type = "random", unitId }) => {
      const res = await fetch(api.practice.generate.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ type, unitId }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to generate practice");
      }
      return res.json();
    },
  });
}

export function usePracticeComplete() {
  const queryClient = useQueryClient();

  return useMutation<
    { xpEarned: number; heartsRestored: number },
    Error,
    { correctCount: number; totalCount: number }
  >({
    mutationFn: async ({ correctCount, totalCount }) => {
      const res = await fetch(api.practice.complete.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ correctCount, totalCount }),
      });
      if (!res.ok) throw new Error("Failed to complete practice");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-progress"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
