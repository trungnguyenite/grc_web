import { Locale } from "@shared-types";
import { useForm } from "@refinedev/antd";
import { useLogin, useTranslation } from "@refinedev/core";
import { getEnvVar } from "@shared-utils";
import {
  Button,
  Flex,
  Form,
  Grid,
  Image,
  Input,
  Select,
  theme,
  Typography,
} from "antd";

export const LoginPage = () => {
  const { mutate: login, isLoading } = useLogin();
  const { token } = theme.useToken();
  const screens = Grid.useBreakpoint();
  const { formProps } = useForm();
  const { translate, getLocale, changeLocale } = useTranslation();

  return (
    <Flex style={{ minHeight: "100vh" }} wrap="wrap">
      {screens.md && (
        <Flex
          style={{
            flex: "1 1 45%",
            background: token.colorPrimaryBg,
            position: "relative",
          }}
        >
          <Image
            src="/imgs/login-bg.webp"
            alt="Background"
            width="100%"
            height="100%"
            preview={false}
            style={{
              objectFit: "cover",
            }}
          />
        </Flex>
      )}

      <Flex
        vertical
        style={{
          flex: screens.md ? "1 1 55%" : "1 1 100%",
          padding: screens.md ? "2rem" : "1rem",
          position: "relative",
        }}
      >
        <Select
          value={getLocale()}
          onChange={(value) => changeLocale(value)}
          size="small"
          style={{
            position: "absolute",
            top: screens.md ? "1rem" : "0.5rem",
            right: screens.md ? "1rem" : "0.5rem",
          }}
          options={[
            { value: Locale.EN, label: "🇬🇧 English" },
            { value: Locale.VI, label: "🇻🇳 Tiếng Việt" },
          ]}
        />

        <Flex
          vertical
          align="center"
          justify="center"
          style={{
            flex: 1,
            maxWidth: screens.md ? 400 : "100%",
            margin: "0 auto",
            width: "100%",
            paddingTop: screens.md ? 0 : "3rem",
          }}
        >
          <Image
            src="/imgs/risktech-logo.png"
            alt="logo"
            width={160}
            height={80}
            preview={false}
          />

          <Typography.Title level={2} style={{ marginTop: "2rem" }}>
            {translate("login.title")}
          </Typography.Title>

          <Form
            {...formProps}
            layout="vertical"
            style={{ width: "100%" }}
            initialValues={{
              email: getEnvVar("VITE_DEMO_EMAIL"),
              password: getEnvVar("VITE_DEMO_PASSWORD"),
            }}
            onFinish={login}
          >
            <Form.Item
              name="email"
              label={translate("login.username")}
              rules={[
                {
                  required: true,
                  message: translate("login.username_required"),
                },
              ]}
            >
              <Input size="large" />
            </Form.Item>
            <Form.Item
              name="password"
              label={translate("login.password")}
              rules={[
                {
                  required: true,
                  message: translate("login.password_required"),
                },
              ]}
            >
              <Input.Password size="large" />
            </Form.Item>

            <Form.Item>
              <Button
                loading={isLoading}
                type="primary"
                htmlType="submit"
                size="large"
                block
              >
                {translate("login.submit")}
              </Button>
            </Form.Item>
          </Form>
        </Flex>
      </Flex>
    </Flex>
  );
};
