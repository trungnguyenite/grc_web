import { AuditWorkProgramDetail } from "@features-audits/types";
import type {
  BusinessUnit,
  BusinessUnitProcess,
} from "@features-organization/types";
import { Profile } from "@shared-types";

export enum AuditSourcing {
  IN_HOUSE = "IN_HOUSE",
  OUTSOURCED = "OUTSOURCED",
  CO_SOURCED = "CO_SOURCED",
}

export type Audit = {
  id: number;
  title: string;
  business_unit: number;
  processes?: BusinessUnitProcess[];
  scope_of_work: string;
  initial_document_request: string;
  sourcing: AuditSourcing;
  auditor: number;
  senior_auditor: number;
  audit_coordinator: number;
  auditee: number;
  audit_coverage_from: string;
  audit_coverage_to: string;
  audit_timeline_from: string;
  audit_timeline_to: string;
  type: AuditType;
  status: AuditStatus;
  created_at: string;
  updated_at: string;
  created_by: number | null;
  updated_by: number | null;
};

export type AuditDetail = {
  id: number;
  title: string;
  business_unit: BusinessUnit;
  processes?: BusinessUnitProcess[];
  scope_of_work: string;
  initial_document_request: string | null;
  sourcing: AuditSourcing;
  auditor: Profile;
  senior_auditor: Profile;
  audit_coordinator: Profile;
  auditee: Profile;
  audit_coverage_from: string;
  audit_coverage_to: string;
  audit_timeline_from: string;
  audit_timeline_to: string;
  status: AuditStatus;
  created_at: string;
  updated_at: string;
  created_by: number | null;
  updated_by: number | null;
  work_programs: AuditWorkProgramDetail[];
  type: AuditType;
};

export enum AuditStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
}

export enum AuditType {
  INTERNAL = "INTERNAL",
  FOLLOW_UP = "FOLLOW_UP",
  COMPLIANCE = "COMPLIANCE",
  OTHER = "OTHER",
}
