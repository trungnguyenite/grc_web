import { UserAddOutlined } from "@ant-design/icons";
import { useCustom, useCustomMutation, useTranslate } from "@refinedev/core";
import { ApiPaginatedResponse, Profile } from "@shared-types";
import { formatStandardDate } from "@shared-utils";
import { Button, Flex, Table, Tag, Typography } from "antd";
import { useState } from "react";
import { InviteUserDrawer } from "../components";
import { USERS_RESOURCE } from "@shared-constants";
import { ActionsColumnTable } from "@shared-components";

export const UsersPage = () => {
  const translate = useTranslate();
  const [inviteUserDrawerOpen, setInviteUserDrawerOpen] = useState(false);

  const { data: usersData, isLoading, refetch } = useCustom<
    ApiPaginatedResponse<Profile>
  >({
    url: `${USERS_RESOURCE.name}/`,
    method: "get",
    meta: {
      noOrg: true,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const deleteMutation = useCustomMutation()

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync({
      values: {},
      url: `${USERS_RESOURCE.name}/${id}/`,
      method: "delete",
      meta: {
        noOrg: true,
      },
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });
    refetch();
  };

  return (
    <>
      <Flex justify="space-between">
        <Typography.Title level={3}>
          {translate("user_management.title")}
        </Typography.Title>
        <Button
          type="primary"
          icon={<UserAddOutlined />}
          onClick={() => setInviteUserDrawerOpen(true)}
        >
          {translate("user_management.invite_user")}
        </Button>
      </Flex>

      <Table
        dataSource={usersData?.data.results}
        loading={isLoading}
        rowKey="id"
      >
        <Table.Column
          title={translate("user_management.table.fullname")}
          dataIndex="fullname"
          render={(fullname: string) => (
            <Typography.Text strong>{fullname || "-"}</Typography.Text>
          )}
        />
        <Table.Column
          title={translate("user_management.table.email")}
          dataIndex="email"
          render={(email: string) => (
            <Typography.Text copyable>{email}</Typography.Text>
          )}
        />
        <Table.Column
          title={translate("user_management.table.role")}
          dataIndex="is_superuser"
          render={(isSuperuser: boolean) => {
            if (isSuperuser) {
              return (
                <Tag color="red">
                  {translate("user_management.roles.superuser")}
                </Tag>
              );
            }
            // You can extend this logic based on your role system
            return (
              <Tag color="blue">{translate("user_management.roles.user")}</Tag>
            );
          }}
        />
        <Table.Column
          title={translate("user_management.table.is_active")}
          dataIndex="is_active"
          render={(isActive: boolean) => (
            <Tag color={isActive ? "green" : "red"}>
              {isActive
                ? translate("profile.fields.active_yes")
                : translate("profile.fields.active_no")}
            </Tag>
          )}
        />
        <Table.Column
          title={translate("user_management.table.date_joined")}
          dataIndex="date_joined"
          render={(date: string) => (
            <Typography.Text>{formatStandardDate(date)}</Typography.Text>
          )}
        />
        <Table.Column
          title={translate("user_management.table.last_login")}
          dataIndex="last_login"
          render={(date: string) => (
            <Typography.Text>
              {date ? formatStandardDate(date) : "-"}
            </Typography.Text>
          )}
        />
        <Table.Column
          title={translate("common.actions")}
          dataIndex="actions"
          render={(_, record) => (
            <ActionsColumnTable
              recordItemId={record.id}
              hasEdit={false}
              hasView={false}
              handleDelete={() => handleDelete(record.id)}
            />
          )}
        />
      </Table>

      <InviteUserDrawer
        open={inviteUserDrawerOpen}
        onClose={() => setInviteUserDrawerOpen(false)}
      />
    </>
  );
};
