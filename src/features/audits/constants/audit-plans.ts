import { AuditStatus } from "@features-audits/types";

export const STATUS_COLORS: Record<AuditStatus, string> = {
  [AuditStatus.PENDING]: "orange",
  [AuditStatus.APPROVED]: "green",
  [AuditStatus.IN_PROGRESS]: "blue",
  [AuditStatus.COMPLETED]: "purple",
};
