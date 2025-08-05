import { ResourceProps } from "@refinedev/core";

export const ROUTES = {
  login: "/login",
  recover: "/auth/recover",
  profile: "/profile",
  profileEdit: "/profile/edit",

  dashboard: "/dashboard",

  businessUnits: "/business-units",
  businessUnitDetail: "/business-units/:id",
  teamsManagement: "/teams-management",
  teamManagementDetail: "/teams-management/:id",

  auditPlans: "/audit-plans",
  auditDetail: "/audit-plans/:id",
  auditWorkProgramDetail: "/audit-plans/:auditId/work-programs/:id",

  auditFlow: "/audit-flow",

  risks: "/risks",
  riskDetail: "/risks/:id",
  riskFlow: "/risk-flow",

  auditMeasurementClasses: "/audit-measurement-classes",
  auditMeasurementClassDetail: "/audit-measurement-classes/:id",
  auditCriticalities: "/audit-criticalities",
  auditCriticalityDetail: "/audit-criticalities/:id",

  assets: "/assets",
  assetDetail: "/assets/:id",

  thirdParties: "/third-parties",
  thirdPartyDetail: "/third-parties/:id",

  organizers: "/organizers",

  users: "/users",

  riskMeasurementClasses: "/risk-measurement-classes",
  riskMeasurementClassDetail: "/risk-measurement-classes/:id",
  riskMitigationStrategies: "/risk-mitigation-strategies",
  riskMitigationStrategyDetail: "/risk-mitigation-strategies/:id",

  riskRatings: "/risk-ratings",
  riskRatingDetail: "/risk-ratings/:id",
} as const;

export const RISKS_RESOURCE: ResourceProps = {
  name: "risks",
  list: ROUTES.risks,
  show: ROUTES.riskDetail,
};

export const BUSINESS_UNITS_RESOURCE: ResourceProps = {
  name: "business-units",
  list: ROUTES.businessUnits,
  show: ROUTES.businessUnitDetail,
};
export const BUSINESS_UNITS_SUB_RESOURCE_NAME = {
  processes: "processes",
  members: "members",
  invites: "invites",
};

export const TEAMS_MANAGEMENT_RESOURCE: ResourceProps = {
  name: "teams",
  list: ROUTES.teamsManagement,
  show: ROUTES.teamManagementDetail,
};

export const TEAMS_MANAGEMENT_SUB_RESOURCE_NAME = {
  members: "members",
  invites: "invites",
};

export const AUDIT_RESOURCE: ResourceProps = {
  name: "audits",
  list: ROUTES.auditPlans,
  show: ROUTES.auditDetail,
};
export const AUDIT_SUB_RESOURCE_NAME = {
  workPrograms: "audit-work-programs",
  tests: "tests",
  observations: "audit-observations",
};

export const USERS_RESOURCE: ResourceProps = {
  name: "users",
  list: ROUTES.users,
};

export const REGISTER_RESOURCE: ResourceProps = {
  name: "register",
};

export const PASSWORD_RESET_RESOURCE: ResourceProps = {
  name: "user/password/reset",
};

export const PASSWORD_RESET_CONFIRM_RESOURCE: ResourceProps = {
  name: "user/password/reset/confirm",
};

export const PASSWORD_RESET_VERIFY_RESOURCE: ResourceProps = {
  name: "user/password/reset/verify",
};

export const PASSWORD_RESET_RESEND_RESOURCE: ResourceProps = {
  name: "user/password/reset/resend",
};

export const AUDIT_MEASUREMENT_CLASSES_RESOURCE: ResourceProps = {
  name: "audit-measurement-classes",
  list: ROUTES.auditMeasurementClasses,
  show: ROUTES.auditMeasurementClassDetail,
};

export const AUDIT_MEASUREMENT_CLASSES_SUB_RESOURCE_NAME = {
  properties: "properties",
};

export const AUDIT_CRITICALITIES_RESOURCE: ResourceProps = {
  name: "audit-criticalities",
  list: ROUTES.auditCriticalities,
  show: ROUTES.auditCriticalityDetail,
};

export const AUDIT_CRITICALITIES_SUB_RESOURCE_NAME = {
  properties: "properties",
};

export const FILE_UPLOAD_RESOURCE: ResourceProps = {
  name: "uploads",
};

export const PROFILE_RESOURCE: ResourceProps = {
  name: "profile",
};

export const ASSETS_RESOURCE: ResourceProps = {
  name: "assets",
  list: ROUTES.assets,
  show: ROUTES.assetDetail,
};

export const ASSET_TYPES_RESOURCE: ResourceProps = {
  name: "asset-types",
};

export const CONTACTS_RESOURCE: ResourceProps = {
  name: "contacts",
};

export const UNSUPPORTED_PAGINATED_RESOURCES = [
  AUDIT_MEASUREMENT_CLASSES_RESOURCE.name,
  AUDIT_CRITICALITIES_RESOURCE.name,
  USERS_RESOURCE.name,
];

export const THIRD_PARTIES_RESOURCE: ResourceProps = {
  name: "third-parties",
  list: ROUTES.thirdParties,
  show: ROUTES.thirdPartyDetail,
};

export const THIRD_PARTY_TYPES_RESOURCE: ResourceProps = {
  name: "third-party-types",
};

export const ORGANIZERS_RESOURCE: ResourceProps = {
  name: "organizers",
  list: ROUTES.organizers,
};

export const THREATS_RESOURCE: ResourceProps = {
  name: "threats",
};

export const VULNERABILITIES_RESOURCE: ResourceProps = {
  name: "vulnerabilities",
};

export const TAGS_RESOURCE: ResourceProps = {
  name: "tags",
};

export const RISK_MEASUREMENT_CLASSES_RESOURCE: ResourceProps = {
  name: "risk-measurement-classes",
  list: ROUTES.riskMeasurementClasses,
  show: ROUTES.riskMeasurementClassDetail,
};

export const RISK_MEASUREMENT_PROPERTIES_RESOURCE: ResourceProps = {
  name: "risk-measurement-properties",
};

export const RISK_RATING_PROPERTIES_RESOURCE: ResourceProps = {
  name: "risk-rating-properties",
};

export const RISK_MITIGATION_STRATEGIES_RESOURCE: ResourceProps = {
  name: "risk-mitigation-strategies",
  list: ROUTES.riskMitigationStrategies,
  show: ROUTES.riskMitigationStrategyDetail,
};

export const RISK_RATINGS_RESOURCE: ResourceProps = {
  name: "risk-ratings",
  list: "/risk-ratings",
  show: "/risk-ratings/:id",
};

export const RISK_STATISTICS_RESOURCE: ResourceProps = {
  name: "risks/statistics",
};

export const AUDIT_OBSERVATIONS_RESOURCE: ResourceProps = {
  name: "audit-observations",
};

export const LOG_ENTRIES_RESOURCE: ResourceProps = {
  name: "log-entries",
};

export const RESOURCES: ResourceProps[] = [
  RISKS_RESOURCE,
  BUSINESS_UNITS_RESOURCE,
  TEAMS_MANAGEMENT_RESOURCE,
  AUDIT_RESOURCE,
  USERS_RESOURCE,
  REGISTER_RESOURCE,
  PASSWORD_RESET_RESOURCE,
  PASSWORD_RESET_CONFIRM_RESOURCE,
  PASSWORD_RESET_VERIFY_RESOURCE,
  PASSWORD_RESET_RESEND_RESOURCE,
  AUDIT_MEASUREMENT_CLASSES_RESOURCE,
  AUDIT_CRITICALITIES_RESOURCE,
  FILE_UPLOAD_RESOURCE,
  PROFILE_RESOURCE,
  ASSETS_RESOURCE,
  ASSET_TYPES_RESOURCE,
  CONTACTS_RESOURCE,
  THIRD_PARTIES_RESOURCE,
  THIRD_PARTY_TYPES_RESOURCE,
  ORGANIZERS_RESOURCE,
  THREATS_RESOURCE,
  VULNERABILITIES_RESOURCE,
  TAGS_RESOURCE,
  RISK_MEASUREMENT_CLASSES_RESOURCE,
  RISK_MEASUREMENT_PROPERTIES_RESOURCE,
  RISK_RATING_PROPERTIES_RESOURCE,
  RISK_MITIGATION_STRATEGIES_RESOURCE,
  RISK_RATINGS_RESOURCE,
  RISK_STATISTICS_RESOURCE,
  AUDIT_OBSERVATIONS_RESOURCE,
  LOG_ENTRIES_RESOURCE,
];
