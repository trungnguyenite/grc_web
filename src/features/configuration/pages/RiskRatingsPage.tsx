import { PlusSquareOutlined, UploadOutlined } from "@ant-design/icons";
import {
  RiskRatingCreateDrawer,
  RiskRatingEditDrawer,
} from "@features-configuration/components";
import { RiskRating } from "@features-configuration/types";
import { useTable } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import {
  ActionsColumnTable,
  BulkUploadModal,
  UserPermissionAccessChecker,
} from "@shared-components";
import { RISK_RATINGS_RESOURCE } from "@shared-constants";
import { useBulkUpload, useUserPermissions } from "@shared-hooks";
import { Button, Flex, Space, Table, Typography } from "antd";
import { useCallback, useState } from "react";

export const RiskRatingsPage = () => {
  const t = useTranslate();
  const { canChangeRiskRatings } = useUserPermissions();
  const {
    tableProps,
    tableQuery: { refetch },
  } = useTable<RiskRating>({
    resource: RISK_RATINGS_RESOURCE.name,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const [createOpen, setCreateOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const {
    uploadFile,
    isLoading: bulkUploadLoading,
    isModalOpen: bulkUploadOpen,
    openModal: openBulkUploadModal,
    closeModal: closeBulkUploadModal,
  } = useBulkUpload({
    endpoint: `${RISK_RATINGS_RESOURCE.name}/bulk-upload/`,
    onSuccess: refetch,
  });

  const handleEdit = useCallback((id: number) => setEditId(id), []);
  const handleCloseEdit = useCallback(() => setEditId(null), []);

  return (
    <UserPermissionAccessChecker requiredPermissions={["canChangeRiskRatings"]}>
      <Flex align="center" justify="space-between" style={{ marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          {t("risk_ratings.title")}
        </Typography.Title>
        {canChangeRiskRatings() && (
          <Space>
            <Button icon={<UploadOutlined />} onClick={openBulkUploadModal}>
              {t("bulk_upload.risk_ratings.button")}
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
      <Table
        {...tableProps}
        rowKey="id"
        columns={[
          { title: t("risk_ratings.table.name"), dataIndex: "name" },
          { title: t("risk_ratings.table.slug"), dataIndex: "slug" },
          { title: t("risk_ratings.table.formula"), dataIndex: "formula" },
          { title: t("risk_ratings.table.order"), dataIndex: "order" },
          {
            title: t("common.actions"),
            dataIndex: "actions",
            render: (_: unknown, record: RiskRating) => (
              <ActionsColumnTable
                resourceName={RISK_RATINGS_RESOURCE.name}
                recordItemId={record.id}
                handleEdit={() => handleEdit(record.id)}
                hasEdit={canChangeRiskRatings()}
                hasDelete={canChangeRiskRatings()}
              />
            ),
          },
        ]}
      />
      {canChangeRiskRatings() && (
        <RiskRatingCreateDrawer
          open={createOpen}
          onClose={() => setCreateOpen(false)}
        />
      )}
      {canChangeRiskRatings() && (
        <RiskRatingEditDrawer
          id={editId}
          open={!!editId}
          onClose={handleCloseEdit}
        />
      )}
      {canChangeRiskRatings() && (
        <BulkUploadModal
          visible={bulkUploadOpen}
          onClose={closeBulkUploadModal}
          onUpload={uploadFile}
          title={t("bulk_upload.risk_ratings.title")}
          uploadDescription={t("bulk_upload.risk_ratings.description")}
          templateUrl="/bulk-upload-templates/sample_risk_ratings.csv"
          templateFileName="sample_risk_ratings.csv"
          loading={bulkUploadLoading}
        />
      )}
    </UserPermissionAccessChecker>
  );
};
