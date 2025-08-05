import {
  AuditWorkProgramCreateRequest,
  AuditWorkProgramDetail,
  WorkProgramStatus,
} from "@features-audits/types";
import { AuditMeasurementClass } from "@features-configuration/types";
import { useDrawerForm } from "@refinedev/antd";
import { useList, useTranslate } from "@refinedev/core";
import { UnsavedChangesModal } from "@shared-components";
import {
  AUDIT_MEASUREMENT_CLASSES_RESOURCE,
  AUDIT_RESOURCE,
  AUDIT_SUB_RESOURCE_NAME,
} from "@shared-constants";
import { useFormPersistence } from "@shared-hooks";
import { Button, Drawer, Flex, Form, Input, InputNumber, Select } from "antd";
import {
  forwardRef,
  ForwardRefRenderFunction,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";

export type WorkProgramDrawerRef = {
  show: () => void;
  close: () => void;
};

type WorkProgramCreateDrawerProps = {
  auditId: string;
};

const WorkProgramCreateDrawerComponent: ForwardRefRenderFunction<
  WorkProgramDrawerRef,
  WorkProgramCreateDrawerProps
> = ({ auditId }, ref) => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const translate = useTranslate();

  const { drawerProps, formProps, show, close, form, formLoading, onFinish } =
    useDrawerForm<AuditWorkProgramDetail>({
      action: "create",
      resource: `internal-${AUDIT_RESOURCE.name}`,
      meta: {
        subResource: AUDIT_SUB_RESOURCE_NAME.workPrograms,
        id: auditId,
      },
      redirect: false,
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });

  const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
    form: formProps.form!,
    enabled: drawerProps.open,
  });

  const { data: measurementClassesData, isLoading: loadingMeasurementClasses } =
    useList<AuditMeasurementClass>({
      resource: AUDIT_MEASUREMENT_CLASSES_RESOURCE.name,
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });
  const measurementClasses = useMemo(
    () => measurementClassesData?.data ?? [],
    [measurementClassesData]
  );

  const resetForm = useCallback(() => {
    form.resetFields();
    form.setFieldsValue({
      process_status: WorkProgramStatus.NOT_INITIATED,
      process_percent: "0",
      internal_audit: Number(auditId),
    });
  }, [form, auditId]);

  const handleShow = useCallback(() => {
    resetForm();
    show();
  }, [resetForm, show]);

  const handleClose = useCallback((submittingSuccess?: boolean) => {
    if (hasUnsavedChanges && !submittingSuccess) {
      setShowUnsavedModal(true);
      setPendingClose(true);
    } else {
      resetForm();
      close();
    }
  }, [resetForm, close, hasUnsavedChanges]);

  const handleFinish = useCallback(
    async (
      values: AuditWorkProgramDetail &
        Record<`measurement_property_${number}`, number>
    ) => {
      const audit_measurement_properties_ids = measurementClasses.map(
        (mc: AuditMeasurementClass) => values[`measurement_property_${mc.id}`]
      );
      const result = await onFinish({
        ...values,
        audit_measurement_properties_ids,
      } satisfies AuditWorkProgramCreateRequest);
      handleClose(true);
      return result;
    },
    [measurementClasses, onFinish, handleClose]
  );

  useImperativeHandle(ref, () => ({
    show: handleShow,
    close: handleClose,
  }));

  return (
    <Drawer
      {...drawerProps}
      title={translate("audits.work_programs.create.title")}
      width={500}
      onClose={close}
      className="work-program-drawer"
    >
      <Form {...formProps} layout="vertical" onFinish={handleFinish as any}>
        <Form.Item name="internal_audit" hidden>
          <Input />
        </Form.Item>

        <Form.Item
          label={translate("audits.work_programs.columns.control_objective")}
          name="control_objective"
          rules={[
            {
              required: true,
              message: translate("validation.required", {
                field: translate(
                  "audits.work_programs.columns.control_objective"
                ),
              }),
            },
          ]}
        >
          <Input.TextArea rows={4} />
        </Form.Item>

        <Form.Item
          label={translate("audits.work_programs.columns.control_description")}
          name="control_description"
          rules={[
            {
              required: true,
              message: translate("validation.required", {
                field: translate(
                  "audits.work_programs.columns.control_description"
                ),
              }),
            },
          ]}
        >
          <Input.TextArea rows={4} />
        </Form.Item>

        <Form.Item
          label={translate("audits.work_programs.columns.risk_description")}
          name="risk_description"
          rules={[
            {
              required: true,
              message: translate("validation.required", {
                field: translate(
                  "audits.work_programs.columns.risk_description"
                ),
              }),
            },
          ]}
        >
          <Input.TextArea rows={4} />
        </Form.Item>

        {/* Dynamic measurement class property selects */}
        {measurementClasses.map((mc: AuditMeasurementClass) => (
          <Form.Item
            key={mc.id}
            label={mc.name}
            name={`measurement_property_${mc.id}`}
            rules={[
              {
                required: true,
                message: translate("validation.required", { field: mc.name }),
              },
            ]}
          >
            <Select loading={loadingMeasurementClasses} allowClear>
              {mc.properties.map(
                (prop: AuditMeasurementClass["properties"][number]) => (
                  <Select.Option key={prop.id} value={prop.id}>
                    {prop.name}
                  </Select.Option>
                )
              )}
            </Select>
          </Form.Item>
        ))}

        <Form.Item
          label={translate("audits.work_programs.columns.test_of_control")}
          name="test_of_control"
          rules={[
            {
              required: true,
              message: translate("validation.required", {
                field: translate(
                  "audits.work_programs.columns.test_of_control"
                ),
              }),
            },
          ]}
        >
          <Input.TextArea rows={4} />
        </Form.Item>

        <Form.Item
          label={translate("audits.work_programs.columns.status")}
          name="process_status"
          rules={[
            {
              required: true,
              message: translate("validation.required", {
                field: translate("audits.work_programs.columns.status"),
              }),
            },
          ]}
        >
          <Select>
            <Select.Option value={WorkProgramStatus.NOT_INITIATED}>
              {translate("audits.work_programs.status.not_initiated")}
            </Select.Option>
            <Select.Option value={WorkProgramStatus.ON_GOING}>
              {translate("audits.work_programs.status.on_going")}
            </Select.Option>
            <Select.Option value={WorkProgramStatus.COMPLETED}>
              {translate("audits.work_programs.status.completed")}
            </Select.Option>
          </Select>
        </Form.Item>

        <Form.Item
          label={translate("audits.work_programs.columns.progress")}
          name="process_percent"
          rules={[
            {
              required: true,
              message: translate("validation.required", {
                field: translate("audits.work_programs.columns.progress"),
              }),
            },
          ]}
        >
          <InputNumber
            min={0}
            max={100}
            style={{ width: "100%" }}
            addonAfter="%"
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
          <Flex justify="end" gap={8}>
            <Button onClick={close}>{translate("common.cancel")}</Button>
            <Button type="primary" htmlType="submit" loading={formLoading}>
              {translate("common.create")}
            </Button>
          </Flex>
        </Form.Item>
      </Form>

      <UnsavedChangesModal
        open={showUnsavedModal}
        onConfirm={() => {
          resetPersistence();
          setShowUnsavedModal(false);
          if (pendingClose) {
            resetForm();
            close();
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
};

export const WorkProgramCreateDrawer = forwardRef(
  WorkProgramCreateDrawerComponent
);
