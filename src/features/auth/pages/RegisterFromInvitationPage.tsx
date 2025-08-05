import { useCustomMutation, useTranslate } from "@refinedev/core";
import { Locale } from "@shared-types";
import {
  Button,
  Card,
  Flex,
  Form,
  Grid,
  Image,
  Input,
  Result,
  Select,
  theme,
  Typography,
  message,
} from "antd";
import { memo, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";

type InvitationStatus = "validating" | "valid" | "invalid" | "registering" | "registered" | "error";

type RegisterFormValues = {
  fullname: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export const RegisterFromInvitationPage = memo(() => {
  const t = useTranslate();
  const { token: invitationToken } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const screens = Grid.useBreakpoint();
  const [form] = Form.useForm<RegisterFormValues>();
  const [status, setStatus] = useState<InvitationStatus>("validating");

  const { mutate: acceptInvitation } = useCustomMutation();

  // Get email from URL parameters
  const emailFromUrl = searchParams.get("email");

  // Validate invitation token and email on component mount
  useEffect(() => {
    if (!invitationToken) {
      setStatus("invalid");
      return;
    }

    if (!emailFromUrl) {
      setStatus("invalid");
      return;
    }

    // Set the email in the form if provided
    form.setFieldsValue({ email: emailFromUrl });
    setStatus("valid");
  }, [invitationToken, emailFromUrl, form]);

  const handleRegisterAndAccept = async (values: RegisterFormValues) => {
    if (!invitationToken) {
      message.error("Invalid invitation token");
      return;
    }

    if (values.password !== values.confirmPassword) {
      message.error(t("invitation.register.passwords_mismatch"));
      return;
    }

    setStatus("registering");

    acceptInvitation(
      {
        values: {
          fullname: values.fullname,
          email: values.email,
          password: values.password,
        },
        url: `invitations/accept/${invitationToken}/`,
        method: "post",
        meta: {
          noOrg: true,
        },
        successNotification: {
          message: "Account created and invitation accepted successfully!",
          type: "success",
        },
        errorNotification: {
          message: "Failed to create account and accept invitation",
          type: "error",
        },
      },
      {
        onSuccess: () => {
          setStatus("registered");
          message.success("Welcome! Your account has been created and you have joined the team.");
          // Redirect to login page after 3 seconds
          setTimeout(() => {
            navigate("/login");
          }, 3000);
        },
        onError: (error) => {
          console.error("Registration and invitation acceptance failed:", error);
          setStatus("error");
        },
      }
    );
  };

  const handleDeclineInvitation = () => {
    navigate("/login");
  };

  if (status === "validating") {
    return (
      <Flex
        align="center"
        justify="center"
        style={{
          minHeight: "100vh",
          background: token.colorBgLayout,
        }}
      >
        <Typography.Text>{t("invitation.register.validating")}</Typography.Text>
      </Flex>
    );
  }

  if (status === "invalid") {
    return (
      <Flex style={{ minHeight: "100vh" }} wrap="wrap">
        <Flex
          vertical
          style={{
            flex: "1 1 100%",
            padding: screens.md ? "2rem" : "1rem",
            position: "relative",
          }}
        >
          <Select
            defaultValue={Locale.EN}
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
              maxWidth: screens.md ? 500 : "100%",
              margin: "0 auto",
              width: "100%",
            }}
          >
            <Result
              status="error"
              title={t("invitation.register.invalid_title")}
              subTitle={t("invitation.register.invalid_description")}
              extra={
                <Button type="primary" onClick={() => navigate("/login")}>
                  {t("invitation.register.go_to_login")}
                </Button>
              }
            />
          </Flex>
        </Flex>
      </Flex>
    );
  }

  if (status === "registered") {
    return (
      <Flex style={{ minHeight: "100vh" }} wrap="wrap">
        <Flex
          vertical
          style={{
            flex: "1 1 100%",
            padding: screens.md ? "2rem" : "1rem",
            position: "relative",
          }}
        >
          <Select
            defaultValue={Locale.EN}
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
              maxWidth: screens.md ? 500 : "100%",
              margin: "0 auto",
              width: "100%",
            }}
          >
            <Result
              status="success"
              title={t("invitation.register.success_title")}
              subTitle={t("invitation.register.success_description")}
              extra={
                <Button type="primary" onClick={() => navigate("/login")}>
                  {t("invitation.register.go_to_login")}
                </Button>
              }
            />
          </Flex>
        </Flex>
      </Flex>
    );
  }

  if (status === "error") {
    return (
      <Flex style={{ minHeight: "100vh" }} wrap="wrap">
        <Flex
          vertical
          style={{
            flex: "1 1 100%",
            padding: screens.md ? "2rem" : "1rem",
            position: "relative",
          }}
        >
          <Select
            defaultValue={Locale.EN}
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
              maxWidth: screens.md ? 500 : "100%",
              margin: "0 auto",
              width: "100%",
            }}
          >
            <Result
              status="error"
              title={t("invitation.register.error_title")}
              subTitle={t("invitation.register.error_description")}
              extra={[
                <Button type="primary" key="retry" onClick={() => setStatus("valid")}>
                  {t("invitation.register.try_again")}
                </Button>,
                <Button key="login" onClick={() => navigate("/login")}>
                  {t("invitation.register.go_to_login")}
                </Button>,
              ]}
            />
          </Flex>
        </Flex>
      </Flex>
    );
  }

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
          defaultValue={Locale.EN}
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
            maxWidth: screens.md ? 500 : "100%",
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

          <Card
            style={{
              width: "100%",
              maxWidth: 450,
              marginTop: "2rem",
            }}
          >
            <Typography.Title level={3} style={{ textAlign: "center", marginBottom: "0.5rem" }}>
              {t("invitation.register.title")}
            </Typography.Title>

            <Typography.Text
              type="secondary"
              style={{
                display: "block",
                textAlign: "center",
                marginBottom: "1.5rem",
              }}
            >
              {t("invitation.register.description")}
            </Typography.Text>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleRegisterAndAccept}
              requiredMark={false}
            >
              <Form.Item
                name="fullname"
                label={t("invitation.register.fullname")}
                rules={[
                  {
                    required: true,
                    message: t("invitation.register.fullname_required"),
                  },
                ]}
              >
                <Input
                  placeholder={t("invitation.register.fullname_placeholder")}
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="email"
                label={t("invitation.register.email")}
                rules={[
                  {
                    required: true,
                    message: t("invitation.register.email_required"),
                  },
                  {
                    type: "email",
                    message: t("invitation.register.email_invalid"),
                  },
                ]}
              >
                <Input
                  placeholder={t("invitation.register.email_placeholder")}
                  size="large"
                  disabled={!!emailFromUrl}
                />
              </Form.Item>

              <Form.Item
                name="password"
                label={t("invitation.register.password")}
                rules={[
                  {
                    required: true,
                    message: t("invitation.register.password_required"),
                  },
                  {
                    min: 8,
                    message: t("invitation.register.password_min_length"),
                  },
                ]}
              >
                <Input.Password
                  placeholder={t("invitation.register.password_placeholder")}
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label={t("invitation.register.confirm_password")}
                rules={[
                  {
                    required: true,
                    message: t("invitation.register.confirm_password_required"),
                  },
                ]}
              >
                <Input.Password
                  placeholder={t("invitation.register.confirm_password_placeholder")}
                  size="large"
                />
              </Form.Item>

              <Form.Item style={{ marginBottom: "1rem" }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={status === "registering"}
                  size="large"
                  block
                >
                  {t("invitation.register.create_account_button")}
                </Button>
              </Form.Item>
            </Form>

            <Flex justify="center">
              <Button
                type="link"
                onClick={handleDeclineInvitation}
                disabled={status === "registering"}
              >
                {t("invitation.register.decline_button")}
              </Button>
            </Flex>
          </Card>
        </Flex>
      </Flex>
    </Flex>
  );
});