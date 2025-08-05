import { useGetIdentity } from "@refinedev/core";
import { Spin, Flex } from "antd";
import { memo, ReactNode } from "react";
import type { Profile } from "@shared-types/auth";
import { hasOrganizerAccess } from "@shared-utils/organizer-access";
import { NoOrganizerAccess } from "./NoOrganizerAccess";

type OrganizerAccessCheckerProps = {
  children: ReactNode;
  fallback?: ReactNode;
  showBackButton?: boolean;
  showProfileButton?: boolean;
};

export const OrganizerAccessChecker = memo(({
  children,
  fallback,
  showBackButton = true,
  showProfileButton = true
}: OrganizerAccessCheckerProps) => {
  const { data: identity, isFetching } = useGetIdentity<Profile>();

  if (isFetching) {
    return (
      <Flex justify="center" align="center" style={{ minHeight: "100vh" }}>
        <Spin size="large" />
      </Flex>
    );
  }

  const userHasOrganizerAccess = hasOrganizerAccess(identity);

  if (!userHasOrganizerAccess) {
    return fallback || (
      <NoOrganizerAccess 
        showBackButton={showBackButton}
        showProfileButton={showProfileButton}
      />
    );
  }

  return <>{children}</>;
});