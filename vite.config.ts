import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import * as path from "path";

// Path aliases are automatically generated from paths.json
const aliases = [
  { key: "@features-admin", value: "src/features/admin" },
  { key: "@features-assets", value: "src/features/assets" },
  { key: "@features-audits", value: "src/features/audits" },
  { key: "@features-auth", value: "src/features/auth" },
  { key: "@features-configuration", value: "src/features/configuration" },
  { key: "@features-dashboard", value: "src/features/dashboard" },
  { key: "@features-log-entries", value: "src/features/log-entries" },
  { key: "@features-notifications", value: "src/features/notifications" },
  { key: "@features-organization", value: "src/features/organization" },
  { key: "@features-profile", value: "src/features/profile" },
  { key: "@features-risks", value: "src/features/risks" },
  { key: "@shared-components", value: "src/shared/components" },
  { key: "@shared-constants", value: "src/shared/constants" },
  { key: "@shared-contexts", value: "src/shared/contexts" },
  { key: "@shared-hooks", value: "src/shared/hooks" },
  { key: "@shared-providers", value: "src/shared/providers" },
  { key: "@shared-styles", value: "src/shared/styles" },
  { key: "@shared-types", value: "src/shared/types" },
  { key: "@shared-utils", value: "src/shared/utils" },
];

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: Object.fromEntries(
      aliases.map(({ key, value }) => [key, path.resolve(__dirname, value)])
    ),
  },
});
