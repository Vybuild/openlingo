import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useUnits() {
  return useQuery({
    queryKey: [api.units.list.path],
    queryFn: async () => {
      const res = await fetch(api.units.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch units");
      return api.units.list.responses[200].parse(await res.json());
    },
  });
}
