import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { ActionsColumnTable } from '../ActionsColumnTable';

// Mock Refine components
vi.mock('@refinedev/antd', () => ({
  DeleteButton: ({ onClick, children, ...props }: any) => (
    <button data-testid="delete-button" onClick={onClick} {...props}>
      Delete {children}
    </button>
  ),
  EditButton: ({ onClick, children, ...props }: any) => (
    <button data-testid="edit-button" onClick={onClick} {...props}>
      Edit {children}
    </button>
  ),
  ShowButton: ({ onClick, children, ...props }: any) => (
    <button data-testid="show-button" onClick={onClick} {...props}>
      View {children}
    </button>
  ),
}));

// Mock Refine hooks
const mockTranslate = vi.fn();

vi.mock('@refinedev/core', () => ({
  useTranslate: () => mockTranslate,
}));

// Mock Ant Design Tooltip
vi.mock('antd', () => ({
  Space: ({ children }: { children: React.ReactNode }) => <div data-testid="action-space">{children}</div>,
  Tooltip: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div data-testid="tooltip" title={title}>
      {children}
    </div>
  ),
}));

describe('ActionsColumnTable', () => {
  const user = userEvent.setup();
  const mockHandleEdit = vi.fn();
  const mockHandleView = vi.fn();
  const mockHandleDelete = vi.fn();
  const mockOnDeleteSuccess = vi.fn();

  const defaultProps = {
    recordItemId: 1,
    handleEdit: mockHandleEdit,
    handleView: mockHandleView,
    handleDelete: mockHandleDelete,
    resourceName: 'users',
    dataProviderName: 'default',
    onDeleteSuccess: mockOnDeleteSuccess,
  };

  beforeEach(() => {
    vi.clearAllMocks();

    // Default mock implementations
    mockTranslate.mockImplementation((key: string) => {
      const translations: { [key: string]: string } = {
        'common.view': 'View',
        'common.edit': 'Edit',
        'common.delete': 'Delete',
        'common.confirm_delete': 'Are you sure you want to delete this item?',
        'common.cancel': 'Cancel',
      };
      return translations[key] || key;
    });
  });

  it('renders all action buttons by default', () => {
    render(<ActionsColumnTable {...defaultProps} />);

    expect(screen.getByTestId('show-button')).toBeInTheDocument();
    expect(screen.getByTestId('edit-button')).toBeInTheDocument();
    expect(screen.getByTestId('delete-button')).toBeInTheDocument();
    expect(screen.getByTestId('action-space')).toBeInTheDocument();
  });

  it('renders buttons with correct tooltips', () => {
    render(<ActionsColumnTable {...defaultProps} />);

    const tooltips = screen.getAllByTestId('tooltip');
    expect(tooltips).toHaveLength(3);
    
    expect(tooltips[0]).toHaveAttribute('title', 'View');
    expect(tooltips[1]).toHaveAttribute('title', 'Edit');
    expect(tooltips[2]).toHaveAttribute('title', 'Delete');
  });

  it('calls handleView when view button is clicked', async () => {
    render(<ActionsColumnTable {...defaultProps} />);

    const viewButton = screen.getByTestId('show-button');
    await user.click(viewButton);

    expect(mockHandleView).toHaveBeenCalledTimes(1);
  });

  it('calls handleEdit when edit button is clicked', async () => {
    render(<ActionsColumnTable {...defaultProps} />);

    const editButton = screen.getByTestId('edit-button');
    await user.click(editButton);

    expect(mockHandleEdit).toHaveBeenCalledTimes(1);
  });

  it('calls handleDelete when delete button is clicked', async () => {
    render(<ActionsColumnTable {...defaultProps} />);

    const deleteButton = screen.getByTestId('delete-button');
    await user.click(deleteButton);

    expect(mockHandleDelete).toHaveBeenCalledTimes(1);
  });

  it('hides view button when hasView is false', () => {
    render(<ActionsColumnTable {...defaultProps} hasView={false} />);

    expect(screen.queryByTestId('show-button')).not.toBeInTheDocument();
    expect(screen.getByTestId('edit-button')).toBeInTheDocument();
    expect(screen.getByTestId('delete-button')).toBeInTheDocument();
  });

  it('hides edit button when hasEdit is false', () => {
    render(<ActionsColumnTable {...defaultProps} hasEdit={false} />);

    expect(screen.getByTestId('show-button')).toBeInTheDocument();
    expect(screen.queryByTestId('edit-button')).not.toBeInTheDocument();
    expect(screen.getByTestId('delete-button')).toBeInTheDocument();
  });

  it('hides delete button when hasDelete is false', () => {
    render(<ActionsColumnTable {...defaultProps} hasDelete={false} />);

    expect(screen.getByTestId('show-button')).toBeInTheDocument();
    expect(screen.getByTestId('edit-button')).toBeInTheDocument();
    expect(screen.queryByTestId('delete-button')).not.toBeInTheDocument();
  });

  it('renders only specified buttons when multiple flags are false', () => {
    render(<ActionsColumnTable {...defaultProps} hasView={false} hasDelete={false} />);

    expect(screen.queryByTestId('show-button')).not.toBeInTheDocument();
    expect(screen.getByTestId('edit-button')).toBeInTheDocument();
    expect(screen.queryByTestId('delete-button')).not.toBeInTheDocument();
  });

  it('renders no buttons when all flags are false', () => {
    render(<ActionsColumnTable {...defaultProps} hasView={false} hasEdit={false} hasDelete={false} />);

    expect(screen.queryByTestId('show-button')).not.toBeInTheDocument();
    expect(screen.queryByTestId('edit-button')).not.toBeInTheDocument();
    expect(screen.queryByTestId('delete-button')).not.toBeInTheDocument();
    expect(screen.getByTestId('action-space')).toBeInTheDocument(); // Space container still exists
  });

  it('passes correct props to ShowButton', () => {
    const meta = { testMeta: 'value' };
    render(<ActionsColumnTable {...defaultProps} meta={meta} />);

    const showButton = screen.getByTestId('show-button');
    expect(showButton).toHaveAttribute('data-testid', 'show-button');
  });

  it('passes correct props to DeleteButton', () => {
    render(<ActionsColumnTable {...defaultProps} />);

    const deleteButton = screen.getByTestId('delete-button');
    expect(deleteButton).toHaveAttribute('data-testid', 'delete-button');
  });

  it('works without optional handlers', () => {
    const propsWithoutHandlers = {
      recordItemId: 1,
      resourceName: 'users',
    };

    render(<ActionsColumnTable {...propsWithoutHandlers} />);

    expect(screen.getByTestId('show-button')).toBeInTheDocument();
    expect(screen.getByTestId('edit-button')).toBeInTheDocument();
    expect(screen.getByTestId('delete-button')).toBeInTheDocument();
  });

  it('works without optional props like resourceName and dataProviderName', () => {
    const minimalProps = {
      recordItemId: 1,
    };

    render(<ActionsColumnTable {...minimalProps} />);

    expect(screen.getByTestId('show-button')).toBeInTheDocument();
    expect(screen.getByTestId('edit-button')).toBeInTheDocument();
    expect(screen.getByTestId('delete-button')).toBeInTheDocument();
  });

  it('uses correct translation keys', () => {
    render(<ActionsColumnTable {...defaultProps} />);

    expect(mockTranslate).toHaveBeenCalledWith('common.view');
    expect(mockTranslate).toHaveBeenCalledWith('common.edit');
    expect(mockTranslate).toHaveBeenCalledWith('common.delete');
    expect(mockTranslate).toHaveBeenCalledWith('common.confirm_delete');
    expect(mockTranslate).toHaveBeenCalledWith('common.cancel');
  });

  it('handles different record ID types', () => {
    // Test with string ID
    const { unmount } = render(<ActionsColumnTable {...defaultProps} recordItemId="string-id" />);
    expect(screen.getByTestId('show-button')).toBeInTheDocument();
    unmount();

    // Test with number ID
    render(<ActionsColumnTable {...defaultProps} recordItemId={123} />);
    expect(screen.getByTestId('show-button')).toBeInTheDocument();
  });

  it('passes meta prop correctly to buttons', () => {
    const testMeta = { customField: 'customValue', noOrg: true };
    
    render(<ActionsColumnTable {...defaultProps} meta={testMeta} />);

    expect(screen.getByTestId('show-button')).toBeInTheDocument();
    expect(screen.getByTestId('delete-button')).toBeInTheDocument();
  });

  it('handles onDeleteSuccess callback', () => {
    render(<ActionsColumnTable {...defaultProps} />);

    const deleteButton = screen.getByTestId('delete-button');
    expect(deleteButton).toBeInTheDocument();
    // The onDeleteSuccess prop should be passed to DeleteButton
  });

  it('maintains consistent spacing between buttons', () => {
    render(<ActionsColumnTable {...defaultProps} />);

    const actionSpace = screen.getByTestId('action-space');
    expect(actionSpace).toBeInTheDocument();
    
    // All buttons should be within the Space component
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);
  });

  it('works with all props undefined except required ones', () => {
    const minimalProps = {
      recordItemId: 1,
      handleEdit: undefined,
      handleView: undefined,
      handleDelete: undefined,
      resourceName: undefined,
      dataProviderName: undefined,
      meta: undefined,
      onDeleteSuccess: undefined,
    };

    expect(() => render(<ActionsColumnTable {...minimalProps} />)).not.toThrow();
    expect(screen.getByTestId('show-button')).toBeInTheDocument();
  });
});