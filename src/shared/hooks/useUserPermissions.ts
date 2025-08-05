import { usePermissionContext } from "@shared-hooks/usePermissionContext";

export const useUserPermissions = () => {
  return usePermissionContext();
};
