import {
  AuditTestingConclusionEnum,
  AuditTestingDetail,
  AuditTestingStatusEnum,
  AuditTestingTypeEnum,
  AuditTestingUpdateRequest,
} from "@features-audits/types";
import {
  HttpError,
  useCustom,
  useCustomMutation,
  useTranslate,
} from "@refinedev/core";
import { AUDIT_RESOURCE, AUDIT_SUB_RESOURCE_NAME } from "@shared-constants";
import { Button, Drawer, Flex, Form, Input, Select, Spin } from "antd";
import { forwardRef, useImperativeHandle, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

export type TestEditDrawerRef = {
  show: (testId: number) => void;
};

type TestEditDrawerProps = {
  auditId: string;
  workProgramId: string;
  onSuccess?: () => void;
};

export const TestEditDrawer = forwardRef<
  TestEditDrawerRef,
  TestEditDrawerProps
>(({ auditId, workProgramId, onSuccess }, ref) => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const translate = useTranslate();
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [testId, setTestId] = useState<number | null>(null);
  const [form] = Form.useForm<AuditTestingUpdateRequest>();
  const currentType = Form.useWatch("type", form);

  const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
    form: form,
    enabled: isDrawerVisible,
  });

  const { data: testData, isLoading: isTestLoading } =
    useCustom<AuditTestingDetail>({
      url: testId
        ? `internal-${AUDIT_RESOURCE.name}/${auditId}/${AUDIT_SUB_RESOURCE_NAME.workPrograms}/${workProgramId}/${AUDIT_SUB_RESOURCE_NAME.tests}/${testId}/`
        : "",
      method: "get",
      queryOptions: {
        enabled: !!testId && isDrawerVisible,
        onSuccess: (data) => {
          form.setFieldsValue({
            audit_procedure: data.data.audit_procedure,
            control_audit_procedure_description:
              data.data.control_audit_procedure_description,
            local_process_control_activity_description:
              data.data.local_process_control_activity_description,
            working_paper: data.data.working_paper,
            conclusion: data.data.conclusion,
            conclusion_note: data.data.conclusion_note,
            status: data.data.status,
            type: data.data.type,
          });
        },
      },
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });

  const { mutate: updateTest, isLoading: isSubmitting } = useCustomMutation<
    AuditTestingUpdateRequest,
    HttpError
  >({
    mutationOptions: {
      onSettled: () => {
        setIsDrawerVisible(false);
        setTestId(null);
        onSuccess?.();
      },
    },
  });

  const show = (id: number) => {
    form.resetFields();
    setTestId(id);
    setIsDrawerVisible(true);
  };

  const onClose = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedModal(true);
      setPendingClose(true);
    } else {
      setIsDrawerVisible(false);
      setTestId(null);
      form.resetFields();
    }
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();

    updateTest({
      url: `internal-${AUDIT_RESOURCE.name}/${auditId}/${AUDIT_SUB_RESOURCE_NAME.workPrograms}/${workProgramId}/${AUDIT_SUB_RESOURCE_NAME.tests}/${testId}/`,
      method: "put",
      values,
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });
  };

  useImperativeHandle(ref, () => ({
    show,
  }));

  const isLoading = isTestLoading || (isDrawerVisible && !testData);

  return (
    <Drawer
      title={translate("audits.work_programs.tests.edit.title")}
      placement="right"
      onClose={onClose}
      open={isDrawerVisible}
      width={720}
    >
      {isLoading ? (
        <Flex align="center" justify="center" style={{ height: "100%" }}>
          <Spin size="large" />
        </Flex>
      ) : (
        <Form form={form} layout="vertical">
          <Form.Item
            name="type"
            label={translate("audits.work_programs.tests.columns.type")}
            rules={[{ required: true }]}
          >
            <Select
              options={[
                {
                  value: AuditTestingTypeEnum.TEST_OF_DESIGN,
                  label: translate(
                    "audits.work_programs.tests.type.test_of_design"
                  ),
                },
                {
                  value: AuditTestingTypeEnum.TEST_OF_EFFECTIVENESS,
                  label: translate(
                    "audits.work_programs.tests.type.test_of_effectiveness"
                  ),
                },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="audit_procedure"
            rules={[{ required: true }]}
            label={translate(
              "audits.work_programs.tests.columns.audit_procedure"
            )}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="control_audit_procedure_description"
            label={translate(
              "audits.work_programs.tests.columns.procedure_description"
            )}
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>

          <Form.Item
            name="local_process_control_activity_description"
            label={translate(
              "audits.work_programs.tests.columns.activity_description"
            )}
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>

          <Form.Item
            name="working_paper"
            label={translate(
              "audits.work_programs.tests.columns.working_paper"
            )}
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>

          <Form.Item
            name="conclusion"
            label={translate("audits.work_programs.tests.columns.conclusion")}
          >
            <Select
              allowClear
              placeholder={translate(
                "audits.work_programs.tests.columns.conclusion"
              )}
              options={
                currentType === AuditTestingTypeEnum.TEST_OF_DESIGN
                  ? [
                      {
                        value: AuditTestingConclusionEnum.APPROPRIATE,
                        label: translate(
                          "audits.work_programs.tests.conclusion.appropriate"
                        ),
                      },
                      {
                        value: AuditTestingConclusionEnum.INAPPROPRIATE,
                        label: translate(
                          "audits.work_programs.tests.conclusion.inappropriate"
                        ),
                      },
                    ]
                  : [
                      {
                        value: AuditTestingConclusionEnum.EFFECTIVE,
                        label: translate(
                          "audits.work_programs.tests.conclusion.effective"
                        ),
                      },
                      {
                        value: AuditTestingConclusionEnum.INEFFECTIVE,
                        label: translate(
                          "audits.work_programs.tests.conclusion.ineffective"
                        ),
                      },
                    ]
              }
            />
          </Form.Item>

          <Form.Item
            name="conclusion_note"
            label={translate(
              "audits.work_programs.tests.fields.conclusion_note"
            )}
          >
            <Input.TextArea rows={4} />
          </Form.Item>

          <Form.Item
            name="status"
            label={translate("audits.work_programs.tests.columns.status")}
            rules={[{ required: true }]}
          >
            <Select
              options={[
                {
                  value: AuditTestingStatusEnum.IN_PROGRESS,
                  label: translate(
                    "audits.work_programs.tests.status.in_progress"
                  ),
                },
                {
                  value: AuditTestingStatusEnum.COMPLETED,
                  label: translate(
                    "audits.work_programs.tests.status.completed"
                  ),
                },
                {
                  value: AuditTestingStatusEnum.REVIEWED_ACCEPTED,
                  label: translate(
                    "audits.work_programs.tests.status.reviewed_accepted"
                  ),
                },
                {
                  value: AuditTestingStatusEnum.REVIEWED_REJECTED,
                  label: translate(
                    "audits.work_programs.tests.status.reviewed_rejected"
                  ),
                },
              ]}
            />
          </Form.Item>

          <Flex justify="end" gap={16}>
            <Button onClick={onClose}>{translate("common.cancel")}</Button>
            <Button
              type="primary"
              onClick={handleSubmit}
              loading={isSubmitting}
            >
              {translate("common.save")}
            </Button>
          </Flex>
        </Form>
      )}

      <UnsavedChangesModal
        open={showUnsavedModal}
        onConfirm={() => {
          resetPersistence();
          setShowUnsavedModal(false);
          if (pendingClose) {
            setIsDrawerVisible(false);
            setTestId(null);
            form.resetFields();
            setPendingClose(false);
          }
        }}
        onCancel={() => {
          setShowUnsavedModal(false);
          setPendingClose(false);
        }}
      />
    </Drawer>
  );
});
