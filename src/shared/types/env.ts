export type EnvVariables = {
  VITE_API_URL: string;
  VITE_DEMO_EMAIL: string;
  VITE_DEMO_PASSWORD: string;
  VITE_ORGANIZER_SLUG: string;
  VITE_RECAPTCHA_SITE_KEY: string;
};

export type ImportMetaEnv = EnvVariables;
export type ImportMeta = {
  readonly env: ImportMetaEnv;
};
