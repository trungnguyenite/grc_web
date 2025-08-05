import { PlusSquareOutlined, UploadOutlined } from "@ant-design/icons";
import { RiskMeasurementClassCreateDrawer } from "@features-configuration/components/RiskMeasurementClasses/CreateDrawer";
import { RiskMeasurementClassesTable } from "@features-configuration/components/RiskMeasurementClasses/Table";
import { useTable } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import {
  BulkUploadModal,
  UserPermissionAccessChecker,
} from "@shared-components";
import { RISK_MEASUREMENT_CLASSES_RESOURCE } from "@shared-constants";
import { useBulkUpload, useUserPermissions } from "@shared-hooks";
import { Button, Flex, Space, Typography } from "antd";
import { useState } from "react";
import { RiskMeasurementClass } from "../types";

export const RiskMeasurementClassesPage = () => {
  const [createOpen, setCreateOpen] = useState(false);
  const t = useTranslate();
  const { canChangeRiskMeasurementClasses } = useUserPermissions();
  const {
    tableProps,
    tableQuery: { refetch },
  } = useTable<RiskMeasurementClass>({
    resource: RISK_MEASUREMENT_CLASSES_RESOURCE.name,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const {
    uploadFile,
    isLoading: bulkUploadLoading,
    isModalOpen: bulkUploadOpen,
    openModal: openBulkUploadModal,
    closeModal: closeBulkUploadModal,
  } = useBulkUpload({
    endpoint: `${RISK_MEASUREMENT_CLASSES_RESOURCE.name}/bulk-upload/`,
    onSuccess: refetch,
  });

  return (
    <UserPermissionAccessChecker
      requiredPermissions={["canChangeRiskMeasurementClasses"]}
    >
      <Flex align="center" justify="space-between" style={{ marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          {t("risk_measurement_classes.title")}
        </Typography.Title>
        {canChangeRiskMeasurementClasses() && (
          <Space>
            <Button icon={<UploadOutlined />} onClick={openBulkUploadModal}>
              {t("bulk_upload.risk_measurement_classes.button")}
            </Button>
            <Button
              type="primary"
              icon={<PlusSquareOutlined />}
              onClick={() => setCreateOpen(true)}
            >
              {t("common.create")}
            </Button>
          </Space>
        )}
      </Flex>
      <RiskMeasurementClassesTable
        tableProps={tableProps}
        canChangeRiskMeasurementClasses={canChangeRiskMeasurementClasses()}
      />
      {canChangeRiskMeasurementClasses() && (
        <RiskMeasurementClassCreateDrawer
          open={createOpen}
          onClose={() => setCreateOpen(false)}
        />
      )}
      {canChangeRiskMeasurementClasses() && (
        <BulkUploadModal
          visible={bulkUploadOpen}
          onClose={closeBulkUploadModal}
          onUpload={uploadFile}
          title={t("bulk_upload.risk_measurement_classes.title")}
          uploadDescription={t(
            "bulk_upload.risk_measurement_classes.description"
          )}
          templateUrl="/bulk-upload-templates/sample_risk_measurement_classes.csv"
          templateFileName="sample_risk_measurement_classes.csv"
          loading={bulkUploadLoading}
        />
      )}
    </UserPermissionAccessChecker>
  );
};
