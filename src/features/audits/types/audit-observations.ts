import type { AuditWorkProgramDetail } from "./work-programs";
import type { AuditTestingDetail } from "./audit-testings";
import type { Profile } from "@shared-types";

export enum RiskRatingEnum {
  HIGH = "HIGH",
  MEDIUM = "MEDIUM",
  LOW = "LOW",
}

export enum BlankEnum {
  BLANK = "",
}

export enum NullEnum {
  NULL = "NULL_ENUM_PLACEHOLDER",
}

export enum AuditObservationStatusEnum {
  OPEN = "OPEN",
  IN_PROGRESS = "IN_PROGRESS",
  CLOSED = "CLOSED",
}

export type AuditObservation = {
  id: number;
  work_program: AuditWorkProgramDetail;
  test: AuditTestingDetail;
  title: string;
  criteria?: string | null;
  condition?: string | null;
  cause?: string | null;
  impact?: string | null;
  recommendation?: string | null;
  risk_rating?: RiskRatingEnum | BlankEnum | null;
  rating_justification?: string | null;
  management_response?: string | null;
  pic?: string | null;
  timeline?: string | null; // ISO date-time string
  description?: string | null;
  status: AuditObservationStatusEnum;
  created_by: Profile | string;
  updated_by: Profile | string;
  created_at: string;
  updated_at: string;
};

export type AuditObservationRequest = {
  title: string;
  criteria?: string | null;
  condition?: string | null;
  cause?: string | null;
  impact?: string | null;
  recommendation?: string | null;
  risk_rating?: RiskRatingEnum | BlankEnum | null;
  rating_justification?: string | null;
  management_response?: string | null;
  pic?: string | null;
  timeline?: string | null;
  description?: string | null;
  status?: AuditObservationStatusEnum;
  work_program_id: number;
  test_id?: number | null;
};
