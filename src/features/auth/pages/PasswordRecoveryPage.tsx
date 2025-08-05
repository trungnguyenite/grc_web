import { useCustomMutation, useTranslate } from "@refinedev/core";
import { PASSWORD_RESET_CONFIRM_RESOURCE, USER_EMAIL_STORAGE_KEY } from "@shared-constants";
import {
  Button,
  Card,
  Flex,
  Form,
  Grid,
  Image,
  Input,
  Select,
  theme,
  Typography,
  message,
} from "antd";
import { memo, useEffect, useState } from "react";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { useSearchParams, useNavigate } from "react-router";
import { Locale } from "@shared-types";

type PasswordRecoveryFormValues = {
  new_password: string;
  confirm_password: string;
};

export const PasswordRecoveryPage = memo(() => {
  const t = useTranslate();
  const [form] = Form.useForm<PasswordRecoveryFormValues>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const screens = Grid.useBreakpoint();
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [isValidating, setIsValidating] = useState(true);

  // Get token and user ID from URL parameters
  const resetToken = searchParams.get("token");
  const userId = searchParams.get("id");
  
  // Get user email from localStorage
  const userEmail = localStorage.getItem(USER_EMAIL_STORAGE_KEY);

  const { mutate: resetPassword, isLoading: isResetting } = useCustomMutation();

  // Validate token, user ID, and email on component mount
  useEffect(() => {
    if (!resetToken || !userId) {
      message.error("Invalid recovery link. Please request a new password reset.");
      navigate("/login");
      return;
    }
    if (!userEmail) {
      message.error("User email not found. Please log in again to reset your password.");
      navigate("/login");
      return;
    }
    setIsValidating(false);
  }, [resetToken, userId, userEmail, navigate]);

  const handleResetPassword = async (values: PasswordRecoveryFormValues) => {
    if (values.new_password !== values.confirm_password) {
      message.error(t("profile.password_reset.passwords_mismatch"));
      return;
    }

    if (!executeRecaptcha) {
      message.error("reCAPTCHA not available");
      return;
    }

    if (!resetToken || !userId) {
      message.error("Invalid recovery link. Please request a new password reset.");
      return;
    }

    if (!userEmail) {
      message.error("User email not found. Please log in again to reset your password.");
      navigate("/login");
      return;
    }

    try {
      // Get reCAPTCHA token for password reset confirm
      const recaptchaToken = await executeRecaptcha("password_reset_confirm");

      resetPassword(
        {
          values: {
            email: userEmail,
            code: resetToken, // Use token as code for the new flow
            password: values.new_password,
            recaptcha_token: recaptchaToken,
          },
          url: `${PASSWORD_RESET_CONFIRM_RESOURCE.name}/`,
          method: "post",
          meta: {
            noOrg: true,
          },
          successNotification: {
            message: t("profile.password_reset.success_reset"),
            type: "success",
          },
          errorNotification: {
            message: t("profile.password_reset.error_reset"),
            type: "error",
          },
        },
        {
          onSuccess: () => {
            message.success("Password reset successfully! You can now login with your new password.");
            navigate("/login");
          },
          onError: () => {
            message.error("Failed to reset password. The link may have expired or is invalid.");
          },
        }
      );
    } catch (error) {
      message.error("Failed to verify reCAPTCHA");
    }
  };

  if (isValidating) {
    return (
      <Flex
        align="center"
        justify="center"
        style={{
          minHeight: "100vh",
          background: token.colorBgLayout,
        }}
      >
        <Typography.Text>Validating recovery link...</Typography.Text>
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
              maxWidth: 400,
              marginTop: "2rem",
            }}
          >
            <Typography.Title level={3} style={{ textAlign: "center", marginBottom: "1.5rem" }}>
              {t("profile.password_reset.title")}
            </Typography.Title>

            <Typography.Text
              type="secondary"
              style={{
                display: "block",
                textAlign: "center",
                marginBottom: "1.5rem",
              }}
            >
              {t("profile.password_reset.step3_description")}
            </Typography.Text>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleResetPassword}
              requiredMark={false}
            >
              <Form.Item
                name="new_password"
                label={t("profile.password_reset.new_password")}
                rules={[
                  {
                    required: true,
                    message: t("profile.password_reset.new_password_required"),
                  },
                  {
                    min: 8,
                    message: t("profile.password_reset.password_min_length"),
                  },
                ]}
              >
                <Input.Password
                  placeholder={t("profile.password_reset.new_password_placeholder")}
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="confirm_password"
                label={t("profile.password_reset.confirm_password")}
                rules={[
                  {
                    required: true,
                    message: t("profile.password_reset.confirm_password_required"),
                  },
                ]}
              >
                <Input.Password
                  placeholder={t("profile.password_reset.confirm_password_placeholder")}
                  size="large"
                />
              </Form.Item>

              <Form.Item style={{ marginBottom: 0 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={isResetting}
                  size="large"
                  block
                >
                  {t("profile.password_reset.reset_password")}
                </Button>
              </Form.Item>
            </Form>

            <Flex justify="center" style={{ marginTop: "1rem" }}>
              <Button
                type="link"
                onClick={() => navigate("/login")}
                disabled={isResetting}
              >
                Back to Login
              </Button>
            </Flex>
          </Card>
        </Flex>
      </Flex>
    </Flex>
  );
});