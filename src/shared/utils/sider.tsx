import {
  ApartmentOutlined,
  AuditOutlined,
  BankOutlined,
  BuildOutlined,
  ExperimentOutlined,
  FileOutlined,
  NodeIndexOutlined,
  SettingOutlined,
  SolutionOutlined,
  TeamOutlined,
  UnorderedListOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { ROUTES } from "@shared-constants";
import { SiderMenuItem, UserRole, UserPermission } from "@shared-types";
import i18n from "@shared-utils/i18n";

export const getSiderMenuItems = (userPermission?: UserPermission): SiderMenuItem[] => {
  const userRole = userPermission?.role;
  const permissions = userPermission?.permission;
  const organizationMenuItems: SiderMenuItem[] = [];

  // Business Units - check view permission
  if (permissions?.canViewBusinessUnits) {
    organizationMenuItems.push({
      icon: <ApartmentOutlined />,
      label: i18n.t("sider.business_units"),
      key: ROUTES.businessUnits,
    });
  }

  // Assets - check view permission
  if (permissions?.canViewAssets) {
    organizationMenuItems.push({
      icon: <FileOutlined />,
      label: i18n.t("sider.assets"),
      key: ROUTES.assets,
    });
  }

  // Third Parties - check view permission
  if (permissions?.canViewThirdParties) {
    organizationMenuItems.push({
      icon: <SolutionOutlined />,
      label: i18n.t("sider.third_parties"),
      key: ROUTES.thirdParties,
    });
  }

  // Teams Management - check team change permission
  if (permissions?.canChangeTeams) {
    organizationMenuItems.push({
      icon: <TeamOutlined />,
      label: i18n.t("sider.teams_management"),
      key: ROUTES.teamsManagement,
    });
  }

  const adminChildren: SiderMenuItem[] = [];
  
  // Organizers - only for superuser
  if (userRole === UserRole.SUPERUSER) {
    adminChildren.push({
      icon: <BuildOutlined />,
      label: i18n.t("sider.organizers"),
      key: ROUTES.organizers,
    });
  }

  // Users - only for superuser
  if (userRole === UserRole.SUPERUSER) {
    adminChildren.push({
      icon: <UserOutlined />,
      label: i18n.t("sider.users"),
      key: ROUTES.users,
    });
  }

  const menuItems: SiderMenuItem[] = [];

  // Admin section - only show if user has admin children
  if (adminChildren.length > 0) {
    menuItems.push({
      label: i18n.t("sider.admin"),
      key: "admin",
      icon: <UserOutlined />,
      children: adminChildren,
    });
  }

  // Organization section - only show if user has organization menu items
  if (organizationMenuItems.length > 0) {
    menuItems.push({
      label: i18n.t("sider.organization"),
      key: "organization",
      icon: <BankOutlined />,
      children: organizationMenuItems,
    });
  }

  // Audit Management - check audit permissions
  const auditChildren: SiderMenuItem[] = [];
  
  if (permissions?.canAccessAllAuditProjects || permissions?.canViewAssignedAuditsOnly) {
    auditChildren.push({
      icon: <NodeIndexOutlined />,
      label: i18n.t("sider.audit_flow"),
      key: ROUTES.auditFlow,
    });
  }

  if (auditChildren.length > 0) {
    menuItems.push({
      label: i18n.t("sider.audit_management"),
      key: "audit-management",
      icon: <AuditOutlined />,
      children: auditChildren,
    });
  }

  // Risk Management - check risk permissions
  const riskChildren: SiderMenuItem[] = [];
  
  if (permissions?.canViewRisks) {
    riskChildren.push({
      icon: <NodeIndexOutlined />,
      label: i18n.t("sider.risk_flow"),
      key: ROUTES.riskFlow,
    });
  }

  if (riskChildren.length > 0) {
    menuItems.push({
      label: i18n.t("sider.risk_management"),
      key: "risk-management",
      icon: <UnorderedListOutlined />,
      children: riskChildren,
    });
  }

  // Configuration - check configuration permissions
  const configChildren: SiderMenuItem[] = [];
  
  if (permissions?.canChangeAuditMeasurementClasses) {
    configChildren.push({
      icon: <ExperimentOutlined />,
      label: i18n.t("sider.audit_measurement_classes"),
      key: ROUTES.auditMeasurementClasses,
    });
  }

  if (permissions?.canChangeAuditCriticalityRatings) {
    configChildren.push({
      icon: <ExperimentOutlined />,
      label: i18n.t("sider.audit_criticalities"),
      key: ROUTES.auditCriticalities,
    });
  }

  if (permissions?.canChangeRiskMeasurementClasses) {
    configChildren.push({
      icon: <ExperimentOutlined />,
      label: i18n.t("sider.risk_measurement_classes"),
      key: ROUTES.riskMeasurementClasses,
    });
  }

  if (permissions?.canChangeRiskRatings) {
    configChildren.push({
      icon: <ExperimentOutlined />,
      label: i18n.t("risk_ratings.title"),
      key: ROUTES.riskRatings,
    });
  }

  // Risk Mitigation Strategies - check if user can change risks (implies they can manage strategies)
  if (permissions?.canChangeRisks) {
    configChildren.push({
      icon: <ExperimentOutlined />,
      label: i18n.t("risk_mitigation_strategies.title"),
      key: ROUTES.riskMitigationStrategies,
    });
  }

  if (configChildren.length > 0) {
    menuItems.push({
      label: i18n.t("sider.configuration"),
      key: "configuration",
      icon: <SettingOutlined />,
      children: configChildren,
    });
  }

  return menuItems;
};
