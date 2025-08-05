import { useUploadFile } from "@features-audits/hooks";
import {
  Audit,
  AuditDetail,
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
import { useUserPermissions } from "@shared-hooks";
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
import dayjs from "dayjs";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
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

type AuditEditDrawerRef = {
  show: (id: number) => void;
};

export const AuditEditDrawer = forwardRef<AuditEditDrawerRef>((_, ref) => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const translate = useTranslate();
  const [selectedBusinessUnit, setSelectedBusinessUnit] = useState<
    number | null
  >(null);
  const { fileList, uploadFile, removeFile, emptyFileList, getFilesByIds } =
    useUploadFile();
  
  const { 
    canViewBusinessUnits, 
    canChangeOrganizerSettings 
  } = useUserPermissions();

  const {
    drawerProps,
    formProps,
    saveButtonProps,
    form,
    show,
    close,
    onFinish,
    query,
  } = useDrawerForm<AuditDetail, HttpError, AuditFormValues>({
    resource: AUDIT_RESOURCE.name,
    action: "edit",
    redirect: false,
    warnWhenUnsavedChanges: false,
    successNotification: {
      message: "Audit updated successfully",
      type: "success",
    },
    meta: {},
    onMutationSuccess: () => {
      close();
    },
    queryOptions: {
      onSuccess: (data) => {
        getInitialDocumentRequestFiles(data.data.initial_document_request);
      },
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
    form: formProps.form!,
    enabled: drawerProps.open,
  });

  useImperativeHandle(ref, () => ({
    show,
  }));

  // Transform detailed data for form display
  useEffect(() => {
    const values = query?.data?.data;

    if (!values) {
      return;
    }

    if (values.business_unit) {
      const businessUnitId = values.business_unit.id;

      if (businessUnitId) {
        let processIds: number[] = [];

        if (values.processes && values.processes.length > 0) {
          processIds = values.processes.map((p) => p.id);
        }

        form.setFieldsValue({
          business_unit: businessUnitId,
          process_ids: processIds,
          auditor: values.auditor?.id,
          senior_auditor: values.senior_auditor?.id,
          audit_coordinator: values.audit_coordinator?.id,
          auditee: values.auditee?.id,
          audit_timeline: [
            dayjs(values.audit_timeline_from),
            dayjs(values.audit_timeline_to),
          ],
          audit_coverage: [
            dayjs(values.audit_coverage_from),
            dayjs(values.audit_coverage_to),
          ],
        });

        setSelectedBusinessUnit(businessUnitId);
      }
    }
  }, [form, drawerProps.open, query]);

  const { options: businessUnitOptions } = useSelect({
    resource: BUSINESS_UNITS_RESOURCE.name,
    optionLabel: "name",
    optionValue: "id",
    queryOptions: {
      enabled: drawerProps.open && canViewBusinessUnits(),
    },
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
      enabled: !!selectedBusinessUnit && drawerProps.open && canViewBusinessUnits(),
    },
  });

  const { options: userOptions } = useSelect({
    resource: USERS_RESOURCE.name,
    optionLabel: "email",
    optionValue: "id",
    queryOptions: {
      enabled: drawerProps.open && canChangeOrganizerSettings(),
    },
  });

  const handleBusinessUnitChange = (businessUnitId: number) => {
    setSelectedBusinessUnit(businessUnitId);
    form.setFieldValue("process_ids", undefined);
  };

  const getInitialDocumentRequestFiles = useCallback(
    async (initialDocumentRequest?: string | null) => {
      if (!initialDocumentRequest) {
        return;
      }

      const ids = initialDocumentRequest.split(",").filter(Boolean);

      if (ids.length === 0) {
        return;
      }

      getFilesByIds(ids);
    },
    [getFilesByIds]
  );

  return (
    <Drawer
      {...drawerProps}
      title={translate("audits.edit.title")}
      width={720}
      footer={
        <Space>
          <Button onClick={drawerProps.onClose}>
            {translate("common.cancel")}
          </Button>
          <Button type="primary" {...saveButtonProps}>
            {translate("common.save")}
          </Button>
        </Space>
      }
      onClose={() => {
        if (hasUnsavedChanges) {
          setShowUnsavedModal(true);
          setPendingClose(true);
        } else {
          emptyFileList();
          close();
          form.resetFields();
        }
      }}
    >
      <Form
        {...formProps}
        layout="vertical"
        onFinish={(values) => {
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
        }}
      >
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
          {!canViewBusinessUnits() && (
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
            disabled={!canViewBusinessUnits()}
          />
        </Form.Item>

        <Form.Item
          name="process_ids"
          label={translate("audits.fields.processes")}
          rules={[{ required: true }]}
        >
          {!canViewBusinessUnits() && (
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
            disabled={!selectedBusinessUnit || !canViewBusinessUnits()}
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
                value: "IN_HOUSE",
                label: translate("audits.options.sourcing.in_house"),
              },
              {
                value: "OUTSOURCED",
                label: translate("audits.options.sourcing.outsourced"),
              },
            ]}
          />
        </Form.Item>

        <Divider orientation="left">
          {translate("audits.sections.team_members")}
        </Divider>

        {!canChangeOrganizerSettings() && (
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
            disabled={!canChangeOrganizerSettings()}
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
            disabled={!canChangeOrganizerSettings()}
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
            disabled={!canChangeOrganizerSettings()}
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
            disabled={!canChangeOrganizerSettings()}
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
            emptyFileList();
            close();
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

export type { AuditEditDrawerRef as InternalAuditEditDrawerRef };
