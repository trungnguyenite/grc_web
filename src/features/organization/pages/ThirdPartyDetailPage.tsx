import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigation, useShow, useTranslate } from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import { THIRD_PARTIES_RESOURCE } from "@shared-constants";
import { formatStandardDate } from "@shared-utils";
import { Button, Card, Descriptions, Flex, Spin, Typography } from "antd";
import { memo } from "react";
import { useParams } from "react-router";
import type { ThirdParty } from "../types/third-parties";

export const ThirdPartyDetailPage = memo(() => {
  const { id } = useParams<{ id: string }>();
  const t = useTranslate();
  const { goBack } = useNavigation();

  const {
    query: { data, isLoading },
  } = useShow<ThirdParty>({
    resource: THIRD_PARTIES_RESOURCE.name,
    id,
  });

  const thirdParty = data?.data;

  if (isLoading) {
    return (
      <Flex align="center" justify="center" style={{ height: "100vh" }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (!thirdParty) {
    return (
      <Flex
        align="center"
        justify="center"
        style={{ height: "100vh" }}
        vertical
      >
        <Typography.Title level={4}>
          {t("common.not_found", "Not Found")}
        </Typography.Title>
        <Button onClick={goBack} icon={<ArrowLeftOutlined />}>
          {t("common.back", "Back")}
        </Button>
      </Flex>
    );
  }

  return (
    <UserPermissionAccessChecker requiredPermissions={["canViewThirdParties"]}>
      <Flex
        justify="start"
        align="center"
        style={{ marginBottom: 16 }}
        gap={16}
      >
        <Button icon={<ArrowLeftOutlined />} onClick={goBack}>
          {t("common.back", "Back")}
        </Button>
        <Typography.Title level={3} style={{ marginBottom: 0 }}>
          {thirdParty.name}
        </Typography.Title>
      </Flex>
      <Card>
        <Descriptions
          title={t("third_parties.detail.info", "Third Party Information")}
          column={{ xs: 1, sm: 1, md: 1, lg: 2, xl: 2, xxl: 2 }}
          layout="horizontal"
          bordered
        >
          <Descriptions.Item
            label={t("third_parties.create.name", "Third Party Name")}
          >
            {thirdParty.name}
          </Descriptions.Item>
          <Descriptions.Item
            label={t("third_parties.create.description", "Description")}
          >
            {thirdParty.description || "-"}
          </Descriptions.Item>
          <Descriptions.Item
            label={t(
              "third_parties.create.third_party_type",
              "Third Party Type"
            )}
          >
            {thirdParty.third_party_type?.name || "-"}
          </Descriptions.Item>
          <Descriptions.Item
            label={t(
              "third_parties.create.reviewer_contact",
              "Reviewer Contact"
            )}
          >
            {renderContact(thirdParty.reviewer_contact)}
          </Descriptions.Item>
          <Descriptions.Item
            label={t(
              "third_parties.create.third_party_contact",
              "Third Party Contact"
            )}
          >
            {renderContact(thirdParty.third_party_contact)}
          </Descriptions.Item>
          <Descriptions.Item
            label={t(
              "third_parties.create.required_controls",
              "Required Controls for the Suppliers"
            )}
          >
            {thirdParty.required_controls || "-"}
          </Descriptions.Item>
          <Descriptions.Item
            label={t(
              "third_parties.create.supplier_contract_link",
              "Link Supplier Contract"
            )}
          >
            {thirdParty.supplier_contract_link || "-"}
          </Descriptions.Item>
          <Descriptions.Item label={t("common.created_at", "Created At")}>
            {formatStandardDate(thirdParty.created_at)}
          </Descriptions.Item>
          <Descriptions.Item label={t("common.updated_at", "Updated At")}>
            {formatStandardDate(thirdParty.updated_at)}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </UserPermissionAccessChecker>
  );
});

function renderContact(contact: ThirdParty["reviewer_contact"]) {
  if (!contact) return "-";
  const users = contact.users;
  const teams = contact.teams;
  const userNames = users.map((u) => u.fullname || u.email || u.id);
  const teamNames = teams.map((t) => t.name || t.id);
  return userNames.concat(teamNames).join(", ");
}
