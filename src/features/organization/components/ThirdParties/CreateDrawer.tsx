import { PlusOutlined } from "@ant-design/icons";
import type { Team } from "@features-organization/types";
import { useDrawerForm } from "@refinedev/antd";
import {
  HttpError,
  useCustom,
  useCustomMutation,
  useSelect,
  useTranslate,
} from "@refinedev/core";
import {
  CONTACTS_RESOURCE,
  TEAMS_MANAGEMENT_RESOURCE,
  THIRD_PARTIES_RESOURCE,
  THIRD_PARTY_TYPES_RESOURCE,
  USERS_RESOURCE,
} from "@shared-constants/resources";
import type { ApiPaginatedResponse, Profile } from "@shared-types";
import { Button, Drawer, Flex, Form, Input, Select } from "antd";
import { memo, useCallback, useMemo, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";
import type {
  Contact,
  ContactRequest,
  ThirdParty,
  ThirdPartyRequest,
  ThirdPartyType,
} from "../../types";
import { ThirdPartyTypeCreateDrawer } from "./ThirdPartyTypeCreateDrawer";

type Props = {
  open: boolean;
  onClose: () => void;
};

export const ThirdPartiesCreateDrawer = memo(({ open, onClose }: Props) => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const t = useTranslate();
  const { formProps, saveButtonProps, onFinish } = useDrawerForm<
    ThirdParty,
    HttpError,
    ThirdPartyRequest
  >({
    action: "create",
    resource: THIRD_PARTIES_RESOURCE.name,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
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

  const thirdPartyTypes = useSelect({
    resource: THIRD_PARTY_TYPES_RESOURCE.name,
    optionLabel: "name",
    optionValue: "id",
  });

  const reviewerContactMutation = useCustomMutation<
    Contact,
    HttpError,
    ContactRequest
  >();

  const thirdPartyContactMutation = useCustomMutation<
    Contact,
    HttpError,
    ContactRequest
  >();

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

  const [typeDrawerOpen, setTypeDrawerOpen] = useState(false);

  const handleTypeCreated = useCallback(
    (type: ThirdPartyType) => {
      formProps.form?.setFieldsValue({ third_party_type_id: type.id });
      setTypeDrawerOpen(false);
    },
    [formProps.form]
  );

  const handleSubmit = useCallback(
    async (data: any) => {
      // reviewer_contact
      const reviewerContactRequest = reviewerContactMutation.mutateAsync({
        url: `${CONTACTS_RESOURCE.name}/`,
        method: "post",
        values: {
          user_ids: (data.reviewer_contact || [])
            .map((contact: string) =>
              contact.startsWith("user-")
                ? parseInt(contact.split("-")[1])
                : null
            )
            .filter((id: number | null) => id !== null),
          team_ids: (data.reviewer_contact || [])
            .map((contact: string) =>
              contact.startsWith("team-")
                ? parseInt(contact.split("-")[1])
                : null
            )
            .filter((id: number | null) => id !== null),
        },
        errorNotification: (error) => ({
          message: error?.message ?? error?.response?.data,
          type: "error",
        }),
      });
      // third_party_contact
      const thirdPartyContactRequest = thirdPartyContactMutation.mutateAsync({
        url: `${CONTACTS_RESOURCE.name}/`,
        method: "post",
        values: {
          user_ids: (data.third_party_contact || [])
            .map((contact: string) =>
              contact.startsWith("user-")
                ? parseInt(contact.split("-")[1])
                : null
            )
            .filter((id: number | null) => id !== null),
          team_ids: (data.third_party_contact || [])
            .map((contact: string) =>
              contact.startsWith("team-")
                ? parseInt(contact.split("-")[1])
                : null
            )
            .filter((id: number | null) => id !== null),
        },
        errorNotification: (error) => ({
          message: error?.message ?? error?.response?.data,
          type: "error",
        }),
      });
      const [reviewerContact, thirdPartyContact] = await Promise.all([
        reviewerContactRequest,
        thirdPartyContactRequest,
      ]);
      const requestBody: ThirdPartyRequest = {
        name: data.name,
        description: data.description,
        third_party_type_id: data.third_party_type_id,
        reviewer_contact_id: reviewerContact.data.id,
        third_party_contact_id: thirdPartyContact.data.id,
        required_controls: data.required_controls,
        supplier_contract_link: data.supplier_contract_link,
      };
      await onFinish(requestBody);
      onClose();
    },
    [onFinish, reviewerContactMutation, thirdPartyContactMutation, onClose]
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
            onClose();
            formProps.form?.resetFields();
          }
        }}
        title={t("third_parties.create.title", "Create Third Party")}
        width={480}
        destroyOnClose
      >
        <Form layout="vertical" {...formProps} onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label={t("third_parties.create.name", "Third Party Name")}
            rules={[{ required: true }]}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item
            name="description"
            label={t("third_parties.create.description", "Description")}
          >
            <Input.TextArea rows={3} maxLength={255} />
          </Form.Item>
          <Form.Item
            name="third_party_type_id"
            label={t(
              "third_parties.create.third_party_type",
              "Third Party Type"
            )}
            rules={[{ required: true }]}
            extra={
              <Flex justify="flex-end" style={{ marginTop: 8 }}>
                <Button
                  icon={<PlusOutlined />}
                  onClick={() => setTypeDrawerOpen(true)}
                />
              </Flex>
            }
          >
            <Select options={thirdPartyTypes.options} allowClear />
          </Form.Item>
          <Form.Item
            name="reviewer_contact"
            label={t(
              "third_parties.create.reviewer_contact",
              "Reviewer Contact"
            )}
            rules={[{ required: true }]}
          >
            <Select options={contactOptions} mode="multiple" allowClear />
          </Form.Item>
          <Form.Item
            name="third_party_contact"
            label={t(
              "third_parties.create.third_party_contact",
              "Third Party Contact"
            )}
            rules={[{ required: true }]}
          >
            <Select options={contactOptions} mode="multiple" allowClear />
          </Form.Item>
          <Form.Item
            name="required_controls"
            label={t(
              "third_parties.create.required_controls",
              "Required Controls for the Suppliers"
            )}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item
            name="supplier_contract_link"
            label={t(
              "third_parties.create.supplier_contract_link",
              "Link Supplier Contract"
            )}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Button type="primary" {...saveButtonProps} block>
            {t("common.create")}
          </Button>
        </Form>
      </Drawer>
      <ThirdPartyTypeCreateDrawer
        open={typeDrawerOpen}
        onClose={() => setTypeDrawerOpen(false)}
        onCreated={handleTypeCreated}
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
    </>
  );
});
