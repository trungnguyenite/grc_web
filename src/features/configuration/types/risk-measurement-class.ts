// TSDoc: RiskMeasurementProperty represents a property of a risk measurement class
export type RiskMeasurementProperty = {
  id: number;
  name: string;
  slug: string;
  value?: string | null;
  description?: string | null;
  created_at: string;
  updated_at: string;
  display_value?: string | null;
  measurement_class: RiskMeasurementClass;
};

// TSDoc: RiskMeasurementClass represents a risk measurement class entity
export type RiskMeasurementClass = {
  id: number;
  name: string;
  slug: string;
  order: number;
  created_at: string;
  updated_at: string;
  properties: RiskMeasurementProperty[];
};

export type RiskMeasurementClassRequest = {
  name: string;
  slug: string;
  order?: number;
};

export type RiskMeasurementPropertyRequest = {
  name: string;
  slug: string;
  value?: string | null;
  description?: string | null;
  display_value?: string | null;
  measurement_class_id: number;
}; 