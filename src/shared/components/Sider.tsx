import { ArrowLeftOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { useGo, usePermissions } from "@refinedev/core";
import { UserPermission } from "@shared-types";
import { getSiderMenuItems } from "@shared-utils";
import { Button, Flex, Image, Layout, Menu, theme } from "antd";
import { useMemo, useState } from "react";

const { Sider: AntdSider } = Layout;
const SIDER_COLLAPSED_KEY = "sider-collapsed";

export const Sider = () => {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      const savedState = localStorage.getItem(SIDER_COLLAPSED_KEY);
      return savedState ? JSON.parse(savedState) : false;
    } catch {
      return false;
    }
  });
  const go = useGo();
  const { token } = theme.useToken();
  const { data: userPermission } = usePermissions<UserPermission>();

  const menuItems = useMemo(
    () => getSiderMenuItems(userPermission),
    [userPermission]
  );

  const handleCollapse = (collapsed: boolean) => {
    setCollapsed(collapsed);
    localStorage.setItem(SIDER_COLLAPSED_KEY, JSON.stringify(collapsed));
  };

  const handleToggleCollapse = () => {
    const newState = !collapsed;
    setCollapsed(newState);
    localStorage.setItem(SIDER_COLLAPSED_KEY, JSON.stringify(newState));
  };

  return (
    <AntdSider
      collapsible
      collapsed={collapsed}
      onCollapse={handleCollapse}
      width={300}
      style={{
        position: "sticky",
        top: 0,
        bottom: 0,
        height: "100vh",
        overflow: "auto",
        backgroundColor: token.Layout?.siderBg,
        display: "flex",
        flexDirection: "column",
      }}
      theme="light"
      trigger={null}
    >
      <Flex
        gap={4}
        align="center"
        justify={collapsed ? "center" : "flex-start"}
        style={{ padding: 12, paddingLeft: collapsed ? 12 : 28 }}
      >
        {collapsed ? null : (
          <Image
            src="/imgs/risktech-logo.png"
            alt="logo"
            width={140}
            height={70}
            preview={false}
            style={{
              objectFit: "contain",
            }}
          />
        )}
      </Flex>

      <Menu
        mode="inline"
        items={menuItems}
        onSelect={(props) => {
          go({ to: props.key });
        }}
      />

      <Button
        type="text"
        icon={collapsed ? <ArrowRightOutlined /> : <ArrowLeftOutlined />}
        onClick={handleToggleCollapse}
        style={{
          position: "sticky",
          bottom: 0,
          left: 0,
          width: "100%",
          height: 40,
          borderRadius: 0,
          color: token.Layout?.triggerColor,
          backgroundColor: token.Layout?.triggerBg,
        }}
      />
    </AntdSider>
  );
};
