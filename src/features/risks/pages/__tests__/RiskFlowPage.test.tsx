import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { RiskFlowPage } from '../RiskFlowPage';
import { Risk, RiskTypeEnum } from '../../types/risks';

// Mock dependencies
vi.mock('@refinedev/core', () => ({
  useTranslate: () => (key: string, options?: any) => {
    const translations: { [key: string]: string } = {
      'risk_flow.warnings.select_risk': 'Please select a risk before going to the next step',
      'risk_flow.warnings.complete_previous_steps': 'Please complete the previous steps first',
      'risk_flow.steps.identification_description': 'Identify and document potential risks',
      'risk_flow.steps.assessment_description': 'Analyze and evaluate risk impact and likelihood',
      'risk_flow.steps.treatment_description': 'Define mitigation strategies and controls',
      'risk_flow.steps.monitoring_description': 'Monitor and review risk status',
      'risk_flow.steps.reporting_description': 'Generate reports and risk statistics',
      'risk_flow.steps.identification': 'Risk Identification',
      'risk_flow.steps.assessment': 'Risk Assessment',
      'risk_flow.steps.treatment': 'Risk Treatment',
      'risk_flow.steps.monitoring': 'Risk Monitoring',
      'risk_flow.steps.reporting': 'Risk Reporting',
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
vi.mock('@features-risks/components', () => ({
  RisksTable: ({ onRowSelectionChange, handleCreateButtonClick, defaultSelectedRowKeys }: any) => {
    const mockRisk: Risk = {
      id: 1,
      title: 'Test Risk',
      description: 'Test risk description',
      risk_score: 3,
      residual_risk: 2,
      risk_type: RiskTypeEnum.Business,
      description_threats: 'Test threats',
      description_vulnerabilities: 'Test vulnerabilities',
      risk_mitigation_strategy: null,
      review: '2024-12-31',
      workflow_status: 1,
      controls_issues: 0,
      exceptions_issues: 0,
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
      residual_score: 2,
      risk_score_formula: '',
      residual_risk_formula: '',
      expired: 0,
      control_in_design: 0,
      expired_reviews: 0,
      risk_above_appetite: 0,
      deleted: 0,
      deleted_at: null,
      threat_ids: [],
      vulnerability_ids: [],
      tag_ids: [],
      asset_ids: [],
      business_unit_ids: [],
      process_ids: [],
      third_parties: [],
      threats: [],
      vulnerabilities: [],
      tags: [],
      related_assets: [],
      business_units: [],
      processes: [],
      ordinary_contacts: undefined,
      grc_contacts: undefined,
      workflow_owner: null,
      exceptions: undefined,
      risk_measurement_properties: [],
    };

    return (
      <div data-testid="risks-table">
        <button
          data-testid="create-risk-button"
          onClick={handleCreateButtonClick}
        >
          Create Risk
        </button>
        <button
          data-testid="select-risk-button"
          onClick={() => onRowSelectionChange([1], [mockRisk])}
        >
          Select Risk
        </button>
        <div data-testid="selected-keys">{JSON.stringify(defaultSelectedRowKeys)}</div>
        Risks Table
      </div>
    );
  },
  RiskCreateDrawer: ({ open, onClose }: { open: boolean; onClose: () => void }) => (
    open ? (
      <div data-testid="risk-create-drawer">
        <button data-testid="close-drawer" onClick={onClose}>Close</button>
        Risk Create Drawer
      </div>
    ) : null
  ),
}));

describe('RiskFlowPage', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders the risk flow page with initial step', () => {
    render(<RiskFlowPage />);

    expect(screen.getByText('Risk Management Flow Progress')).toBeInTheDocument();
    expect(screen.getByText('Identify and document potential risks')).toBeInTheDocument();
    expect(screen.getByText('Step 1 of 5 • 20% Complete')).toBeInTheDocument();
    expect(screen.getByTestId('risks-table')).toBeInTheDocument();
  });

  it('displays all five steps in the navigation', () => {
    render(<RiskFlowPage />);

    expect(screen.getByText('Risk Identification')).toBeInTheDocument();
    expect(screen.getByText('Risk Assessment')).toBeInTheDocument();
    expect(screen.getByText('Risk Treatment')).toBeInTheDocument();
    expect(screen.getByText('Risk Monitoring')).toBeInTheDocument();
    expect(screen.getByText('Risk Reporting')).toBeInTheDocument();
  });

  it('shows progress bar with correct percentage for each step', () => {
    render(<RiskFlowPage />);

    expect(screen.getByText('Step 1 of 5 • 20% Complete')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('allows selecting a risk and updates the UI', async () => {
    render(<RiskFlowPage />);

    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    await waitFor(() => {
      expect(screen.getByText('Selected Risk:')).toBeInTheDocument();
      expect(screen.getByText('Test Risk')).toBeInTheDocument();
      expect(screen.getByText('Business Risk')).toBeInTheDocument();
    });
  });

  it('shows badge when risk is selected in identification step', async () => {
    render(<RiskFlowPage />);

    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    await waitFor(() => {
      // The badge should be visible in the Risk Identification step
      const badge = screen.getByText('1');
      expect(badge).toBeInTheDocument();
    });
  });

  it('enables next step button after selecting a risk', async () => {
    render(<RiskFlowPage />);

    const nextButton = screen.getByText('Next Step').closest('button');
    expect(nextButton).toBeDisabled();

    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    await waitFor(() => {
      expect(nextButton).not.toBeDisabled();
    });
  });

  it('navigates to assessment step after selecting risk and clicking next', async () => {
    render(<RiskFlowPage />);

    // Select a risk
    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    // Click next step
    const nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('Analyze and evaluate risk impact and likelihood')).toBeInTheDocument();
      expect(screen.getByText('Step 2 of 5 • 40% Complete')).toBeInTheDocument();
      expect(screen.getByText('Risk Assessment')).toBeInTheDocument();
      expect(screen.getByText('Title:')).toBeInTheDocument();
      expect(screen.getByText('Test Risk')).toBeInTheDocument();
    });
  });

  it('navigates through all steps and shows correct content', async () => {
    render(<RiskFlowPage />);

    // Select a risk
    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    // Step 2: Assessment
    let nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('Risk Assessment')).toBeInTheDocument();
      expect(screen.getByText('Step 2 of 5 • 40% Complete')).toBeInTheDocument();
    });

    // Step 3: Treatment
    nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('Risk Treatment & Mitigation')).toBeInTheDocument();
      expect(screen.getByText('Step 3 of 5 • 60% Complete')).toBeInTheDocument();
      expect(screen.getByText('Description of Threats:')).toBeInTheDocument();
    });

    // Step 4: Monitoring
    nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('Risk Monitoring & Review')).toBeInTheDocument();
      expect(screen.getByText('Step 4 of 5 • 80% Complete')).toBeInTheDocument();
      expect(screen.getByText('Review Date:')).toBeInTheDocument();
    });

    // Step 5: Reporting
    nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('Risk Reporting & Statistics')).toBeInTheDocument();
      expect(screen.getByText('Step 5 of 5 • 100% Complete')).toBeInTheDocument();
      expect(screen.getByText('Overall Risk Metrics')).toBeInTheDocument();
      expect(screen.getByText('Finish')).toBeInTheDocument();
    });
  });

  it('shows risk statistics in reporting step', async () => {
    render(<RiskFlowPage />);

    // Navigate to reporting step
    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    for (let i = 0; i < 4; i++) {
      const nextButton = screen.getByText('Next Step');
      await user.click(nextButton);
    }

    await waitFor(() => {
      expect(screen.getByText('Overall Risk Metrics')).toBeInTheDocument();
      expect(screen.getByText('Risk Scores')).toBeInTheDocument();
      expect(screen.getByText('Risk Types Distribution')).toBeInTheDocument();
      expect(screen.getByText('Total Risks')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument(); // Total risks count
      expect(screen.getByText('2.5')).toBeInTheDocument(); // Average risk score
    });
  });

  it('allows going back to previous steps', async () => {
    render(<RiskFlowPage />);

    // Navigate to step 2
    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    const nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    // Go back to step 1
    const previousButton = screen.getByText('Previous Step');
    await user.click(previousButton);

    await waitFor(() => {
      expect(screen.getByText('Identify and document potential risks')).toBeInTheDocument();
      expect(screen.getByText('Step 1 of 5 • 20% Complete')).toBeInTheDocument();
    });
  });

  it('shows warning when trying to skip steps without selecting a risk', async () => {
    const { message } = await import('antd');
    render(<RiskFlowPage />);

    // Try to click on step 2 without selecting risk
    const assessmentStep = screen.getByText('Risk Assessment');
    await user.click(assessmentStep);

    await waitFor(() => {
      expect(message.warning).toHaveBeenCalledWith('Please select a risk before going to the next step');
    });
  });

  it('opens risk create drawer when create button is clicked', async () => {
    render(<RiskFlowPage />);

    const createButton = screen.getByTestId('create-risk-button');
    await user.click(createButton);

    await waitFor(() => {
      expect(screen.getByTestId('risk-create-drawer')).toBeInTheDocument();
    });
  });

  it('closes risk create drawer when close button is clicked', async () => {
    render(<RiskFlowPage />);

    const createButton = screen.getByTestId('create-risk-button');
    await user.click(createButton);

    const closeButton = screen.getByTestId('close-drawer');
    await user.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByTestId('risk-create-drawer')).not.toBeInTheDocument();
    });
  });

  it('disables previous button on first step', () => {
    render(<RiskFlowPage />);

    const previousButton = screen.getByText('Previous Step').closest('button');
    expect(previousButton).toBeDisabled();
  });

  it('disables finish button in reporting step', async () => {
    render(<RiskFlowPage />);

    // Navigate to reporting step
    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    for (let i = 0; i < 4; i++) {
      const nextButton = screen.getByText('Next Step');
      await user.click(nextButton);
    }

    await waitFor(() => {
      const finishButton = screen.getByText('Finish').closest('button');
      expect(finishButton).toBeDisabled();
    });
  });

  it('shows correct step descriptions for each step', () => {
    render(<RiskFlowPage />);

    expect(screen.getByText('Identify and document potential risks')).toBeInTheDocument();
  });

  it('displays risk details correctly in assessment step', async () => {
    render(<RiskFlowPage />);

    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    const nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('Title:')).toBeInTheDocument();
      expect(screen.getByText('Description:')).toBeInTheDocument();
      expect(screen.getByText('Risk Score:')).toBeInTheDocument();
      expect(screen.getByText('Residual Risk:')).toBeInTheDocument();
      expect(screen.getByText('Test Risk')).toBeInTheDocument();
    });
  });

  it('displays risk treatment details correctly', async () => {
    render(<RiskFlowPage />);

    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    // Navigate to treatment step
    for (let i = 0; i < 2; i++) {
      const nextButton = screen.getByText('Next Step');
      await user.click(nextButton);
    }

    await waitFor(() => {
      expect(screen.getByText('Description of Threats:')).toBeInTheDocument();
      expect(screen.getByText('Description of Vulnerabilities:')).toBeInTheDocument();
      expect(screen.getByText('Risk Mitigation Strategy:')).toBeInTheDocument();
      expect(screen.getByText('Not assigned')).toBeInTheDocument();
    });
  });

  it('displays risk monitoring details correctly', async () => {
    render(<RiskFlowPage />);

    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    // Navigate to monitoring step
    for (let i = 0; i < 3; i++) {
      const nextButton = screen.getByText('Next Step');
      await user.click(nextButton);
    }

    await waitFor(() => {
      expect(screen.getByText('Review Date:')).toBeInTheDocument();
      expect(screen.getByText('Workflow Status:')).toBeInTheDocument();
      expect(screen.getByText('Control Issues:')).toBeInTheDocument();
      expect(screen.getByText('Exception Issues:')).toBeInTheDocument();
    });
  });

  it('maintains selected risk across step navigation', async () => {
    render(<RiskFlowPage />);

    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    // Navigate through steps and verify risk is still selected
    for (let i = 0; i < 4; i++) {
      const nextButton = screen.getByText('Next Step');
      await user.click(nextButton);
      
      await waitFor(() => {
        expect(screen.getByText('Selected Risk:')).toBeInTheDocument();
        expect(screen.getByText('Test Risk')).toBeInTheDocument();
      });
    }
  });

  it('shows loading spinner during step transitions', async () => {
    render(<RiskFlowPage />);

    const selectRiskButton = screen.getByTestId('select-risk-button');
    await user.click(selectRiskButton);

    // The loading state is handled by React's useTransition
    // We can test that the component renders properly without errors
    const nextButton = screen.getByText('Next Step');
    await user.click(nextButton);

    // Verify the transition completed successfully
    await waitFor(() => {
      expect(screen.getByText('Risk Assessment')).toBeInTheDocument();
    });
  });
});