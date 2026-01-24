import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type UserProgress } from "@shared/routes";

export function useUserProgress() {
  return useQuery({
    queryKey: [api.userProgress.get.path],
    queryFn: async () => {
      const res = await fetch(api.userProgress.get.path, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch user progress");
      return api.userProgress.get.responses[200].parse(await res.json());
    },
  });
}

export function useUpsertUserProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.userProgress.upsert.path, {
        method: api.userProgress.upsert.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update progress");
      return api.userProgress.upsert.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.userProgress.get.path] }),
  });
}
