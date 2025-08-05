// Tag model (from OpenAPI schema)
export enum ForModelEnum {
  InternalAudit = "internalaudit",
  AuditTesting = "audittesting",
  Asset = "asset",
  Team = "team",
  Risk = "risk",
  Issue = "issue",
  Recommendation = "recommendation",
  Process = "process",
  BusinessUnit = "businessunit",
  Threat = "threat",
  Exception = "exception",
}

export type Tag = {
  id: number; // Unique identifier for the tag (readOnly)
  name: string; // Tag name (max 255 chars)
  for_model: ForModelEnum;
  created_at: string; // ISO date-time (readOnly)
  created_by: string; // (readOnly)
  updated_at: string; // ISO date-time (readOnly)
  updated_by: string; // (readOnly)
};

export type TagRequest = {
  name: string; // Tag name (min 1, max 255 chars)
  for_model: ForModelEnum;
};
