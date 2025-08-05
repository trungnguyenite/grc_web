import type { AuditTestingDetail } from "@features-audits/types";
import type { AuditMeasurementClassProperty } from "@features-configuration/types";

export enum WorkProgramStatus {
  NOT_INITIATED = "NOT_INITIATED",
  ON_GOING = "ON_GOING",
  COMPLETED = "COMPLETED",
}

export type AuditWorkProgramDetail = {
  id: number;
  internal_audit: number;
  process_status: WorkProgramStatus;
  control_description: string;
  control_objective: string;
  risk_description: string;
  process_percent: string;
  test_of_control: string;
  audit_measurement_properties: AuditMeasurementClassProperty[];
  tests: AuditTestingDetail[];
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
};

export type AuditWorkProgramFromGetList = Omit<
  AuditWorkProgramDetail,
  "audit_measurement_properties"
> & {
  audit_measurement_properties: number[];
};

export type AuditWorkProgramCreateRequest = Pick<
  AuditWorkProgramDetail,
  | "process_status"
  | "control_description"
  | "control_objective"
  | "risk_description"
  | "process_percent"
  | "test_of_control"
> & {
  audit_measurement_properties_ids: number[];
};

export type AuditWorkProgramResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: AuditWorkProgramFromGetList[];
};
