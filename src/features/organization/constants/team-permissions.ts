import { 
  generatePermissionGroups,
  type PermissionGroup,
  type PermissionConfig,
  type TeamPermissionKeys 
} from "../utils/permission-utils";

// Dynamically generated permission groups - automatically updates when Team type changes
export const TEAM_PERMISSION_GROUPS: PermissionGroup[] = generatePermissionGroups();

// Utility type to get all permission keys from the Team type
export type AllPermissionKeys = TeamPermissionKeys;

export type { PermissionGroup, PermissionConfig, TeamPermissionKeys };