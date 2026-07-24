import { useEffect } from "react";

interface InfiniteScrollOptions {
  target: React.RefObject<Element>;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
}

export function useInfiniteScroll({
  target,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage
}: InfiniteScrollOptions) {
  useEffect(() => {
    if (!target.current) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    });

    observer.observe(target.current);
    return () => observer.disconnect();
  }, [target, hasNextPage, isFetchingNextPage, fetchNextPage]);
}
