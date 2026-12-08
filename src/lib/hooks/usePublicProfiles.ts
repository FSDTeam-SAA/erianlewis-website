import { useQuery } from "@tanstack/react-query";
import { fetchPublicProfiles } from "@/lib/publicProfiles";

/** Every agency and agent, for the "Agency or agent" filter, chips and saved-search summaries. */
export function usePublicProfiles() {
  return useQuery({
    queryKey: ["public-profiles"],
    queryFn: () => fetchPublicProfiles(),
    staleTime: 5 * 60 * 1000,
  });
}
