# 🎯 Developer Onboarding Guide
## Internal Audit Risk Management System

Welcome to the Internal Audit Risk Management System! This guide will help you get up to speed with our GRC (Governance, Risk, and Compliance) web application.

## 📋 Table of Contents
- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Architecture Deep Dive](#architecture-deep-dive)
- [Development Setup](#development-setup)
- [Code Standards](#code-standards)
- [Key Features](#key-features)
- [Learning Path](#learning-path)
- [Resources](#resources)

## 🏢 Project Overview

### What We're Building
A comprehensive **Governance, Risk, and Compliance (GRC)** web application that provides:
- **Risk Management**: Identify, assess, treat, and monitor risks
- **Internal Auditing**: Plan, execute, and report on audits
- **Compliance Tracking**: Manage regulatory requirements and controls
- **Organizational Management**: Handle business units, teams, and assets

### Target Users
- Internal audit teams
- Risk managers
- Compliance officers
- Business unit managers
- Executive leadership

### Core Business Value
- Centralized risk and audit management
- Automated compliance tracking
- Real-time reporting and dashboards
- Workflow automation for audit processes

## 🛠 Technology Stack

### Frontend Framework
- **React 18** - Modern React with hooks and functional components
- **TypeScript** (Strict mode) - Type-safe development
- **Refine.js** - React framework for building admin panels and internal tools
- **Ant Design (AntD) v5+** - Enterprise-class UI component library
- **Vite** - Fast build tool and development server

### State Management & Data
- **Zustand** - Lightweight state management for client-side state
- **@refinedev/core** - Data fetching, caching, and CRUD operations
- **@refinedev/simple-rest** - REST API data provider
- **React Router 7** - Client-side routing

### Additional Libraries
- **@nivo/** - Data visualization components (charts, heatmaps)
- **@dnd-kit/** - Drag and drop functionality
- **i18next & react-i18next** - Internationalization (English/Vietnamese)

## 🏗 Architecture Deep Dive

### High-Level Structure
```
src/
├── App.tsx                 # Main app component with routing
├── index.tsx              # Application entry point
├── shared/                # Cross-feature shared code
│   ├── components/        # Reusable UI components
│   │   ├── UnsavedChangesModal.tsx  # Form protection modal
│   │   └── ...
│   ├── constants/         # App-wide constants and routes
│   ├── contexts/          # React contexts and providers
│   ├── hooks/            # Custom React hooks
│   │   ├── useFormPersistence.ts    # Form change tracking
│   │   └── ...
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
│   ├── CreateDrawer.tsx # Create form drawer
│   ├── EditDrawer.tsx   # Edit form drawer
│   ├── Table.tsx        # Data table component
│   └── ...
├── constants/          # Feature constants and enums
├── hooks/             # Feature-specific custom hooks
├── pages/             # Page components for routing
├── stores/            # Zustand stores (if needed)
├── types/             # TypeScript type definitions
└── utils/             # Feature utility functions
```

### Path Aliases System
We use extensive path aliases for clean imports:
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

## 🚀 Development Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd internal-audit-risk

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Available Scripts
```bash
npm run dev              # Start development server with Refine
npm run build           # TypeScript compilation + production build
npm run start           # Start production server
npm run refine          # Refine CLI commands
npm run update-paths-aliases  # Update TypeScript/Vite path aliases
```

## 📝 Code Standards

### Component Design Principles
- **Functional Components Only** - No class components
- **TypeScript `type` aliases** - Avoid `interface` keyword
- **Props typing** - Strict typing for all component props
- **React.memo** - Performance optimization where needed

### Component Template
```tsx
import { memo } from 'react';

type Props = {
  title: string;
  onAction?: () => void;
};

export const ComponentName = memo(({ title, onAction }: Props) => {
  return (
    <div>
      <h1>{title}</h1>
      {onAction && <button onClick={onAction}>Action</button>}
    </div>
  );
});
```

### Development Guidelines
- **SOLID Principles** - Single Responsibility, Open/Closed, etc.
- **KISS Principle** - Keep solutions simple and straightforward
- **2-space indentation** - Consistent formatting
- **Type safety** - Avoid `any`, use proper TypeScript types

### Refine.js Integration
```tsx
// Use Refine hooks for data operations
import { useTable, useForm, useList } from '@refinedev/core';
import { useDrawerForm } from '@refinedev/antd';

// Example table component
export const RisksTable = () => {
  const { tableProps } = useTable({
    resource: 'risks',
    sorters: { initial: [{ field: 'created_at', order: 'desc' }] },
  });

  return <Table {...tableProps} />;
};
```

## 🎯 Key Features

### 1. Unsaved Changes Protection System
**Recently implemented comprehensive form protection across all 44 drawer components.**

**Core Components:**
- `UnsavedChangesModal` - Reusable confirmation modal
- `useFormPersistence` - Custom hook for tracking form changes

**Implementation Example:**
```tsx
import { UnsavedChangesModal } from '@shared-components/UnsavedChangesModal';
import { useFormPersistence } from '@shared-hooks/useFormPersistence';

export const CreateRiskDrawer = () => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  
  const { formProps, form } = useDrawerForm({
    action: 'create',
    resource: 'risks',
  });

  const { hasUnsavedChanges } = useFormPersistence({
    form,
    enabled: open,
  });

  const handleClose = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedModal(true);
      setPendingClose(true);
    } else {
      setOpen(false);
    }
  };

  return (
    <>
      <Drawer onClose={handleClose}>
        <Form {...formProps}>
          {/* Form fields */}
        </Form>
      </Drawer>
      
      <UnsavedChangesModal
        open={showUnsavedModal}
        onSave={() => form.submit()}
        onDiscard={() => setOpen(false)}
        onCancel={() => setShowUnsavedModal(false)}
      />
    </>
  );
};
```

### 2. Risk Management Flow
Multi-step workflow for comprehensive risk management:
1. **Risk Identification** - Document potential risks
2. **Risk Assessment** - Analyze impact and likelihood  
3. **Risk Treatment** - Define mitigation strategies
4. **Risk Monitoring** - Track and review status
5. **Risk Reporting** - Generate statistics and reports

### 3. Audit Management
Complete audit lifecycle management:
- **Audit Planning** - Create audit plans and assign teams
- **Work Programs** - Define audit procedures and controls
- **Testing** - Execute tests of design and effectiveness
- **Observations** - Document findings and recommendations

### 4. Configuration System
Flexible configuration for:
- Risk ratings and measurement classes
- Audit criticalities and measurement frameworks
- Mitigation strategies
- Business unit and team structures

## 📚 Learning Path

### Week 1: Foundation
**Days 1-2: Environment & Basics**
- [ ] Set up development environment
- [ ] Explore project structure
- [ ] Read CLAUDE.md and development rules
- [ ] Run the application and navigate key features

**Days 3-5: First Components**
- [ ] Create a simple display component
- [ ] Add translations to locale files
- [ ] Fix minor styling issues
- [ ] Add a new column to an existing table

### Week 2: Core Concepts
**Days 1-3: Refine.js Mastery**
- [ ] Learn `useTable`, `useForm`, `useList` hooks
- [ ] Understand data providers and resources
- [ ] Work with Ant Design components
- [ ] Implement CRUD operations

**Days 4-5: Business Logic**
- [ ] Understand risk management workflow
- [ ] Learn audit process flows
- [ ] Work with form validation
- [ ] Implement business rules

### Week 3: Advanced Features
**Days 1-2: State Management**
- [ ] Use Zustand stores effectively
- [ ] Manage complex form state
- [ ] Handle async operations
- [ ] Implement optimistic updates

**Days 3-5: Integration**
- [ ] Connect new API endpoints
- [ ] Implement bulk operations
- [ ] Add data visualization
- [ ] Work with file uploads

## 📖 Resources

### Documentation
- **Project Instructions**: `CLAUDE.md`
- **Development Rules**: `.cursor/rules/refine-dev.mdc`
- **API Schema**: `api-schema.yaml`
- **Refine.js Docs**: https://refine.dev/docs/

### Key Files to Study
```
src/
├── shared/components/UnsavedChangesModal.tsx
├── shared/hooks/useFormPersistence.ts
├── features/risks/components/CreateDrawer.tsx
├── features/audits/components/WorkProgramTable.tsx
└── shared/utils/i18n/locales/en.json
```

### Internationalization
- **Supported Languages**: English (EN), Vietnamese (VI)
- **Location**: `src/shared/utils/i18n/locales/`
- **Usage**: Always add translations for new text content

### Common Patterns
```tsx
// Refine table with sorting and filtering
const { tableProps } = useTable({
  resource: 'risks',
  sorters: { initial: [{ field: 'created_at', order: 'desc' }] },
  filters: { permanent: [{ field: 'deleted', operator: 'eq', value: false }] },
});

// Form with validation
const { formProps, form, saveButtonProps } = useForm({
  resource: 'risks',
  action: 'create',
  redirect: 'list',
});

// Internationalization
const { t } = useTranslation();
<Button>{t('common.create')}</Button>
```

## 🤝 Getting Help

- **Code Reviews**: All pull requests require review
- **Questions**: Don't hesitate to ask during daily standups
- **Documentation**: Update docs when you learn something new
- **Testing**: Write tests for new features

---

**Welcome to the team! 🎉**

*This document is living documentation - please update it as you learn and discover new patterns.*