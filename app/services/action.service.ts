import { apiFetch } from "~/common/api.client";
import type { Action, ExecuteActionResponse, Paginated, Service } from "~/types/api";

export function listServices({ appSlug, page = 1 }: { appSlug: string; page?: number }) {
  return apiFetch<Paginated<Service>>(
    `/api/helper/v1/services/?application=${appSlug}&page=${page}`
  );
}

export function listActions({
  appSlug,
  page = 1,
  search
}: {
  appSlug: string;
  page?: number;
  search?: string;
}) {
  const query = new URLSearchParams();
  query.set("page", String(page));
  if (search) {
    query.set("search", search);
  }

  return apiFetch<Paginated<Action>>(`/api/helper/v1/${appSlug}/actions/?${query.toString()}`);
}

export function getAction(appSlug: string, actionSlug: string) {
  return apiFetch<Action>(`/api/helper/v1/${appSlug}/actions/${actionSlug}/`);
}

export function executeAction(
  appSlug: string,
  actionSlug: string,
  answers: Record<string, string>
) {
  return apiFetch<ExecuteActionResponse>(`/api/helper/v1/${appSlug}/actions/${actionSlug}/execute/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ questions: answers })
  });
}

