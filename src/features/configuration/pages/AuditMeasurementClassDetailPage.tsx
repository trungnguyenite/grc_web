import { ArrowLeftOutlined, PlusSquareOutlined } from "@ant-design/icons";
import {
  AuditMeasurementClassPropertyCreateDrawer,
  AuditMeasurementClassPropertyCreateDrawerHandle,
  AuditMeasurementClassPropertyEditDrawer,
  AuditMeasurementClassPropertyEditDrawerHandle,
} from "@features-configuration/components";
import {
  AuditMeasurementClass,
  AuditMeasurementClassProperty,
} from "@features-configuration/types";
import { useTable } from "@refinedev/antd";
import { useNavigation, useOne, useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components";
import {
  AUDIT_MEASUREMENT_CLASSES_RESOURCE,
  AUDIT_MEASUREMENT_CLASSES_SUB_RESOURCE_NAME,
} from "@shared-constants";
import { Button, Card, Descriptions, Flex, Table, Typography } from "antd";
import { memo, useRef, useState } from "react";
import { useParams } from "react-router";

export const AuditMeasurementClassDetailPage = memo(() => {
  const translate = useTranslate();
  const { id } = useParams();
  const { goBack } = useNavigation();
  const [editPropertyId, setEditPropertyId] = useState<number | undefined>();
  const { data, isLoading } = useOne<AuditMeasurementClass>({
    resource: AUDIT_MEASUREMENT_CLASSES_RESOURCE.name,
    id: id as string,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const { tableProps: propertiesTableProps } =
    useTable<AuditMeasurementClassProperty>({
      resource: AUDIT_MEASUREMENT_CLASSES_RESOURCE.name,
      meta: {
        id,
        subResource: AUDIT_MEASUREMENT_CLASSES_SUB_RESOURCE_NAME.properties,
      },
      queryOptions: {
        enabled: !!id,
      },
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });

  const isPropertiesLoading = propertiesTableProps.loading;
  const isPropertiesError = false;

  const record = data?.data;

  const createPropertyDrawerRef =
    useRef<AuditMeasurementClassPropertyCreateDrawerHandle>(null);
  const editPropertyDrawerRef =
    useRef<AuditMeasurementClassPropertyEditDrawerHandle>(null);

  if (!record) return null;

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
          {translate("audit_measurement_classes.detail.title")}
        </Typography.Title>
      </Flex>

      <Card style={{ marginBottom: 16 }} loading={isLoading}>
        <Descriptions
          column={{ xs: 1, sm: 1, md: 1, lg: 2, xl: 2, xxl: 2 }}
          bordered
        >
          <Descriptions.Item
            label={translate("audit_measurement_classes.table.name")}
          >
            {record.name}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("audit_measurement_classes.table.slug")}
          >
            {record.slug}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("audit_measurement_classes.table.order")}
          >
            {record.order}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card>
        <Flex justify="space-between" align="center">
          <Typography.Title level={5} style={{ marginBottom: 16 }}>
            {translate("audit_measurement_classes.detail.properties")}
          </Typography.Title>
          <Button
            type="primary"
            style={{ marginBottom: 16 }}
            onClick={() => createPropertyDrawerRef.current?.show()}
            icon={<PlusSquareOutlined />}
          >
            {translate("common.create")}
          </Button>
        </Flex>
        <Table
          {...propertiesTableProps}
          rowKey="id"
          loading={isPropertiesLoading}
          bordered
          pagination={false}
          locale={{
            emptyText: isPropertiesError
              ? translate("common.error")
              : translate("common.not_found"),
          }}
          scroll={{ x: true }}
        >
          <Table.Column<AuditMeasurementClassProperty>
            title={translate("audit_measurement_classes.detail.property_name")}
            dataIndex="name"
            key="name"
          />
          <Table.Column<AuditMeasurementClassProperty>
            title={translate("audit_measurement_classes.detail.property_slug")}
            dataIndex="slug"
            key="slug"
          />
          <Table.Column<AuditMeasurementClassProperty>
            title={translate("audit_measurement_classes.detail.property_value")}
            dataIndex="value"
            key="value"
          />
          <Table.Column<AuditMeasurementClassProperty>
            title={translate(
              "audit_measurement_classes.detail.property_description"
            )}
            dataIndex="description"
            key="description"
          />
          <Table.Column<AuditMeasurementClassProperty>
            title={translate("common.actions")}
            key="actions"
            align="center"
            fixed="right"
            render={(_, record) => (
              <ActionsColumnTable
                recordItemId={record.id}
                resourceName={AUDIT_MEASUREMENT_CLASSES_RESOURCE.name}
                meta={{
                  id,
                  subResource:
                    AUDIT_MEASUREMENT_CLASSES_SUB_RESOURCE_NAME.properties,
                }}
                handleEdit={() => {
                  editPropertyDrawerRef.current?.show(record.id);
                  setEditPropertyId(record.id);
                }}
                hasView={false}
                hasEdit
                hasDelete
              />
            )}
          />
        </Table>
      </Card>

      <AuditMeasurementClassPropertyCreateDrawer
        ref={createPropertyDrawerRef}
        measurementClassId={id as string}
      />

      <AuditMeasurementClassPropertyEditDrawer
        ref={editPropertyDrawerRef}
        measurementClassId={id}
        propertyId={editPropertyId}
      />
    </>
  );
});
