// Tipos globales de Folio — se expanden en fases posteriores

export type OrgType = "individual" | "agency";
export type UserRole = "admin" | "agent";
export type UserPlan = "per_use" | "monthly" | "annual" | "agency";
export type PropertyStatus = "active" | "paused" | "sold";
export type FileType = "image" | "pdf" | "link";
export type SourceType = "upload" | "portal_link" | "project_link";
export type SheetStatus = "queued" | "processing" | "ready" | "error";

export interface UserProfile {
  id: string;
  org_id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  plan: UserPlan;
  plan_active: boolean;
}

export interface Organization {
  id: string;
  name: string;
  type: OrgType;
  logo_url: string | null;
  brand_color: string | null;
  contact_email: string;
  contact_phone: string | null;
  website_url: string | null;
}
