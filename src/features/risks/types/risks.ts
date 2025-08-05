import type { RiskMeasurementProperty } from "@features-configuration/types";
import type { Tag } from "@features-configuration/types/tags";
import type { Threat } from "@features-configuration/types/threats";
import type { Vulnerability } from "@features-configuration/types/vulnerabilities";
import type { Asset } from "@features-organization/types/assets";
import type {
  BusinessUnit,
  BusinessUnitProcess,
} from "@features-organization/types/business-units";
import type { ThirdParty } from "@features-organization/types/third-parties";
import { toDayjs } from "@shared-utils";

export enum RiskTypeEnum {
  ThirdParty = "third_party", // Third Party Risk
  Asset = "asset", // Asset Risk
  Business = "business", // Business Risk
}

export type Risk = {
  id: number;
  title?: string;
  description?: string | null;
  description_threats: string;
  description_vulnerabilities: string;
  shared_information?: string | null;
  controlled?: string | null;
  residual_score: number;
  risk_score?: number | null;
  risk_score_formula: string;
  residual_risk: number;
  residual_risk_formula: string;
  review: string;
  expired: number;
  exceptions_issues: number;
  controls_issues: number;
  control_in_design: number;
  expired_reviews: number;
  risk_above_appetite: number;
  workflow_status: number;
  risk_type?: RiskTypeEnum | null;
  created_at: string;
  updated_at: string;
  deleted: number;
  deleted_at: string | null;
  threat_ids?: number[];
  vulnerability_ids?: number[];
  tag_ids?: number[];
  asset_ids?: number[];
  business_unit_ids?: number[];
  process_ids?: number[];
  third_parties: ThirdParty[];
  threats: Threat[];
  vulnerabilities: Vulnerability[];
  tags: Tag[];
  related_assets: Asset[];
  business_units: BusinessUnit[];
  processes: BusinessUnitProcess[];
  ordinary_contacts?: unknown;
  grc_contacts?: unknown;
  risk_mitigation_strategy?: unknown;
  workflow_owner?: number | null;
  exceptions?: unknown;
  risk_measurement_properties?: RiskMeasurementProperty[];
};

export type RiskRequest = {
  title?: string; // Title of the risk (min 1, max 255 chars)
  description?: string | null; // Detailed description of the risk (nullable)
  description_threats: string; // Description of threats (min 1)
  description_vulnerabilities: string; // Description of vulnerabilities (min 1)
  shared_information?: string | null; // Shared information (nullable, third party risk only)
  controlled?: string | null; // Controlled information (nullable, third party risk only)
  residual_score: number; // Residual risk score after mitigation (int)
  risk_score?: number | null; // Calculated risk score (nullable, double)
  risk_score_formula: string; // Formula used to calculate the risk score (min 1)
  residual_risk: number; // Residual risk value after mitigation (double)
  residual_risk_formula: string; // Formula used to calculate residual risk (min 1)
  review: string; // Date (YYYY-MM-DD) when the risk should be reviewed
  expired?: number; // Whether the risk has expired (0=No, 1=Yes)
  exceptions_issues?: number; // Number of exception issues
  controls_issues?: number; // Number of control issues
  control_in_design?: number; // Whether control is in design phase
  expired_reviews?: number; // Number of expired reviews
  risk_above_appetite?: number; // Whether risk is above appetite threshold
  workflow_status?: number; // Current workflow status
  risk_type?: RiskTypeEnum | null; // Type of risk (third_party, asset, business, or null)
  deleted?: number; // Whether the risk is deleted (0=No, 1=Yes)
  threat_ids?: number[]; // Array of threat IDs
  vulnerability_ids?: number[]; // Array of vulnerability IDs
  tag_ids?: number[]; // Array of tag IDs
  asset_ids?: number[]; // Array of asset IDs
  business_unit_ids?: number[]; // Array of business unit IDs
  process_ids?: number[]; // Array of process IDs
  third_party_ids?: number[]; // Array of third party IDs, for third party risk only
  workflow_owner?: number | null; // User responsible for workflow (nullable)
  risk_measurement_property_ids?: number[]; // Array of risk measurement property IDs
  risk_mitigation_strategy_id?: number | null; // Risk mitigation strategy ID (nullable)
};

export type RiskFormValues = Omit<RiskRequest, "review"> & {
  review: ReturnType<typeof toDayjs>;
  [key: `risk_measurement_property_${number}`]: number;
};

export type RiskMitigationStrategy = {
  id: number; // Unique identifier (readOnly)
  name?: string; // Name of the mitigation strategy (max 255 chars)
  organizer: number; // Organizer this mitigation strategy belongs to (readOnly)
  created_at: string; // Date and time when created (readOnly, date-time)
  updated_at: string; // Date and time when last updated (readOnly, date-time)
  created_by: number | null; // User who created this mitigation strategy (readOnly, nullable)
  updated_by: number | null; // User who last updated this mitigation strategy (readOnly, nullable)
};

export type RiskMitigationStrategyRequest = {
  name: string; // Name of the mitigation strategy (min 1, max 255 chars)
};
