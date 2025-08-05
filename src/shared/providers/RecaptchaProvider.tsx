import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";
import { getEnvVar } from "@shared-utils";
import { type ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export const RecaptchaProvider = ({ children }: Props) => {
  const siteKey = getEnvVar("VITE_RECAPTCHA_SITE_KEY");

  if (!siteKey) {
    console.warn("VITE_RECAPTCHA_SITE_KEY is not configured. reCAPTCHA will be disabled.");
    return <>{children}</>;
  }

  return (
    <GoogleReCaptchaProvider
      reCaptchaKey={siteKey}
      scriptProps={{
        async: false,
        defer: false,
        appendTo: "head",
        nonce: undefined,
      }}
      container={{
        parameters: {
          badge: "bottomright",
          theme: "light",
        },
      }}
    >
      {children}
    </GoogleReCaptchaProvider>
  );
};