import { ThemeConfig } from "antd";

/**
 * Type for grouped theme.json config.
 */
export type ThemeJson = {
  brand?: {
    primaryColor?: string;
    fontFamily?: string;
  };
  background?: {
    app?: string;
    text?: string;
  };
  sider?: {
    background?: string;
    itemBackground?: string;
    subMenuBackground?: string;
    popupBackground?: string;
    text?: string;
    itemActiveBackground?: string;
    itemActiveText?: string;
  };
  table?: {
    headerBackground?: string;
    headerText?: string;
  };
};

const DEFAULT_THEME = {
  brand: {
    primaryColor: "#DA5506",
    fontFamily: "Inter, Arial, sans-serif"
  },
  background: {
    app: "#ffffff",
    text: "#1B1C1D"
  },
  sider: {
    background: "#1B1C1D",
    itemBackground: "#282A2C",
    subMenuBackground: "#292929",
    popupBackground: "#282A2C",
    text: "#ffffff",
    itemActiveBackground: "#DA5506",
    itemActiveText: "#ffffff"
  },
  table: {
    headerBackground: "#DA5506",
    headerText: "#ffffff"
  }
};

/**
 * Maps a grouped theme config to AntD's ThemeConfig.
 * Falls back to default values if keys are missing.
 */
export const mapThemeConfig = (config: ThemeJson = {}): ThemeConfig => {
  const merged = {
    brand: { ...DEFAULT_THEME.brand, ...(config.brand || {}) },
    background: { ...DEFAULT_THEME.background, ...(config.background || {}) },
    sider: { ...DEFAULT_THEME.sider, ...(config.sider || {}) },
    table: { ...DEFAULT_THEME.table, ...(config.table || {}) }
  };
  return {
    token: {
      colorPrimary: merged.brand.primaryColor,
      colorBgBase: merged.background.app,
      colorText: merged.background.text,
      fontFamily: merged.brand.fontFamily
    },
    components: {
      Layout: {
        siderBg: merged.sider.background,
        headerBg: merged.background.app,
        triggerBg: merged.sider.background,
        triggerColor: merged.sider.text,
      },
      Menu: {
        colorBgContainer: merged.sider.background,
        itemBg: merged.sider.itemBackground,
        subMenuItemBg: merged.sider.subMenuBackground,
        popupBg: merged.sider.popupBackground,
        itemColor: merged.sider.text,
        itemSelectedBg: merged.sider.itemActiveBackground,
        itemSelectedColor: merged.sider.itemActiveText,
        itemHoverColor: merged.sider.text
      },
      Table: {
        headerBg: merged.table.headerBackground,
        headerColor: merged.table.headerText,
        headerSortActiveBg: merged.table.headerBackground
      }
    }
  };
}; 