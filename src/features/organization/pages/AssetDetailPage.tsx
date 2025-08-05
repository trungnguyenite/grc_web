import { ArrowLeftOutlined, HistoryOutlined } from "@ant-design/icons";
import {
  LogEntriesModal,
  LogEntriesModalRef,
} from "@features-log-entries/components";
import { LogEntryModel } from "@features-log-entries/types";
import { useNavigation, useShow, useTranslate } from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import { ASSETS_RESOURCE } from "@shared-constants";
import { formatStandardDate } from "@shared-utils";
import { Button, Card, Descriptions, Flex, Spin, Tag, Typography } from "antd";
import { memo, useRef } from "react";
import { useParams } from "react-router";
import { Asset } from "../types";

export const AssetDetailPage = memo(() => {
  const { id } = useParams<{ id: string }>();
  const translate = useTranslate();
  const { goBack } = useNavigation();
  const logModalRef = useRef<LogEntriesModalRef>(null);

  const {
    query: { data, isLoading },
  } = useShow<Asset>({
    resource: ASSETS_RESOURCE.name,
    id,
  });

  const asset = data?.data;

  const handleViewLogs = () => {
    if (id) {
      logModalRef.current?.show(
        LogEntryModel.ASSET,
        parseInt(id),
        translate("assets.logs.title", "Asset Activity Log")
      );
    }
  };

  if (isLoading) {
    return (
      <Flex align="center" justify="center" style={{ height: "100vh" }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (!asset) {
    return (
      <Flex
        align="center"
        justify="center"
        style={{ height: "100vh" }}
        vertical
      >
        <Typography.Title level={4}>
          {translate("common.not_found")}
        </Typography.Title>
        <Button onClick={goBack} icon={<ArrowLeftOutlined />}>
          {translate("common.back")}
        </Button>
      </Flex>
    );
  }

  return (
    <UserPermissionAccessChecker requiredPermissions={["canViewAssets"]}>
      <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
        <Flex align="center" gap={16}>
          <Button icon={<ArrowLeftOutlined />} onClick={goBack}>
            {translate("common.back")}
          </Button>
          <Typography.Title level={3} style={{ marginBottom: 0 }}>
            {asset.name}
          </Typography.Title>
        </Flex>
        <Button
          icon={<HistoryOutlined />}
          onClick={handleViewLogs}
          type="default"
        >
          {translate("common.view_logs", "View Logs")}
        </Button>
      </Flex>

      <Card>
        <Descriptions
          title={translate("assets.detail.info", "Asset Information")}
          column={{ xs: 1, sm: 1, md: 1, lg: 2, xl: 2, xxl: 2 }}
          layout="horizontal"
          bordered
        >
          <Descriptions.Item
            label={translate("assets.create.name", "Asset Name")}
          >
            {asset.name}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("assets.create.description", "Description")}
          >
            {asset.description || "-"}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("assets.create.asset_type", "Asset Type")}
          >
            {asset.asset_type ?? "-"}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate(
              "assets.create.reviewer_contact",
              "Reviewer Contact"
            )}
          >
            {renderContact(asset.reviewer_contact)}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("assets.create.grc_contact", "GRC Contact")}
          >
            {renderContact(asset.grc_contact)}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("business_units.title", "Business Units")}
          >
            {renderBusinessUnits(asset.business_units)}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate(
              "assets.edit.next_review_date",
              "Next Review Date"
            )}
          >
            {asset.next_review_date
              ? formatStandardDate(asset.next_review_date)
              : "-"}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <LogEntriesModal ref={logModalRef} />
    </UserPermissionAccessChecker>
  );
});

function renderBusinessUnits(businessUnits: Asset["business_units"]) {
  if (!businessUnits?.length) return "-";
  return (
    <>
      {businessUnits.map((bu) => (
        <Tag key={bu.id}>{bu.name}</Tag>
      ))}
    </>
  );
}

function renderContact(
  contact: Asset["reviewer_contact"] | Asset["grc_contact"]
) {
  if (!contact) return "-";
  const users = contact.users;
  const teams = contact.teams;
  const userNames = users.map((u) => u.fullname || u.email || u.id);
  const teamNames = teams.map((t) => t.name || t.id);
  return userNames.concat(teamNames).join(", ");
}
