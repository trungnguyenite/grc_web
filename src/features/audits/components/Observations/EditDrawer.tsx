import type {
  AuditObservation,
  AuditObservationRequest,
  AuditTestingDetail,
} from "@features-audits/types";
import {
  AuditObservationStatusEnum,
  RiskRatingEnum,
} from "@features-audits/types";
import { AUDIT_OBSERVATIONS_RESOURCE, AUDIT_RESOURCE, AUDIT_SUB_RESOURCE_NAME, DATE_FORMAT } from "@shared-constants";
import { useCustom, useOne, useUpdate, useTranslate } from "@refinedev/core";
import {
  Button,
  DatePicker,
  Drawer,
  Flex,
  Form,
  Input,
  Select,
  Spin,
} from "antd";
import dayjs from "dayjs";
import { forwardRef, useImperativeHandle, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

export type ObservationEditDrawerRef = {
  show: (id: number) => void;
};

type ObservationEditDrawerProps = {
  auditId: string;
  workProgramId: string;
  onSuccess?: () => void;
};

type TestsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: AuditTestingDetail[];
};

export const ObservationEditDrawer = forwardRef<
  ObservationEditDrawerRef,
  ObservationEditDrawerProps
>(({ auditId, workProgramId, onSuccess }, ref) => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const translate = useTranslate();
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [observationId, setObservationId] = useState<number | null>(null);
  type FormValues = Omit<AuditObservationRequest, 'timeline'> & {
    timeline?: dayjs.Dayjs | null;
  };
  const [form] = Form.useForm<FormValues>();

  const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
    form: form,
    enabled: isDrawerVisible,
  });

  const { data: testsData, isLoading: isTestsLoading } = useCustom<TestsResponse>({
    url: `internal-${AUDIT_RESOURCE.name}/${auditId}/${AUDIT_SUB_RESOURCE_NAME.workPrograms}/${workProgramId}/${AUDIT_SUB_RESOURCE_NAME.tests}/`,
    method: "get",
    queryOptions: {
      enabled: isDrawerVisible,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const { data: observationData, isLoading: isObservationLoading } = useOne<AuditObservation>({
    resource: AUDIT_OBSERVATIONS_RESOURCE.name,
    id: observationId || "",
    queryOptions: {
      enabled: !!observationId && isDrawerVisible,
      onSuccess: (data) => {
        const observation = data.data;
        const formValues: FormValues = {
          ...observation,
          test_id: observation.test?.id || null,
          timeline: observation.timeline ? dayjs(observation.timeline) : null,
          work_program_id: Number(workProgramId),
        };
        form.setFieldsValue(formValues);
      },
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const { mutate: updateObservation, isLoading: isSubmitting } = useUpdate();

  const tests = testsData?.data?.results ?? [];

  useImperativeHandle(ref, () => ({
    show: (id: number) => {
      setObservationId(id);
      setIsDrawerVisible(true);
    },
  }));

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload: AuditObservationRequest = {
        ...values,
        timeline: values.timeline ? dayjs(values.timeline).toISOString() : null,
        work_program_id: Number(workProgramId),
      };

      if (observationId) {
        updateObservation(
          {
            resource: AUDIT_OBSERVATIONS_RESOURCE.name,
            id: observationId,
            values: payload,
          },
          {
            onSuccess: () => {
              setIsDrawerVisible(false);
              setObservationId(null);
              form.resetFields();
              onSuccess?.();
            },
          }
        );
      }
    } catch (error) {
      console.error("Form validation failed:", error);
    }
  };

  const onClose = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedModal(true);
      setPendingClose(true);
    } else {
      setIsDrawerVisible(false);
      setObservationId(null);
      form.resetFields();
    }
  };

  const statusOptions: { label: string; value: AuditObservationStatusEnum }[] = [
    { label: translate("audits.work_programs.observations.status.open"), value: AuditObservationStatusEnum.OPEN },
    { label: translate("audits.work_programs.observations.status.in_progress"), value: AuditObservationStatusEnum.IN_PROGRESS },
    { label: translate("audits.work_programs.observations.status.closed"), value: AuditObservationStatusEnum.CLOSED },
  ];

  const riskRatingOptions: { label: string; value: RiskRatingEnum }[] = [
    { label: translate("audits.work_programs.observations.risk_rating.high"), value: RiskRatingEnum.HIGH },
    { label: translate("audits.work_programs.observations.risk_rating.medium"), value: RiskRatingEnum.MEDIUM },
    { label: translate("audits.work_programs.observations.risk_rating.low"), value: RiskRatingEnum.LOW },
  ];

  const isLoading = isObservationLoading || isTestsLoading || (isDrawerVisible && !observationData);

  return (
    <Drawer
      title={translate("audits.work_programs.observations.edit.title")}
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
            name="title"
            label={translate("audits.work_programs.observations.fields.title")}
            rules={[
              {
                required: true,
                message: translate("audits.work_programs.observations.validation.title_required"),
              },
            ]}
          >
            <Input placeholder={translate("audits.work_programs.observations.placeholders.title")} />
          </Form.Item>

          <Form.Item
            name="test_id"
            label={translate("audits.work_programs.observations.fields.test")}
          >
            <Select
              placeholder={translate("audits.work_programs.observations.placeholders.test")}
              allowClear
              options={tests.map((test) => ({
                label: test.control_audit_procedure_description,
                value: test.id,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="criteria"
            label={translate("audits.work_programs.observations.fields.criteria")}
          >
            <Input.TextArea
              placeholder={translate("audits.work_programs.observations.placeholders.criteria")}
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="condition"
            label={translate("audits.work_programs.observations.fields.condition")}
          >
            <Input.TextArea
              placeholder={translate("audits.work_programs.observations.placeholders.condition")}
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="cause"
            label={translate("audits.work_programs.observations.fields.cause")}
          >
            <Input.TextArea
              placeholder={translate("audits.work_programs.observations.placeholders.cause")}
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="impact"
            label={translate("audits.work_programs.observations.fields.impact")}
          >
            <Input.TextArea
              placeholder={translate("audits.work_programs.observations.placeholders.impact")}
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="recommendation"
            label={translate("audits.work_programs.observations.fields.recommendation")}
          >
            <Input.TextArea
              placeholder={translate("audits.work_programs.observations.placeholders.recommendation")}
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="risk_rating"
            label={translate("audits.work_programs.observations.fields.risk_rating")}
          >
            <Select
              placeholder={translate("audits.work_programs.observations.placeholders.risk_rating")}
              allowClear
              options={riskRatingOptions}
            />
          </Form.Item>

          <Form.Item
            name="rating_justification"
            label={translate("audits.work_programs.observations.fields.rating_justification")}
          >
            <Input.TextArea
              placeholder={translate("audits.work_programs.observations.placeholders.rating_justification")}
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="management_response"
            label={translate("audits.work_programs.observations.fields.management_response")}
          >
            <Input.TextArea
              placeholder={translate("audits.work_programs.observations.placeholders.management_response")}
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="pic"
            label={translate("audits.work_programs.observations.fields.pic")}
          >
            <Input placeholder={translate("audits.work_programs.observations.placeholders.pic")} />
          </Form.Item>

          <Form.Item
            name="timeline"
            label={translate("audits.work_programs.observations.fields.timeline")}
          >
            <DatePicker 
              style={{ width: "100%" }}
              format={DATE_FORMAT}
              placeholder={translate("audits.work_programs.observations.placeholders.timeline")}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label={translate("audits.work_programs.observations.fields.description")}
          >
            <Input.TextArea
              placeholder={translate("audits.work_programs.observations.placeholders.description")}
              rows={4}
            />
          </Form.Item>

          <Form.Item
            name="status"
            label={translate("audits.work_programs.observations.fields.status")}
            rules={[
              {
                required: true,
                message: translate("audits.work_programs.observations.validation.status_required"),
              },
            ]}
          >
            <Select
              placeholder={translate("audits.work_programs.observations.placeholders.status")}
              options={statusOptions}
            />
          </Form.Item>

          <Flex justify="end" gap={16}>
            <Button onClick={onClose}>
              {translate("common.cancel")}
            </Button>
            <Button type="primary" onClick={handleSubmit} loading={isSubmitting}>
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
            setObservationId(null);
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