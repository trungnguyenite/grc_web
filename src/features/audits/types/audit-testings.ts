import { Profile } from "@shared-types";

export enum AuditTestingStatusEnum {
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
  REVIEWED_ACCEPTED = "REVIEWED_ACCEPTED",
  REVIEWED_REJECTED = "REVIEWED_REJECTED",
}

export enum AuditTestingTypeEnum {
  TEST_OF_DESIGN = "TEST_OF_DESIGN",
  TEST_OF_EFFECTIVENESS = "TEST_OF_EFFECTIVENESS",
}

export enum AuditTestingConclusionEnum {
  INAPPROPRIATE = "INAPPROPRIATE", // Only for ToD
  APPROPRIATE = "APPROPRIATE", // Only for ToD
  INEFFECTIVE = "INEFFECTIVE", // Only for ToE
  EFFECTIVE = "EFFECTIVE", // Only for ToE
}

export type AuditTestingDetail = {
  id: number;
  work_program: number;
  audit_procedure: string | null;
  control_audit_procedure_description: string;
  local_process_control_activity_description: string;
  working_paper: string;
  conclusion: AuditTestingConclusionEnum | null;
  conclusion_note: string | null;
  status: AuditTestingStatusEnum;
  type: AuditTestingTypeEnum;
  created_at: string;
  updated_at: string;
  created_by: Profile;
  updated_by: Profile;
};

export type AuditTestingCreateRequest = {
  work_program: number;
  audit_procedure?: string | null;
  control_audit_procedure_description: string;
  local_process_control_activity_description: string;
  working_paper: string;
  conclusion?: AuditTestingConclusionEnum | null;
  conclusion_note?: string | null;
  status: AuditTestingStatusEnum;
  type: AuditTestingTypeEnum;
};

export type AuditTestingUpdateRequest = Partial<AuditTestingCreateRequest>;

export type AuditTestingResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: AuditTestingDetail[];
};
