import { Team } from "./teams-managements";
import { Profile } from "@shared-types";
import { toDayjs } from "@shared-utils";
import { BusinessUnit } from "./business-units";

export type Asset = {
  id: number;
  name: string;
  description?: string | null;
  asset_type: number | null;
  business_units: BusinessUnit[];
  next_review_date: string | null;
  reviewer_contact: Contact | null;
  grc_contact: Contact | null;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
};

export type AssetRequest = {
  name: string;
  description?: string | null;
  business_unit_ids: number[];
  next_review_date: string | null;
  reviewer_contact_id: number | null;
  grc_contact_id: number | null;
  asset_type_id: number | null;
};

export type AssetFormValues = Omit<AssetRequest, "next_review_date"> & {
  reviewer_contact: string[];
  grc_contact: string[];
  next_review_date: ReturnType<typeof toDayjs>;
};

export type AssetType = {
  id: number;
  name: string;
  organizer_name: string;
};

export type Contact = {
  id: number;
  team_ids: number[];
  user_ids: number[];
  teams: Team[];
  users: Profile[];
};

export type ContactRequest = Pick<Contact, "user_ids" | "team_ids">;
