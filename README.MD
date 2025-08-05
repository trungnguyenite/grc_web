# GRC WEB

## Project Structure

```
.
├── README.MD
├── package.json
├── tsconfig.json
├── vite.config.ts
├── theme.json
├── api-schemas.yaml
├── Dockerfile
├── .gitlab-ci.yml
├── public/
├── src/
│   ├── App.tsx
│   ├── index.tsx
│   ├── vite-env.d.ts
│   ├── shared/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── providers/
│   │   ├── types/
│   │   └── utils/
│   └── features/
│       ├── audits/
│       │   ├── components/
│       │   ├── constants/
│       │   ├── hooks/
│       │   ├── pages/
│       │   ├── stores/
│       │   ├── types/
│       │   └── utils/
│       ├── auth/
│       │   ├── components/
│       │   └── pages/
│       ├── configuration/
│       ├── dashboard/
│       ├── notifications/
│       │   └── components/
│       ├── profile/
│       │   ├── components/
│       │   └── pages/
│       └── risks/
│           ├── components/
│           └── pages/
```

<div align="center" style="margin: 30px;">
    <a href="https://refine.dev">
    <img alt="refine logo" src="https://refine.ams3.cdn.digitaloceanspaces.com/readme/refine-readme-banner.png">
    </a>
</div>
<br/>

## Theme Configuration

The project supports white-label theming via a root-level `theme.json` file. This file allows you to customize the look and feel for different clients by changing brand, background, sidebar (sider), and table colors, as well as the font family.

### `theme.json` Structure

- **brand**: Brand-wide settings (primary color, font family)
- **background**: App/page and text colors
- **sider**: Sidebar (sider) and menu colors
- **table**: Table header colors

Below is a commented example (`theme.json`) for reference:

```jsonc
{
  "brand": {
    // Main brand color (used for buttons, highlights, etc.)
    "primaryColor": "#FF8752",
    // App-wide font family
    "fontFamily": "Inter, Arial, sans-serif"
  },
  "background": {
    // App/page background color
    "app": "#ffffff",
    // Default text color
    "text": "#1B1C1D"
  },
  "sider": {
    // Sider (sidebar) background color
    "background": "#1B1C1D",
    // Sider menu item background color
    "itemBackground": "#282A2C",
    // Sider submenu background color
    "subMenuBackground": "#292929",
    // Sider popup menu background color
    "popupBackground": "#282A2C",
    // Sider text color
    "text": "#ffffff",
    // Sider active item background color
    "itemActiveBackground": "#FF8752",
    // Sider active item text color
    "itemActiveText": "#ffffff"
  },
  "table": {
    // Table header background color
    "headerBackground": "#FF8752",
    // Table header text color
    "headerText": "#ffffff"
  }
}
```

> **Note:** `theme.json` must be valid JSON (no comments). Use this example for documentation and onboarding.

> **Note:** Don't forget to change the logic inside `src/shared/utils/map-theme-config.ts` if you change the `theme.json` structure.

This [Refine](https://github.com/refinedev/refine) project was generated with [create refine-app](https://github.com/refinedev/refine/tree/master/packages/create-refine-app).

## Getting Started

A React Framework for building internal tools, admin panels, dashboards & B2B apps with unmatched flexibility ✨

Refine's hooks and components simplifies the development process and eliminates the repetitive tasks by providing industry-standard solutions for crucial aspects of a project, including authentication, access control, routing, networking, state management, and i18n.

## Available Scripts

### Running the development server.

```bash
    npm run dev
```

### Building for production.

```bash
    npm run build
```

### Running the production server.

```bash
    npm run start
```

## Learn More

To learn more about **Refine**, please check out the [Documentation](https://refine.dev/docs)

- **REST Data Provider** [Docs](https://refine.dev/docs/core/providers/data-provider/#overview)
- **Ant Design** [Docs](https://refine.dev/docs/ui-frameworks/antd/tutorial/)
- **React Router** [Docs](https://refine.dev/docs/core/providers/router-provider/)
- **Custom Auth Provider** [Docs](https://refine.dev/docs/core/providers/auth-provider/)

## License

MIT
