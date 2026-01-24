import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useLesson(id: number) {
  return useQuery({
    queryKey: [api.lessons.get.path, id],
    queryFn: async () => {
      const res = await fetch(api.lessons.get.path.replace(':id', id.toString()), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch lesson");
      return api.lessons.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCompleteLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(api.lessons.complete.path.replace(':id', id.toString()), {
        method: api.lessons.complete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to complete lesson");
      return api.lessons.complete.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.units.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.userProgress.get.path] });
    },
  });
}
