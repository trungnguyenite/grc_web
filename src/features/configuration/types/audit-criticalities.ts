// TSDoc: AuditCriticalityProperty represents a property of an audit criticality
export type AuditCriticalityProperty = {
  id: number;
  name: string;
  slug: string;
  value: string;
  color: string;
  criticality_rating: number;
  created_at: string;
  updated_at: string;
};

// TSDoc: AuditCriticality represents an audit criticality entity
export type AuditCriticality = {
  id: number;
  name: string;
  slug: string;
  formula: string;
  order: number;
  created_at: string;
  updated_at: string;
  properties: AuditCriticalityProperty[];
  organizer: number;
};

export type AuditCriticalityPropertyFormValues = Omit<
  AuditCriticalityProperty,
  "id" | "created_at" | "updated_at"
>;

// TSDoc: API response for audit criticality properties (array of properties)
export type AuditCriticalityPropertyApiResponse = AuditCriticalityProperty[];
