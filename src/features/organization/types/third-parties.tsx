import type { Contact } from "./assets";

export type ThirdPartyType = {
  id: number;
  name: string;
};

export type ThirdParty = {
  id: number;
  name: string;
  description?: string | null;
  third_party_type: ThirdPartyType;
  reviewer_contact: Contact;
  third_party_contact: Contact;
  required_controls?: string | null;
  supplier_contract_link?: string | null;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
};

export type ThirdPartyRequest = {
  name: string;
  description?: string | null;
  third_party_type_id?: number | null;
  reviewer_contact_id?: number | null;
  third_party_contact_id?: number | null;
  required_controls?: string | null;
  supplier_contract_link?: string | null;
};
