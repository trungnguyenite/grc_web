import { PlusOutlined } from "@ant-design/icons";
import {
  TestCreateDrawer,
  TestCreateDrawerRef,
  TestEditDrawer,
  TestEditDrawerRef,
} from "@features-audits/components";
import {
  AuditTestingConclusionEnum,
  AuditTestingDetail,
  AuditTestingResponse,
  AuditTestingStatusEnum,
  AuditTestingTypeEnum,
} from "@features-audits/types";
import {
  getWorkProgramTestConclusionTagColor,
  getWorkProgramTestStatusTagColor,
} from "@features-audits/utils";
import { useCustom, useCustomMutation, useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components";
import { AUDIT_RESOURCE, AUDIT_SUB_RESOURCE_NAME } from "@shared-constants";
import { Button, Card, Flex, Table, Tag, Typography } from "antd";
import { useCallback, useMemo, useRef } from "react";

type Props = {
  auditId: string;
  workProgramId: string;
};

export const AuditTestsTable = ({ auditId, workProgramId: id }: Props) => {
  const translate = useTranslate();
  const testCreateDrawerRef = useRef<TestCreateDrawerRef>(null);
  const testEditDrawerRef = useRef<TestEditDrawerRef>(null);

  const { data: testsData, refetch: refetchTests } =
    useCustom<AuditTestingResponse>({
      url: `internal-${AUDIT_RESOURCE.name}/${auditId}/${AUDIT_SUB_RESOURCE_NAME.workPrograms}/${id}/${AUDIT_SUB_RESOURCE_NAME.tests}/`,
      method: "get",
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });

  const { mutate: deleteTest } = useCustomMutation({
    mutationOptions: {
      onSettled: () => {
        refetchTests();
      },
    },
  });

  const tests = useMemo(() => testsData?.data?.results || [], [testsData]);

  const handleAddTest = useCallback(() => {
    if (!testCreateDrawerRef.current) return;
    testCreateDrawerRef.current.show();
  }, []);

  const handleTestCreateSuccess = useCallback(() => {
    refetchTests();
  }, [refetchTests]);

  const handleEditTest = useCallback((testId: number) => {
    if (!testEditDrawerRef.current) return;
    testEditDrawerRef.current.show(testId);
  }, []);

  const handleDeleteTest = useCallback(
    (testId: number) => {
      deleteTest({
        url: `internal-${AUDIT_RESOURCE.name}/${auditId}/${AUDIT_SUB_RESOURCE_NAME.workPrograms}/${id}/${AUDIT_SUB_RESOURCE_NAME.tests}/${testId}/`,
        method: "delete",
        values: {},
        errorNotification: (error) => ({
          message: error?.message ?? error?.response?.data,
          type: "error",
        }),
      });
    },
    [deleteTest, auditId, id]
  );

  return (
    <>
      <Card
        title={
          <Flex justify="space-between" align="center">
            <Typography.Title level={5} style={{ margin: 0 }}>
              {translate("audits.work_programs.detail.tests")}
            </Typography.Title>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddTest}
            >
              {translate("audits.work_programs.tests.create.button")}
            </Button>
          </Flex>
        }
        style={{ marginTop: 16 }}
      >
        <Table
          dataSource={tests}
          rowKey="id"
          scroll={{ x: true }}
          pagination={false}
        >
          <Table.Column<AuditTestingDetail>
            title={translate("audits.work_programs.tests.columns.type")}
            dataIndex="type"
            render={(type: AuditTestingTypeEnum) =>
              translate(`audits.work_programs.tests.type.${type.toLowerCase()}`)
            }
          />
          <Table.Column<AuditTestingDetail>
            title={translate(
              "audits.work_programs.tests.columns.audit_procedure"
            )}
            dataIndex="audit_procedure"
            render={(text) => text || "-"}
          />
          <Table.Column<AuditTestingDetail>
            title={translate(
              "audits.work_programs.tests.columns.procedure_description"
            )}
            dataIndex="control_audit_procedure_description"
            ellipsis={true}
          />
          <Table.Column<AuditTestingDetail>
            title={translate(
              "audits.work_programs.tests.columns.activity_description"
            )}
            dataIndex="local_process_control_activity_description"
            ellipsis={true}
          />
          <Table.Column<AuditTestingDetail>
            title={translate("audits.work_programs.tests.columns.conclusion")}
            dataIndex="conclusion"
            render={(conclusion: AuditTestingConclusionEnum | null) =>
              conclusion ? (
                <Tag color={getWorkProgramTestConclusionTagColor(conclusion)}>
                  {translate(
                    `audits.work_programs.tests.conclusion.${conclusion.toLowerCase()}`
                  )}
                </Tag>
              ) : (
                "-"
              )
            }
          />
          <Table.Column<AuditTestingDetail>
            title={translate("audits.work_programs.tests.columns.status")}
            dataIndex="status"
            render={(status: AuditTestingStatusEnum) => (
              <Tag color={getWorkProgramTestStatusTagColor(status)}>
                {translate(
                  `audits.work_programs.tests.status.${status.toLowerCase()}`
                )}
              </Tag>
            )}
          />
          <Table.Column<AuditTestingDetail>
            title={translate("common.actions")}
            fixed="right"
            render={(_, record) => (
              <ActionsColumnTable
                recordItemId={record.id}
                hasView={false}
                handleEdit={() => handleEditTest(record.id)}
                handleDelete={() => handleDeleteTest(record.id)}
              />
            )}
          />
        </Table>
      </Card>

      <TestCreateDrawer
        ref={testCreateDrawerRef}
        auditId={auditId as string}
        workProgramId={id as string}
        onSuccess={handleTestCreateSuccess}
      />

      <TestEditDrawer
        ref={testEditDrawerRef}
        auditId={auditId as string}
        workProgramId={id as string}
        onSuccess={handleTestCreateSuccess}
      />
    </>
  );
};
