import { useInfiniteQuery } from "@tanstack/react-query";
import { listSystems } from "~/services/system.service";

export function useSystems(ecosystemSlug: string, search: string) {
  return useInfiniteQuery({
    queryKey: ["systems", ecosystemSlug, search],
    queryFn: ({ pageParam }) =>
      listSystems({ ecosystemSlug, page: pageParam as number, search }),
    initialPageParam: 1,
    enabled: Boolean(ecosystemSlug),
    getNextPageParam: (lastPage, pages) => (lastPage.next ? pages.length + 1 : undefined)
  });
}
