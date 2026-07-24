import { apiFetch } from "~/common/api.client";
import type { Ecosystem, Paginated } from "~/types/api";

interface EcosystemListParams {
  page?: number;
  search?: string;
}

export function listEcosystems(params: EcosystemListParams = {}) {
  const query = new URLSearchParams();
  query.set("page", String(params.page || 1));
  if (params.search) {
    query.set("search", params.search);
  }

  return apiFetch<Paginated<Ecosystem>>(`/api/helper/v1/ecosystems/?${query.toString()}`);
}

export function getEcosystem(slug: string) {
  return apiFetch<Ecosystem>(`/api/helper/v1/ecosystems/${slug}/`);
}
