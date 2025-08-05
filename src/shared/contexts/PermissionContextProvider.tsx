import { usePermissions } from "@refinedev/core";
import type { UserPermission } from "@shared-types/permissions";
import { UserRole } from "@shared-types/permissions";
import { createContext, useCallback, useMemo, PropsWithChildren } from "react";

type PermissionContextValue = {
  userPermission: UserPermission | undefined;
  isFetching: boolean;
  hasRole: (role: UserRole) => boolean;
  hasRoles: (roles: UserRole[]) => boolean;
  hasPermission: (permission: keyof UserPermission["permission"]) => boolean;
  hasAllPermissions: (permissions: (keyof UserPermission["permission"])[]) => boolean;
  hasAnyPermission: (permissions: (keyof UserPermission["permission"])[]) => boolean;
  isSuperuser: () => boolean;
  isUser: () => boolean;
  // Third parties
  canCreateThirdParties: () => boolean;
  canEditThirdParties: () => boolean;
  canDeleteThirdParties: () => boolean;
  canViewThirdParties: () => boolean;
  // Assets
  canCreateAssets: () => boolean;
  canEditAssets: () => boolean;
  canDeleteAssets: () => boolean;
  canViewAssets: () => boolean;
  // Risks
  canCreateRisks: () => boolean;
  canEditRisks: () => boolean;
  canDeleteRisks: () => boolean;
  canViewRisks: () => boolean;
  // Audits
  canCreateAudits: () => boolean;
  canEditAudits: () => boolean;
  canDeleteAudits: () => boolean;
  canViewAudits: () => boolean;
  // Audit Workflow
  canChangeAuditWorkPrograms: () => boolean;
  canManageAuditAssignments: () => boolean;
  canPerformAuditWork: () => boolean;
  canApproveAuditWork: () => boolean;
  canRejectAuditWork: () => boolean;
  canRespondToFindings: () => boolean;
  canUploadAuditDocuments: () => boolean;
  // Configuration
  canChangeAuditMeasurementClasses: () => boolean;
  canChangeAuditMeasurementProperties: () => boolean;
  canChangeAuditCriticalityRatings: () => boolean;
  canChangeAuditCriticalityRatingProperties: () => boolean;
  canChangeRiskMeasurementClasses: () => boolean;
  canChangeRiskMeasurementProperties: () => boolean;
  canChangeRiskRatings: () => boolean;
  canChangeRiskRatingProperties: () => boolean;
  // Contacts
  canCreateContacts: () => boolean;
  canEditContacts: () => boolean;
  canDeleteContacts: () => boolean;
  canViewContacts: () => boolean;
  // Business Units
  canChangeBusinessUnits: () => boolean;
  canViewBusinessUnits: () => boolean;
  // Team Management
  canChangeTeams: () => boolean;
  canChangeOrganizerSettings: () => boolean;
  canChangeProjectSettings: () => boolean;
  canCreateProjects: () => boolean;
};

export const PermissionContext = createContext<PermissionContextValue | undefined>(undefined);

export const PermissionContextProvider = ({ children }: PropsWithChildren) => {
  const { data: userPermission, isFetching } = usePermissions<UserPermission>();

  const hasRole = useCallback(
    (role: UserRole): boolean => {
      return userPermission?.role === role;
    },
    [userPermission]
  );

  const hasRoles = useCallback(
    (roles: UserRole[]): boolean => {
      return userPermission ? roles.includes(userPermission.role) : false;
    },
    [userPermission]
  );

  const hasPermission = useCallback(
    (permission: keyof UserPermission["permission"]): boolean => {
      return userPermission?.permission[permission] ?? false;
    },
    [userPermission]
  );

  const hasAllPermissions = useCallback(
    (permissions: (keyof UserPermission["permission"])[]): boolean => {
      return userPermission
        ? permissions.every(
            (permission) => userPermission.permission[permission]
          )
        : false;
    },
    [userPermission]
  );

  const hasAnyPermission = useCallback(
    (permissions: (keyof UserPermission["permission"])[]): boolean => {
      return userPermission
        ? permissions.some(
            (permission) => userPermission.permission[permission]
          )
        : false;
    },
    [userPermission]
  );

  const isSuperuser = useCallback((): boolean => {
    return hasRole(UserRole.SUPERUSER);
  }, [hasRole]);

  const isUser = useCallback((): boolean => {
    return hasRole(UserRole.USER);
  }, [hasRole]);

  // Specific permission checkers for common use cases
  const canCreateThirdParties = useCallback((): boolean => {
    return hasPermission("canCreateThirdParties");
  }, [hasPermission]);

  const canEditThirdParties = useCallback((): boolean => {
    return hasPermission("canChangeThirdParties");
  }, [hasPermission]);

  const canDeleteThirdParties = useCallback((): boolean => {
    return hasPermission("canDeleteThirdParties");
  }, [hasPermission]);

  const canViewThirdParties = useCallback((): boolean => {
    return hasPermission("canViewThirdParties");
  }, [hasPermission]);

  const canCreateAssets = useCallback((): boolean => {
    return hasPermission("canCreateAssets");
  }, [hasPermission]);

  const canEditAssets = useCallback((): boolean => {
    return hasPermission("canChangeAssets");
  }, [hasPermission]);

  const canDeleteAssets = useCallback((): boolean => {
    return hasPermission("canDeleteAssets");
  }, [hasPermission]);

  const canViewAssets = useCallback((): boolean => {
    return hasPermission("canViewAssets");
  }, [hasPermission]);

  const canCreateRisks = useCallback((): boolean => {
    return hasPermission("canCreateRisks");
  }, [hasPermission]);

  const canEditRisks = useCallback((): boolean => {
    return hasPermission("canChangeRisks");
  }, [hasPermission]);

  const canDeleteRisks = useCallback((): boolean => {
    return hasPermission("canDeleteRisks");
  }, [hasPermission]);

  const canViewRisks = useCallback((): boolean => {
    return hasPermission("canViewRisks");
  }, [hasPermission]);

  const canCreateAudits = useCallback((): boolean => {
    return hasPermission("canCreateAudits");
  }, [hasPermission]);

  const canEditAudits = useCallback((): boolean => {
    return hasPermission("canChangeAudits");
  }, [hasPermission]);

  const canDeleteAudits = useCallback((): boolean => {
    return hasPermission("canChangeAudits"); // Using change permission for delete as well
  }, [hasPermission]);

  const canViewAudits = useCallback((): boolean => {
    return (
      hasPermission("canAccessAllAuditProjects") ||
      hasPermission("canViewAssignedAuditsOnly")
    );
  }, [hasPermission]);

  // Audit Workflow Permissions
  const canChangeAuditWorkPrograms = useCallback((): boolean => {
    return hasPermission("canChangeAuditWorkPrograms");
  }, [hasPermission]);

  const canManageAuditAssignments = useCallback((): boolean => {
    return hasPermission("canManageAuditAssignments");
  }, [hasPermission]);

  const canPerformAuditWork = useCallback((): boolean => {
    return hasPermission("canPerformAuditWork");
  }, [hasPermission]);

  const canApproveAuditWork = useCallback((): boolean => {
    return hasPermission("canApproveAuditWork");
  }, [hasPermission]);

  const canRejectAuditWork = useCallback((): boolean => {
    return hasPermission("canRejectAuditWork");
  }, [hasPermission]);

  const canRespondToFindings = useCallback((): boolean => {
    return hasPermission("canRespondToFindings");
  }, [hasPermission]);

  const canUploadAuditDocuments = useCallback((): boolean => {
    return hasPermission("canUploadAuditDocuments");
  }, [hasPermission]);

  // Configuration Permissions
  const canChangeAuditMeasurementClasses = useCallback((): boolean => {
    return hasPermission("canChangeAuditMeasurementClasses");
  }, [hasPermission]);

  const canChangeAuditMeasurementProperties = useCallback((): boolean => {
    return hasPermission("canChangeAuditMeasurementProperties");
  }, [hasPermission]);

  const canChangeAuditCriticalityRatings = useCallback((): boolean => {
    return hasPermission("canChangeAuditCriticalityRatings");
  }, [hasPermission]);

  const canChangeAuditCriticalityRatingProperties = useCallback((): boolean => {
    return hasPermission("canChangeAuditCriticalityRatingProperties");
  }, [hasPermission]);

  const canChangeRiskMeasurementClasses = useCallback((): boolean => {
    return hasPermission("canChangeRiskMeasurementClasses");
  }, [hasPermission]);

  const canChangeRiskMeasurementProperties = useCallback((): boolean => {
    return hasPermission("canChangeRiskMeasurementProperties");
  }, [hasPermission]);

  const canChangeRiskRatings = useCallback((): boolean => {
    return hasPermission("canChangeRiskRatings");
  }, [hasPermission]);

  const canChangeRiskRatingProperties = useCallback((): boolean => {
    return hasPermission("canChangeRiskRatingProperties");
  }, [hasPermission]);

  const canCreateContacts = useCallback((): boolean => {
    return hasPermission("canCreateContacts");
  }, [hasPermission]);

  const canEditContacts = useCallback((): boolean => {
    return hasPermission("canChangeContacts");
  }, [hasPermission]);

  const canDeleteContacts = useCallback((): boolean => {
    return hasPermission("canDeleteContacts");
  }, [hasPermission]);

  const canViewContacts = useCallback((): boolean => {
    return hasPermission("canViewContacts");
  }, [hasPermission]);

  const canChangeBusinessUnits = useCallback((): boolean => {
    return hasPermission("canChangeBusinessUnits");
  }, [hasPermission]);

  const canViewBusinessUnits = useCallback((): boolean => {
    return hasPermission("canViewBusinessUnits");
  }, [hasPermission]);

  // Team Management Permissions
  const canChangeTeams = useCallback((): boolean => {
    return hasPermission("canChangeTeams");
  }, [hasPermission]);

  const canChangeOrganizerSettings = useCallback((): boolean => {
    return hasPermission("canChangeOrganizerSettings");
  }, [hasPermission]);

  const canChangeProjectSettings = useCallback((): boolean => {
    return hasPermission("canChangeProjectSettings");
  }, [hasPermission]);

  const canCreateProjects = useCallback((): boolean => {
    return hasPermission("canCreateProjects");
  }, [hasPermission]);

  const contextValue = useMemo(
    () => ({
      userPermission,
      isFetching,
      hasRole,
      hasRoles,
      hasPermission,
      hasAllPermissions,
      hasAnyPermission,
      isSuperuser,
      isUser,
      // Third parties
      canCreateThirdParties,
      canEditThirdParties,
      canDeleteThirdParties,
      canViewThirdParties,
      // Assets
      canCreateAssets,
      canEditAssets,
      canDeleteAssets,
      canViewAssets,
      // Risks
      canCreateRisks,
      canEditRisks,
      canDeleteRisks,
      canViewRisks,
      // Audits
      canCreateAudits,
      canEditAudits,
      canDeleteAudits,
      canViewAudits,
      // Audit Workflow
      canChangeAuditWorkPrograms,
      canManageAuditAssignments,
      canPerformAuditWork,
      canApproveAuditWork,
      canRejectAuditWork,
      canRespondToFindings,
      canUploadAuditDocuments,
      // Configuration
      canChangeAuditMeasurementClasses,
      canChangeAuditMeasurementProperties,
      canChangeAuditCriticalityRatings,
      canChangeAuditCriticalityRatingProperties,
      canChangeRiskMeasurementClasses,
      canChangeRiskMeasurementProperties,
      canChangeRiskRatings,
      canChangeRiskRatingProperties,
      // Contacts
      canCreateContacts,
      canEditContacts,
      canDeleteContacts,
      canViewContacts,
      // Business Units
      canChangeBusinessUnits,
      canViewBusinessUnits,
      // Team Management
      canChangeTeams,
      canChangeOrganizerSettings,
      canChangeProjectSettings,
      canCreateProjects,
    }),
    [
      userPermission,
      isFetching,
      hasRole,
      hasRoles,
      hasPermission,
      hasAllPermissions,
      hasAnyPermission,
      isSuperuser,
      isUser,
      canCreateThirdParties,
      canEditThirdParties,
      canDeleteThirdParties,
      canViewThirdParties,
      canCreateAssets,
      canEditAssets,
      canDeleteAssets,
      canViewAssets,
      canCreateRisks,
      canEditRisks,
      canDeleteRisks,
      canViewRisks,
      canCreateAudits,
      canEditAudits,
      canDeleteAudits,
      canViewAudits,
      canChangeAuditWorkPrograms,
      canManageAuditAssignments,
      canPerformAuditWork,
      canApproveAuditWork,
      canRejectAuditWork,
      canRespondToFindings,
      canUploadAuditDocuments,
      canChangeAuditMeasurementClasses,
      canChangeAuditMeasurementProperties,
      canChangeAuditCriticalityRatings,
      canChangeAuditCriticalityRatingProperties,
      canChangeRiskMeasurementClasses,
      canChangeRiskMeasurementProperties,
      canChangeRiskRatings,
      canChangeRiskRatingProperties,
      canCreateContacts,
      canEditContacts,
      canDeleteContacts,
      canViewContacts,
      canChangeBusinessUnits,
      canViewBusinessUnits,
      canChangeTeams,
      canChangeOrganizerSettings,
      canChangeProjectSettings,
      canCreateProjects,
    ]
  );

  return (
    <PermissionContext.Provider value={contextValue}>
      {children}
    </PermissionContext.Provider>
  );
};

