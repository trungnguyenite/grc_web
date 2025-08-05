import type { Profile } from "@shared-types";

export type BusinessUnitProcess = {
  id: number;
  name: string;
  description?: string;
  rto: number;
  rpo: number;
  rpd: number;
  workflow_status: number;
  workflow_owner_id: number;
  deleted: number;
  deleted_date?: string;
};

export type BusinessUnit = {
  id: number;
  name: string;
  description?: string;
  created_at: Date;
  updated_at: Date;
  processes?: BusinessUnitProcess[];
  contact_user?: Profile;
};

export type BusinessUnitCreate = {
  name: string;
  description?: string;
  contact_user_id: number;
};

export type BusinessUnitUpdate = BusinessUnitCreate;

export type BusinessUnitMember = Profile;
export type BusinessUnitMemberInvite = Pick<Profile, "email">;
