import { useInfiniteQuery } from "@tanstack/react-query";
import { listApplications } from "~/services/application.service";

export function useApplications(systemSlug: string, search: string) {
  return useInfiniteQuery({
    queryKey: ["applications", systemSlug, search],
    queryFn: ({ pageParam }) =>
      listApplications({ systemSlug, page: pageParam as number, search }),
    initialPageParam: 1,
    enabled: Boolean(systemSlug),
    getNextPageParam: (lastPage, pages) => (lastPage.next ? pages.length + 1 : undefined)
  });
}
