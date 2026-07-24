import { useInfiniteQuery } from "@tanstack/react-query";
import { listEcosystems } from "~/services/ecosystem.service";

export function useEcosystems(search: string) {
  return useInfiniteQuery({
    queryKey: ["ecosystems", search],
    queryFn: ({ pageParam }) =>
      listEcosystems({ page: pageParam as number, search }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => {
      if (!lastPage.next) {
        return undefined;
      }

      return pages.length + 1;
    }
  });
}
