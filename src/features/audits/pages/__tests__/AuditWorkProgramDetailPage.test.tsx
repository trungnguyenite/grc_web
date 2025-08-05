import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AuditWorkProgramDetailPage } from '../AuditWorkProgramDetailPage';
import type { AuditWorkProgramDetail } from '../../types/work-programs';
import { WorkProgramStatus } from '../../types/work-programs';
import type { AuditCriticality } from '../../../configuration/types/audit-criticalities';
import type { AuditMeasurementClass } from '../../../configuration/types/audit-measurement-classes';

// Mock react-router
vi.mock('react-router', () => ({
  useParams: () => ({ id: '1', auditId: '1' }),
}));

// Mock dependencies
vi.mock('@refinedev/core', () => ({
  useTranslate: () => (key: string) => {
    const translations: { [key: string]: string } = {
      'audits.work_programs.detail.title': 'Work Program Details',
      'audits.work_programs.detail.test_of_control': 'Test of Control',
      'audits.work_programs.detail.measurements': 'Measurements',
      'audits.work_programs.detail.criticalities': 'Criticalities',
      'audit_criticalities.table.name': 'Name',
      'audit_criticalities.table.value': 'Value',
      'common.back': 'Back',
      'common.edit': 'Edit',
      'common.not_found': 'Not Found',
    };
    return translations[key] || key;
  },
  useShow: () => ({
    query: {
      data: {
        data: {
          id: 1,
          internal_audit: 1,
          process_status: WorkProgramStatus.NOT_INITIATED,
          control_description: 'Test control description',
          control_objective: 'Test control objective',
          risk_description: 'Test risk description',
          process_percent: '50',
          test_of_control: 'Test of control description',
          audit_measurement_properties: [{ id: 1 }],
          tests: [],
          created_at: '2024-01-01',
          updated_at: '2024-01-01',
          created_by: 1,
          updated_by: 1,
        } as AuditWorkProgramDetail,
      },
      isLoading: false,
    },
  }),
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

// Mock shared constants
vi.mock('@shared-constants', () => ({
  AUDIT_RESOURCE: { name: 'audits' },
  AUDIT_SUB_RESOURCE_NAME: { workPrograms: 'work-programs' },
  AUDIT_CRITICALITIES_RESOURCE: { name: 'audit-criticalities' },
  AUDIT_MEASUREMENT_CLASSES_RESOURCE: { name: 'audit-measurement-classes' },
}));

// Mock components
vi.mock('../../components', () => {
  const React = require('react');
  return {
    AuditGeneralInfo: ({ audit }: { audit: AuditWorkProgramDetail }) => (
      <div data-testid="audit-general-info">
        Audit General Info: {audit.control_description}
      </div>
    ),
    AuditWorkProgramsTable: ({ auditId }: { auditId: string }) => (
      <div data-testid="audit-work-programs-table" data-audit-id={auditId}>
        Work Programs Table
      </div>
    ),
    WorkProgramEditDrawer: React.forwardRef((props: any, ref: any) => (
      <div data-testid="work-program-edit-drawer">
        Work Program Edit Drawer
      </div>
    )),
  };
});

describe('AuditWorkProgramDetailPage', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders the work program detail page correctly', () => {
    render(<AuditWorkProgramDetailPage />);

    expect(screen.getByText('Work Program Details')).toBeInTheDocument();
    expect(screen.getByText('Back')).toBeInTheDocument();
    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByTestId('work-program-general-info')).toBeInTheDocument();
  });

  it('displays work program general information', () => {
    render(<AuditWorkProgramDetailPage />);

    expect(screen.getByText('Work Program: Test control objective')).toBeInTheDocument();
  });

  it('displays test of control section', () => {
    render(<AuditWorkProgramDetailPage />);

    expect(screen.getByText('Test of Control')).toBeInTheDocument();
    expect(screen.getByText('Test of control description')).toBeInTheDocument();
  });

  it('displays measurements section with selected properties', () => {
    render(<AuditWorkProgramDetailPage />);

    expect(screen.getByText('Measurements')).toBeInTheDocument();
    expect(screen.getByText('Test Class')).toBeInTheDocument();
    expect(screen.getByText('Test Property')).toBeInTheDocument();
  });

  it('displays criticalities table', () => {
    render(<AuditWorkProgramDetailPage />);

    expect(screen.getByText('Criticalities')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Value')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
  });

  it('renders audit tests table with correct IDs', () => {
    render(<AuditWorkProgramDetailPage />);

    const testsTable = screen.getByTestId('audit-tests-table');
    expect(testsTable).toBeInTheDocument();
    expect(testsTable).toHaveAttribute('data-audit-id', '1');
    expect(testsTable).toHaveAttribute('data-work-program-id', '1');
  });

  it('renders observations table with correct IDs', () => {
    render(<AuditWorkProgramDetailPage />);

    const observationsTable = screen.getByTestId('observations-table');
    expect(observationsTable).toBeInTheDocument();
    expect(observationsTable).toHaveAttribute('data-audit-id', '1');
    expect(observationsTable).toHaveAttribute('data-work-program-id', '1');
  });

  it('renders work program edit drawer', () => {
    render(<AuditWorkProgramDetailPage />);

    expect(screen.getByTestId('work-program-edit-drawer')).toBeInTheDocument();
  });

  it('handles back button click', async () => {
    const goBackMock = vi.fn();
    
    vi.mocked(require('@refinedev/core').useNavigation).mockReturnValue({
      goBack: goBackMock,
    });

    render(<AuditWorkProgramDetailPage />);

    const backButton = screen.getByRole('button', { name: /back/i });
    await user.click(backButton);

    expect(goBackMock).toHaveBeenCalled();
  });

  it('handles edit button click', async () => {
    const showMock = vi.fn();
    
    vi.mocked(require('@features-audits/components').WorkProgramEditDrawer).mockImplementation(
      require('react').forwardRef((props: any, ref: any) => {
        require('react').useImperativeHandle(ref, () => ({
          show: showMock,
        }));
        return <div data-testid="work-program-edit-drawer">Edit Drawer</div>;
      })
    );

    render(<AuditWorkProgramDetailPage />);

    const editButton = screen.getByRole('button', { name: /edit/i });
    await user.click(editButton);

    await waitFor(() => {
      expect(showMock).toHaveBeenCalledWith(1);
    });
  });

  it('shows loading state', () => {
    vi.mocked(require('@refinedev/core').useShow).mockReturnValue({
      query: {
        data: null,
        isLoading: true,
      },
    });

    render(<AuditWorkProgramDetailPage />);

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows not found state when work program is null', () => {
    vi.mocked(require('@refinedev/core').useShow).mockReturnValue({
      query: {
        data: null,
        isLoading: false,
      },
    });

    render(<AuditWorkProgramDetailPage />);

    expect(screen.getByText('Not Found')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
  });

  it('renders criticality column renderers for each criticality', () => {
    render(<AuditWorkProgramDetailPage />);

    expect(screen.getByText('High Renderer')).toBeInTheDocument();
    expect(screen.getByText('Medium Renderer')).toBeInTheDocument();
  });

  it('has correct page layout with header actions', () => {
    render(<AuditWorkProgramDetailPage />);

    // Check that both back and edit buttons are in the header
    const backButton = screen.getByRole('button', { name: /back/i });
    const editButton = screen.getByRole('button', { name: /edit/i });
    
    expect(backButton).toBeInTheDocument();
    expect(editButton).toBeInTheDocument();
    expect(editButton).toHaveClass('ant-btn-primary');
  });

  it('renders all card sections', () => {
    render(<AuditWorkProgramDetailPage />);

    // Check for all card titles
    expect(screen.getByText('Test of Control')).toBeInTheDocument();
    expect(screen.getByText('Measurements')).toBeInTheDocument();
    expect(screen.getByText('Criticalities')).toBeInTheDocument();
  });

  it('handles empty measurement properties', () => {
    vi.mocked(require('@refinedev/core').useShow).mockReturnValue({
      query: {
        data: {
          data: {
            id: 1,
            internal_audit: 1,
            process_status: WorkProgramStatus.NOT_INITIATED,
            control_description: 'Test control description',
            control_objective: 'Test control objective',
            risk_description: 'Test risk description',
            process_percent: '50',
            test_of_control: 'Test of control description',
            audit_measurement_properties: [],
            tests: [],
            created_at: '2024-01-01',
            updated_at: '2024-01-01',
            created_by: 1,
            updated_by: 1,
          } as AuditWorkProgramDetail,
        },
        isLoading: false,
      },
    });

    render(<AuditWorkProgramDetailPage />);

    expect(screen.getByText('Measurements')).toBeInTheDocument();
  });
});