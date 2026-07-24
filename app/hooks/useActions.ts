import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import {
  executeAction,
  getAction,
  listActions,
  listServices
} from "~/services/action.service";

export function useServices(appSlug: string) {
  return useInfiniteQuery({
    queryKey: ["services", appSlug],
    queryFn: ({ pageParam }) => listServices({ appSlug, page: pageParam as number }),
    initialPageParam: 1,
    enabled: Boolean(appSlug),
    getNextPageParam: (lastPage, pages) => (lastPage.next ? pages.length + 1 : undefined)
  });
}

export function useActionsList(appSlug: string, search?: string) {
  return useInfiniteQuery({
    queryKey: ["actions", appSlug, search],
    queryFn: ({ pageParam }) => listActions({ appSlug, page: pageParam as number, search }),
    initialPageParam: 1,
    enabled: Boolean(appSlug),
    getNextPageParam: (lastPage, pages) => (lastPage.next ? pages.length + 1 : undefined)
  });
}

export function useAction(appSlug: string, actionSlug: string) {
  return useQuery({
    queryKey: ["action", actionSlug],
    queryFn: () => getAction(appSlug, actionSlug),
    enabled: Boolean(actionSlug)
  });
}

export function useExecuteAction(appSlug: string) {
  return useMutation({
    mutationFn: ({
      actionSlug,
      answers
    }: {
      actionSlug: string;
      answers: Record<string, string>;
    }) => executeAction(appSlug, actionSlug, answers)
  });
}
