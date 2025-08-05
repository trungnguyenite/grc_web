import { PlusOutlined } from "@ant-design/icons";
import type {
  AuditObservation,
} from "@features-audits/types";
import {
  AuditObservationStatusEnum,
  RiskRatingEnum,
} from "@features-audits/types";
import { ActionsColumnTable } from "@shared-components";
import { AUDIT_OBSERVATIONS_RESOURCE } from "@shared-constants";
import { formatStandardDate } from "@shared-utils/dates";
import { useList, useDelete, useTranslate } from "@refinedev/core";
import { Button, Card, Flex, Table, Tag, Typography } from "antd";
import { useRef } from "react";
import { ObservationCreateDrawer, ObservationCreateDrawerRef } from "./CreateDrawer";
import { ObservationEditDrawer, ObservationEditDrawerRef } from "./EditDrawer";

type ObservationsTableProps = {
  auditId: string;
  workProgramId: string;
};

const getStatusTagColor = (status: AuditObservationStatusEnum) => {
  switch (status) {
    case AuditObservationStatusEnum.OPEN:
      return "orange";
    case AuditObservationStatusEnum.IN_PROGRESS:
      return "blue";
    case AuditObservationStatusEnum.CLOSED:
      return "green";
    default:
      return "default";
  }
};

const getRiskRatingTagColor = (rating: RiskRatingEnum | null) => {
  switch (rating) {
    case RiskRatingEnum.HIGH:
      return "red";
    case RiskRatingEnum.MEDIUM:
      return "orange";
    case RiskRatingEnum.LOW:
      return "green";
    default:
      return "default";
  }
};

export const ObservationsTable = ({ auditId, workProgramId }: ObservationsTableProps) => {
  const translate = useTranslate();
  const observationCreateDrawerRef = useRef<ObservationCreateDrawerRef>(null);
  const observationEditDrawerRef = useRef<ObservationEditDrawerRef>(null);

  const {
    data: observationsData,
    refetch: refetchObservations,
    isLoading: isObservationsLoading,
  } = useList<AuditObservation>({
    resource: AUDIT_OBSERVATIONS_RESOURCE.name,
    filters: [
      {
        field: "work_program_id",
        operator: "eq",
        value: workProgramId,
      },
    ],
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const { mutate: deleteObservation } = useDelete();

  const observations = observationsData?.data ?? [];

  const handleAdd = () => {
    if (!observationCreateDrawerRef.current) return;
    observationCreateDrawerRef.current.show();
  };

  const handleEdit = (id: number) => {
    if (!observationEditDrawerRef.current) return;
    observationEditDrawerRef.current.show(id);
  };

  const handleDelete = (id: number) => {
    deleteObservation(
      {
        resource: AUDIT_OBSERVATIONS_RESOURCE.name,
        id,
      },
      {
        onSuccess: () => {
          refetchObservations();
        },
      }
    );
  };

  return (
    <>
      <Card
        title={
          <Flex justify="space-between" align="center">
            <Typography.Title level={5} style={{ margin: 0 }}>
              {translate("audits.work_programs.observations.title")}
            </Typography.Title>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              {translate("audits.work_programs.observations.create.button")}
            </Button>
          </Flex>
        }
        style={{ marginTop: 16 }}
      >
        <Table<AuditObservation>
          dataSource={observations}
          rowKey="id"
          loading={isObservationsLoading}
          scroll={{ x: true }}
          pagination={false}
          tableLayout="auto"
        >
          <Table.Column<AuditObservation>
            title={translate("audits.work_programs.observations.columns.title")}
            dataIndex="title"
            render={(value) => value || "-"}
            minWidth={150}
          />
          <Table.Column<AuditObservation>
            title={translate("audits.work_programs.observations.columns.status")}
            dataIndex="status"
            render={(status: AuditObservationStatusEnum) => (
              <Tag color={getStatusTagColor(status)}>
                {translate(`audits.work_programs.observations.status.${status.toLowerCase()}`)}
              </Tag>
            )}
            minWidth={120}
          />
          <Table.Column<AuditObservation>
            title={translate("audits.work_programs.observations.columns.risk_rating")}
            dataIndex="risk_rating"
            render={(rating: RiskRatingEnum | null) => 
              rating ? (
                <Tag color={getRiskRatingTagColor(rating)}>
                  {translate(`audits.work_programs.observations.risk_rating.${rating.toLowerCase()}`)}
                </Tag>
              ) : (
                "-"
              )
            }
            minWidth={120}
          />
          <Table.Column<AuditObservation>
            title={translate("audits.work_programs.observations.columns.condition")}
            dataIndex="condition"
            render={(value) => value || "-"}
            ellipsis={{ showTitle: false }}
            minWidth={200}
          />
          <Table.Column<AuditObservation>
            title={translate("audits.work_programs.observations.columns.cause")}
            dataIndex="cause"
            render={(value) => value || "-"}
            ellipsis={{ showTitle: false }}
            minWidth={200}
          />
          <Table.Column<AuditObservation>
            title={translate("audits.work_programs.observations.columns.impact")}
            dataIndex="impact"
            render={(value) => value || "-"}
            ellipsis={{ showTitle: false }}
            minWidth={200}
          />
          <Table.Column<AuditObservation>
            title={translate("audits.work_programs.observations.columns.pic")}
            dataIndex="pic"
            render={(value) => value || "-"}
            minWidth={150}
          />
          <Table.Column<AuditObservation>
            title={translate("audits.work_programs.observations.columns.timeline")}
            dataIndex="timeline"
            render={(value) => value ? formatStandardDate(value) : "-"}
            minWidth={120}
          />
          <Table.Column<AuditObservation>
            title={translate("common.actions")}
            fixed="right"
            render={(_, record) => (
              <ActionsColumnTable
                recordItemId={record.id}
                hasView={false}
                handleEdit={() => handleEdit(record.id)}
                handleDelete={() => handleDelete(record.id)}
                resourceName={AUDIT_OBSERVATIONS_RESOURCE.name}
              />
            )}
            minWidth={100}
          />
        </Table>
      </Card>

      <ObservationCreateDrawer
        ref={observationCreateDrawerRef}
        auditId={auditId}
        workProgramId={workProgramId}
        onSuccess={refetchObservations}
      />
      <ObservationEditDrawer
        ref={observationEditDrawerRef}
        auditId={auditId}
        workProgramId={workProgramId}
        onSuccess={refetchObservations}
      />
    </>
  );
};