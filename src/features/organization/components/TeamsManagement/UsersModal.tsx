import { useTable } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { USERS_RESOURCE } from "@shared-constants";
import { Profile } from "@shared-types";
import { formatStandardDate } from "@shared-utils";
import { Modal, Table, Tag, Typography } from "antd";
import { forwardRef, useImperativeHandle, useState } from "react";

export type UsersModalRef = {
  show: () => void;
  hide: () => void;
};

export const UsersModal = forwardRef<UsersModalRef>((_, ref) => {
  const translate = useTranslate();
  const [isVisible, setIsVisible] = useState(false);

  const { tableProps } = useTable<Profile>({
    resource: USERS_RESOURCE.name,
    queryOptions: {
      enabled: isVisible,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  useImperativeHandle(ref, () => ({
    show: () => setIsVisible(true),
    hide: () => setIsVisible(false),
  }));

  const handleClose = () => {
    setIsVisible(false);
  };

  return (
    <Modal
      title={translate("teams_management.users_modal.title", "All Users")}
      open={isVisible}
      onCancel={handleClose}
      footer={null}
      width={800}
      destroyOnClose
    >
      <Table
        {...tableProps}
        rowKey="id"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} users`,
        }}
      >
        <Table.Column
          title={translate("business_units.members.name", "Name")}
          dataIndex="fullname"
          render={(fullname: string) => (
            <Typography.Text strong>{fullname || "-"}</Typography.Text>
          )}
        />
        <Table.Column
          title={translate("business_units.members.email", "Email")}
          dataIndex="email"
          render={(email: string) => (
            <Typography.Text copyable>{email}</Typography.Text>
          )}
        />
        <Table.Column
          title={translate("profile.fields.is_active", "Active")}
          dataIndex="is_active"
          render={(isActive: boolean) => (
            <Tag color={isActive ? "green" : "red"}>
              {isActive
                ? translate("profile.fields.active_yes", "Yes")
                : translate("profile.fields.active_no", "No")}
            </Tag>
          )}
        />
        <Table.Column
          title={translate("profile.fields.is_superuser", "Superuser")}
          dataIndex="is_superuser"
          render={(isSuperuser: boolean) => (
            <Tag color={isSuperuser ? "blue" : "default"}>
              {isSuperuser
                ? translate("profile.fields.superuser_yes", "Yes")
                : translate("profile.fields.superuser_no", "No")}
            </Tag>
          )}
        />
        <Table.Column
          title={translate("profile.fields.date_joined", "Date Joined")}
          dataIndex="date_joined"
          render={(date: string) => (
            <Typography.Text>{formatStandardDate(date)}</Typography.Text>
          )}
        />
      </Table>
    </Modal>
  );
});
