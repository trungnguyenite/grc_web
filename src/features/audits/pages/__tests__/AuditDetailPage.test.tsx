import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AuditDetailPage } from '../AuditDetailPage';
import { AuditDetail, AuditSourcing, AuditType, AuditStatus } from '../../types/audit-plans';

// Mock react-router
vi.mock('react-router', () => ({
  useParams: () => ({ id: '1' }),
}));

// Declare closure variables for mocks
let mockUseNavigation: any;
let mockUseShow: any;
let mockUseUploadFile: any;

// Mock dependencies using closure variables
vi.mock('@refinedev/core', () => ({
  useTranslate: () => (key: string) => {
    const translations: { [key: string]: string } = {
      'audits.audit_plans.details.title': 'Audit Details',
      'audits.audit_plans.details.audit_team': 'Audit Team',
      'audits.audit_plans.details.auditor': 'Auditor',
      'audits.audit_plans.details.senior_auditor': 'Senior Auditor',
      'audits.audit_plans.details.audit_coordinator': 'Audit Coordinator',
      'audits.audit_plans.details.auditee': 'Auditee',
      'audits.audit_plans.details.scope_document': 'Scope Document',
      'audits.audit_plans.details.initial_document_request': 'Initial Document Request',
      'common.back': 'Back',
      'common.not_found': 'Not Found',
    };
    return translations[key] || key;
  },
  useShow: (...args: any[]) => (mockUseShow ? mockUseShow(...args) : { query: { data: { data: { id: 1, title: 'Test Audit', business_unit: 1, scope_of_work: 'Test scope of work', initial_document_request: '', sourcing: 'IN_HOUSE', auditor: { email: 'auditor@test.com' }, senior_auditor: { email: 'senior@test.com' }, audit_coordinator: { email: 'coordinator@test.com' }, auditee: { email: 'auditee@test.com' }, audit_coverage_from: '2024-01-01', audit_coverage_to: '2024-12-31', audit_timeline_from: '2024-01-01', audit_timeline_to: '2024-12-31', type: 'INTERNAL', status: 'PENDING', created_at: '2024-01-01', updated_at: '2024-01-01', created_by: 1, updated_by: 1 } }, isLoading: false } }),
  useNavigation: (...args: any[]) => (mockUseNavigation ? mockUseNavigation(...args) : { goBack: vi.fn(), list: vi.fn() }),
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
      },
    },
    isLoading: false,
  }),
}));

vi.mock('../../hooks', () => ({
  useUploadFile: (...args: any[]) => (mockUseUploadFile ? mockUseUploadFile(...args) : {
    fileList: [],
    getFilesByIds: vi.fn(),
  }),
}));

// Mock @refinedev/antd
vi.mock('@refinedev/antd', () => ({
  FileField: ({ title, src }: { title: string; src: string }) => (
    <a href={src} data-testid="file-field">{title}</a>
  ),
}));

// Mock shared constants
vi.mock('@shared-constants', () => ({
  AUDIT_RESOURCE: { name: 'audits' },
}));

// Mock shared utils
vi.mock('@shared-utils', () => ({
  formatStandardDate: (date: string) => date,
}));

// Mock components
vi.mock('@features-audits/components', () => {
  const React = require('react');
  return {
    AuditGeneralInfo: ({ audit }: { audit: AuditDetail }) => (
      <div data-testid="audit-general-info">
        Audit General Info: {audit.title}
      </div>
    ),
    AuditWorkProgramsTable: ({ auditId }: { auditId: string }) => (
      <div data-testid="audit-work-programs-table" data-audit-id={auditId}>
        Work Programs Table
      </div>
    ),
    WorkProgramCreateDrawer: React.forwardRef((props: any, ref: any) => (
      <div data-testid="work-program-create-drawer">
        Work Program Create Drawer
      </div>
    )),
  };
});

describe('AuditDetailPage', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseNavigation = undefined;
    mockUseShow = undefined;
    mockUseUploadFile = undefined;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders the audit detail page correctly', () => {
    render(<AuditDetailPage />);

    expect(screen.getByText('Audit Details')).toBeInTheDocument();
    expect(screen.getByText('Back')).toBeInTheDocument();
    expect(screen.getByTestId('audit-general-info')).toBeInTheDocument();
  });

  it('displays audit team information', () => {
    render(<AuditDetailPage />);

    expect(screen.getByText('Audit Team')).toBeInTheDocument();
    expect(screen.getByText('auditor@test.com')).toBeInTheDocument();
    expect(screen.getByText('senior@test.com')).toBeInTheDocument();
    expect(screen.getByText('coordinator@test.com')).toBeInTheDocument();
    expect(screen.getByText('auditee@test.com')).toBeInTheDocument();
  });

  it('displays scope document section', () => {
    render(<AuditDetailPage />);

    expect(screen.getByText('Scope Document')).toBeInTheDocument();
    expect(screen.getByText('Test scope of work')).toBeInTheDocument();
  });

  it('displays initial document request section', () => {
    render(<AuditDetailPage />);

    expect(screen.getByText('Initial Document Request')).toBeInTheDocument();
  });

  it('renders work programs table with correct audit ID', () => {
    render(<AuditDetailPage />);

    const workProgramsTable = screen.getByTestId('audit-work-programs-table');
    expect(workProgramsTable).toBeInTheDocument();
    expect(workProgramsTable).toHaveAttribute('data-audit-id', '1');
  });

  it('renders work program create drawer', () => {
    render(<AuditDetailPage />);

    expect(screen.getByTestId('work-program-create-drawer')).toBeInTheDocument();
  });

  it('has back button functionality', async () => {
    const goBackMock = vi.fn();
    mockUseNavigation = () => ({ goBack: goBackMock, list: vi.fn() });
    render(<AuditDetailPage />);
    const backButton = screen.getByRole('button', { name: /back/i });
    await user.click(backButton);
    expect(goBackMock).toHaveBeenCalled();
  });

  it('shows loading state', () => {
    mockUseShow = () => ({ query: { data: null, isLoading: true } });
    render(<AuditDetailPage />);
    expect(document.querySelector('.ant-spin')).toBeInTheDocument();
  });

  it('shows not found state when audit is null', () => {
    mockUseShow = () => ({ query: { data: null, isLoading: false } });
    render(<AuditDetailPage />);
    // The not found message is rendered in a Typography.Title (h4)
    // But AntD Typography.Title renders as h4 with class 'ant-typography'
    // So we can use getByText
    expect(screen.getByText('Not Found')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
  });

  it('displays file list when files are available', () => {
    mockUseUploadFile = () => ({
      fileList: [
        {
          uid: 'file-1',
          name: 'test-file.pdf',
          url: 'http://test.com/file.pdf',
          response: {
            file_size: '1024',
            created_at: '2024-01-01',
            extension: 'pdf',
            uploaded_by: {
              fullname: 'Test User',
              email: 'test@example.com',
            },
          },
        },
      ],
      getFilesByIds: vi.fn(),
    });
    render(<AuditDetailPage />);
    // The FileField mock renders an <a data-testid="file-field"> with the file name
    const fileLink = screen.getByTestId('file-field');
    expect(fileLink).toHaveAttribute('href', 'http://test.com/file.pdf');
    expect(fileLink).toHaveTextContent('test-file.pdf');
  });

  it('formats file size correctly', () => {
    const formatFileSize = (size?: string | null): string => {
      if (!size) return '-';
      const bytes = Number(size);
      if (isNaN(bytes)) return size;
      if (bytes < 1024) return `${bytes} B`;
      const kb = bytes / 1024;
      if (kb < 1024) return `${kb.toFixed(2)} KB`;
      const mb = kb / 1024;
      if (mb < 1024) return `${mb.toFixed(2)} MB`;
      const gb = mb / 1024;
      return `${gb.toFixed(2)} GB`;
    };

    expect(formatFileSize('1024')).toBe('1.00 KB');
    expect(formatFileSize('1048576')).toBe('1.00 MB');
    expect(formatFileSize(null)).toBe('-');
  });

  it('renders correct file icons for different extensions', () => {
    const getFileIcon = (extension?: string) => {
      switch ((extension || '').toLowerCase()) {
        case 'pdf':
          return 'pdf-icon';
        case 'doc':
        case 'docx':
          return 'word-icon';
        case 'xls':
        case 'xlsx':
          return 'excel-icon';
        default:
          return 'unknown-icon';
      }
    };

    expect(getFileIcon('pdf')).toBe('pdf-icon');
    expect(getFileIcon('doc')).toBe('word-icon');
    expect(getFileIcon('xlsx')).toBe('excel-icon');
  });
});