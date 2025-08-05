import { PlusSquareOutlined, UploadOutlined } from "@ant-design/icons";
import { RiskMeasurementPropertyCreateDrawer } from "@features-configuration/components/RiskMeasurementProperties/CreateDrawer";
import { RiskMeasurementPropertyEditDrawer } from "@features-configuration/components/RiskMeasurementProperties/EditDrawer";
import { RiskMeasurementClass } from "@features-configuration/types";
import { useOne, useTranslate } from "@refinedev/core";
import { ActionsColumnTable, BulkUploadModal } from "@shared-components";
import {
  COLUMNS_RESPONSIVE,
  RISK_MEASUREMENT_CLASSES_RESOURCE,
  RISK_MEASUREMENT_PROPERTIES_RESOURCE,
} from "@shared-constants";
import { useBulkUpload } from "@shared-hooks";
import { Button, Card, Descriptions, Table, Space } from "antd";
import { useState } from "react";
import { useParams } from "react-router";

export const RiskMeasurementClassDetailPage = () => {
  const { id } = useParams();
  const t = useTranslate();
  const [createOpen, setCreateOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const { data, isLoading, refetch } = useOne<RiskMeasurementClass>({
    resource: RISK_MEASUREMENT_CLASSES_RESOURCE.name,
    id: id as string,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const record = data?.data;

  const {
    uploadFile,
    isLoading: bulkUploadLoading,
    isModalOpen: bulkUploadOpen,
    openModal: openBulkUploadModal,
    closeModal: closeBulkUploadModal,
  } = useBulkUpload({
    endpoint: `${RISK_MEASUREMENT_PROPERTIES_RESOURCE.name}/bulk-upload/`,
    onSuccess: refetch,
  });

  if (!record) {
    return null;
  }

  return (
    <>
      <Card
        loading={isLoading}
        title={
          t("risk_measurement_classes.detail.title") ||
          "Risk Measurement Class Details"
        }
      >
        <Descriptions bordered column={COLUMNS_RESPONSIVE} size="small">
          <Descriptions.Item label={t("risk_measurement_classes.table.name")}>
            {record.name}
          </Descriptions.Item>
          <Descriptions.Item label={t("risk_measurement_classes.table.slug")}>
            {record.slug}
          </Descriptions.Item>
          <Descriptions.Item label={t("risk_measurement_classes.table.order")}>
            {record.order}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card
        title={t("risk_measurement_classes.detail.properties") || "Properties"}
        style={{ marginTop: 24 }}
        extra={
          <Space>
            <Button
              icon={<UploadOutlined />}
              onClick={openBulkUploadModal}
            >
              {t("bulk_upload.risk_measurement_properties.button")}
            </Button>
            <Button
              type="primary"
              icon={<PlusSquareOutlined />}
              onClick={() => setCreateOpen(true)}
            >
              {t("risk_measurement_classes.detail.create_property") ||
                "Create Property"}
            </Button>
          </Space>
        }
      >
        <Table
          dataSource={record.properties}
          rowKey="id"
          pagination={false}
          size="small"
        >
          <Table.Column
            title={t("risk_measurement_classes.detail.property_name") || "Name"}
            dataIndex="name"
          />
          <Table.Column
            title={t("risk_measurement_classes.detail.property_slug") || "Slug"}
            dataIndex="slug"
          />
          <Table.Column
            title={
              t("risk_measurement_classes.detail.property_value") || "Value"
            }
            dataIndex="value"
          />
          <Table.Column
            title={
              t("risk_measurement_classes.detail.property_description") ||
              "Description"
            }
            dataIndex="description"
          />
          <Table.Column
            title={t("risk_measurement_classes.detail.property_display_value")}
            dataIndex="display_value"
          />
          <Table.Column
            title={t("common.actions")}
            key="actions"
            align="center"
            render={(_, property) => (
              <ActionsColumnTable
                recordItemId={property.id}
                resourceName={RISK_MEASUREMENT_PROPERTIES_RESOURCE.name}
                hasView={false}
                hasEdit
                hasDelete
                handleEdit={() => setEditId(property.id)}
                onDeleteSuccess={refetch}
              />
            )}
          />
        </Table>
        <RiskMeasurementPropertyCreateDrawer
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          classId={Number(id)}
          onSuccess={refetch}
        />
        <RiskMeasurementPropertyEditDrawer
          open={!!editId}
          onClose={() => setEditId(null)}
          propertyId={editId}
          classId={Number(id)}
          onSuccess={refetch}
        />
        <BulkUploadModal
          visible={bulkUploadOpen}
          onClose={closeBulkUploadModal}
          onUpload={uploadFile}
          title={t("bulk_upload.risk_measurement_properties.title")}
          uploadDescription={t("bulk_upload.risk_measurement_properties.description")}
          templateUrl="/bulk-upload-templates/sample_risk_mersurement_properties.csv"
          templateFileName="sample_risk_mersurement_properties.csv"
          loading={bulkUploadLoading}
        />
      </Card>
    </>
  );
};
