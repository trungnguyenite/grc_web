import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
  resolve: {
    alias: {
      '@features-audits': resolve(__dirname, './src/features/audits'),
      '@features-risks': resolve(__dirname, './src/features/risks'),
      '@features-auth': resolve(__dirname, './src/features/auth'),
      '@features-dashboard': resolve(__dirname, './src/features/dashboard'),
      '@features-configuration': resolve(__dirname, './src/features/configuration'),
      '@features-notifications': resolve(__dirname, './src/features/notifications'),
      '@features-organization': resolve(__dirname, './src/features/organization'),
      '@features-profile': resolve(__dirname, './src/features/profile'),
      '@features-log-entries': resolve(__dirname, './src/features/log-entries'),
      '@shared-components': resolve(__dirname, './src/shared/components'),
      '@shared-hooks': resolve(__dirname, './src/shared/hooks'),
      '@shared-contexts': resolve(__dirname, './src/shared/contexts'),
      '@shared-providers': resolve(__dirname, './src/shared/providers'),
      '@shared-types': resolve(__dirname, './src/shared/types'),
      '@shared-utils': resolve(__dirname, './src/shared/utils'),
      '@shared-constants': resolve(__dirname, './src/shared/constants'),
    },
  },
});