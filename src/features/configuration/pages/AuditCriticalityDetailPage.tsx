import { ArrowLeftOutlined, PlusSquareOutlined } from "@ant-design/icons";
import {
  AuditCriticalityPropertyCreateDrawer,
  AuditCriticalityPropertyEditDrawer,
} from "@features-configuration/components";
import { useNavigation, useShow, useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components";
import {
  AUDIT_CRITICALITIES_RESOURCE,
  AUDIT_CRITICALITIES_SUB_RESOURCE_NAME,
  COLUMNS_RESPONSIVE,
} from "@shared-constants";
import { getContrastTextColor } from "@shared-utils";
import { Button, Card, Descriptions, Flex, Table, Typography } from "antd";
import { memo, useRef, useState } from "react";
import { useParams } from "react-router";
import { AuditCriticality, AuditCriticalityProperty } from "../types";

type CreatePropertyDrawerHandle = {
  show: () => void;
  close: () => void;
};

type EditPropertyDrawerHandle = {
  show: (id: number) => void;
  close: () => void;
};

export const AuditCriticalityDetailPage = memo(() => {
  const translate = useTranslate();
  const { id } = useParams();
  const { goBack } = useNavigation();
  const {
    query: { data },
  } = useShow<AuditCriticality>({
    resource: AUDIT_CRITICALITIES_RESOURCE.name,
    id,
    queryOptions: {
      enabled: !!id,
    },
  });
  const [editPropertyId, setEditPropertyId] = useState<number | undefined>();
  const createDrawerRef = useRef<CreatePropertyDrawerHandle>(null);
  const editDrawerRef = useRef<EditPropertyDrawerHandle>(null);

  const criticality = data?.data;

  return (
    <>
      <Flex
        justify="start"
        align="center"
        style={{ marginBottom: 16 }}
        gap={16}
      >
        <Button icon={<ArrowLeftOutlined />} onClick={goBack}>
          {translate("common.back")}
        </Button>
        <Typography.Title level={3} style={{ marginBottom: 0 }}>
          {translate("audit_criticalities.detail.title")}
        </Typography.Title>
      </Flex>
      <Card style={{ marginBottom: 24 }}>
        <Descriptions column={COLUMNS_RESPONSIVE} bordered size="small">
          <Descriptions.Item
            label={translate("audit_criticalities.table.name")}
          >
            {criticality?.name}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("audit_criticalities.table.slug")}
          >
            {criticality?.slug}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("audit_criticalities.table.formula")}
          >
            {criticality?.formula}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("audit_criticalities.table.order")}
          >
            {criticality?.order}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("audit_criticalities.detail.organizer")}
          >
            {criticality?.organizer}
          </Descriptions.Item>
        </Descriptions>
      </Card>
      <Card
        title={translate("audit_criticalities.detail.properties")}
        extra={
          <Button
            type="primary"
            icon={<PlusSquareOutlined />}
            onClick={() => createDrawerRef.current?.show()}
          >
            {translate("common.create")}
          </Button>
        }
      >
        <Table<AuditCriticalityProperty>
          dataSource={criticality?.properties || []}
          rowKey="id"
          scroll={{ x: true }}
        >
          <Table.Column<AuditCriticalityProperty>
            title={translate("audit_criticalities.detail.property_name")}
            dataIndex="name"
          />
          <Table.Column<AuditCriticalityProperty>
            title={translate("audit_criticalities.detail.property_slug")}
            dataIndex="slug"
          />
          <Table.Column<AuditCriticalityProperty>
            title={translate("audit_criticalities.detail.property_value")}
            dataIndex="value"
          />
          <Table.Column<AuditCriticalityProperty>
            title={translate("audit_criticalities.detail.property_color")}
            dataIndex="color"
            render={(color) => (
              <Flex
                align="center"
                justify="center"
                style={{
                  background: color,
                  color: getContrastTextColor(color),
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                }}
              >
                {color}
              </Flex>
            )}
          />
          <Table.Column<AuditCriticalityProperty>
            title={translate(
              "audit_criticalities.detail.property_criticality_rating"
            )}
            dataIndex="criticality_rating"
          />
          <Table.Column<AuditCriticalityProperty>
            title={translate("common.actions")}
            key="actions"
            align="center"
            fixed="right"
            render={(_, record) => (
              <ActionsColumnTable
                recordItemId={record.id}
                resourceName={AUDIT_CRITICALITIES_RESOURCE.name}
                meta={{
                  id,
                  subResource: AUDIT_CRITICALITIES_SUB_RESOURCE_NAME.properties,
                }}
                handleEdit={() => {
                  setEditPropertyId(record.id);
                  editDrawerRef.current?.show(record.id);
                }}
                hasEdit
                hasDelete
                hasView={false}
              />
            )}
          />
        </Table>
      </Card>

      <AuditCriticalityPropertyCreateDrawer
        ref={createDrawerRef}
        criticalityId={id}
      />

      <AuditCriticalityPropertyEditDrawer
        ref={editDrawerRef}
        criticalityId={criticality?.id}
        propertyId={editPropertyId}
      />
    </>
  );
});
