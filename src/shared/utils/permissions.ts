import { Team } from "@features-organization/types";
import { Profile, UserRole, UserPermission } from "@shared-types";

// Helper function to create default permission object with all permissions set to false
export const createDefaultPermissions = (): UserPermission['permission'] => ({
  allProjects: false,
  canChangeBusinessUnits: false,
  canViewBusinessUnits: false,
  canAccessAllAuditProjects: false,
  canApproveAuditWork: false,
  canChangeAssets: false,
  canChangeAuditCriticalityRatingProperties: false,
  canChangeAuditCriticalityRatings: false,
  canChangeAuditMeasurementClasses: false,
  canChangeAuditMeasurementProperties: false,
  canChangeAuditWorkPrograms: false,
  canChangeAudits: false,
  canChangeAuditsFiles: false,
  canChangeContacts: false,
  canChangeOrganizerSettings: false,
  canChangeProjectSettings: false,
  canChangeRiskMeasurementClasses: false,
  canChangeRiskMeasurementProperties: false,
  canChangeRiskRatingProperties: false,
  canChangeRiskRatings: false,
  canChangeRisks: false,
  canChangeTeams: false,
  canChangeThirdParties: false,
  canCreateAssets: false,
  canCreateAudits: false,
  canCreateContacts: false,
  canCreateProjects: false,
  canCreateRisks: false,
  canCreateThirdParties: false,
  canDeleteAssets: false,
  canDeleteContacts: false,
  canDeleteRisks: false,
  canDeleteThirdParties: false,
  canManageAuditAssignments: false,
  canPerformAuditWork: false,
  canRejectAuditWork: false,
  canRespondToFindings: false,
  canUploadAuditDocuments: false,
  canViewAssets: false,
  canViewAssignedAuditsOnly: false,
  canViewContacts: false,
  canViewRisks: false,
  canViewThirdParties: false,
  canViewAudits: false,
});

// Helper function to create superuser permissions with all permissions set to true
export const createSuperuserPermissions = (): UserPermission['permission'] => ({
  allProjects: true,
  canViewBusinessUnits: true,
  canAccessAllAuditProjects: true,
  canApproveAuditWork: true,
  canChangeAssets: true,
  canChangeAuditCriticalityRatingProperties: true,
  canChangeAuditCriticalityRatings: true,
  canChangeAuditMeasurementClasses: true,
  canChangeAuditMeasurementProperties: true,
  canChangeAuditWorkPrograms: true,
  canChangeAudits: true,
  canChangeAuditsFiles: true,
  canChangeBusinessUnits: true,
  canChangeContacts: true,
  canChangeOrganizerSettings: true,
  canChangeProjectSettings: true,
  canChangeRiskMeasurementClasses: true,
  canChangeRiskMeasurementProperties: true,
  canChangeRiskRatingProperties: true,
  canChangeRiskRatings: true,
  canChangeRisks: true,
  canChangeTeams: true,
  canChangeThirdParties: true,
  canCreateAssets: true,
  canCreateAudits: true,
  canCreateContacts: true,
  canCreateProjects: true,
  canCreateRisks: true,
  canCreateThirdParties: true,
  canDeleteAssets: true,
  canDeleteContacts: true,
  canDeleteRisks: true,
  canDeleteThirdParties: true,
  canManageAuditAssignments: true,
  canPerformAuditWork: true,
  canRejectAuditWork: true,
  canRespondToFindings: true,
  canUploadAuditDocuments: true,
  canViewAssets: true,
  canViewAssignedAuditsOnly: true,
  canViewContacts: true,
  canViewRisks: true,
  canViewThirdParties: true,
  canViewAudits: true,
});

export const getUserPermission = ({
  identity,
  teams,
  isLoadingIdentity,
  isLoadingTeams,
}: {
  identity: Profile;
  teams: Team[];
  isLoadingIdentity?: boolean;
  isLoadingTeams?: boolean;
}): UserPermission => {
  const result: UserPermission = {
    role: UserRole.USER,
    permission: createDefaultPermissions(),
    isLoading: isLoadingIdentity || isLoadingTeams,
  };

  if (identity?.is_superuser) {
    return {
      role: UserRole.SUPERUSER,
      permission: createSuperuserPermissions(),
      isLoading: isLoadingIdentity,
    } satisfies UserPermission;
  }

  teams.forEach((team) => {
    const isMember = team.members.some((member) => member.id === identity?.id);

    if (!isMember) return;

    // only update permission which is not true
    result.permission.allProjects = result.permission.allProjects || team.all_projects;
    result.permission.canChangeBusinessUnits = result.permission.canChangeBusinessUnits || team.can_change_business_units;
    result.permission.canViewBusinessUnits = result.permission.canViewBusinessUnits || team.can_view_business_units;
    result.permission.canAccessAllAuditProjects = result.permission.canAccessAllAuditProjects || team.can_access_all_audit_projects;
    result.permission.canApproveAuditWork = result.permission.canApproveAuditWork || team.can_approve_audit_work;
    result.permission.canChangeAssets = result.permission.canChangeAssets || team.can_change_assets;
    result.permission.canChangeAuditCriticalityRatingProperties = result.permission.canChangeAuditCriticalityRatingProperties || team.can_change_audit_criticality_rating_properties;
    result.permission.canChangeAuditCriticalityRatings = result.permission.canChangeAuditCriticalityRatings || team.can_change_audit_criticality_ratings;
    result.permission.canChangeAuditMeasurementClasses = result.permission.canChangeAuditMeasurementClasses || team.can_change_audit_measurement_classes;
    result.permission.canChangeAuditMeasurementProperties = result.permission.canChangeAuditMeasurementProperties || team.can_change_audit_measurement_properties;
    result.permission.canChangeAuditWorkPrograms = result.permission.canChangeAuditWorkPrograms || team.can_change_audit_work_programs;
    result.permission.canChangeAudits = result.permission.canChangeAudits || team.can_change_audits;
    result.permission.canChangeAuditsFiles = result.permission.canChangeAuditsFiles || team.can_change_audits_files;
    result.permission.canChangeBusinessUnits = result.permission.canChangeBusinessUnits || team.can_change_business_units;
    result.permission.canChangeContacts = result.permission.canChangeContacts || team.can_change_contacts;
    result.permission.canChangeOrganizerSettings = result.permission.canChangeOrganizerSettings || team.can_change_organizer_settings;
    result.permission.canChangeProjectSettings = result.permission.canChangeProjectSettings || team.can_change_project_settings;
    result.permission.canChangeRiskMeasurementClasses = result.permission.canChangeRiskMeasurementClasses || team.can_change_risk_measurement_classes;
    result.permission.canChangeRiskMeasurementProperties = result.permission.canChangeRiskMeasurementProperties || team.can_change_risk_measurement_properties;
    result.permission.canChangeRiskRatingProperties = result.permission.canChangeRiskRatingProperties || team.can_change_risk_rating_properties;
    result.permission.canChangeRiskRatings = result.permission.canChangeRiskRatings || team.can_change_risk_ratings;
    result.permission.canChangeRisks = result.permission.canChangeRisks || team.can_change_risks;
    result.permission.canChangeTeams = result.permission.canChangeTeams || team.can_change_teams;
    result.permission.canChangeThirdParties = result.permission.canChangeThirdParties || team.can_change_third_parties;
    result.permission.canCreateAssets = result.permission.canCreateAssets || team.can_create_assets;
    result.permission.canCreateAudits = result.permission.canCreateAudits || team.can_create_audits;
    result.permission.canCreateContacts = result.permission.canCreateContacts || team.can_create_contacts;
    result.permission.canCreateProjects = result.permission.canCreateProjects || team.can_create_projects;
    result.permission.canCreateRisks = result.permission.canCreateRisks || team.can_create_risks;
    result.permission.canCreateThirdParties = result.permission.canCreateThirdParties || team.can_create_third_parties;
    result.permission.canDeleteAssets = result.permission.canDeleteAssets || team.can_delete_assets;
    result.permission.canDeleteContacts = result.permission.canDeleteContacts || team.can_delete_contacts;
    result.permission.canDeleteRisks = result.permission.canDeleteRisks || team.can_delete_risks;
    result.permission.canDeleteThirdParties = result.permission.canDeleteThirdParties || team.can_delete_third_parties;
    result.permission.canManageAuditAssignments = result.permission.canManageAuditAssignments || team.can_manage_audit_assignments;
    result.permission.canPerformAuditWork = result.permission.canPerformAuditWork || team.can_perform_audit_work;
    result.permission.canRejectAuditWork = result.permission.canRejectAuditWork || team.can_reject_audit_work;
    result.permission.canRespondToFindings = result.permission.canRespondToFindings || team.can_respond_to_findings;
    result.permission.canUploadAuditDocuments = result.permission.canUploadAuditDocuments || team.can_upload_audit_documents;
    result.permission.canViewAssets = result.permission.canViewAssets || team.can_view_assets;
    result.permission.canViewAssignedAuditsOnly = result.permission.canViewAssignedAuditsOnly || team.can_view_assigned_audits_only;
    result.permission.canViewContacts = result.permission.canViewContacts || team.can_view_contacts;
    result.permission.canViewRisks = result.permission.canViewRisks || team.can_view_risks;
    result.permission.canViewThirdParties = result.permission.canViewThirdParties || team.can_view_third_parties;
    result.permission.canViewAudits = result.permission.canViewAudits || team.can_view_audits;
  });

  return result;
};
