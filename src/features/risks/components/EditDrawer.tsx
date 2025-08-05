import { PlusOutlined } from "@ant-design/icons";
import type { RiskMitigationStrategy } from "@features-configuration/types";
import {
  RiskMeasurementClass,
  Threat,
  Vulnerability,
} from "@features-configuration/types";
import type { Asset, BusinessUnitProcess } from "@features-organization/types";
import {
  TagCreateDrawer,
  ThreatCreateDrawer,
  VulnerabilityCreateDrawer,
} from "@features-risks/components";
import {
  BINARY_MAX,
  BINARY_MIN,
  INT32_MAX,
  INT32_MIN,
  TITLE_MAX_LENGTH,
} from "@features-risks/constants/risks";
import {
  Risk,
  RiskFormValues,
  RiskRequest,
  RiskTypeEnum,
} from "@features-risks/types";
import { useDrawerForm } from "@refinedev/antd";
import { HttpError, useList, useSelect, useTranslate } from "@refinedev/core";
import {
  ASSETS_RESOURCE,
  BUSINESS_UNITS_RESOURCE,
  BUSINESS_UNITS_SUB_RESOURCE_NAME,
  DATE_FORMAT,
  RISK_MEASUREMENT_CLASSES_RESOURCE,
  RISK_MITIGATION_STRATEGIES_RESOURCE,
  RISKS_RESOURCE,
  THREATS_RESOURCE,
  USERS_RESOURCE,
  VULNERABILITIES_RESOURCE,
} from "@shared-constants";
import { ApiPaginatedResponse, Profile } from "@shared-types";
import {
  authApiGet,
  formatYYYYMMDD,
  getResourceEnpoint,
  toDayjs,
} from "@shared-utils";
import {
  Button,
  DatePicker,
  Drawer,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
} from "antd";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

type Props = {
  id: number | null;
  open: boolean;
  onClose: () => void;
};

const getProcessesByBusinessIds = async (businessUnitIds: number[]) => {
  const requests = businessUnitIds.map((businessUnitId) => {
    const url = getResourceEnpoint(BUSINESS_UNITS_RESOURCE.name, {
      id: businessUnitId,
      subResource: BUSINESS_UNITS_SUB_RESOURCE_NAME.processes,
    });
    return authApiGet<ApiPaginatedResponse<BusinessUnitProcess>>({ url })
      .then((response) => response.data.results)
      .catch(() => []);
  });
  const results = await Promise.all(requests);
  return results.flat();
};

export const RiskEditDrawer = memo(({ id, open, onClose }: Props) => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const t = useTranslate();
  const { formProps, saveButtonProps, onFinish, form, query } = useDrawerForm<
    Risk,
    HttpError,
    RiskFormValues
  >({
    action: "edit",
    resource: RISKS_RESOURCE.name,
    id: id ?? undefined,
    redirect: false,
    queryOptions: {
      enabled: !!id && open,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
    form: formProps.form!,
    enabled: open,
  });

  const [riskType, setRiskType] = useState<RiskTypeEnum>(RiskTypeEnum.Asset);
  const [assetIds, setAssetIds] = useState<RiskRequest["asset_ids"]>([]);
  const [businessUnitIds, setBusinessUnitIds] = useState<
    RiskRequest["business_unit_ids"]
  >([]);
  const [processOptions, setProcessOptions] = useState<
    { label: string; value: number }[]
  >([]);
  const [processLoading, setProcessLoading] = useState(false);
  const [threatDrawerOpen, setThreatDrawerOpen] = useState(false);
  const [vulnerabilityDrawerOpen, setVulnerabilityDrawerOpen] = useState(false);
  const [tagDrawerOpen, setTagDrawerOpen] = useState(false);
  const threatSelectProps = useSelect<Threat>({
    resource: THREATS_RESOURCE.name,
    optionLabel: "name",
    optionValue: "id",
  });
  const vulnerabilitySelectProps = useSelect<Vulnerability>({
    resource: VULNERABILITIES_RESOURCE.name,
    optionLabel: "name",
    optionValue: "id",
  });
  const tagSelectProps = useSelect({
    resource: "tags",
    optionLabel: "name",
    optionValue: "id",
  });
  const thirdPartySelectProps = useSelect({
    resource: "third-parties",
    optionLabel: "name",
    optionValue: "id",
  });
  const userSelectProps = useSelect({
    resource: USERS_RESOURCE.name,
    optionLabel: (user: Profile) => `${user.fullname} (${user.email})`,
    optionValue: "id",
  });
  const riskMitigationStrategySelectProps = useSelect<RiskMitigationStrategy>({
    resource: RISK_MITIGATION_STRATEGIES_RESOURCE.name,
    optionLabel: "name",
    optionValue: "id",
    queryOptions: { enabled: open },
  });

  const RISK_TYPE_OPTIONS = useMemo(
    () => [
      {
        label: t("risks.options.risk_type.third_party", "Third Party Risk"),
        value: RiskTypeEnum.ThirdParty,
      },
      {
        label: t("risks.options.risk_type.asset", "Asset Risk"),
        value: RiskTypeEnum.Asset,
      },
      {
        label: t("risks.options.risk_type.business", "Business Risk"),
        value: RiskTypeEnum.Business,
      },
    ],
    [t]
  );

  const assetSelectProps = useSelect<Asset>({
    resource: ASSETS_RESOURCE.name,
    optionLabel: "name",
    optionValue: "id",
  });

  const businessUnitSelectProps = useSelect({
    resource: BUSINESS_UNITS_RESOURCE.name,
    optionLabel: "name",
    optionValue: "id",
  });

  const {
    data: riskMeasurementClassesData,
    isLoading: riskMeasurementClassesLoading,
  } = useList<RiskMeasurementClass>({
    resource: RISK_MEASUREMENT_CLASSES_RESOURCE.name,
    queryOptions: {
      enabled: open,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const riskMeasurementClasses = useMemo(
    () =>
      (riskMeasurementClassesData?.data ?? []).filter(
        (mc) => mc.properties.length > 0
      ),
    [riskMeasurementClassesData]
  );

  const handleRiskTypeChange = useCallback(
    (value: RiskTypeEnum) => {
      setRiskType(value);
      form.setFieldValue("risk_type", value);
    },
    [form]
  );

  const handleAssetChange = useCallback(
    (values: number[]) => {
      setAssetIds(values);
      form.setFieldValue("asset_ids", values);

      if (values && values.length > 0) {
        // Filter threats
        const filteredThreatIds = (threatSelectProps.query.data?.data || [])
          .filter((threat) =>
            threat.asset_types?.some((at) => values.includes(at.id))
          )
          .map((threat) => threat.id);
        form.setFieldValue("threat_ids", filteredThreatIds);
        // Filter vulnerabilities
        const filteredVulnIds = (
          vulnerabilitySelectProps.query.data?.data || []
        )
          .filter((vuln) =>
            vuln.asset_types?.some((at) => values.includes(at.id))
          )
          .map((vuln) => vuln.id);
        form.setFieldValue("vulnerability_ids", filteredVulnIds);
      } else {
        form.setFieldValue("threat_ids", []);
        form.setFieldValue("vulnerability_ids", []);
      }
    },
    [
      form,
      threatSelectProps.query.data?.data,
      vulnerabilitySelectProps.query.data?.data,
    ]
  );

  const handleBusinessUnitChange = useCallback(
    async (values: number[]) => {
      setBusinessUnitIds(values);
      form.setFieldValue("business_unit_ids", values);
      setProcessLoading(true);
      if (values && values.length > 0) {
        const processes = await getProcessesByBusinessIds(values);
        setProcessOptions(
          processes.map((p) => ({ label: p.name || String(p.id), value: p.id }))
        );
      } else {
        setProcessOptions([]);
      }
      setProcessLoading(false);
    },
    [form]
  );

  const handleClose = useCallback(() => {
    if (hasUnsavedChanges) {
      setShowUnsavedModal(true);
      setPendingClose(true);
    } else {
      onClose();
      formProps.form?.resetFields();
    }
  }, [onClose, formProps, hasUnsavedChanges]);

  const handleFinish = useCallback(
    async (values: RiskFormValues) => {
      const risk_measurement_property_ids = riskMeasurementClasses.map(
        (mc: RiskMeasurementClass) =>
          values[`risk_measurement_property_${mc.id}`]
      );
      const formatted = {
        ...values,
        review: formatYYYYMMDD(values.review),
        risk_measurement_property_ids,
      };
      const result = await onFinish(formatted as unknown as RiskFormValues);
      handleClose();
      return result;
    },
    [onFinish, riskMeasurementClasses, handleClose]
  );

  const isFirstRenderWithQueryDataDone = useRef(false);
  useEffect(() => {
    if (query?.isFetched && !isFirstRenderWithQueryDataDone.current) {
      isFirstRenderWithQueryDataDone.current = true;

      // Initialize form values
      const data = query.data?.data;
      handleRiskTypeChange(data?.risk_type ?? RiskTypeEnum.Asset);
      handleAssetChange(data?.asset_ids ?? []);
      handleBusinessUnitChange(data?.business_unit_ids ?? []);

      // Prefill risk measurement properties and mitigation strategy
      const riskMeasurementInitials: Record<string, number> = {};
      const riskMeasurementProperties = (data as any)
        ?.risk_measurement_properties;
      if (Array.isArray(riskMeasurementProperties)) {
        (riskMeasurementProperties as any[]).forEach((item: any) => {
          if (
            item.measurement_class &&
            typeof item.measurement_class.id === "number"
          ) {
            riskMeasurementInitials[
              `risk_measurement_property_${item.measurement_class.id}`
            ] = item.id;
          }
        });
      }
      const riskMitigationStrategyId =
        (data as any)?.risk_mitigation_strategy?.id ?? null;

      form.setFieldsValue({
        ...data,
        review: toDayjs(data?.review),
        third_party_ids: data?.third_parties?.map((tp) => tp.id) ?? [],
        risk_mitigation_strategy_id: riskMitigationStrategyId,
        ...riskMeasurementInitials,
      });
    }
  }, [
    query?.isFetched,
    query?.data?.data,
    handleRiskTypeChange,
    handleAssetChange,
    handleBusinessUnitChange,
    form,
    id,
  ]);

  useEffect(() => {
    isFirstRenderWithQueryDataDone.current = false;
  }, [open]);

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      title={t("risks.edit.title", "Edit Risk")}
      width={480}
      destroyOnClose
    >
      <Form
        layout="vertical"
        {...formProps}
        initialValues={{}}
        onFinish={handleFinish}
      >
        <Form.Item<RiskRequest>
          name="risk_type"
          label={t("risks.fields.risk_type", "Risk Type")}
        >
          <Select
            options={RISK_TYPE_OPTIONS}
            allowClear
            onChange={handleRiskTypeChange}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="title"
          label={t("risks.fields.title", "Title")}
          rules={[{ required: false, max: TITLE_MAX_LENGTH }]}
        >
          <Input maxLength={TITLE_MAX_LENGTH} />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="description"
          label={t("risks.fields.description", "Description")}
        >
          <Input.TextArea rows={3} maxLength={TITLE_MAX_LENGTH} />
        </Form.Item>
        {riskType === RiskTypeEnum.Asset && (
          <>
            <Form.Item<RiskRequest>
              name="asset_ids"
              label={t("risks.fields.asset_ids", "Assets")}
              hidden={riskType !== RiskTypeEnum.Asset}
            >
              <Select
                {...assetSelectProps}
                mode="multiple"
                style={{ width: "100%" }}
                onChange={handleAssetChange}
              />
            </Form.Item>
          </>
        )}
        {riskType === RiskTypeEnum.Business && (
          <>
            <Form.Item<RiskRequest>
              name="business_unit_ids"
              label={t("risks.fields.business_unit_ids", "Business Units")}
              hidden={riskType !== RiskTypeEnum.Business}
            >
              <Select
                {...businessUnitSelectProps}
                mode="multiple"
                style={{ width: "100%" }}
                onChange={handleBusinessUnitChange}
              />
            </Form.Item>
            <Form.Item<RiskRequest>
              name="process_ids"
              label={t("risks.fields.process_ids", "Processes")}
              hidden={riskType !== RiskTypeEnum.Business}
            >
              <Select
                mode="multiple"
                style={{ width: "100%" }}
                options={processOptions}
                loading={processLoading}
                disabled={businessUnitIds?.length === 0}
              />
            </Form.Item>
          </>
        )}
        {riskType === RiskTypeEnum.ThirdParty && (
          <Form.Item<RiskRequest>
            name="third_party_ids"
            label={t("risks.fields.third_party_ids", "Third Parties")}
          >
            <Select
              {...thirdPartySelectProps}
              mode="multiple"
              style={{ width: "100%" }}
            />
          </Form.Item>
        )}
        <Form.Item<RiskRequest>
          name="threat_ids"
          label={t("risks.fields.threat_ids", "Threats")}
          extra={
            <Button
              icon={<PlusOutlined />}
              size="small"
              onClick={() => setThreatDrawerOpen(true)}
              style={{ float: "right", marginTop: 4 }}
              disabled={
                riskType === RiskTypeEnum.Asset && assetIds?.length === 0
              }
            />
          }
        >
          <Select
            {...threatSelectProps}
            mode="multiple"
            style={{ width: "100%" }}
            disabled={riskType === RiskTypeEnum.Asset && assetIds?.length === 0}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="description_threats"
          label={t(
            "risks.fields.description_threats",
            "Description of Threats"
          )}
          rules={[{ required: true }]}
        >
          <Input.TextArea rows={2} maxLength={TITLE_MAX_LENGTH} />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="vulnerability_ids"
          label={t("risks.fields.vulnerability_ids", "Vulnerabilities")}
          extra={
            <Button
              icon={<PlusOutlined />}
              size="small"
              onClick={() => setVulnerabilityDrawerOpen(true)}
              style={{ float: "right", marginTop: 4 }}
              disabled={
                riskType === RiskTypeEnum.Asset && assetIds?.length === 0
              }
            />
          }
        >
          <Select
            {...vulnerabilitySelectProps}
            mode="multiple"
            style={{ width: "100%" }}
            disabled={riskType === RiskTypeEnum.Asset && assetIds?.length === 0}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="description_vulnerabilities"
          label={t(
            "risks.fields.description_vulnerabilities",
            "Description of Vulnerabilities"
          )}
          rules={[{ required: true }]}
        >
          <Input.TextArea rows={2} maxLength={255} />
        </Form.Item>
        {riskMeasurementClasses.map((mc) => (
          <Form.Item
            key={mc.id}
            label={mc.name}
            name={`risk_measurement_property_${mc.id}`}
            rules={[
              {
                required: true,
                message: t("validation.required", { field: mc.name }),
              },
            ]}
          >
            <Select loading={riskMeasurementClassesLoading} allowClear>
              {mc.properties.map((prop) => (
                <Select.Option key={prop.id} value={prop.id}>
                  {prop.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        ))}
        <Form.Item<RiskRequest>
          name="risk_mitigation_strategy_id"
          label={t(
            "risks.fields.risk_mitigation_strategy_id",
            "Risk Mitigation Strategy"
          )}
        >
          <Select {...riskMitigationStrategySelectProps} />
        </Form.Item>

        {riskType === RiskTypeEnum.ThirdParty && (
          <>
            <Form.Item<RiskRequest>
              name="shared_information"
              label={t("risks.fields.shared_information", "Shared Information")}
              rules={[{ required: true }]}
            >
              <Input.TextArea rows={2} maxLength={TITLE_MAX_LENGTH} />
            </Form.Item>
            <Form.Item<RiskRequest>
              name="controlled"
              label={t("risks.fields.controlled", "Controlled")}
              rules={[{ required: true }]}
            >
              <Input.TextArea rows={2} maxLength={TITLE_MAX_LENGTH} />
            </Form.Item>
          </>
        )}
        <Form.Item<RiskRequest>
          name="residual_score"
          label={t("risks.fields.residual_score", "Residual Score")}
          hidden
          initialValue={0}
        >
          <InputNumber
            style={{ width: "100%" }}
            min={INT32_MIN}
            max={INT32_MAX}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="risk_score"
          label={t("risks.fields.risk_score", "Risk Score")}
          hidden
        >
          <InputNumber style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="risk_score_formula"
          label={t("risks.fields.risk_score_formula", "Risk Score Formula")}
          hidden
          initialValue="axb"
        >
          <Input maxLength={TITLE_MAX_LENGTH} />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="residual_risk"
          label={t("risks.fields.residual_risk", "Residual Risk")}
          hidden
          initialValue={0}
        >
          <InputNumber style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="residual_risk_formula"
          label={t(
            "risks.fields.residual_risk_formula",
            "Residual Risk Formula"
          )}
          hidden
          initialValue="axb"
        >
          <Input maxLength={TITLE_MAX_LENGTH} />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="review"
          label={t("risks.fields.review", "Review Date")}
          rules={[{ required: true }]}
        >
          <DatePicker style={{ width: "100%" }} format={DATE_FORMAT} />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="expired"
          label={t("risks.fields.expired", "Expired")}
          hidden
        >
          <InputNumber
            style={{ width: "100%" }}
            min={BINARY_MIN}
            max={BINARY_MAX}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="exceptions_issues"
          label={t("risks.fields.exceptions_issues", "Exceptions Issues")}
          hidden
        >
          <InputNumber
            style={{ width: "100%" }}
            min={INT32_MIN}
            max={INT32_MAX}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="controls_issues"
          label={t("risks.fields.controls_issues", "Controls Issues")}
          hidden
        >
          <InputNumber
            style={{ width: "100%" }}
            min={INT32_MIN}
            max={INT32_MAX}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="control_in_design"
          label={t("risks.fields.control_in_design", "Control In Design")}
          hidden
        >
          <InputNumber
            style={{ width: "100%" }}
            min={INT32_MIN}
            max={INT32_MAX}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="expired_reviews"
          label={t("risks.fields.expired_reviews", "Expired Reviews")}
          hidden
        >
          <InputNumber
            style={{ width: "100%" }}
            min={INT32_MIN}
            max={INT32_MAX}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="risk_above_appetite"
          label={t("risks.fields.risk_above_appetite", "Risk Above Appetite")}
          hidden
        >
          <InputNumber
            style={{ width: "100%" }}
            min={INT32_MIN}
            max={INT32_MAX}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="workflow_status"
          label={t("risks.fields.workflow_status", "Workflow Status")}
          hidden
        >
          <InputNumber
            style={{ width: "100%" }}
            min={INT32_MIN}
            max={INT32_MAX}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="deleted"
          label={t("risks.fields.deleted", "Deleted")}
          hidden
        >
          <InputNumber
            style={{ width: "100%" }}
            min={BINARY_MIN}
            max={BINARY_MAX}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="tag_ids"
          label={t("risks.fields.tag_ids", "Tags")}
          extra={
            <Button
              icon={<PlusOutlined />}
              size="small"
              onClick={() => setTagDrawerOpen(true)}
              style={{ float: "right", marginTop: 4 }}
            />
          }
        >
          <Select
            {...tagSelectProps}
            mode="multiple"
            style={{ width: "100%" }}
          />
        </Form.Item>
        <Form.Item<RiskRequest>
          name="workflow_owner"
          label={t("risks.fields.workflow_owner", "Workflow Owner")}
        >
          <Select {...userSelectProps} style={{ width: "100%" }} allowClear />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button onClick={onClose}>{t("common.cancel", "Cancel")}</Button>
            <Button type="primary" {...saveButtonProps}>
              {t("common.save", "Save")}
            </Button>
          </Space>
        </Form.Item>
      </Form>
      <ThreatCreateDrawer
        open={threatDrawerOpen}
        onClose={() => setThreatDrawerOpen(false)}
        onCreated={(threat) => {
          threatSelectProps.query.refetch();
          const current = form.getFieldValue("threat_ids") || [];
          form.setFieldValue("threat_ids", [...current, threat.id]);
        }}
      />
      <VulnerabilityCreateDrawer
        open={vulnerabilityDrawerOpen}
        onClose={() => setVulnerabilityDrawerOpen(false)}
        onCreated={(vuln) => {
          vulnerabilitySelectProps.query.refetch();
          const current = form.getFieldValue("vulnerability_ids") || [];
          form.setFieldValue("vulnerability_ids", [...current, vuln.id]);
        }}
      />
      <TagCreateDrawer
        open={tagDrawerOpen}
        onClose={() => setTagDrawerOpen(false)}
        onCreated={(tag) => {
          tagSelectProps.query.refetch();
          const current = form.getFieldValue("tag_ids") || [];
          form.setFieldValue("tag_ids", [...current, tag.id]);
        }}
      />

      <UnsavedChangesModal
        open={showUnsavedModal}
        onConfirm={() => {
          resetPersistence();
          setShowUnsavedModal(false);
          if (pendingClose) {
            onClose();
            formProps.form?.resetFields();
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
