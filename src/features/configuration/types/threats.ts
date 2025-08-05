export type Threat = {
  id: number; // Unique identifier for the threat (readOnly)
  name: string; // Name of the threat (max 255 chars)
  organizer: number; // Organizer this threat belongs to (readOnly)
  asset_types: { id: number; name: string }[]; // Read-only: asset types (stringified or label)
};

export type ThreatRequest = {
  name: string; // Name of the threat (min 1, max 255 chars)
  asset_type_ids?: number[]; // Array of asset type IDs (writeOnly)
};
