// Vulnerability model (from OpenAPI schema)
export type Vulnerability = {
  id: number; // Unique identifier for the vulnerability (readOnly)
  name: string; // Name of the vulnerability (max 255 chars)
  organizer: number; // Organizer this vulnerability belongs to (readOnly)
  asset_types: { id: number; name: string }[]; // Read-only: asset types (stringified or label)
};

// VulnerabilityRequest model (for create/update)
export type VulnerabilityRequest = {
  name: string; // Name of the vulnerability (min 1, max 255 chars)
  asset_type_ids?: number[]; // Array of asset type IDs (writeOnly)
};
