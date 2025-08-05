import {
  AuditDetailPage,
  AuditFlowPage,
  AuditWorkProgramDetailPage,
} from "@features-audits/pages";
import {
  AuditCriticalitiesPage,
  AuditCriticalityDetailPage,
  AuditMeasurementClassDetailPage,
  AuditMeasurementClassesPage,
  RiskMeasurementClassDetailPage,
  RiskMeasurementClassesPage,
  RiskMitigationStrategyDetailPage,
  RiskMitigationStrategiesPage,
  RiskRatingsPage,
  RiskRatingDetailPage,
} from "@features-configuration/pages";
import { DashboardPage } from "@features-dashboard/pages";
import {
  AssetDetailPage,
  AssetsPage,
  BusinessUnitDetailPage,
  BusinessUnitsPage,
  OrganizersPage,
  TeamManagementDetailPage,
  TeamsManagementPage,
  ThirdPartiesPage,
  ThirdPartyDetailPage,
  UsersPage,
} from "@features-organization/pages";
import { ProfileEditPage, ProfilePage } from "@features-profile/pages";
import { RiskDetailPage, RisksPage, RiskFlowPage } from "@features-risks/pages";
import { ROUTES } from "@shared-constants";

export const AUTHENTICATED_ROUTE_PAGE_COMPONENT_MAP = {
  [ROUTES.profile]: ProfilePage,
  [ROUTES.profileEdit]: ProfileEditPage,
  [ROUTES.dashboard]: DashboardPage,
  [ROUTES.risks]: RisksPage,
  [ROUTES.riskDetail]: RiskDetailPage,
  [ROUTES.riskFlow]: RiskFlowPage,
  [ROUTES.businessUnits]: BusinessUnitsPage,
  [ROUTES.businessUnitDetail]: BusinessUnitDetailPage,
  [ROUTES.teamsManagement]: TeamsManagementPage,
  [ROUTES.teamManagementDetail]: TeamManagementDetailPage,
  [ROUTES.auditDetail]: AuditDetailPage,
  [ROUTES.auditWorkProgramDetail]: AuditWorkProgramDetailPage,
  [ROUTES.auditMeasurementClasses]: AuditMeasurementClassesPage,
  [ROUTES.auditMeasurementClassDetail]: AuditMeasurementClassDetailPage,
  [ROUTES.auditCriticalities]: AuditCriticalitiesPage,
  [ROUTES.auditCriticalityDetail]: AuditCriticalityDetailPage,
  [ROUTES.auditFlow]: AuditFlowPage,
  [ROUTES.assets]: AssetsPage,
  [ROUTES.assetDetail]: AssetDetailPage,
  [ROUTES.organizers]: OrganizersPage,
  [ROUTES.thirdParties]: ThirdPartiesPage,
  [ROUTES.thirdPartyDetail]: ThirdPartyDetailPage,
  [ROUTES.riskMeasurementClasses]: RiskMeasurementClassesPage,
  [ROUTES.riskMeasurementClassDetail]: RiskMeasurementClassDetailPage,
  [ROUTES.riskMitigationStrategies]: RiskMitigationStrategiesPage,
  [ROUTES.riskMitigationStrategyDetail]: RiskMitigationStrategyDetailPage,
  [ROUTES.riskRatings]: RiskRatingsPage,
  [ROUTES.riskRatingDetail]: RiskRatingDetailPage,
  [ROUTES.users]: UsersPage,
} as const;
