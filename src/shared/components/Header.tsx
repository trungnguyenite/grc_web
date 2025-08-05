import {
  GlobalOutlined,
  LogoutOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { NotificationDropdown } from "@features-notifications/components";
import type { RefineThemedLayoutV2HeaderProps } from "@refinedev/antd";
import {
  useGetIdentity,
  useLogout,
  useTranslate,
  useTranslation,
} from "@refinedev/core";
import { ROUTES } from "@shared-constants";
import type { Profile } from "@shared-types";
import {
  Layout as AntdLayout,
  Avatar,
  Button,
  Dropdown,
  theme,
  Typography,
} from "antd";
import React from "react";
import { useNavigate } from "react-router";

const { Text } = Typography;
const { useToken } = theme;

export const Header: React.FC<RefineThemedLayoutV2HeaderProps> = ({
  sticky = true,
}) => {
  const { token } = useToken();
  const { data, isLoading: isLoadingIdentity } = useGetIdentity<Profile>();
  const { mutate, isLoading: isLoadingLogout } = useLogout();
  const translate = useTranslate();
  const { getLocale, changeLocale } = useTranslation();
  const navigate = useNavigate();

  const headerStyles: React.CSSProperties = {
    backgroundColor: token.colorBgElevated,
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    padding: "0px 24px",
    height: "52px",
    gap: 16,
  };

  if (sticky) {
    headerStyles.position = "sticky";
    headerStyles.top = 0;
    headerStyles.zIndex = 1;
  }

  return (
    <AntdLayout.Header style={headerStyles}>
      <NotificationDropdown />
      <Dropdown
        menu={{
          items: [
            {
              label: translate("header.profile"),
              key: "profile",
              icon: <UserOutlined />,
              onClick: () => navigate(ROUTES.profile),
            },
            {
              label: translate("header.language"),
              key: "language",
              icon: <GlobalOutlined />,
              children: [
                {
                  key: "en",
                  label: translate("header.language.en"),
                  onClick: () => changeLocale("en"),
                  style: {
                    fontWeight: getLocale() === "en" ? "bold" : "normal",
                  },
                },
                {
                  key: "vi",
                  label: translate("header.language.vi"),
                  onClick: () => changeLocale("vi"),
                  style: {
                    fontWeight: getLocale() === "vi" ? "bold" : "normal",
                  },
                },
              ],
            },
            {
              label: translate("header.logout"),
              key: "logout",
              icon: <LogoutOutlined />,
              onClick: () => {
                mutate();
              },
            },
          ],
        }}
        trigger={["click"]}
      >
        <Button
          type="text"
          style={{ padding: 0 }}
          loading={isLoadingIdentity || isLoadingLogout}
        >
          {data?.email && <Text strong>{data.email}</Text>}
          <Avatar
            src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${data?.email}`}
            alt={data?.email}
            style={{
              backgroundColor: token.colorBgLayout,
            }}
          />
        </Button>
      </Dropdown>
    </AntdLayout.Header>
  );
};
