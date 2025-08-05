import { ArrowLeftOutlined, PlusSquareOutlined, UploadOutlined } from "@ant-design/icons";
import {
  RiskRatingPropertyCreateDrawer,
  RiskRatingPropertyEditDrawer,
} from "@features-configuration/components";
import { RiskRating, RiskRatingProperty } from "@features-configuration/types";
import { useNavigation, useShow, useTranslate } from "@refinedev/core";
import { ActionsColumnTable, BulkUploadModal } from "@shared-components";
import {
  COLUMNS_RESPONSIVE,
  RISK_RATINGS_RESOURCE,
  RISK_RATING_PROPERTIES_RESOURCE,
} from "@shared-constants";
import { useBulkUpload } from "@shared-hooks";
import { getContrastTextColor } from "@shared-utils";
import { Button, Card, Descriptions, Flex, Table, Typography, Space } from "antd";
import { memo, useState } from "react";
import { useParams } from "react-router";

export const RiskRatingDetailPage = memo(() => {
  const t = useTranslate();
  const { id } = useParams();
  const { goBack } = useNavigation();
  const {
    query: { data, refetch },
  } = useShow<RiskRating>({
    resource: RISK_RATINGS_RESOURCE.name,
    id,
    queryOptions: { enabled: !!id },
  });
  const [editPropertyId, setEditPropertyId] = useState<number | undefined>();
  const [createOpen, setCreateOpen] = useState(false);
  const rating = data?.data;

  const {
    uploadFile,
    isLoading: bulkUploadLoading,
    isModalOpen: bulkUploadOpen,
    openModal: openBulkUploadModal,
    closeModal: closeBulkUploadModal,
  } = useBulkUpload({
    endpoint: `${RISK_RATING_PROPERTIES_RESOURCE.name}/bulk-upload/`,
    onSuccess: refetch,
  });

  return (
    <>
      <Flex
        justify="start"
        align="center"
        style={{ marginBottom: 16 }}
        gap={16}
      >
        <Button icon={<ArrowLeftOutlined />} onClick={goBack}>
          {t("common.back")}
        </Button>
        <Typography.Title level={3} style={{ marginBottom: 0 }}>
          {t("risk_ratings.detail.title")}
        </Typography.Title>
      </Flex>
      <Card style={{ marginBottom: 24 }}>
        <Descriptions column={COLUMNS_RESPONSIVE} bordered size="small">
          <Descriptions.Item label={t("risk_ratings.table.name")}>
            {rating?.name}
          </Descriptions.Item>
          <Descriptions.Item label={t("risk_ratings.table.slug")}>
            {rating?.slug}
          </Descriptions.Item>
          <Descriptions.Item label={t("risk_ratings.table.formula")}>
            {rating?.formula}
          </Descriptions.Item>
          <Descriptions.Item label={t("risk_ratings.table.order")}>
            {rating?.order}
          </Descriptions.Item>
        </Descriptions>
      </Card>
      <Card
        title={t("risk_ratings.detail.properties")}
        extra={
          <Space>
            <Button
              icon={<UploadOutlined />}
              onClick={openBulkUploadModal}
            >
              {t("bulk_upload.risk_rating_properties.button")}
            </Button>
            <Button
              type="primary"
              icon={<PlusSquareOutlined />}
              onClick={() => setCreateOpen(true)}
            >
              {t("common.create")}
            </Button>
          </Space>
        }
      >
        <Table<RiskRatingProperty>
          dataSource={rating?.properties || []}
          rowKey="id"
          scroll={{ x: true }}
        >
          <Table.Column<RiskRatingProperty>
            title={t("risk_ratings.detail.property_name")}
            dataIndex="name"
          />
          <Table.Column<RiskRatingProperty>
            title={t("risk_ratings.detail.property_slug")}
            dataIndex="slug"
          />
          <Table.Column<RiskRatingProperty>
            title={t("risk_ratings.detail.property_value")}
            dataIndex="value"
          />
          <Table.Column<RiskRatingProperty>
            title={t("risk_ratings.detail.property_color")}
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
          <Table.Column<RiskRatingProperty>
            title={t("risk_ratings.detail.property_rating")}
            dataIndex="rating"
          />
          <Table.Column<RiskRatingProperty>
            title={t("risk_ratings.detail.property_display_value")}
            dataIndex="display_value"
          />
          <Table.Column<RiskRatingProperty>
            title={t("common.actions")}
            key="actions"
            align="center"
            fixed="right"
            render={(_, record) => (
              <ActionsColumnTable
                recordItemId={record.id}
                resourceName={RISK_RATING_PROPERTIES_RESOURCE.name}
                handleEdit={() => {
                  setEditPropertyId(record.id);
                }}
                hasEdit
                hasDelete
                hasView={false}
                onDeleteSuccess={refetch}
              />
            )}
          />
        </Table>
      </Card>
      <RiskRatingPropertyCreateDrawer
        ratingId={id}
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={refetch}
      />
      <RiskRatingPropertyEditDrawer
        ratingId={id}
        propertyId={editPropertyId}
        onSuccess={() => {
          setEditPropertyId(undefined);
        }}
        onClose={() => {
          setEditPropertyId(undefined);
        }}
      />
      <BulkUploadModal
        visible={bulkUploadOpen}
        onClose={closeBulkUploadModal}
        onUpload={uploadFile}
        title={t("bulk_upload.risk_rating_properties.title")}
        uploadDescription={t("bulk_upload.risk_rating_properties.description")}
        templateUrl="/bulk-upload-templates/sample_risk_rating_properties.csv"
        templateFileName="sample_risk_rating_properties.csv"
        loading={bulkUploadLoading}
      />
    </>
  );
});
