export type Status = "OK" | "FAILED" | "UNKNOWN";
export type Environment = "DEV" | "STG" | "PROD" | "HOMOLOG";
export type AuthType = "NONE" | "BEARER" | "JWT";

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Ecosystem {
  id: string;
  slug: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface System {
  id: string;
  slug: string;
  name: string;
  description?: string;
  is_active: boolean;
  ecosystems: string[];
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  slug: string;
  name: string;
  description?: string;
  system: string;
  base_url: string;
  status: Status;
  environment: Environment;
  auth_type: AuthType;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  name: string;
  status: Status;
  last_checked_at: string | null;
  last_status_change_at: string | null;
  is_active: boolean;
}

export interface Question {
  id: string;
  label: string;
  type: "radio" | "text" | "textarea" | "select";
  is_required: boolean;
  options: string[] | null;
  parent_question: string | null;
  parent_value: string | null;
  action_kwarg: string;
}

export interface Action {
  id: string;
  slug: string;
  name: string;
  description?: string;
  is_recommended: boolean;
  services: string[];
  questions: Question[];
  source_version: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ExecuteActionStep {
  name: string;
  status: "completed" | "in_progress" | "pending";
}

export interface ExecuteActionResponse {
  status: "success" | "error" | "info";
  message: string;
  steps?: ExecuteActionStep[];
}

export interface MeResponse {
  email: string;
  name: string;
  is_superuser: boolean;
  is_active: boolean;
}

export interface MeResponse {
  id: string;
  email: string;
  name: string;
  is_superuser: boolean;
}
