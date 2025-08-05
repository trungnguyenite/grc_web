import { Team } from "../types/teams-managements";

// Extract all permission keys from Team type (excluding id, name, and members)
export type TeamPermissionKeys = Exclude<keyof Team, "id" | "name" | "members">;

export type PermissionConfig = {
  name: TeamPermissionKeys;
  labelKey: string;
};

export type PermissionGroup = {
  key: string;
  titleKey: string;
  permissions: PermissionConfig[];
};

// Helper function to categorize permissions based on their names
export function categorizePermission(permission: string): {
  category: string;
  titleKey: string;
} {
  // Special cases first
  if (permission === "all_projects") {
    return { category: "basic", titleKey: "teams_management.create.team_permissions" };
  }

  if (permission.includes("audit") && (permission.includes("measurement") || permission.includes("criticality"))) {
    return { category: "audit_config", titleKey: "teams_management.view.audit_configuration" };
  }

  if (permission.includes("audit")) {
    return { category: "audit", titleKey: "teams_management.view.audit_permissions" };
  }

  if (permission.includes("risk")) {
    return { category: "risk", titleKey: "teams_management.view.risk_permissions" };
  }

  if (permission.includes("asset")) {
    return { category: "asset", titleKey: "teams_management.view.asset_permissions" };
  }

  if (permission.includes("third_part")) {
    return { category: "third_party", titleKey: "teams_management.view.third_party_permissions" };
  }

  if (permission.includes("business_unit")) {
    return { category: "business_unit", titleKey: "teams_management.view.business_unit_permissions" };
  }

  if (permission.includes("contact")) {
    return { category: "contact", titleKey: "teams_management.view.contact_permissions" };
  }

  // Default to basic category for unmatched permissions
  return { category: "basic", titleKey: "teams_management.create.team_permissions" };
}

// Helper function to generate label key from permission name
export function generateLabelKey(permission: string): string {
  // Special mapping for permissions that don't follow the standard pattern
  const specialMappings: Record<string, string> = {
    all_projects: "teams_management.create.access_all_projects",
  };

  if (specialMappings[permission]) {
    return specialMappings[permission];
  }

  // Standard pattern for most permissions
  return `teams_management.create.${permission}`;
}

// Runtime-accessible permission keys object (prevents duplicates)
const PERMISSION_KEYS = {
  all_projects: true,
  can_access_all_audit_projects: true,
  can_approve_audit_work: true,
  can_change_assets: true,
  can_change_audit_criticality_rating_properties: true,
  can_change_audit_criticality_ratings: true,
  can_change_audit_measurement_classes: true,
  can_change_audit_measurement_properties: true,
  can_change_audit_work_programs: true,
  can_change_audits: true,
  can_change_audits_files: true,
  can_change_business_units: true,
  can_change_contacts: true,
  can_change_organizer_settings: true,
  can_change_project_settings: true,
  can_change_risk_measurement_classes: true,
  can_change_risk_measurement_properties: true,
  can_change_risk_rating_properties: true,
  can_change_risk_ratings: true,
  can_change_risks: true,
  can_change_teams: true,
  can_change_third_parties: true,
  can_create_assets: true,
  can_create_audits: true,
  can_create_contacts: true,
  can_create_projects: true,
  can_create_risks: true,
  can_create_third_parties: true,
  can_delete_assets: true,
  can_delete_contacts: true,
  can_delete_risks: true,
  can_delete_third_parties: true,
  can_manage_audit_assignments: true,
  can_perform_audit_work: true,
  can_reject_audit_work: true,
  can_respond_to_findings: true,
  can_upload_audit_documents: true,
  can_view_assets: true,
  can_view_assigned_audits_only: true,
  can_view_business_units: true,
  can_view_contacts: true,
  can_view_risks: true,
  can_view_third_parties: true,
  can_view_audits: true,
} as const satisfies Record<TeamPermissionKeys, true>;

// TypeScript validation to ensure PERMISSION_KEYS matches Team type
type AllTeamPermissions = TeamPermissionKeys;
type PermissionKeysType = keyof typeof PERMISSION_KEYS;

// This will cause a TypeScript error if keys don't match
type ValidationCheck = 
  AllTeamPermissions extends PermissionKeysType 
    ? PermissionKeysType extends AllTeamPermissions
      ? true
      : `Missing permissions in PERMISSION_KEYS: ${Exclude<AllTeamPermissions, PermissionKeysType>}`
    : `Extra permissions in PERMISSION_KEYS: ${Exclude<PermissionKeysType, AllTeamPermissions>}`;

// Dynamically generate permission groups from Team type
export function generatePermissionGroups(): PermissionGroup[] {
  // Use runtime-accessible permission keys from object
  const permissionKeys = Object.keys(PERMISSION_KEYS) as TeamPermissionKeys[];

  // Group permissions by category
  const groupedPermissions: Record<string, PermissionConfig[]> = {};
  const groupTitles: Record<string, string> = {};

  permissionKeys.forEach((permission) => {
    const { category, titleKey } = categorizePermission(permission);
    const labelKey = generateLabelKey(permission);

    if (!groupedPermissions[category]) {
      groupedPermissions[category] = [];
      groupTitles[category] = titleKey;
    }

    groupedPermissions[category].push({
      name: permission,
      labelKey,
    });
  });

  // Convert to PermissionGroup array with consistent ordering
  const categoryOrder = [
    "basic",
    "audit", 
    "audit_config",
    "risk",
    "asset",
    "third_party",
    "business_unit",
    "contact"
  ];

  return categoryOrder
    .filter(category => groupedPermissions[category])
    .map(category => ({
      key: category,
      titleKey: groupTitles[category],
      permissions: groupedPermissions[category].sort((a, b) => a.name.localeCompare(b.name)),
    }));
}