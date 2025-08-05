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
import type {
  Contact,
  ContactRequest,
  ThirdParty,
  ThirdPartyRequest,
  ThirdPartyType,
} from "../../types";
import { ThirdPartyTypeCreateDrawer } from "./ThirdPartyTypeCreateDrawer";

type Props = {
  id: number | null;
  open: boolean;
  onClose: () => void;
};

type ThirdPartyFormValues = Omit<
  ThirdPartyRequest,
  "reviewer_contact_id" | "third_party_contact_id"
> & {
  reviewer_contact: string[];
  third_party_contact: string[];
};

export const ThirdPartiesEditDrawer = memo(({ open, onClose, id }: Props) => {
  const t = useTranslate();
  const { formProps, saveButtonProps, onFinish } = useDrawerForm<
    ThirdParty,
    HttpError,
    ThirdPartyFormValues
  >({
    action: "edit",
    resource: THIRD_PARTIES_RESOURCE.name,
    id: id ?? undefined,
    redirect: false,
    queryOptions: {
      enabled: !!id,
      // @ts-expect-error - TODO: fix this
      select: (data) => {
        const d = data.data;
        return {
          ...data,
          data: {
            ...d,
            reviewer_contact: [
              ...(d.reviewer_contact?.user_ids?.map(
                (uid: number) => `user-${uid}`
              ) || []),
              ...(d.reviewer_contact?.team_ids?.map(
                (tid: number) => `team-${tid}`
              ) || []),
            ],
            third_party_contact: [
              ...(d.third_party_contact?.user_ids?.map(
                (uid: number) => `user-${uid}`
              ) || []),
              ...(d.third_party_contact?.team_ids?.map(
                (tid: number) => `team-${tid}`
              ) || []),
            ],
            third_party_type_id: d.third_party_type?.id,
          },
        };
      },
      errorNotification: (error: HttpError) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    },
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
      await onFinish({
        ...requestBody,
        reviewer_contact: data.reviewer_contact,
        third_party_contact: data.third_party_contact,
      });
      onClose();
    },
    [onFinish, reviewerContactMutation, thirdPartyContactMutation, onClose]
  );

  return (
    <>
      <Drawer
        open={open}
        onClose={() => {
          formProps.form?.resetFields();
          onClose();
        }}
        title={t("third_parties.edit.title", "Edit Third Party")}
        width={480}
      >
        <Form layout="vertical" {...formProps} onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label={t("third_parties.edit.name", "Third Party Name")}
            rules={[{ required: true }]}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item
            name="description"
            label={t("third_parties.edit.description", "Description")}
          >
            <Input.TextArea rows={3} maxLength={255} />
          </Form.Item>
          <Form.Item
            name="third_party_type_id"
            label={t("third_parties.edit.third_party_type", "Third Party Type")}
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
            label={t("third_parties.edit.reviewer_contact", "Reviewer Contact")}
            rules={[{ required: true }]}
          >
            <Select options={contactOptions} mode="multiple" allowClear />
          </Form.Item>
          <Form.Item
            name="third_party_contact"
            label={t(
              "third_parties.edit.third_party_contact",
              "Third Party Contact"
            )}
            rules={[{ required: true }]}
          >
            <Select options={contactOptions} mode="multiple" allowClear />
          </Form.Item>
          <Form.Item
            name="required_controls"
            label={t(
              "third_parties.edit.required_controls",
              "Required Controls for the Suppliers"
            )}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item
            name="supplier_contract_link"
            label={t(
              "third_parties.edit.supplier_contract_link",
              "Link Supplier Contract"
            )}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Button type="primary" {...saveButtonProps} block>
            {t("common.save")}
          </Button>
        </Form>
      </Drawer>
      <ThirdPartyTypeCreateDrawer
        open={typeDrawerOpen}
        onClose={() => setTypeDrawerOpen(false)}
        onCreated={handleTypeCreated}
      />
    </>
  );
});
