import { render, screen } from '@testing-library/react';
import { vi, describe, it, expect } from 'vitest';
import { RiskFlowHeader } from '../RiskFlowHeader';
import { RiskFlowStep, RiskFlowContextType } from '../types';
import { Risk, RiskTypeEnum } from '@features-risks/types';

vi.mock('@refinedev/core', () => ({
  useTranslate: () => (key: string, options?: any) => {
    const translations: { [key: string]: string } = {
      'risk_flow.title': 'Risk Management Flow Progress',
      'risk_flow.progress_text': 'Step {{current}} of {{total}} • {{percentage}}% Complete',
      'risk_flow.selected_risk': 'Selected Risk:',
      'risk_flow.risk_type': 'Risk Type:',
      'risk_flow.steps.identification': 'Risk Identification',
      'risk_flow.steps.assessment': 'Risk Assessment',
      'risk_flow.steps.treatment': 'Risk Treatment',
      'risk_flow.steps.monitoring': 'Risk Monitoring',
      'risk_flow.steps.reporting': 'Risk Reporting',
      'risk_flow.steps.identification_description': 'Identify and document potential risks',
      'risks.options.risk_type.business': 'Business Risk',
    };
    
    if (key === 'risk_flow.progress_text' && options) {
      return `Step ${options.current} of ${options.total} • ${options.percentage}% Complete`;
    }
    
    return translations[key] || key;
  },
}));

const mockRisk: Risk = {
  id: 1,
  title: 'Test Risk',
  description: 'Test risk description',
  risk_score: 3,
  residual_risk: 2,
  risk_type: RiskTypeEnum.Business,
  description_threats: 'Test threats',
  description_vulnerabilities: 'Test vulnerabilities',
  risk_score_formula: 'test_formula',
  residual_risk_formula: 'test_residual_formula',
  residual_score: 2,
  review: '2024-12-31',
  workflow_status: 1,
  controls_issues: 0,
  exceptions_issues: 0,
  expired: 0,
  control_in_design: 0,
  expired_reviews: 0,
  risk_above_appetite: 0,
  deleted: 0,
  deleted_at: null,
  created_at: '2024-01-01',
  updated_at: '2024-01-01',
  third_parties: [],
  threats: [],
  vulnerabilities: [],
  tags: [],
  related_assets: [],
  business_units: [],
  processes: [],
};

const createMockContext = (overrides?: Partial<RiskFlowContextType>): RiskFlowContextType => ({
  current: RiskFlowStep.RISK_IDENTIFICATION,
  selectedRisk: null,
  isSetCurrentPending: false,
  createDrawerOpen: false,
  progressPercentage: 20,
  handleChangeStep: vi.fn(),
  handlePreviousStep: vi.fn(),
  handleNextStep: vi.fn(),
  canGoNext: vi.fn(() => false),
  setSelectedRisk: vi.fn(),
  setCreateDrawerOpen: vi.fn(),
  getStepDescription: vi.fn(() => 'Identify and document potential risks'),
  ...overrides,
});

describe('RiskFlowHeader', () => {
  it('renders the header with title and progress', () => {
    const context = createMockContext();
    render(<RiskFlowHeader context={context} />);

    expect(screen.getByText('Risk Management Flow Progress')).toBeInTheDocument();
    expect(screen.getByText('Identify and document potential risks')).toBeInTheDocument();
    expect(screen.getByText('Step 1 of 5 • 20% Complete')).toBeInTheDocument();
  });

  it('displays all navigation steps', () => {
    const context = createMockContext();
    render(<RiskFlowHeader context={context} />);

    expect(screen.getByText('Risk Identification')).toBeInTheDocument();
    expect(screen.getByText('Risk Assessment')).toBeInTheDocument();
    expect(screen.getByText('Risk Treatment')).toBeInTheDocument();
    expect(screen.getByText('Risk Monitoring')).toBeInTheDocument();
    expect(screen.getByText('Risk Reporting')).toBeInTheDocument();
  });

  it('shows selected risk summary when risk is selected', () => {
    const context = createMockContext({
      selectedRisk: mockRisk,
    });
    render(<RiskFlowHeader context={context} />);

    expect(screen.getByText('Selected Risk:')).toBeInTheDocument();
    expect(screen.getByText('Test Risk')).toBeInTheDocument();
    expect(screen.getByText('Risk Type:')).toBeInTheDocument();
    expect(screen.getByText('Business Risk')).toBeInTheDocument();
  });

  it('shows badge when risk is selected', () => {
    const context = createMockContext({
      selectedRisk: mockRisk,
    });
    render(<RiskFlowHeader context={context} />);

    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('updates progress percentage correctly', () => {
    const context = createMockContext({
      current: RiskFlowStep.RISK_ASSESSMENT,
      progressPercentage: 40,
    });
    render(<RiskFlowHeader context={context} />);

    expect(screen.getByText('Step 2 of 5 • 40% Complete')).toBeInTheDocument();
  });
});