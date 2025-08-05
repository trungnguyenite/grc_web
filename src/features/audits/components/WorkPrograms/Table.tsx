import { PlusSquareOutlined } from "@ant-design/icons";
import {
  AuditWorkProgramCriticalityColumnRenderer,
  WorkProgramDrawerRef,
  WorkProgramEditDrawer,
  WorkProgramEditDrawerRef,
} from "@features-audits/components";
import {
  AuditTestingDetail,
  AuditWorkProgramDetail,
  AuditWorkProgramFromGetList,
} from "@features-audits/types";
import {
  getTestDesignText,
  getTestEffectivenessText,
  getWorkProgramStatusTagColor,
  getWorkProgramTestConclusionTagColor,
} from "@features-audits/utils/work-programs";
import { AuditCriticality } from "@features-configuration/types/audit-criticalities";
import { AuditMeasurementClass } from "@features-configuration/types/audit-measurement-classes";
import { useTable } from "@refinedev/antd";
import { useList, useNavigation, useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components";
import {
  AUDIT_CRITICALITIES_RESOURCE,
  AUDIT_MEASUREMENT_CLASSES_RESOURCE,
  AUDIT_RESOURCE,
  AUDIT_SUB_RESOURCE_NAME,
  ROUTES,
} from "@shared-constants";
import { Alert, Button, Card, Flex, Table, Tag, Typography } from "antd";
import { TableRowSelection } from "antd/es/table/interface";
import { RefObject, memo, useCallback, useRef } from "react";

type AuditWorkProgramsTableProps = {
  auditId: string;
  workProgramDrawerRef: RefObject<WorkProgramDrawerRef>;
  onRowSelectionChange?: TableRowSelection<AuditWorkProgramDetail>["onChange"];
  defaultSelectedRowKeys?: TableRowSelection<AuditWorkProgramDetail>["defaultSelectedRowKeys"];
  canChangeAuditWorkPrograms: boolean;
  canChangeAuditCriticalityRatings: boolean;
};

export const AuditWorkProgramsTable = memo(
  ({
    auditId,
    workProgramDrawerRef,
    onRowSelectionChange,
    defaultSelectedRowKeys,
    canChangeAuditWorkPrograms,
    canChangeAuditCriticalityRatings,
  }: AuditWorkProgramsTableProps) => {
    const translate = useTranslate();
    const workProgramEditDrawerRef = useRef<WorkProgramEditDrawerRef>(null);
    const { push } = useNavigation();

    const { tableProps } = useTable<AuditWorkProgramDetail>({
      resource: `internal-${AUDIT_RESOURCE.name}`,
      meta: {
        subResource: AUDIT_SUB_RESOURCE_NAME.workPrograms,
        id: auditId,
      },
      queryOptions: {
        enabled: !!auditId && canChangeAuditWorkPrograms,
      },
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });

    const { data: criticalitiesData } = useList<AuditCriticality>({
      resource: AUDIT_CRITICALITIES_RESOURCE.name,
      queryOptions: {
        enabled: canChangeAuditCriticalityRatings,
      },
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });
    const showRequiredPermission =
      canChangeAuditCriticalityRatings && canChangeAuditWorkPrograms;

    const criticalities = (criticalitiesData?.data ?? []).filter(
      (c) => c.properties && c.properties.length > 0
    );

    const { data: measurementClassesData } = useList<AuditMeasurementClass>({
      resource: AUDIT_MEASUREMENT_CLASSES_RESOURCE.name,
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });
    const measurementClasses = measurementClassesData?.data ?? [];

    const handleOpenDrawer = useCallback(() => {
      if (!workProgramDrawerRef.current) {
        return;
      }

      workProgramDrawerRef.current.show();
    }, [workProgramDrawerRef]);

    const handleEdit = useCallback((id: number) => {
      if (!workProgramEditDrawerRef.current) {
        return;
      }

      workProgramEditDrawerRef.current.show(id);
    }, []);

    const handleView = useCallback(
      (id: number) => {
        push(
          ROUTES.auditWorkProgramDetail
            .replace(":id", id.toString())
            .replace(":auditId", auditId)
        );
      },
      [auditId, push]
    );

    return (
      <>
        <Card
          title={
            <Flex justify="space-between" align="center">
              <Typography.Title level={5} style={{ marginBottom: 0 }}>
                {translate("audits.audit_plans.details.work_programs")}
              </Typography.Title>
              {canChangeAuditWorkPrograms && (
                <Button
                  type="primary"
                  icon={<PlusSquareOutlined />}
                  onClick={handleOpenDrawer}
                >
                  {translate("common.create")}
                </Button>
              )}
            </Flex>
          }
          style={{ marginTop: 16 }}
        >
          {!showRequiredPermission && (
            <Alert
              message={translate("audits.permissions.work_programs_warning")}
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}
          <Table<AuditWorkProgramDetail>
            {...tableProps}
            loading={showRequiredPermission ? tableProps.loading : false}
            rowKey="id"
            scroll={{ x: true }}
            tableLayout="auto"
            rowSelection={
              onRowSelectionChange
                ? {
                    type: "radio",
                    onChange: onRowSelectionChange,
                    defaultSelectedRowKeys,
                  }
                : undefined
            }
          >
            <Table.Column<AuditWorkProgramFromGetList>
              title={translate(
                "audits.work_programs.columns.control_objective"
              )}
              dataIndex="control_objective"
              minWidth={180}
            />
            <Table.Column<AuditWorkProgramFromGetList>
              title={translate(
                "audits.work_programs.columns.control_description"
              )}
              dataIndex="control_description"
              minWidth={240}
            />
            <Table.Column<AuditWorkProgramFromGetList>
              title={translate("audits.work_programs.columns.risk_description")}
              dataIndex="risk_description"
              minWidth={240}
            />
            <Table.Column<AuditWorkProgramFromGetList>
              title="ToD"
              dataIndex="tests"
              render={(tests: AuditTestingDetail[] | undefined) => {
                const designEval = getTestDesignText(tests);

                if (!designEval) {
                  return <Typography.Text>-</Typography.Text>;
                }

                return (
                  <Tag color={getWorkProgramTestConclusionTagColor(designEval)}>
                    {translate(
                      `audits.work_programs.tests.conclusion.${designEval.toLowerCase()}`
                    )}
                  </Tag>
                );
              }}
            />
            <Table.Column<AuditWorkProgramFromGetList>
              title="ToE"
              dataIndex="tests"
              render={(tests: AuditTestingDetail[] | undefined) => {
                const effectivenessEval = getTestEffectivenessText(tests);

                if (!effectivenessEval) {
                  return <Typography.Text>-</Typography.Text>;
                }

                return (
                  <Tag
                    color={getWorkProgramTestConclusionTagColor(
                      effectivenessEval
                    )}
                  >
                    {translate(
                      `audits.work_programs.tests.conclusion.${effectivenessEval.toLowerCase()}`
                    )}
                  </Tag>
                );
              }}
            />
            {criticalities
              .filter((c) => c.properties && c.properties.length > 0)
              .map((criticality) => (
                <Table.Column<AuditWorkProgramFromGetList>
                  key={criticality.id}
                  title={criticality.name}
                  minWidth={160}
                  render={(_, record) => (
                    <AuditWorkProgramCriticalityColumnRenderer
                      criticality={criticality}
                      auditWorkProgram={record}
                      measurementClasses={measurementClasses}
                    />
                  )}
                />
              ))}
            <Table.Column<AuditWorkProgramFromGetList>
              title={translate("audits.work_programs.columns.status")}
              dataIndex="process_status"
              render={(status) => (
                <Tag color={getWorkProgramStatusTagColor(status)}>
                  {translate(
                    `audits.work_programs.status.${status.toLowerCase()}`
                  )}
                </Tag>
              )}
            />
            <Table.Column<AuditWorkProgramFromGetList>
              title={translate("audits.work_programs.columns.progress")}
              dataIndex="process_percent"
              render={(percent) => `${percent}%`}
            />
            <Table.Column<AuditWorkProgramFromGetList>
              title={translate("common.actions")}
              fixed="right"
              render={(_, record) => (
                <ActionsColumnTable
                  recordItemId={record.id}
                  meta={{
                    subResource: AUDIT_SUB_RESOURCE_NAME.workPrograms,
                    id: auditId,
                  }}
                  resourceName={`internal-${AUDIT_RESOURCE.name}`}
                  handleEdit={() => handleEdit(record.id)}
                  handleView={() => handleView(record.id)}
                  hasEdit={canChangeAuditWorkPrograms}
                  hasDelete={canChangeAuditWorkPrograms}
                  hasView={true}
                />
              )}
            />
          </Table>
        </Card>

        {canChangeAuditWorkPrograms && (
          <WorkProgramEditDrawer
            ref={workProgramEditDrawerRef}
            auditId={auditId}
          />
        )}
      </>
    );
  }
);
