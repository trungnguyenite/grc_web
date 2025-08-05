import { renderHook, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { useRiskFlow } from '../hooks/useRiskFlow';
import { RiskFlowStep } from '../types';
import { Risk, RiskTypeEnum } from '@features-risks/types';

vi.mock('@refinedev/core', () => ({
  useTranslate: () => (key: string) => {
    const translations: { [key: string]: string } = {
      'risk_flow.warnings.select_risk': 'Please select a risk before going to the next step',
      'risk_flow.warnings.complete_previous_steps': 'Please complete the previous steps first',
      'risk_flow.steps.identification_description': 'Identify and document potential risks',
      'risk_flow.steps.assessment_description': 'Analyze and evaluate risk impact and likelihood',
      'risk_flow.steps.treatment_description': 'Define mitigation strategies and controls',
      'risk_flow.steps.monitoring_description': 'Monitor and review risk status',
      'risk_flow.steps.reporting_description': 'Generate reports and risk statistics',
    };
    return translations[key] || key;
  },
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

describe('useRiskFlow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes with correct default values', () => {
    const { result } = renderHook(() => useRiskFlow());

    expect(result.current.current).toBe(RiskFlowStep.RISK_IDENTIFICATION);
    expect(result.current.selectedRisk).toBeNull();
    expect(result.current.isSetCurrentPending).toBe(false);
    expect(result.current.createDrawerOpen).toBe(false);
    expect(result.current.progressPercentage).toBe(20);
  });

  it('calculates progress percentage correctly', () => {
    const { result } = renderHook(() => useRiskFlow());

    // Initial step: 20%
    expect(result.current.progressPercentage).toBe(20);

    // Navigate to step 2
    act(() => {
      result.current.setSelectedRisk(mockRisk);
    });

    act(() => {
      result.current.handleChangeStep(RiskFlowStep.RISK_ASSESSMENT);
    });

    expect(result.current.progressPercentage).toBe(40);
  });

  it('returns correct step descriptions', () => {
    const { result } = renderHook(() => useRiskFlow());

    expect(result.current.getStepDescription(RiskFlowStep.RISK_IDENTIFICATION))
      .toBe('Identify and document potential risks');
    expect(result.current.getStepDescription(RiskFlowStep.RISK_ASSESSMENT))
      .toBe('Analyze and evaluate risk impact and likelihood');
    expect(result.current.getStepDescription(RiskFlowStep.RISK_TREATMENT))
      .toBe('Define mitigation strategies and controls');
    expect(result.current.getStepDescription(RiskFlowStep.RISK_MONITORING))
      .toBe('Monitor and review risk status');
    expect(result.current.getStepDescription(RiskFlowStep.RISK_REPORTING))
      .toBe('Generate reports and risk statistics');
  });

  it('allows setting selected risk', () => {
    const { result } = renderHook(() => useRiskFlow());

    act(() => {
      result.current.setSelectedRisk(mockRisk);
    });

    expect(result.current.selectedRisk).toEqual(mockRisk);
  });

  it('canGoNext returns false when no risk selected on identification step', () => {
    const { result } = renderHook(() => useRiskFlow());

    expect(result.current.canGoNext()).toBe(false);
  });

  it('canGoNext returns true when risk is selected on identification step', () => {
    const { result } = renderHook(() => useRiskFlow());

    act(() => {
      result.current.setSelectedRisk(mockRisk);
    });

    expect(result.current.canGoNext()).toBe(true);
  });

  it('handles step navigation correctly', () => {
    const { result } = renderHook(() => useRiskFlow());

    // Select a risk first
    act(() => {
      result.current.setSelectedRisk(mockRisk);
    });

    // Navigate to next step
    act(() => {
      result.current.handleNextStep();
    });

    expect(result.current.current).toBe(RiskFlowStep.RISK_ASSESSMENT);

    // Navigate back
    act(() => {
      result.current.handlePreviousStep();
    });

    expect(result.current.current).toBe(RiskFlowStep.RISK_IDENTIFICATION);
  });

  it('shows warning when trying to navigate without selecting risk', async () => {
    const { message } = await import('antd');
    const { result } = renderHook(() => useRiskFlow());

    act(() => {
      result.current.handleChangeStep(RiskFlowStep.RISK_ASSESSMENT);
    });

    expect(message.warning).toHaveBeenCalledWith('Please select a risk before going to the next step');
    expect(result.current.current).toBe(RiskFlowStep.RISK_IDENTIFICATION);
  });

  it('handles create drawer state', () => {
    const { result } = renderHook(() => useRiskFlow());

    expect(result.current.createDrawerOpen).toBe(false);

    act(() => {
      result.current.setCreateDrawerOpen(true);
    });

    expect(result.current.createDrawerOpen).toBe(true);

    act(() => {
      result.current.setCreateDrawerOpen(false);
    });

    expect(result.current.createDrawerOpen).toBe(false);
  });
});