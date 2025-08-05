import { useUploadFile } from "@features-audits/hooks";
import {
  Audit,
  AuditSourcing,
  AuditStatus,
  AuditType,
} from "@features-audits/types";
import { useDrawerForm } from "@refinedev/antd";
import { HttpError, useSelect, useTranslate } from "@refinedev/core";
import {
  AUDIT_RESOURCE,
  BUSINESS_UNITS_RESOURCE,
  BUSINESS_UNITS_SUB_RESOURCE_NAME,
  DATE_FORMAT,
  USERS_RESOURCE,
} from "@shared-constants";
import { SUPPORTED_FILE_EXTENSIONS } from "@shared-constants/files";
import { FileUpload } from "@shared-types";
import {
  Alert,
  Button,
  DatePicker,
  Divider,
  Drawer,
  Form,
  Input,
  Select,
  Space,
  Upload,
} from "antd";
import type { Dayjs } from "dayjs";
import { forwardRef, useCallback, useImperativeHandle, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

type AuditFormValues = Omit<Audit, "id" | "created_at"> & {
  business_unit: number;
  process_ids: number[];
  auditor: number;
  senior_auditor: number;
  audit_coordinator: number;
  auditee: number;
  audit_coverage: [Dayjs, Dayjs];
  audit_timeline: [Dayjs, Dayjs];
};

export type AuditCreateDrawerRef = {
  show: () => void;
};

type AuditCreateDrawerProps = {
  canChangeBusinessUnits: boolean;
  canChangeOrganizerSettings: boolean;
};

export const AuditCreateDrawer = forwardRef<AuditCreateDrawerRef, AuditCreateDrawerProps>(({ canChangeBusinessUnits, canChangeOrganizerSettings }, ref) => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const translate = useTranslate();
  const [selectedBusinessUnit, setSelectedBusinessUnit] = useState<
    number | null
  >(null);
  const { fileList, uploadFile, removeFile, emptyFileList } = useUploadFile();

  const {
    drawerProps,
    formProps,
    saveButtonProps,
    show,
    close,
    form,
    onFinish,
  } = useDrawerForm<AuditFormValues, HttpError, AuditFormValues>({
    resource: AUDIT_RESOURCE.name,
    action: "create",
    redirect: false,
    successNotification: {
      message: "Audit created successfully",
      type: "success",
    },
    defaultFormValues: {
      sourcing: AuditSourcing.IN_HOUSE,
      status: AuditStatus.PENDING,
      type: AuditType.INTERNAL,
    },
    autoSubmitClose: true,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
    form: formProps.form!,
    enabled: drawerProps.open,
  });

  const { options: businessUnitOptions } = useSelect({
    resource: BUSINESS_UNITS_RESOURCE.name,
    optionLabel: "name",
    optionValue: "id",
    queryOptions: {
      enabled: drawerProps.open && canChangeBusinessUnits,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const { options: processOptions } = useSelect({
    resource: BUSINESS_UNITS_RESOURCE.name,
    meta: {
      subResource: BUSINESS_UNITS_SUB_RESOURCE_NAME.processes,
      id: selectedBusinessUnit,
    },
    optionLabel: "name",
    optionValue: "id",
    queryOptions: {
      enabled: !!selectedBusinessUnit && drawerProps.open && canChangeBusinessUnits,
    },
  });

  const { options: userOptions } = useSelect({
    resource: USERS_RESOURCE.name,
    optionLabel: "email",
    optionValue: "id",
    queryOptions: {
      enabled: drawerProps.open && canChangeOrganizerSettings,
    },
  });

  const handleBusinessUnitChange = (businessUnitId: number) => {
    setSelectedBusinessUnit(businessUnitId);
    form.setFieldValue("process_ids", undefined);
  };

  const handleFinish = useCallback(
    (values: AuditFormValues) => {
      const request = {
        ...values,
        initial_document_request: fileList
          .map((f) => (f.response as FileUpload).id)
          .join(","),
        audit_coverage_from: values.audit_coverage?.[0]?.toISOString(),
        audit_coverage_to: values.audit_coverage?.[1]?.toISOString(),
        audit_timeline_from: values.audit_timeline?.[0]?.toISOString(),
        audit_timeline_to: values.audit_timeline?.[1]?.toISOString(),
      };
      onFinish(request);
      close();
    },
    [fileList, close, onFinish]
  );

  useImperativeHandle(ref, () => ({
    show,
  }));

  return (
    <Drawer
      {...drawerProps}
      title={translate("audits.create.title")}
      width={720}
      onClose={() => {
        if (hasUnsavedChanges) {
          setShowUnsavedModal(true);
          setPendingClose(true);
        } else {
          form.resetFields();
          emptyFileList();
          close();
        }
      }}
      footer={
        <Space>
          <Button onClick={drawerProps.onClose}>
            {translate("common.cancel")}
          </Button>
          <Button type="primary" {...saveButtonProps}>
            {translate("common.create")}
          </Button>
        </Space>
      }
    >
      <Form {...formProps} onFinish={handleFinish} layout="vertical">
        <Form.Item
          name="title"
          label={translate("audits.fields.title")}
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>

        <Divider orientation="left">
          {translate("audits.sections.audit_details")}
        </Divider>

        <Form.Item
          name="business_unit"
          label={translate("audits.fields.business_unit")}
          rules={[{ required: true }]}
        >
          {!canChangeBusinessUnits && (
            <Alert
              message={translate("audits.permissions.business_units_warning")}
              type="warning"
              showIcon
              style={{ marginBottom: 8 }}
            />
          )}
          <Select
            options={businessUnitOptions}
            placeholder={translate("audits.placeholders.select_business_unit")}
            onChange={handleBusinessUnitChange}
            disabled={!canChangeBusinessUnits}
          />
        </Form.Item>

        <Form.Item
          name="process_ids"
          label={translate("audits.fields.processes")}
          rules={[{ required: true }]}
        >
          {!canChangeBusinessUnits && (
            <Alert
              message={translate("audits.permissions.business_units_warning")}
              type="warning"
              showIcon
              style={{ marginBottom: 8 }}
            />
          )}
          <Select
            mode="multiple"
            options={processOptions}
            placeholder={translate("audits.placeholders.select_processes")}
            disabled={!selectedBusinessUnit || !canChangeBusinessUnits}
          />
        </Form.Item>

        <Form.Item
          name="scope_of_work"
          label={translate("audits.fields.scope_of_work")}
          rules={[{ required: true }]}
        >
          <Input.TextArea rows={4} />
        </Form.Item>

        <Form.Item
          name="initial_document_request"
          label={translate("audits.fields.initial_document_request")}
        >
          <Upload.Dragger
            customRequest={uploadFile}
            fileList={fileList}
            onRemove={removeFile}
            showUploadList={{ showRemoveIcon: true }}
            accept={SUPPORTED_FILE_EXTENSIONS.map((ext) => `.${ext}`).join(",")}
          >
            <Button>{translate("audits.fields.upload_file")}</Button>
          </Upload.Dragger>
        </Form.Item>

        <Form.Item
          name="sourcing"
          label={translate("audits.fields.sourcing")}
          rules={[{ required: true }]}
        >
          <Select
            options={[
              {
                value: AuditSourcing.IN_HOUSE,
                label: translate("audits.options.sourcing.in_house"),
              },
              {
                value: AuditSourcing.OUTSOURCED,
                label: translate("audits.options.sourcing.outsourced"),
              },
              {
                value: AuditSourcing.CO_SOURCED,
                label: translate("audits.options.sourcing.co_sourced"),
              },
            ]}
          />
        </Form.Item>

        <Divider orientation="left">
          {translate("audits.sections.team_members")}
        </Divider>

        {!canChangeOrganizerSettings && (
          <Alert
            message={translate("audits.permissions.team_members_warning")}
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        <Form.Item
          name="auditor"
          label={translate("audits.fields.auditor")}
          rules={[{ required: true }]}
        >
          <Select
            options={userOptions}
            placeholder={translate("audits.placeholders.select_auditor")}
            disabled={!canChangeOrganizerSettings}
          />
        </Form.Item>

        <Form.Item
          name="senior_auditor"
          label={translate("audits.fields.senior_auditor")}
          rules={[{ required: true }]}
        >
          <Select
            options={userOptions}
            placeholder={translate("audits.placeholders.select_senior_auditor")}
            disabled={!canChangeOrganizerSettings}
          />
        </Form.Item>

        <Form.Item
          name="audit_coordinator"
          label={translate("audits.fields.audit_coordinator")}
          rules={[{ required: true }]}
        >
          <Select
            options={userOptions}
            placeholder={translate(
              "audits.placeholders.select_audit_coordinator"
            )}
            disabled={!canChangeOrganizerSettings}
          />
        </Form.Item>

        <Form.Item
          name="auditee"
          label={translate("audits.fields.auditee")}
          rules={[{ required: true }]}
        >
          <Select
            options={userOptions}
            placeholder={translate("audits.placeholders.select_auditee")}
            disabled={!canChangeOrganizerSettings}
          />
        </Form.Item>

        <Divider orientation="left">
          {translate("audits.sections.timeline")}
        </Divider>

        <Form.Item
          label={translate("audits.fields.audit_coverage")}
          name="audit_coverage"
          rules={[{ required: true }]}
        >
          <DatePicker.RangePicker
            style={{ width: "100%" }}
            format={DATE_FORMAT}
            placeholder={[
              translate("audits.placeholders.from_date"),
              translate("audits.placeholders.to_date"),
            ]}
          />
        </Form.Item>

        <Form.Item
          label={translate("audits.fields.audit_timeline")}
          name="audit_timeline"
          rules={[{ required: true }]}
        >
          <DatePicker.RangePicker
            style={{ width: "100%" }}
            format={DATE_FORMAT}
            placeholder={[
              translate("audits.placeholders.from_date"),
              translate("audits.placeholders.to_date"),
            ]}
          />
        </Form.Item>

        <Form.Item
          name="status"
          label={translate("audits.fields.status")}
          rules={[{ required: true }]}
        >
          <Select
            options={[
              {
                value: AuditStatus.PENDING,
                label: translate("audits.options.status.pending"),
              },
              {
                value: AuditStatus.APPROVED,
                label: translate("audits.options.status.approved"),
              },
              {
                value: AuditStatus.IN_PROGRESS,
                label: translate("audits.options.status.in_progress"),
              },
              {
                value: AuditStatus.COMPLETED,
                label: translate("audits.options.status.completed"),
              },
            ]}
          />
        </Form.Item>

        <Form.Item
          name="type"
          label={translate("audits.audit_plans.columns.type")}
          rules={[{ required: true }]}
        >
          <Select
            options={[
              {
                value: AuditType.INTERNAL,
                label: translate("audits.options.type.internal"),
              },
              {
                value: AuditType.FOLLOW_UP,
                label: translate("audits.options.type.follow_up"),
              },
              {
                value: AuditType.COMPLIANCE,
                label: translate("audits.options.type.compliance"),
              },
              {
                value: AuditType.OTHER,
                label: translate("audits.options.type.other"),
              },
            ]}
            placeholder={translate("audits.audit_plans.columns.type")}
          />
        </Form.Item>
      </Form>

      <UnsavedChangesModal
        open={showUnsavedModal}
        onConfirm={() => {
          resetPersistence();
          setShowUnsavedModal(false);
          if (pendingClose) {
            form.resetFields();
            emptyFileList();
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
});
