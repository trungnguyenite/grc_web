import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AuditFlowPage } from '../AuditFlowPage';
import { Audit, AuditSourcing, AuditStatus, AuditType } from '../../types/audit-plans';
import { AuditWorkProgramDetail, WorkProgramStatus } from '../../types/work-programs';

// Mock dependencies
vi.mock('@refinedev/core', () => ({
  useTranslate: () => (key: string, options?: any) => {
    const translations: { [key: string]: string } = {
      'audit_flow.steps.audits': 'Audits',
      'audit_flow.steps.work_programs': 'Work Programs',
      'audit_flow.steps.tests': 'Tests',
      'audit_flow.steps.observations': 'Observations',
      'audit_flow.warnings.select_audit': 'Please select an audit before going to the next step',
      'audit_flow.warnings.select_work_program': 'Please select a work program before going to the next step',
      'audit_flow.navigation.previous_step': 'Previous Step',
      'audit_flow.navigation.next_step': 'Next Step',
      'audit_flow.navigation.finish': 'Finish',
    };
    return translations[key] || key;
  },
  useNavigation: () => ({
    goBack: vi.fn(),
    list: vi.fn(),
  }),
  usePermissions: () => ({
    data: {
      permission: {
        canAccessAllAuditProjects: true,
        canViewAudit: true,
        canEditAudit: true,
        canDeleteAudit: true,
        canCreateAudit: true,
        canAccessAllRisks: true,
        canViewRisk: true,
        canEditRisk: true,
        canDeleteRisk: true,
        canCreateRisk: true,
        // Add any other permissions your app checks for
      },
    },
    isLoading: false,
  }),
}));

vi.mock('antd', async () => {
  const actual = await vi.importActual('antd');
  return {
    ...actual,
    message: {
      warning: vi.fn(),
    },
  };
});

// Mock components
vi.mock('@features-audits/components', () => ({
  ObservationsTable: ({ auditId, workProgramId }: { auditId: string; workProgramId: string }) => (
    <div data-testid="observations-table" data-audit-id={auditId} data-work-program-id={workProgramId}>
      Observations Table
    </div>
  ),
}));

vi.mock('@features-audits/components/Audits', () => {
  const React = require('react');
  return {
    AuditCreateDrawer: React.forwardRef((props: any, ref: any) => (
      <div data-testid="audit-create-drawer">Audit Create Drawer</div>
    )),
  AuditGeneralInfo: ({ audit }: { audit: Audit }) => (
    <div data-testid="audit-general-info" data-audit-title={audit.title}>
      Audit General Info: {audit.title}
    </div>
  ),
  AuditTable: ({ handleCreateButtonClick, onRowSelectionChange, defaultSelectedRowKeys }: any) => {
    const mockAudit: Audit = {
      id: 1,
      title: 'Test Audit',
      business_unit: 1,
      scope_of_work: 'Test scope',
      initial_document_request: 'Test request',
      sourcing: AuditSourcing.IN_HOUSE,
      auditor: 1,
      senior_auditor: 2,
      audit_coordinator: 3,
      auditee: 4,
      audit_coverage_from: '2024-01-01',
      audit_coverage_to: '2024-12-31',
      audit_timeline_from: '2024-01-01',
      audit_timeline_to: '2024-12-31',
      type: AuditType.INTERNAL,
      status: AuditStatus.PENDING,
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
      created_by: 1,
      updated_by: 1,
    };

    return (
      <div data-testid="audit-table">
        <button
          data-testid="create-audit-button"
          onClick={handleCreateButtonClick}
        >
          Create Audit
        </button>
        <button
          data-testid="select-audit-button"
          onClick={() => onRowSelectionChange([1], [mockAudit])}
        >
          Select Audit
        </button>
        Audit Table
      </div>
    );
  },
};
});

vi.mock('@features-audits/components/Tests', () => ({
  AuditTestsTable: ({ auditId, workProgramId }: { auditId: string; workProgramId: string }) => (
    <div data-testid="audit-tests-table" data-audit-id={auditId} data-work-program-id={workProgramId}>
      Audit Tests Table
    </div>
  ),
}));

vi.mock('@features-audits/components/WorkPrograms', () => {
  const React = require('react');
  return {
  AuditWorkProgramsTable: ({ auditId, onRowSelectionChange, defaultSelectedRowKeys }: any) => {
    const mockWorkProgram: AuditWorkProgramDetail = {
      id: 1,
      internal_audit: 1,
      process_status: WorkProgramStatus.NOT_INITIATED,
      control_description: 'Test control description',
      control_objective: 'Test control objective',
      risk_description: 'Test risk description',
      process_percent: '50',
      test_of_control: 'Test of control',
      audit_measurement_properties: [],
      tests: [],
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
      created_by: 1,
      updated_by: 1,
    };

    return (
      <div data-testid="audit-work-programs-table" data-audit-id={auditId}>
        <button
          data-testid="select-work-program-button"
          onClick={() => onRowSelectionChange([1], [mockWorkProgram])}
        >
          Select Work Program
        </button>
        Audit Work Programs Table
      </div>
    );
  },
  WorkProgramCreateDrawer: React.forwardRef((props: any, ref: any) => (
    <div data-testid="work-program-create-drawer" data-audit-id={props.auditId}>
      Work Program Create Drawer
    </div>
  )),
  WorkProgramGeneralInfo: ({ workProgram }: { workProgram: AuditWorkProgramDetail }) => (
    <div data-testid="work-program-general-info" data-work-program-objective={workProgram.control_objective}>
      Work Program General Info: {workProgram.control_objective}
    </div>
  ),
};
});

describe('AuditFlowPage', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders the audit flow page with initial step', () => {
    render(<AuditFlowPage />);

    expect(screen.getByText('Audit Flow Progress')).toBeInTheDocument();
    expect(screen.getByText('Select and configure audit plans')).toBeInTheDocument();
    expect(screen.getByText('Step 1 of 4 • 25% Complete')).toBeInTheDocument();
    expect(screen.getByTestId('audit-table')).toBeInTheDocument();
  });

  it('displays all four steps in the navigation', () => {
    render(<AuditFlowPage />);

    expect(screen.getByText('Audits')).toBeInTheDocument();
    expect(screen.getByText('Work Programs')).toBeInTheDocument();
    expect(screen.getByText('Tests')).toBeInTheDocument();
    expect(screen.getByText('Observations')).toBeInTheDocument();
  });

  it('shows progress bar with correct percentage', () => {
    render(<AuditFlowPage />);

    const progressElement = screen.getByText('Step 1 of 4 • 25% Complete');
    expect(progressElement).toBeInTheDocument();
  });

  it('allows selecting an audit and updates the UI', async () => {
    render(<AuditFlowPage />);

    const selectAuditButton = screen.getByTestId('select-audit-button');
    await user.click(selectAuditButton);

    await waitFor(() => {
      expect(screen.getByText('Selected Audit:')).toBeInTheDocument();
      expect(screen.getByText('Test Audit')).toBeInTheDocument();
    });
  });

  it('enables next step button after selecting an audit', async () => {
    render(<AuditFlowPage />);

    const nextButton = screen.getByText('Next Step').closest('button');
    expect(nextButton).toBeDisabled();

    const selectAuditButton = screen.getByTestId('select-audit-button');
    await user.click(selectAuditButton);

    await waitFor(() => {
      expect(nextButton).not.toBeDisabled();
    });
  });

  it('navigates to work programs step after selecting audit and clicking next', async () => {
    render(<AuditFlowPage />);

    // Select an audit
    const selectAuditButton = screen.getByTestId('select-audit-button');
    await user.click(selectAuditButton);

    // Click next step
    const nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('Define work programs and procedures')).toBeInTheDocument();
      expect(screen.getByText('Step 2 of 4 • 50% Complete')).toBeInTheDocument();
      expect(screen.getByTestId('audit-general-info')).toBeInTheDocument();
      expect(screen.getByTestId('audit-work-programs-table')).toBeInTheDocument();
    });
  });

  it('shows selected work program info after selection', async () => {
    render(<AuditFlowPage />);

    // Select an audit first
    const selectAuditButton = screen.getByTestId('select-audit-button');
    await user.click(selectAuditButton);

    // Navigate to work programs step
    const nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    // Select a work program
    const selectWorkProgramButton = screen.getByTestId('select-work-program-button');
    await user.click(selectWorkProgramButton);

    await waitFor(() => {
      expect(screen.getByText('Selected Work Program:')).toBeInTheDocument();
      expect(screen.getByText('Test control objective')).toBeInTheDocument();
    });
  });

  it('navigates to tests step after selecting work program', async () => {
    render(<AuditFlowPage />);

    // Select audit and navigate to work programs
    const selectAuditButton = screen.getByTestId('select-audit-button');
    await user.click(selectAuditButton);

    let nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    // Select work program
    const selectWorkProgramButton = screen.getByTestId('select-work-program-button');
    await user.click(selectWorkProgramButton);

    // Navigate to tests step
    nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('Execute tests and document results')).toBeInTheDocument();
      expect(screen.getByText('Step 3 of 4 • 75% Complete')).toBeInTheDocument();
      expect(screen.getByTestId('audit-tests-table')).toBeInTheDocument();
    });
  });

  it('navigates to observations step and shows finish button', async () => {
    render(<AuditFlowPage />);

    // Navigate through all steps
    const selectAuditButton = screen.getByTestId('select-audit-button');
    await user.click(selectAuditButton);

    let nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    const selectWorkProgramButton = screen.getByTestId('select-work-program-button');
    await user.click(selectWorkProgramButton);

    nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('Record observations and findings')).toBeInTheDocument();
      expect(screen.getByText('Step 4 of 4 • 100% Complete')).toBeInTheDocument();
      expect(screen.getByTestId('observations-table')).toBeInTheDocument();
      expect(screen.getByText('Finish')).toBeInTheDocument();
      expect(screen.getByText('Finish').closest('button')).toBeDisabled();
    });
  });

  it('allows going back to previous steps', async () => {
    render(<AuditFlowPage />);

    // Navigate to step 2
    const selectAuditButton = screen.getByTestId('select-audit-button');
    await user.click(selectAuditButton);

    const nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    // Go back to step 1
    const previousButton = screen.getByText('Previous Step');
    await user.click(previousButton);

    await waitFor(() => {
      expect(screen.getByText('Select and configure audit plans')).toBeInTheDocument();
      expect(screen.getByText('Step 1 of 4 • 25% Complete')).toBeInTheDocument();
    });
  });

  it('shows warning when trying to skip steps without required selections', async () => {
    const { message } = await import('antd');
    render(<AuditFlowPage />);

    // Try to click on step 2 without selecting audit
    const workProgramsStep = screen.getByText('Work Programs');
    await user.click(workProgramsStep);

    await waitFor(() => {
      expect(message.warning).toHaveBeenCalledWith('Please select an audit before going to the next step');
    });
  });

  it('shows progress bar in the component', async () => {
    render(<AuditFlowPage />);

    // Verify the progress bar is present in the UI
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('opens audit create drawer when create button is clicked', async () => {
    render(<AuditFlowPage />);

    const createButton = screen.getByTestId('create-audit-button');
    await user.click(createButton);

    expect(screen.getByTestId('audit-create-drawer')).toBeInTheDocument();
  });

  it('displays step descriptions correctly for each step', () => {
    render(<AuditFlowPage />);

    // Test initial step description
    expect(screen.getByText('Select and configure audit plans')).toBeInTheDocument();
  });

  it('disables previous button on first step', () => {
    render(<AuditFlowPage />);

    const previousButton = screen.getByText('Previous Step').closest('button');
    expect(previousButton).toBeDisabled();
  });

  it('shows correct progress percentage for each step', async () => {
    render(<AuditFlowPage />);

    // Step 1: 25%
    expect(screen.getByText('Step 1 of 4 • 25% Complete')).toBeInTheDocument();

    // Navigate to step 2
    const selectAuditButton = screen.getByTestId('select-audit-button');
    await user.click(selectAuditButton);

    const nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('Step 2 of 4 • 50% Complete')).toBeInTheDocument();
    });
  });

  it('renders correct components for each step', async () => {
    render(<AuditFlowPage />);

    // Step 1: Audit Table
    expect(screen.getByTestId('audit-table')).toBeInTheDocument();

    // Navigate to step 2
    const selectAuditButton = screen.getByTestId('select-audit-button');
    await user.click(selectAuditButton);

    let nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByTestId('audit-work-programs-table')).toBeInTheDocument();
      expect(screen.getByTestId('work-program-create-drawer')).toBeInTheDocument();
    });

    // Navigate to step 3
    const selectWorkProgramButton = screen.getByTestId('select-work-program-button');
    await user.click(selectWorkProgramButton);

    nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByTestId('audit-tests-table')).toBeInTheDocument();
      expect(screen.getByTestId('work-program-general-info')).toBeInTheDocument();
    });

    // Navigate to step 4
    nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByTestId('observations-table')).toBeInTheDocument();
    });
  });
});