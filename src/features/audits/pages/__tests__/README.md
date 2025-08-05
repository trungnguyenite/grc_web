# AuditFlowPage Tests

This directory contains comprehensive unit tests for the `AuditFlowPage` component.

## Test Coverage

The test suite covers the following functionality:

### Core Component Rendering
- ✅ Renders the audit flow page with initial step
- ✅ Displays all four steps in the navigation  
- ✅ Shows progress bar with correct percentage
- ✅ Displays step descriptions correctly for each step

### Step Navigation
- ✅ Navigates to work programs step after selecting audit and clicking next
- ✅ Navigates to tests step after selecting work program
- ✅ Navigates to observations step and shows finish button
- ✅ Allows going back to previous steps
- ✅ Shows correct progress percentage for each step

### State Management
- ✅ Allows selecting an audit and updates the UI
- ✅ Shows selected work program info after selection
- ✅ Enables next step button after selecting an audit
- ✅ Disables previous button on first step

### User Interactions
- ✅ Opens audit create drawer when create button is clicked
- ✅ Shows warning when trying to skip steps without required selections

### Component Integration
- ✅ Renders correct components for each step
- ✅ Shows progress bar in the component

## Running Tests

To run the AuditFlowPage tests:

```bash
# Run tests in watch mode
npm test src/features/audits/pages/__tests__/AuditFlowPage.test.tsx

# Run tests once
npm run test:run src/features/audits/pages/__tests__/AuditFlowPage.test.tsx

# Run all tests with coverage
npm run test:coverage
```

## Test Structure

The tests use:
- **Vitest** as the test runner
- **React Testing Library** for component testing
- **Jest DOM** for additional matchers
- **User Event** for realistic user interactions

All external dependencies and Ant Design components are properly mocked to ensure isolated unit testing.

## Mocked Dependencies

- `@refinedev/core` - Translation and navigation hooks
- `@features-audits/components` - All audit-related components
- `antd` - Message notifications
- `window.matchMedia` - Browser APIs for responsive design
- `ResizeObserver` - DOM observation APIs