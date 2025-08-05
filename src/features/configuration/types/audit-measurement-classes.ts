// TSDoc: AuditMeasurementClassProperty represents a property of an audit measurement class
export type AuditMeasurementClassProperty = {
  id: number;
  name: string;
  slug: string;
  value: string;
  description: string;
  created_at: string;
  updated_at: string;
  measurement_class_id: number;
};

// TSDoc: AuditMeasurementClass represents an audit measurement class entity
export type AuditMeasurementClass = {
  id: number;
  name: string;
  slug: string;
  order: number;
  created_at: string;
  updated_at: string;
  properties: AuditMeasurementClassProperty[];
};

// TSDoc: API response for audit measurement class properties (array of properties)
export type AuditMeasurementClassPropertyApiResponse =
  AuditMeasurementClassProperty[];

export type AuditMeasurementClassPropertyFormValues = Omit<
  AuditMeasurementClassProperty,
  "id" | "created_at" | "updated_at" | "measurement_class_id"
>;
