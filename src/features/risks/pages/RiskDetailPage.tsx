import { ArrowLeftOutlined, HistoryOutlined } from "@ant-design/icons";
import type { RiskRating } from "@features-configuration/types/risk-rating";
import type { RiskRatingProperty } from "@features-configuration/types/risk-rating-property";
import {
  LogEntriesModal,
  LogEntriesModalRef,
} from "@features-log-entries/components";
import { LogEntryModel } from "@features-log-entries/types";
import { evaluateRiskRatingFormula } from "@features-risks/utils";
import {
  useList,
  useNavigation,
  useOne,
  useShow,
  useTranslate,
} from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import {
  ASSETS_RESOURCE,
  BUSINESS_UNITS_RESOURCE,
  COLUMNS_RESPONSIVE,
  RISK_RATINGS_RESOURCE,
  RISKS_RESOURCE,
  TAGS_RESOURCE,
  THREATS_RESOURCE,
  USERS_RESOURCE,
  VULNERABILITIES_RESOURCE,
} from "@shared-constants";
import { formatStandardDate } from "@shared-utils/dates";
import { getContrastTextColor } from "@shared-utils/display";
import { Button, Card, Descriptions, Flex, Spin, Tag, Typography } from "antd";
import { memo, useRef } from "react";
import { useParams } from "react-router";
import type { Risk } from "../types";

export const RiskDetailPage = memo(() => {
  const { id } = useParams<{ id: string }>();
  const t = useTranslate();
  const { goBack } = useNavigation();
  const logModalRef = useRef<LogEntriesModalRef>(null);

  const {
    query: { data, isLoading },
  } = useShow<Risk>({
    resource: RISKS_RESOURCE.name,
    id,
  });

  const risk = data?.data;

  const handleViewLogs = () => {
    if (id) {
      logModalRef.current?.show(
        LogEntryModel.RISK,
        parseInt(id),
        t("risks.logs.title", "Risk Activity Log")
      );
    }
  };

  // Fetch related entities by ids
  const { data: threatsData } = useList({
    resource: THREATS_RESOURCE.name,
    filters: risk?.threat_ids?.length
      ? [{ field: "id", operator: "in", value: risk.threat_ids }]
      : undefined,
    queryOptions: { enabled: !!risk?.threat_ids?.length },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const { data: vulnerabilitiesData } = useList({
    resource: VULNERABILITIES_RESOURCE.name,
    filters: risk?.vulnerability_ids?.length
      ? [{ field: "id", operator: "in", value: risk.vulnerability_ids }]
      : undefined,
    queryOptions: { enabled: !!risk?.vulnerability_ids?.length },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const { data: tagsData } = useList({
    resource: TAGS_RESOURCE.name,
    filters: risk?.tag_ids?.length
      ? [{ field: "id", operator: "in", value: risk.tag_ids }]
      : undefined,
    queryOptions: { enabled: !!risk?.tag_ids?.length },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const { data: assetsData } = useList({
    resource: ASSETS_RESOURCE.name,
    filters: risk?.asset_ids?.length
      ? [{ field: "id", operator: "in", value: risk.asset_ids }]
      : undefined,
    queryOptions: { enabled: !!risk?.asset_ids?.length },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const { data: businessUnitsData } = useList({
    resource: BUSINESS_UNITS_RESOURCE.name,
    filters: risk?.business_unit_ids?.length
      ? [{ field: "id", operator: "in", value: risk.business_unit_ids }]
      : undefined,
    queryOptions: { enabled: !!risk?.business_unit_ids?.length },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const { data: workflowOwnerData } = useOne({
    resource: USERS_RESOURCE.name,
    id:
      typeof risk?.workflow_owner === "number"
        ? risk.workflow_owner
        : undefined,
    queryOptions: { enabled: typeof risk?.workflow_owner === "number" },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  // Fetch all risk ratings
  const { data: riskRatingsData } = useList({
    resource: RISK_RATINGS_RESOURCE.name,
    queryOptions: { keepPreviousData: true },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const riskRatings: RiskRating[] =
    (riskRatingsData?.data as RiskRating[]) || [];

  if (isLoading) {
    return (
      <Flex align="center" justify="center" style={{ height: "100vh" }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (!risk) {
    return (
      <Flex
        align="center"
        justify="center"
        style={{ height: "100vh" }}
        vertical
      >
        <Typography.Title level={4}>{t("common.not_found")}</Typography.Title>
        <Button onClick={goBack} icon={<ArrowLeftOutlined />}>
          {t("common.back")}
        </Button>
      </Flex>
    );
  }

  return (
    <UserPermissionAccessChecker requiredPermissions={["canViewRisks"]}>
      <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
        <Flex align="center" gap={16}>
          <Button icon={<ArrowLeftOutlined />} onClick={goBack}>
            {t("common.back")}
          </Button>
          <Typography.Title level={3} style={{ marginBottom: 0 }}>
            {t("risks.detail.title", "Risk Detail")}
          </Typography.Title>
        </Flex>
        <Button
          icon={<HistoryOutlined />}
          onClick={handleViewLogs}
          type="default"
        >
          {t("common.view_logs", "View Logs")}
        </Button>
      </Flex>
      <Card>
        <Descriptions column={COLUMNS_RESPONSIVE} bordered>
          <Descriptions.Item label={t("risks.fields.title", "Title")}>
            {risk.title}
          </Descriptions.Item>
          <Descriptions.Item
            label={t("risks.fields.description", "Description")}
          >
            {risk.description}
          </Descriptions.Item>
          <Descriptions.Item label={t("risks.fields.risk_type", "Risk Type")}>
            {risk.risk_type === "third_party"
              ? t("risks.options.risk_type.third_party", "Third Party Risk")
              : risk.risk_type === "asset"
              ? t("risks.options.risk_type.asset", "Asset Risk")
              : risk.risk_type === "business"
              ? t("risks.options.risk_type.business", "Business Risk")
              : risk.risk_type ?? ""}
          </Descriptions.Item>
          <Descriptions.Item label={t("risks.fields.review", "Review Date")}>
            {formatStandardDate(risk.review)}
          </Descriptions.Item>
          <Descriptions.Item
            label={t("risks.fields.workflow_owner", "Workflow Owner")}
          >
            {workflowOwnerData?.data?.fullname ||
              workflowOwnerData?.data?.email ||
              risk.workflow_owner ||
              "-"}
          </Descriptions.Item>
          <Descriptions.Item label={t("risks.fields.threat_ids", "Threats")}>
            {threatsData?.data?.length
              ? threatsData.data.map((threat) => (
                  <Tag key={threat.id}>{threat.name}</Tag>
                ))
              : "-"}
          </Descriptions.Item>
          <Descriptions.Item
            label={t(
              "risks.fields.description_threats",
              "Description of Threats"
            )}
          >
            {risk.description_threats}
          </Descriptions.Item>
          <Descriptions.Item
            label={t("risks.fields.vulnerability_ids", "Vulnerabilities")}
          >
            {vulnerabilitiesData?.data?.length
              ? vulnerabilitiesData.data.map((vuln) => (
                  <Tag key={vuln.id}>{vuln.name}</Tag>
                ))
              : "-"}
          </Descriptions.Item>
          <Descriptions.Item
            label={t(
              "risks.fields.description_vulnerabilities",
              "Description of Vulnerabilities"
            )}
          >
            {risk.description_vulnerabilities}
          </Descriptions.Item>
          <Descriptions.Item label={t("risks.fields.tag_ids", "Tags")}>
            {tagsData?.data?.length
              ? tagsData.data.map((tag) => <Tag key={tag.id}>{tag.name}</Tag>)
              : "-"}
          </Descriptions.Item>
          <Descriptions.Item
            label={t("risks.fields.business_unit_ids", "Business Units")}
          >
            {businessUnitsData?.data?.length
              ? businessUnitsData.data.map((bu) => (
                  <Tag key={bu.id}>{bu.name}</Tag>
                ))
              : "-"}
          </Descriptions.Item>
          <Descriptions.Item label={t("risks.fields.asset_ids", "Assets")}>
            {assetsData?.data?.length
              ? assetsData.data.map((asset) => (
                  <Tag key={asset.id}>{asset.name}</Tag>
                ))
              : "-"}
          </Descriptions.Item>
          <Descriptions.Item
            label={t(
              "risks.fields.risk_mitigation_strategy_id",
              "Risk Mitigation Strategy"
            )}
          >
            {risk.risk_mitigation_strategy &&
            typeof risk.risk_mitigation_strategy === "object" &&
            "name" in risk.risk_mitigation_strategy &&
            risk.risk_mitigation_strategy.name
              ? String(risk.risk_mitigation_strategy.name)
              : "-"}
          </Descriptions.Item>
          {/* Ratings Section */}
          {riskRatings.map((rating: RiskRating) => {
            const result = evaluateRiskRatingFormula(rating.formula, risk);
            let matchedProp: RiskRatingProperty | undefined =
              rating.properties.find((prop: RiskRatingProperty) => {
                if (typeof prop.value === "string") {
                  const val = parseFloat(prop.value);
                  return !isNaN(val) && val === result;
                }
                return false;
              });
            if (!matchedProp) {
              matchedProp = rating.properties.find(
                (prop: RiskRatingProperty) => {
                  if (
                    typeof prop.value === "string" &&
                    prop.value.includes("-")
                  ) {
                    const [min, max] = prop.value.split("-").map(Number);
                    return (
                      !isNaN(min) &&
                      !isNaN(max) &&
                      result !== null &&
                      result >= min &&
                      result <= max
                    );
                  }
                  return false;
                }
              );
            }
            return (
              <Descriptions.Item key={rating.id} label={rating.name}>
                {matchedProp ? (
                  <Flex
                    align="center"
                    justify="center"
                    style={{
                      backgroundColor: matchedProp.color || undefined,
                      color: getContrastTextColor(matchedProp.color),
                      borderRadius: 4,
                      minHeight: 28,
                      minWidth: 60,
                      fontWeight: 500,
                      display: "inline-flex",
                      padding: "0 8px",
                    }}
                  >
                    {matchedProp.name}
                  </Flex>
                ) : result !== null && result !== undefined ? (
                  result
                ) : (
                  "-"
                )}
              </Descriptions.Item>
            );
          })}
        </Descriptions>
      </Card>

      <LogEntriesModal ref={logModalRef} />
    </UserPermissionAccessChecker>
  );
});
