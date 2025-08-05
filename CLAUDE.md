# CLAUDE.md - Internal Audit Risk Management System

## Project Overview

**Internal Audit Risk** is a comprehensive Governance, Risk, and Compliance (GRC) web application built for managing internal risks, controls, audits, findings, assessments, and remediation plans. The system provides a centralized platform for audit planning, risk management, and compliance tracking.

## Core Technology Stack

### Frontend Framework
- **React 18** - Modern React with hooks and functional components
- **TypeScript** (Strict mode) - Type-safe development
- **Refine.js** - React framework for building admin panels and internal tools
- **Ant Design (AntD) v5+** - UI component library
- **Vite** - Fast build tool and development server

### State Management & Data
- **Zustand** - Lightweight state management for client-side state
- **@refinedev/core** - Data fetching, caching, and CRUD operations
- **@refinedev/simple-rest** - REST API data provider
- **React Router 7** - Client-side routing

### Additional Libraries
- **@nivo/** - Data visualization components (bar charts, heatmaps)
- **@dnd-kit/** - Drag and drop functionality
- **i18next & react-i18next** - Internationalization (EN/VI support)

## Available Scripts

```bash
# Development
npm run dev              # Start development server with Refine
npm run build           # TypeScript compilation + production build
npm run start           # Start production server
npm run refine          # Refine CLI commands
npm run update-paths-aliases  # Update TypeScript/Vite path aliases
```

## Project Architecture

### High-Level Structure
The project follows a **feature-based architecture** with clean separation between shared utilities and domain-specific features.

```
src/
├── App.tsx                 # Main app component with routing
├── index.tsx              # Application entry point
├── shared/                # Cross-feature shared code
│   ├── components/        # Reusable UI components
│   ├── constants/         # App-wide constants and routes
│   ├── contexts/          # React contexts and providers
│   ├── hooks/            # Custom React hooks
│   ├── providers/        # Refine providers (auth, data)
│   ├── types/           # Shared TypeScript types
│   └── utils/           # Utility functions and i18n
└── features/            # Domain-specific features
    ├── audits/          # Audit management
    ├── auth/            # Authentication
    ├── configuration/   # System configuration
    ├── dashboard/       # Analytics dashboard
    ├── notifications/   # Notification system
    ├── organization/    # Business units, teams, assets
    ├── profile/         # User profile
    └── risks/           # Risk management
```

### Feature Module Structure
Each feature follows a consistent internal structure:
```
features/[feature-name]/
├── components/          # Feature-specific React components
├── constants/          # Feature constants and enums
├── hooks/             # Feature-specific custom hooks
├── pages/             # Page components for routing
├── stores/            # Zustand stores (if needed)
├── types/             # TypeScript type definitions
└── utils/             # Feature utility functions
```

## Key Architecture Patterns

### Component Design
- **Functional Components Only** - No class components
- **TypeScript `type` aliases** - Avoid `interface` keyword
- **Props typing** - Strict typing for all component props
- **React.memo** - Performance optimization where needed

### Component Template
```tsx
type Props = {
  // Define prop types here
};

export const ComponentName = memo(({ ...props }: Props) => {
  // Component logic here
  
  return (
    // JSX structure here
  );
});
```

### Path Aliases System
The project uses an extensive path alias system for clean imports:

```typescript
// Feature-specific aliases
@features-audits/*     → src/features/audits/*
@features-risks/*      → src/features/risks/*
@features-auth/*       → src/features/auth/*

// Shared module aliases  
@shared-components/*   → src/shared/components/*
@shared-hooks/*        → src/shared/hooks/*
@shared-types/*        → src/shared/types/*
@shared-utils/*        → src/shared/utils/*
```

### Internationalization
- **Supported Languages**: English (EN), Vietnamese (VI)
- **Storage**: localStorage with `LOCALE_STORAGE_KEY`
- **Structure**: JSON files in `src/shared/utils/i18n/locales/`
- **Workflow**: Always check missing or undefined translation to @src/shared/utils/i18n/locales/en.json and @src/shared/utils/i18n/locales/vi.json after creating or modifying a feature of a component

## Domain Entities

The application manages several core business entities:

### Primary Entities
- **Risks** - Risk identification, assessment, and tracking
- **Audits** - Audit planning, execution, and reporting
- **Business Units** - Organizational structure management
- **Assets** - Asset inventory and management
- **Third Parties** - External vendor/partner management

### Configuration Entities
- **Risk Ratings** - Risk assessment criteria
- **Risk Mitigation Strategies** - Risk treatment approaches
- **Audit Criticalities** - Audit priority classifications
- **Measurement Classes** - Risk and audit measurement frameworks

### Supporting Entities
- **Users & Teams** - User management and team organization
- **Tags, Threats, Vulnerabilities** - Risk categorization
- **Processes** - Business process definitions

## Theming & White-Label Support

The application supports white-label theming via `theme.json`:

```json
{
  "brand": {
    "primaryColor": "#FF8752",
    "fontFamily": "Inter, Arial, sans-serif"
  },
  "background": { "app": "#ffffff", "text": "#1B1C1D" },
  "sider": { "background": "#1B1C1D", ... },
  "table": { "headerBackground": "#FF8752", ... }
}
```

Theme configuration is processed by `src/shared/utils/map-theme-config.ts` and applied through Ant Design's ConfigProvider.

## Development Guidelines

### Code Standards
- **SOLID Principles** - Single Responsibility, Open/Closed, etc.
- **KISS Principle** - Keep solutions simple and straightforward
- **2-space indentation** - Consistent formatting
- **Type safety** - Avoid `any`, use proper TypeScript types

### Refine.js Integration
- Leverage Refine hooks: `useTable`, `useForm`, `useList`, etc.
- Use `@refinedev/antd` components for UI consistency
- Follow Refine's data provider patterns for API integration

### State Management Strategy
- **Refine's built-in state** - For data fetching and CRUD operations
- **URL state** - For filters, pagination, and navigation state  
- **Zustand stores** - For complex client-side state not handled by Refine

## Shared Components & Patterns

### Unsaved Changes Protection System
The application implements a comprehensive unsaved changes protection system across all form drawers to prevent accidental data loss.

**Core Components:**
- **UnsavedChangesModal** (`src/shared/components/UnsavedChangesModal.tsx`) - Reusable confirmation modal
- **useFormPersistence** (`src/shared/hooks/useFormPersistence.ts`) - Custom hook for tracking form changes

**Implementation Pattern:**
Applied to all 44 CreateDrawer and EditDrawer components across features:
1. Import `UnsavedChangesModal` and `useFormPersistence`
2. Add state management for modal visibility (`showUnsavedModal`, `pendingClose`)
3. Initialize form persistence hook with form instance and enabled state
4. Modify `onClose` handlers to check for unsaved changes
5. Add `UnsavedChangesModal` component with confirmation handlers

**Supported Features:**
- Organization: Business Units, Teams, Assets, Third Parties, Organizers
- Configuration: Risk Ratings, Mitigation Strategies, Measurement Classes, Audit Criticalities  
- Audits: Audit Plans, Work Programs, Tests, Observations
- Risks: Risk Management, Threats, Vulnerabilities, Tags

**Technical Details:**
- Uses JSON comparison to detect form changes
- Integrates with Ant Design Form and Refine.js hooks
- Supports both `useForm` and `useDrawerForm` architectures
- Maintains existing functionality while adding protection
- Includes internationalization support (EN/VI)

## API Integration

- **REST API** - Uses `@refinedev/simple-rest` data provider
- **Authentication** - JWT token-based auth with refresh tokens
- **Schema Documentation** - OpenAPI 3.0 spec in `api-schema.yaml`
- **Resource Configuration** - Centralized in `src/shared/constants/resources.ts`

## Build & Deployment

### Development Tools
- **Vite** - Fast HMR and building
- **TypeScript Compiler** - Type checking and compilation
- **Path Alias Updates** - Automated via `update-paths-aliases.sh`
- **Docker Support** - Dockerfile included for containerization

### Key Configuration Files
- `tsconfig.json` - TypeScript configuration with strict mode
- `vite.config.ts` - Build configuration with path aliases
- `paths.json` - Source of truth for path alias definitions
- `.cursor/rules/refine-dev.mdc` - Cursor IDE development rules
- `.github/copilot-instructions.md` - GitHub Copilot guidelines

## Existing Documentation & Rules

### Development Guidelines
- **Cursor Rules**: `.cursor/rules/refine-dev.mdc` - Comprehensive development standards
- **Copilot Instructions**: `.github/copilot-instructions.md` - AI assistant guidelines
- **README.md** - Basic project setup and Refine.js information

Both rule files emphasize:
- TypeScript strict mode with `type` over `interface`
- Functional React components with hooks
- Refine.js best practices and hook usage
- Ant Design component integration
- Feature-based project structure
- SOLID principles and clean code practices

## Current Development Status

### Recently Completed Features (2024)
- **Unsaved Changes Protection** - Comprehensive form protection system implemented across all 44 drawer components
- **Shared Component Library** - `UnsavedChangesModal` and `useFormPersistence` hook for consistent UX
- **Risk Management Flow** - Enhanced risk identification, assessment, treatment, and monitoring workflows
- **Configuration System** - Expanded risk ratings, measurement classes, and mitigation strategies

### Active Development Areas
- Risk management enhancements with mitigation strategies  
- Configuration feature expansions (risk ratings, measurement classes)
- Component refactoring and cleanup
- Integration improvements between risk and audit features
- Form validation and user experience improvements

### Build & Quality Status
- ✅ TypeScript compilation passing
- ✅ All drawer components have unsaved changes protection
- ✅ No breaking changes introduced
- ✅ Internationalization support maintained
- ⚠️ Code splitting recommended for large bundle size

The application is in active development with a focus on expanding risk management capabilities and improving the configuration system for enterprise-grade GRC functionality. Recent emphasis on user experience improvements through form protection and validation enhancements.