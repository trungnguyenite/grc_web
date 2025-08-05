import { useNotificationProvider } from "@refinedev/antd";
import { I18nProvider, Refine } from "@refinedev/core";
import { DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbarProvider } from "@refinedev/kbar";
import routerBindings from "@refinedev/react-router";
import { LOCALE_STORAGE_KEY, RESOURCES } from "@shared-constants";
import { authProvider, dataProvider, RecaptchaProvider } from "@shared-providers";
import { Locale } from "@shared-types";
import {
  mapThemeConfig,
  ProviderComponentBuilder,
  setDateLocale,
  ThemeJson,
} from "@shared-utils";
import { App as AntdApp, ConfigProvider } from "antd";
import { PropsWithChildren, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { BrowserRouter } from "react-router";

import "@shared-utils/i18n";

import themeConfigJson from "../../../theme.json";
const themeConfig = themeConfigJson as ThemeJson;

export const AppContextProvider = ({ children }: PropsWithChildren) => {
  const { t, i18n } = useTranslation();

  useEffect(
    function initLocale() {
      const sLocale = localStorage.getItem(LOCALE_STORAGE_KEY);
      i18n.changeLanguage(sLocale || Locale.EN);
      setDateLocale(sLocale as Locale);
    },
    [i18n]
  );

  const i18nProvider: I18nProvider = useMemo(
    () => ({
      translate: (
        key: string,
        options?: Record<string, unknown>,
        defaultMessage?: string
      ) => {
        return t(key, defaultMessage || "", options) as string;
      },
      changeLocale: (lang: string) => {
        localStorage.setItem(LOCALE_STORAGE_KEY, lang);
        setDateLocale(lang as Locale);
        return i18n.changeLanguage(lang);
      },
      getLocale: () => i18n.language,
    }),
    [t, i18n]
  );

  const providers = useMemo(
    () =>
      new ProviderComponentBuilder()
        .add(BrowserRouter)
        .add(DevtoolsProvider)
        .add(RefineKbarProvider)
        .add(RecaptchaProvider)
        .add(AntdApp)
        .add(({ children }) => (
          <ConfigProvider theme={mapThemeConfig(themeConfig)}>
            {children}
          </ConfigProvider>
        ))
        .add(({ children }) => (
          <Refine
            dataProvider={dataProvider()}
            notificationProvider={useNotificationProvider}
            routerProvider={routerBindings}
            authProvider={authProvider}
            options={{
              warnWhenUnsavedChanges: false,
              useNewQueryKeys: true,
              syncWithLocation: false,
            }}
            resources={RESOURCES}
            i18nProvider={i18nProvider}
          >
            {children}
          </Refine>
        )),
    [i18nProvider]
  );

  return providers.build(children);
};
