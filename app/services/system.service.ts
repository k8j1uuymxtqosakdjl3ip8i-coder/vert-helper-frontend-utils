import { apiFetch } from "~/common/api.client";
import type { Paginated, System } from "~/types/api";

interface ListSystemsParams {
  ecosystemSlug: string;
  page?: number;
  search?: string;
}

export function listSystems({ ecosystemSlug, page = 1, search }: ListSystemsParams) {
  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("ecosystem", ecosystemSlug);
  if (search) {
    query.set("search", search);
  }

  return apiFetch<Paginated<System>>(`/api/helper/v1/systems/?${query.toString()}`);
}
