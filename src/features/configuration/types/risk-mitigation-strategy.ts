// TSDoc: RiskMitigationStrategy represents a risk mitigation strategy entity
export type RiskMitigationStrategy = {
  id: number;
  name?: string;
  organizer: number;
  created_at: string;
  updated_at: string;
  created_by: number | null;
  updated_by: number | null;
};

export type RiskMitigationStrategyRequest = {
  name: string;
}; 