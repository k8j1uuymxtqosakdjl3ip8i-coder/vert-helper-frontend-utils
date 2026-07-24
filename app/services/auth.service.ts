import { apiFetch } from "~/common/api.client";
import type { MeResponse } from "~/types/api";

export function getMe() {
  return apiFetch<MeResponse>("/api/helper/v1/me/", { method: "GET" });
}
