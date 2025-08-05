import { useCustomMutation, useTranslate } from "@refinedev/core";
import { PASSWORD_RESET_RESOURCE } from "@shared-constants";
import { Button, Modal, Typography, message } from "antd";
import { memo, useState } from "react";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";

type Props = {
  open: boolean;
  onClose: () => void;
  email: string;
};

export const PasswordResetModal = memo(({ open, onClose, email }: Props) => {
  const t = useTranslate();
  const [emailSent, setEmailSent] = useState(false);
  const { executeRecaptcha } = useGoogleReCaptcha();

  // Send reset email with recovery link
  const { mutate: requestReset, isLoading: isRequesting } = useCustomMutation();

  const handleRequestReset = async () => {
    if (!executeRecaptcha) {
      message.error("reCAPTCHA not available");
      return;
    }

    try {
      // Get reCAPTCHA token
      const recaptchaToken = await executeRecaptcha("password_reset_request");

      requestReset(
        {
          url: `${PASSWORD_RESET_RESOURCE.name}/`,
          method: "post",
          meta: {
            noOrg: true,
          },
          values: {
            email,
            recaptcha_token: recaptchaToken,
          },
          successNotification: {
            message: t("profile.password_reset.success_request"),
            type: "success",
          },
          errorNotification: {
            message: t("profile.password_reset.error_request"),
            type: "error",
          },
        },
        {
          onSuccess: () => {
            setEmailSent(true);
          },
        }
      );
    } catch (error) {
      message.error("Failed to verify reCAPTCHA");
    }
  };


  const handleClose = () => {
    setEmailSent(false);
    onClose();
  };

  const renderContent = () => {
    if (!emailSent) {
      return (
        <div
          style={{
            textAlign: "center",
            padding: window.innerWidth < 768 ? "16px 0" : "24px 0",
          }}
        >
          <Typography.Text>
            {t("profile.password_reset.send_link_description")}
          </Typography.Text>
          <div style={{ marginTop: window.innerWidth < 768 ? 16 : 24 }}>
            <Button
              type="primary"
              loading={isRequesting}
              onClick={handleRequestReset}
              size={window.innerWidth < 768 ? "middle" : "large"}
              block={window.innerWidth < 768}
            >
              {t("profile.password_reset.send_reset_link")}
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div
        style={{
          textAlign: "center",
          padding: window.innerWidth < 768 ? "16px 0" : "24px 0",
        }}
      >
        <Typography.Text type="success">
          ✅ {t("profile.password_reset.email_sent_success")} <strong>{email}</strong>
        </Typography.Text>
        <div style={{ marginTop: 16 }}>
          <Typography.Text type="secondary">
            {t("profile.password_reset.email_sent_instructions")}
          </Typography.Text>
        </div>
        <div style={{ marginTop: window.innerWidth < 768 ? 16 : 24 }}>
          <Button
            type="default"
            onClick={handleClose}
            size={window.innerWidth < 768 ? "middle" : "large"}
            block={window.innerWidth < 768}
          >
            {t("profile.password_reset.close")}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Modal
      title={t("profile.password_reset.title")}
      open={open}
      onCancel={handleClose}
      footer={null}
      width="100%"
      style={{ maxWidth: 500, top: 20 }}
      styles={{
        body: { padding: window.innerWidth < 768 ? "16px" : "24px" },
      }}
      destroyOnClose
    >
      {renderContent()}
    </Modal>
  );
});
