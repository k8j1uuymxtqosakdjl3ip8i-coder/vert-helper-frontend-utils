import { apiFetch } from "~/common/api.client";
import type { Application, Paginated } from "~/types/api";

interface ListApplicationsParams {
  systemSlug: string;
  page?: number;
  search?: string;
}

export function listApplications({
  systemSlug,
  page = 1,
  search
}: ListApplicationsParams) {
  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("system", systemSlug);
  if (search) {
    query.set("search", search);
  }

  return apiFetch<Paginated<Application>>(`/api/helper/v1/applications/?${query.toString()}`);
}

export function getApplication(appSlug: string) {
  return apiFetch<Application>(`/api/helper/v1/applications/${appSlug}/`);
}
