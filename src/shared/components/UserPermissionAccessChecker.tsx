import { usePermissions } from "@refinedev/core";
import type { UserPermission } from "@shared-types/permissions";
import { Flex, Spin } from "antd";
import { memo, ReactNode } from "react";
import { NoRoleAccess } from "./NoRoleAccess";


type UserPermissionAccessCheckerProps = {
  children: ReactNode;
  requiredPermissions: (keyof UserPermission["permission"])[];
  requireAll?: boolean; // If true, user needs ALL permissions. If false, user needs ANY permission
  fallback?: ReactNode;
  showBackButton?: boolean;
  showProfileButton?: boolean;
};

export const UserPermissionAccessChecker = memo(
  ({
    children,
    requiredPermissions,
    requireAll = false,
    fallback,
    showBackButton = true,
    showProfileButton = true,
  }: UserPermissionAccessCheckerProps) => {
    const { data: userPermission, isFetching } = usePermissions<UserPermission>();

    if (isFetching) {
      return (
        <Flex justify="center" align="center" style={{ minHeight: "100vh" }}>
          <Spin size="large" />
        </Flex>
      );
    }

    if (!userPermission?.permission) {
      return (
        fallback || (
          <NoRoleAccess
            showBackButton={showBackButton}
            showProfileButton={showProfileButton}
            requiredRole="specific permissions"
          />
        )
      );
    }

    const hasPermission = requireAll
      ? requiredPermissions.every(
          (permission) => userPermission.permission[permission]
        )
      : requiredPermissions.some(
          (permission) => userPermission.permission[permission]
        );

    if (!hasPermission) {
      return (
        fallback || (
          <NoRoleAccess
            showBackButton={showBackButton}
            showProfileButton={showProfileButton}
            requiredRole="specific permissions"
          />
        )
      );
    }

    return <>{children}</>;
  }
);
