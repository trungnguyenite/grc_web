import { render, screen } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { BulkUploadModal } from '../BulkUploadModal';

// Mock Refine hooks
const mockOpen = vi.fn();
const mockTranslate = vi.fn();

vi.mock('@refinedev/core', () => ({
  useTranslate: () => mockTranslate,
  useNotification: () => ({ open: mockOpen }),
}));

describe('BulkUploadModal', () => {
  const mockOnClose = vi.fn();
  const mockOnUpload = vi.fn();

  const defaultProps = {
    visible: true,
    onClose: mockOnClose,
    onUpload: mockOnUpload,
    title: 'Test Upload Modal',
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockTranslate.mockImplementation((key: string, fallback?: string) => {
      const translations: { [key: string]: string } = {
        'bulk_upload.upload_file': 'Upload File',
        'bulk_upload.drag_text': 'Click or drag file to this area to upload',
        'bulk_upload.drag_hint': 'Support for .csv files up to 5MB',
        'bulk_upload.upload_button': 'Upload File',
        'bulk_upload.info_title': 'Important Information',
        'common.cancel': 'Cancel',
      };
      return translations[key] || fallback || key;
    });
  });

  it('renders modal with basic content', () => {
    render(<BulkUploadModal {...defaultProps} />);

    expect(screen.getByText('Test Upload Modal')).toBeInTheDocument();
  });

  it('does not render when visible is false', () => {
    render(<BulkUploadModal {...defaultProps} visible={false} />);

    expect(screen.queryByText('Test Upload Modal')).not.toBeInTheDocument();
  });

  it('shows upload section', () => {
    render(<BulkUploadModal {...defaultProps} />);

    expect(screen.getByText('Click or drag file to this area to upload')).toBeInTheDocument();
    expect(screen.getByText('Support for .csv files up to 5MB')).toBeInTheDocument();
  });

  it('has cancel and upload buttons', () => {
    render(<BulkUploadModal {...defaultProps} />);

    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /upload file/i })).toBeInTheDocument();
  });

  it('disables upload button when no file is selected', () => {
    render(<BulkUploadModal {...defaultProps} />);

    const uploadButton = screen.getByRole('button', { name: /upload file/i });
    expect(uploadButton).toBeDisabled();
  });
});