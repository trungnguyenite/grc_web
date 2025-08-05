import { ROUTES } from "./resources";

/**
 * Routes that require organizer access
 * Users without team assignments (organizer association) will be blocked from accessing these routes
 */
export const ORGANIZER_REQUIRED_ROUTES = [
  // Configuration Management
  ROUTES.auditMeasurementClasses,
  ROUTES.auditMeasurementClassDetail,
  ROUTES.auditCriticalities,
  ROUTES.auditCriticalityDetail,
  ROUTES.riskMeasurementClasses,
  ROUTES.riskMeasurementClassDetail,
  ROUTES.riskMitigationStrategies,
  ROUTES.riskMitigationStrategyDetail,
  ROUTES.riskRatings,
  ROUTES.riskRatingDetail,

  // Organization Management
  ROUTES.businessUnits,
  ROUTES.businessUnitDetail,

  // Asset Management
  ROUTES.assets,
  ROUTES.assetDetail,

  // Third Party Management
  ROUTES.thirdParties,
  ROUTES.thirdPartyDetail,

  // Organizer Management
  ROUTES.organizers,

  // Audit Management (all audit-related features require organizer access)
  ROUTES.auditPlans,
  ROUTES.auditDetail,
  ROUTES.auditWorkProgramDetail,
  ROUTES.auditFlow,

  // Risk Management (all risk-related features require organizer access)
  ROUTES.risks,
  ROUTES.riskDetail,
  ROUTES.riskFlow,
] as const;

/**
 * Helper function to check if a route requires organizer access
 */
export const isOrganizerRequiredRoute = (routePath: string): boolean => {
  return ORGANIZER_REQUIRED_ROUTES.includes(routePath as typeof ORGANIZER_REQUIRED_ROUTES[number]);
};
