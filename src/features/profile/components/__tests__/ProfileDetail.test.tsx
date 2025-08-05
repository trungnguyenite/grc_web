import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { ProfileDetail } from '../ProfileDetail';
import { Profile } from '@shared-types';

// Mock shared constants
vi.mock('@shared-constants', () => ({
  COLUMNS_RESPONSIVE: { xs: 1, sm: 1, md: 1, lg: 2, xl: 2, xxl: 2 },
  ROUTES: {
    profileEdit: '/profile/edit',
  },
}));

// Mock shared utils
vi.mock('@shared-utils', () => ({
  formatStandardDate: vi.fn((date) => {
    if (!date) return '-';
    return '01/01/2024'; // Mock date format
  }),
}));

// Mock Refine hooks
const mockGoBack = vi.fn();
const mockPush = vi.fn();
const mockTranslate = vi.fn();

vi.mock('@refinedev/core', () => ({
  useNavigation: () => ({
    goBack: mockGoBack,
    push: mockPush,
  }),
  useTranslate: () => mockTranslate,
}));

// Mock Ant Design icons
vi.mock('@ant-design/icons', () => ({
  ArrowLeftOutlined: () => <div data-testid="arrow-left-icon">ArrowLeftIcon</div>,
  EditOutlined: () => <div data-testid="edit-icon">EditIcon</div>,
  KeyOutlined: () => <div data-testid="key-icon">KeyIcon</div>,
}));

// Mock PasswordResetModal
vi.mock('../PasswordResetModal', () => ({
  PasswordResetModal: ({ open, onClose, email }: { open: boolean; onClose: () => void; email: string }) => 
    open ? (
      <div data-testid="password-reset-modal">
        <span>Email: {email}</span>
        <button onClick={onClose}>Close Modal</button>
      </div>
    ) : null,
}));

describe('ProfileDetail', () => {
  const user = userEvent.setup();

  const mockProfile: Profile = {
    id: 1,
    email: 'test@example.com',
    fullname: 'John Doe',
    is_active: true,
    is_superuser: false,
    date_joined: '2024-01-01T00:00:00Z',
    last_login: '2024-12-01T00:00:00Z',
    teams: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();

    // Default mock implementations
    mockTranslate.mockImplementation((key: string) => {
      const translations: { [key: string]: string } = {
        'common.back': 'Back',
        'profile.detail.title': 'My Profile',
        'profile.actions.reset_password': 'Reset Password',
        'profile.actions.edit': 'Edit Profile',
        'profile.fields.email': 'Email',
        'profile.fields.fullname': 'Full Name',
        'profile.fields.is_active': 'Active',
        'profile.fields.is_superuser': 'Superuser',
        'profile.fields.date_joined': 'Date Joined',
        'profile.fields.last_login': 'Last Login',
        'profile.fields.active_yes': 'Yes',
        'profile.fields.active_no': 'No',
        'profile.fields.superuser_yes': 'Yes',
        'profile.fields.superuser_no': 'No',
      };
      return translations[key] || key;
    });
  });

  it('renders profile detail card with correct title and navigation', () => {
    render(<ProfileDetail profile={mockProfile} isLoading={false} />);

    expect(screen.getByText('Back')).toBeInTheDocument();
    expect(screen.getByText('My Profile')).toBeInTheDocument();
    expect(screen.getByTestId('arrow-left-icon')).toBeInTheDocument();
  });

  it('renders action buttons with correct icons and labels', () => {
    render(<ProfileDetail profile={mockProfile} isLoading={false} />);

    expect(screen.getByRole('button', { name: /reset password/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /edit profile/i })).toBeInTheDocument();
    expect(screen.getByTestId('key-icon')).toBeInTheDocument();
    expect(screen.getByTestId('edit-icon')).toBeInTheDocument();
  });

  it('displays profile information correctly', () => {
    render(<ProfileDetail profile={mockProfile} isLoading={false} />);

    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText('Full Name')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getAllByText('Yes')).toHaveLength(1); // is_active = true
    expect(screen.getByText('Superuser')).toBeInTheDocument();
    expect(screen.getByText('No')).toBeInTheDocument(); // is_superuser = false
  });

  it('displays formatted dates correctly', () => {
    render(<ProfileDetail profile={mockProfile} isLoading={false} />);

    expect(screen.getByText('Date Joined')).toBeInTheDocument();
    expect(screen.getByText('Last Login')).toBeInTheDocument();
    expect(screen.getAllByText('01/01/2024')).toHaveLength(2); // Both dates formatted
  });

  it('handles missing fullname gracefully', () => {
    const profileWithoutFullname = {
      ...mockProfile,
      fullname: undefined,
    };

    render(<ProfileDetail profile={profileWithoutFullname} isLoading={false} />);

    expect(screen.getByText('Full Name')).toBeInTheDocument();
    expect(screen.getByText('-')).toBeInTheDocument(); // Shows dash for missing fullname
  });

  it('handles missing last_login gracefully', () => {
    const profileWithoutLastLogin = {
      ...mockProfile,
      last_login: undefined,
    };

    render(<ProfileDetail profile={profileWithoutLastLogin} isLoading={false} />);

    expect(screen.getByText('Last Login')).toBeInTheDocument();
    // Should show dash for missing last_login (handled by formatStandardDate mock)
  });

  it('shows correct text for inactive user', () => {
    const inactiveProfile = {
      ...mockProfile,
      is_active: false,
    };

    render(<ProfileDetail profile={inactiveProfile} isLoading={false} />);

    expect(screen.getAllByText('No')).toHaveLength(2); // is_active = false and is_superuser = false
  });

  it('shows correct text for superuser', () => {
    const superuserProfile = {
      ...mockProfile,
      is_superuser: true,
    };

    render(<ProfileDetail profile={superuserProfile} isLoading={false} />);

    expect(screen.getAllByText('Yes')).toHaveLength(2); // Both is_active and is_superuser = true
  });

  it('shows loading state when isLoading is true', () => {
    render(<ProfileDetail profile={mockProfile} isLoading={true} />);

    // The card should have loading prop when isLoading is true
    expect(screen.getByText('My Profile')).toBeInTheDocument();
  });

  it('handles undefined profile gracefully', () => {
    render(<ProfileDetail profile={undefined} isLoading={false} />);

    expect(screen.getByText('My Profile')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    // Should not crash and render field labels
  });

  it('calls goBack when back button is clicked', async () => {
    render(<ProfileDetail profile={mockProfile} isLoading={false} />);

    const backButton = screen.getByRole('button', { name: /back/i });
    await user.click(backButton);

    expect(mockGoBack).toHaveBeenCalled();
  });

  it('navigates to edit profile when edit button is clicked', async () => {
    render(<ProfileDetail profile={mockProfile} isLoading={false} />);

    const editButton = screen.getByRole('button', { name: /edit profile/i });
    await user.click(editButton);

    expect(mockPush).toHaveBeenCalledWith('/profile/edit');
  });

  it('opens password reset modal when reset password button is clicked', async () => {
    render(<ProfileDetail profile={mockProfile} isLoading={false} />);

    const resetPasswordButton = screen.getByRole('button', { name: /reset password/i });
    await user.click(resetPasswordButton);

    expect(screen.getByTestId('password-reset-modal')).toBeInTheDocument();
    expect(screen.getByText('Email: test@example.com')).toBeInTheDocument();
  });

  it('closes password reset modal when onClose is called', async () => {
    render(<ProfileDetail profile={mockProfile} isLoading={false} />);

    // Open the modal
    const resetPasswordButton = screen.getByRole('button', { name: /reset password/i });
    await user.click(resetPasswordButton);

    expect(screen.getByTestId('password-reset-modal')).toBeInTheDocument();

    // Close the modal
    const closeButton = screen.getByRole('button', { name: /close modal/i });
    await user.click(closeButton);

    expect(screen.queryByTestId('password-reset-modal')).not.toBeInTheDocument();
  });

  it('passes empty string email to modal when profile is undefined', async () => {
    render(<ProfileDetail profile={undefined} isLoading={false} />);

    const resetPasswordButton = screen.getByRole('button', { name: /reset password/i });
    await user.click(resetPasswordButton);

    expect(screen.getByTestId('password-reset-modal')).toBeInTheDocument();
    expect(screen.getByText('Email:')).toBeInTheDocument(); // Should show empty email
  });

  it('uses correct translation keys', () => {
    render(<ProfileDetail profile={mockProfile} isLoading={false} />);

    expect(mockTranslate).toHaveBeenCalledWith('common.back');
    expect(mockTranslate).toHaveBeenCalledWith('profile.detail.title');
    expect(mockTranslate).toHaveBeenCalledWith('profile.actions.reset_password');
    expect(mockTranslate).toHaveBeenCalledWith('profile.actions.edit');
    expect(mockTranslate).toHaveBeenCalledWith('profile.fields.email');
    expect(mockTranslate).toHaveBeenCalledWith('profile.fields.fullname');
    expect(mockTranslate).toHaveBeenCalledWith('profile.fields.is_active');
    expect(mockTranslate).toHaveBeenCalledWith('profile.fields.is_superuser');
    expect(mockTranslate).toHaveBeenCalledWith('profile.fields.date_joined');
    expect(mockTranslate).toHaveBeenCalledWith('profile.fields.last_login');
  });

  it('uses responsive column configuration for descriptions', () => {
    render(<ProfileDetail profile={mockProfile} isLoading={false} />);

    // The Descriptions component should be rendered (we can't easily test the column prop)
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('renders card with proper structure', () => {
    render(<ProfileDetail profile={mockProfile} isLoading={false} />);

    // Check that all profile field labels are present
    const expectedFields = [
      'Email', 'Full Name', 'Active', 'Superuser', 'Date Joined', 'Last Login'
    ];

    expectedFields.forEach(field => {
      expect(screen.getByText(field)).toBeInTheDocument();
    });
  });

  it('handles profile with all optional fields missing', () => {
    const minimalProfile: Profile = {
      id: 1,
      email: 'minimal@example.com',
      is_active: true,
      is_superuser: false,
      date_joined: '2024-01-01T00:00:00Z',
      // No fullname, no last_login, no teams
    };

    render(<ProfileDetail profile={minimalProfile} isLoading={false} />);

    expect(screen.getByText('minimal@example.com')).toBeInTheDocument();
    expect(screen.getAllByText('-')).toHaveLength(2); // For missing fullname and last_login
  });
});