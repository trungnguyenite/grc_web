import { PlusOutlined } from "@ant-design/icons";
import { useDrawerForm } from "@refinedev/antd";
import {
  HttpError,
  useCustom,
  useCustomMutation,
  useSelect,
  useTranslate,
} from "@refinedev/core";
import {
  ASSET_TYPES_RESOURCE,
  BUSINESS_UNITS_RESOURCE,
  CONTACTS_RESOURCE,
  DATE_FORMAT,
  TEAMS_MANAGEMENT_RESOURCE,
  USERS_RESOURCE,
} from "@shared-constants";
import { ApiPaginatedResponse, Profile } from "@shared-types";
import { toDayjs } from "@shared-utils";
import { Button, DatePicker, Drawer, Flex, Form, Input, Select } from "antd";
import { memo, useCallback, useMemo, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";
import type {
  Asset,
  AssetFormValues,
  AssetType,
  Contact,
  ContactRequest,
} from "../../types";
import { Team } from "../../types";
import { AssetTypeCreateDrawer } from "../index";

type Props = {
  id: number | null;
  open: boolean;
  onClose: () => void;
};

export const AssetEditDrawer = memo(({ open, onClose, id }: Props) => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const t = useTranslate();
  const { formProps, saveButtonProps, onFinish } = useDrawerForm<
    Asset,
    HttpError,
    AssetFormValues
  >({
    action: "edit",
    resource: "assets",
    id: id ?? undefined,
    redirect: false,
    queryOptions: {
      enabled: !!id,
      // @ts-expect-error - TODO: fix this
      select: (data) => ({
        ...data,
        data: {
          ...data.data,
          next_review_date: toDayjs(data.data.next_review_date),
          business_unit_ids: data.data.business_units.map((bu) => bu.id),
          reviewer_contact: data.data.reviewer_contact?.user_ids
            .map((c) => `user-${c}`)
            .concat(
              data.data.reviewer_contact?.team_ids.map((c) => `team-${c}`)
            ),
          grc_contact: data.data.grc_contact?.user_ids
            .map((c) => `user-${c}`)
            .concat(data.data.grc_contact?.team_ids.map((c) => `team-${c}`)),
          asset_type_id: data.data.asset_type,
        },
      }),
      errorNotification: (error: HttpError) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    },
  });

  const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
    form: formProps.form!,
    enabled: open,
  });

  const users = useCustom<Profile[]>({
    url: `${USERS_RESOURCE.name}/`,
    method: "get",
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const teams = useCustom<ApiPaginatedResponse<Team>>({
    url: `${TEAMS_MANAGEMENT_RESOURCE.name}/`,
    method: "get",
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const businessUnits = useSelect({
    resource: BUSINESS_UNITS_RESOURCE.name,
    optionLabel: "name",
    optionValue: "id",
  });

  const contactOptions = useMemo(() => {
    return [
      ...(users.data?.data ?? []).map((user) => ({
        label: `${user.fullname} - ${user.email} (${t("common.user")})`,
        value: `user-${user.id}`,
      })),
      ...(teams.data?.data?.results ?? []).map((team) => ({
        label: `${team.name} (${t("common.team")})`,
        value: `team-${team.id}`,
      })),
    ];
  }, [users.data?.data, teams.data?.data?.results, t]);

  const assetTypeSelect = useSelect<AssetType>({
    resource: ASSET_TYPES_RESOURCE.name,
    optionLabel: "name",
    optionValue: "id",
  });

  const [assetTypeDrawerOpen, setAssetTypeDrawerOpen] = useState(false);

  const handleAssetTypeCreated = useCallback(
    (assetType: AssetType) => {
      formProps.form?.setFieldsValue({ asset_type_id: assetType.id });
      setAssetTypeDrawerOpen(false);
    },
    [formProps.form]
  );

  const reviewerContactMutation = useCustomMutation<
    Contact,
    HttpError,
    ContactRequest
  >();

  const grcContactMutation = useCustomMutation<
    Contact,
    HttpError,
    ContactRequest
  >();

  const handleSubmit = useCallback(
    async (data: AssetFormValues) => {
      const reviewerContactRequest = reviewerContactMutation.mutateAsync({
        url: `${CONTACTS_RESOURCE.name}/`,
        method: "post",
        values: {
          user_ids: data.reviewer_contact
            .map((contact) =>
              contact.startsWith("user-")
                ? parseInt(contact.split("-")[1])
                : null
            )
            .filter((id) => id !== null),
          team_ids: data.reviewer_contact
            .map((contact) =>
              contact.startsWith("team-")
                ? parseInt(contact.split("-")[1])
                : null
            )
            .filter((id) => id !== null),
        },
        errorNotification: (error) => ({
          message: error?.message ?? error?.response?.data,
          type: "error",
        }),
      });

      const grcContactRequest = grcContactMutation.mutateAsync({
        url: `${CONTACTS_RESOURCE.name}/`,
        method: "post",
        values: {
          user_ids: data.grc_contact
            .map((contact) =>
              contact.startsWith("user-")
                ? parseInt(contact.split("-")[1])
                : null
            )
            .filter((id) => id !== null),
          team_ids: data.grc_contact
            .map((contact) =>
              contact.startsWith("team-")
                ? parseInt(contact.split("-")[1])
                : null
            )
            .filter((id) => id !== null),
        },
        errorNotification: (error) => ({
          message: error?.message ?? error?.response?.data,
          type: "error",
        }),
      });

      const [reviewerContact, grcContact] = await Promise.all([
        reviewerContactRequest,
        grcContactRequest,
      ]);

      const assetRequest = {
        ...data,
        reviewer_contact_id: reviewerContact.data.id,
        grc_contact_id: grcContact.data.id,
      };

      await onFinish(assetRequest);
      onClose();
    },
    [grcContactMutation, onClose, onFinish, reviewerContactMutation]
  );

  return (
    <>
      <Drawer
        open={open}
        onClose={() => {
          if (hasUnsavedChanges) {
            setShowUnsavedModal(true);
            setPendingClose(true);
          } else {
            formProps.form?.resetFields();
            onClose();
          }
        }}
        title={t("assets.edit.title", "Edit Asset")}
        width={480}
      >
        <Form layout="vertical" {...formProps} onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label={t("assets.edit.name", "Asset Name")}
            rules={[{ required: true }]}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item
            name="description"
            label={t("assets.edit.description", "Description")}
          >
            <Input.TextArea rows={3} maxLength={255} />
          </Form.Item>
          <Form.Item
            name="business_unit_ids"
            label={t("business_units.title", "Business Unit")}
            rules={[{ required: true }]}
          >
            <Select
              options={businessUnits.options}
              mode="multiple"
              allowClear
            />
          </Form.Item>
          <Form.Item
            name="reviewer_contact"
            label={t("assets.edit.reviewer_contact", "Reviewer Contact")}
            rules={[{ required: true }]}
          >
            <Select options={contactOptions} allowClear mode="multiple" />
          </Form.Item>
          <Form.Item
            name="grc_contact"
            label={t("assets.edit.grc_contact", "GRC Contact")}
            rules={[{ required: true }]}
          >
            <Select options={contactOptions} allowClear mode="multiple" />
          </Form.Item>
          <Form.Item
            label={t("assets.edit.next_review_date", "Next Review Date")}
            name="next_review_date"
          >
            <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item
            name="asset_type_id"
            label={t("assets.edit.asset_type", "Asset Type")}
            rules={[{ required: true }]}
            extra={
              <Flex justify="flex-end" style={{ marginTop: 8 }}>
                <Button
                  icon={<PlusOutlined />}
                  onClick={() => setAssetTypeDrawerOpen(true)}
                />
              </Flex>
            }
          >
            <Select options={assetTypeSelect.options} allowClear />
          </Form.Item>
          <Button type="primary" {...saveButtonProps} block>
            {t("common.save")}
          </Button>
        </Form>
      </Drawer>
      <AssetTypeCreateDrawer
        open={assetTypeDrawerOpen}
        onClose={() => setAssetTypeDrawerOpen(false)}
        onCreated={handleAssetTypeCreated}
      />

      <UnsavedChangesModal
        open={showUnsavedModal}
        onConfirm={() => {
          resetPersistence();
          setShowUnsavedModal(false);
          if (pendingClose) {
            formProps.form?.resetFields();
            onClose();
            setPendingClose(false);
          }
        }}
        onCancel={() => {
          setShowUnsavedModal(false);
          setPendingClose(false);
        }}
      />
    </>
  );
});
