import { BellOutlined, CheckOutlined, ReloadOutlined } from "@ant-design/icons";
import { useCustom, useCustomMutation, useTranslate } from "@refinedev/core";
import { ApiPaginatedResponse } from "@shared-types";
import { formatRelativeTime } from "@shared-utils";
import {
  Badge,
  Button,
  Card,
  Dropdown,
  List,
  Space,
  Spin,
  theme,
  Typography,
} from "antd";
import { useCallback } from "react";

const { Text } = Typography;

type Notification = {
  id: number;
  header: string;
  message: string;
  created_at: string;
  read: boolean;
};

export const NotificationDropdown = () => {
  const translate = useTranslate();
  const { data, isLoading, refetch } = useCustom<
    ApiPaginatedResponse<Notification>
  >({
    url: "notifications/",
    method: "get",
    meta: {
      noOrg: true,
    },
    queryOptions: {
      refetchInterval: 60000,
      refetchOnWindowFocus: true,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const notifications = data?.data?.results ?? [];
  const unreadCount = notifications?.filter((n) => !n.read).length;
  const { token } = theme.useToken();

  const { mutate: markRead, isLoading: isMarkingRead } = useCustomMutation();
  const { mutate: markAllRead, isLoading: isMarkingAll } = useCustomMutation();

  const handleMarkRead = useCallback(
    (id: number) => {
      markRead(
        {
          method: "post",
          url: `notifications/${id}/read/`,
          values: {},
          meta: {
            noOrg: true,
          },
          errorNotification: (error) => ({
            message: error?.message ?? error?.response?.data,
            type: "error",
          }),
        },
        {
          onSuccess: () => refetch(),
        }
      );
    },
    [markRead, refetch]
  );

  const handleMarkAllRead = useCallback(() => {
    markAllRead(
      {
        method: "post",
        url: "notifications/mark_all_read/",
        values: {},
        meta: {
          noOrg: true,
        },
        errorNotification: (error) => ({
          message: error?.message ?? error?.response?.data,
          type: "error",
        }),
      },
      {
        onSuccess: () => refetch(),
      }
    );
  }, [markAllRead, refetch]);

  const dropdownContent = (
    <Card
      style={{
        boxShadow: token.boxShadowTertiary,
      }}
      styles={{
        body: {
          minWidth: 320,
          maxWidth: 400,
          height: 400,
          paddingLeft: 0,
          paddingRight: 0,
          overflow: "scroll",
        },
      }}
      title={
        <Space style={{ width: "100%", justifyContent: "space-between" }}>
          <Text strong>{translate("notifications.title")}</Text>
          <Space>
            <Button
              type="link"
              size="small"
              icon={<CheckOutlined />}
              onClick={handleMarkAllRead}
              loading={isMarkingAll}
              disabled={unreadCount === 0}
            >
              {translate("notifications.mark_all_as_read")}
            </Button>
            <Button
              type="link"
              size="small"
              icon={<ReloadOutlined />}
              onClick={() => refetch()}
              aria-label={translate("notifications.reload")}
            />
          </Space>
        </Space>
      }
      size="small"
    >
      <Spin spinning={isLoading || isMarkingRead}>
        <List
          dataSource={notifications}
          locale={{ emptyText: translate("notifications.empty") }}
          renderItem={(item) => (
            <List.Item
              style={{
                background: !item.read ? "#f6ffed" : undefined,
                cursor: !item.read ? "pointer" : "default",
                marginBottom: 4,
                paddingLeft: 16,
                paddingRight: 16,
              }}
              onClick={() => !item.read && handleMarkRead(item.id)}
            >
              <List.Item.Meta
                title={
                  <Space>
                    <Text strong={!item.read}>{item.header}</Text>
                    {!item.read && <Badge status="processing" />}
                  </Space>
                }
                description={
                  <>
                    <div>{item.message}</div>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {formatRelativeTime(item.created_at)}
                    </Text>
                  </>
                }
              />
            </List.Item>
          )}
        />
      </Spin>
    </Card>
  );

  return (
    <Dropdown
      menu={{ items: [] }}
      dropdownRender={() => dropdownContent}
      trigger={["click"]}
      placement="bottomRight"
    >
      <Badge count={unreadCount} size="small" offset={[0, 2]}>
        <Button type="text" icon={<BellOutlined style={{ fontSize: 16 }} />} />
      </Badge>
    </Dropdown>
  );
};
