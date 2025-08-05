import {
  CopyOutlined,
  DownOutlined,
  ExportOutlined,
  LayoutOutlined,
  MoreOutlined,
  PlusOutlined,
  PushpinFilled,
  PushpinOutlined,
  StarOutlined,
} from "@ant-design/icons";
import { useForm } from "@refinedev/antd";
import {
  Avatar,
  Button,
  Drawer,
  Dropdown,
  Flex,
  Form,
  Input,
  MenuProps,
  Select,
  Space,
  Typography,
  theme,
} from "antd";
import React, { useState } from "react";

export const ViewSwitch = () => {
  const [currentViewKey, setCurrentViewKey] = useState("all-items");
  const { token } = theme.useToken();
  const [openCreateViewDrawer, setOpenCreateViewDrawer] = useState(false);
  const contentStyle = {
    backgroundColor: token.colorBgElevated,
    borderRadius: token.borderRadiusLG,
    boxShadow: token.boxShadowSecondary,
    overflow: "hidden",
  };
  const { form, formProps } = useForm({});

  const handleViewSelect = (info: { key: string }) => {
    setCurrentViewKey(info.key);
  };

  const onOpenCreateViewDrawer = () => {
    setOpenCreateViewDrawer(true);
  };

  const onCloseCreateViewDrawer = () => {
    setOpenCreateViewDrawer(false);
  };

  const onChangeEditViewAccess = (value: string) => {
    form.setFieldValue("editViewAccess", value);
  };

  const onChangeViewAccessOnly = (value: string) => {
    form.setFieldValue("viewAccessOnly", value);
  };

  return (
    <>
      <Space>
        <Dropdown menu={{ items: CURRENT_VIEW_OPTIONS }} trigger={["click"]}>
          <Button icon={<MoreOutlined />} />
        </Dropdown>
        <Dropdown
          menu={{
            items: convertViewsListDataToMenuItems(DUMMY_VIEWS_LIST_DATA),
            selectable: true,
            defaultSelectedKeys: ["all-items"],
            onSelect: handleViewSelect,
          }}
          trigger={["click"]}
          dropdownRender={(menu) => (
            <div style={contentStyle}>
              <div style={{ maxHeight: 260, overflowY: "auto" }}>
                {React.cloneElement(menu as React.ReactElement, {
                  style: { boxShadow: "none" },
                })}
              </div>
            </div>
          )}
        >
          <Button icon={<LayoutOutlined />}>
            Views:{" "}
            <Typography.Text
              ellipsis
              style={{ maxWidth: 100, color: "inherit" }}
            >
              {
                DUMMY_VIEWS_LIST_DATA.find((item) => item.id === currentViewKey)
                  ?.name
              }
            </Typography.Text>
            <DownOutlined />
          </Button>
        </Dropdown>
        <Button icon={<PlusOutlined />} onClick={onOpenCreateViewDrawer} />
      </Space>
      <Drawer
        title="Create New View"
        onClose={onCloseCreateViewDrawer}
        open={openCreateViewDrawer}
        size="default"
      >
        <Form {...formProps} layout="vertical">
          <Form.Item
            label="View Name"
            name="viewName"
            rules={[{ required: true, message: "Please input view name!" }]}
          >
            <Input placeholder="Enter view name" />
          </Form.Item>

          <Form.Item
            label="Edit & View Access"
            name="editViewAccess"
            rules={[{ required: true, message: "Please specify access!" }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              onChange={onChangeEditViewAccess}
              allowClear
              mode="multiple"
              options={DUMMY_SELECT_OPTIONS}
              optionRender={(option) => (
                <Flex align="center" gap={8}>
                  <Avatar
                    src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${option.value}`}
                  />
                  <Typography.Text
                    style={{ color: "inherit", textWrap: "wrap", flex: 1 }}
                  >
                    {option.label}
                  </Typography.Text>
                </Flex>
              )}
            />
          </Form.Item>

          <Form.Item
            label="View Access Only"
            name="viewAccessOnly"
            rules={[{ required: true, message: "Please specify view access!" }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              onChange={onChangeViewAccessOnly}
              allowClear
              mode="multiple"
              options={DUMMY_SELECT_OPTIONS}
              optionRender={(option) => (
                <Flex align="center" gap={8}>
                  <Avatar
                    src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${option.value}`}
                  />
                  <Typography.Text
                    style={{ color: "inherit", textWrap: "wrap", flex: 1 }}
                  >
                    {option.label}
                  </Typography.Text>
                </Flex>
              )}
            />
          </Form.Item>

          <Form.Item>
            <Flex justify="end">
              <Button type="primary">Save</Button>
            </Flex>
          </Form.Item>
        </Form>
      </Drawer>
    </>
  );
};

const DUMMY_SELECT_OPTIONS = [
  { value: "compliance-analysis", label: "Compliance Analysis (Group)" },
  { value: "development", label: "Development (Group)" },
  { value: "director", label: "Director (Group)" },
  { value: "filters", label: "Filters (Group)" },
  { value: "finance", label: "Finance (Group)" },
  { value: "finance-hr", label: "Finance & HR (Group)" },
  { value: "it", label: "IT (Group)" },
  { value: "no-allowed-permissions", label: "No Allowed Permissions (Group)" },
  { value: "no-permissions", label: "No Permissions (Group)" },
  { value: "notification-feedback", label: "Notification Feedback (Group)" },
  { value: "reports", label: "Reports (Group)" },
  { value: "sales", label: "Sales (Group)" },
  { value: "suppliers", label: "Suppliers (Group)" },
  {
    value: "system-projects-tasks",
    label: "System Group - Projects and Tasks (Group)",
  },
  {
    value: "system-assets-reviews",
    label: "System Group - View All Assets and their Reviews (Group)",
  },
  {
    value: "system-exceptions",
    label: "System Group - View All Exceptions (Group)",
  },
  {
    value: "system-risks-reviews",
    label: "System Group - View All Types of Risks and their Reviews (Group)",
  },
  {
    value: "system-controls-audits",
    label:
      "System Group - View Internal Controls and Audits, Maintenances and Issues (Group)",
  },
  {
    value: "system-item-reports",
    label: "System Group - View Item Reports (Group)",
  },
  {
    value: "system-policies-reviews",
    label: "System Group - View Policies and Reviews (Group)",
  },
  { value: "third-party-feedback", label: "Third Party Feedback (Group)" },
  { value: "user-management", label: "User Management (Group)" },
];

const DUMMY_VIEWS_LIST_DATA = [
  {
    id: "all-items",
    name: "All Items",
    isDefault: true,
    isPinned: false,
  },
  {
    id: "expired-projects",
    name: "Expired Projects",
    isDefault: false,
    isPinned: false,
  },
  {
    id: "ongoing-projects",
    name: "Ongoing Projects",
    isDefault: false,
    isPinned: false,
  },
  {
    id: "closed-projects",
    name: "Closed Projects",
    isDefault: false,
    isPinned: false,
  },
  {
    id: "planned-projects",
    name: "Planned Projects",
    isDefault: false,
    isPinned: false,
  },
  {
    id: "task-deadline-two-weeks",
    name: "Task Deadline in Two Weeks",
    isDefault: false,
    isPinned: true,
  },
  {
    id: "new-items",
    name: "New items (Since Yesterday)",
    isDefault: false,
    isPinned: true,
  },
];

const CURRENT_VIEW_OPTIONS: MenuProps["items"] = [
  {
    key: "duplicate",
    label: "Duplicate",
    icon: <CopyOutlined />,
  },
  {
    key: "export-csv",
    label: "Export as CSV",
    icon: <ExportOutlined />,
  },
  {
    key: "export-pdf",
    label: "Export as PDF",
    icon: <ExportOutlined />,
  },
  {
    key: "set-default-all",
    label: "Set as default (all users)",
    icon: <StarOutlined />,
  },
  {
    key: "set-default-me",
    label: "Set as default (only me)",
    icon: <StarOutlined />,
  },
];

const VIEW_ITEM_OPTIONS: MenuProps["items"] = [
  ...CURRENT_VIEW_OPTIONS,
  // {
  //   key: "delete",
  //   label: "Delete",
  //   icon: <DeleteOutlined />,
  // },
  // {
  //   key: "edit",
  //   label: "Edit",
  //   icon: <EditOutlined />,
  // },
];

const convertViewsListDataToMenuItems = (
  data: typeof DUMMY_VIEWS_LIST_DATA
): MenuProps["items"] => {
  const groupedItems = data.reduce<NonNullable<MenuProps["items"]>>(
    (acc, item) => {
      const groupKey = item.isDefault
        ? "Default"
        : item.isPinned
        ? "Pinned"
        : "Unpinned";

      const menuItem = {
        key: item.id,
        label: (
          <Flex wrap align="center" justify="space-between" gap={6}>
            {item.name}
            <Dropdown
              menu={{
                items: item.isDefault
                  ? CURRENT_VIEW_OPTIONS
                  : [
                      ...VIEW_ITEM_OPTIONS,
                      item.isPinned
                        ? {
                            key: "unpin",
                            label: "Unpin",
                            icon: <PushpinOutlined />,
                          }
                        : {
                            key: "pin",
                            label: "Pin",
                            icon: <PushpinFilled />,
                          },
                    ],
              }}
              trigger={["hover"]}
            >
              <Button type="text" icon={<MoreOutlined />} />
            </Dropdown>
          </Flex>
        ),
        icon: <LayoutOutlined />,
      };

      const group = acc.find((g) => g?.key === groupKey);
      if (group && group.type === "group" && group.children) {
        group.children.push(menuItem);
      } else {
        acc.push({
          key: groupKey,
          type: "group",
          label: groupKey,
          children: [menuItem],
        });
      }

      return acc;
    },
    []
  );

  // Ensure the order: Default -> Pinned -> Unpinned
  return groupedItems.sort((a, b) => {
    const order = { Default: 0, Pinned: 1, Unpinned: 2 };
    return (
      (order[a?.key as keyof typeof order] ?? 3) -
      (order[b?.key as keyof typeof order] ?? 3)
    );
  });
};
