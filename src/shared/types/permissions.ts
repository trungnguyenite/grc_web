import { TeamPermission } from "@features-organization/types";
import type { DeepKeysToCamelCase } from "@shared-types";

export enum UserRole {
  SUPERUSER = "superuser",
  USER = "user",
}

export type UserPermission = {
  role: UserRole;
  permission: DeepKeysToCamelCase<TeamPermission>;
  isLoading?: boolean;
};
