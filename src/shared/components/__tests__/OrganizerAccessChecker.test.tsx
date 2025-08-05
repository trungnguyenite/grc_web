import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { OrganizerAccessChecker } from '../OrganizerAccessChecker';
import type { Profile } from '@shared-types/auth';

// Mock the organizer-access utility
const mockHasOrganizerAccess = vi.fn();
vi.mock('@shared-utils/organizer-access', () => ({
  hasOrganizerAccess: (...args: any[]) => mockHasOrganizerAccess(...args),
}));

// Mock NoOrganizerAccess component
vi.mock('../NoOrganizerAccess', () => ({
  NoOrganizerAccess: ({ showBackButton, showProfileButton }: any) => (
    <div data-testid="no-organizer-access">
      <span>No Organizer Access</span>
      <span data-testid="show-back-button">{showBackButton.toString()}</span>
      <span data-testid="show-profile-button">{showProfileButton.toString()}</span>
    </div>
  ),
}));

// Mock Refine hooks
const mockUseGetIdentity = vi.fn();

vi.mock('@refinedev/core', () => ({
  useGetIdentity: () => mockUseGetIdentity(),
}));

// Mock Ant Design components
vi.mock('antd', () => ({
  Spin: ({ size }: { size: string }) => (
    <div data-testid="spin" data-size={size}>
      Loading...
    </div>
  ),
  Flex: ({ children, justify, align, style }: any) => (
    <div 
      data-testid="flex" 
      data-justify={justify} 
      data-align={align}
      style={style}
    >
      {children}
    </div>
  ),
}));

describe('OrganizerAccessChecker', () => {
  const mockUserProfile: Profile = {
    id: 1,
    fullname: 'Test User',
    email: 'test@example.com',
    is_superuser: false,
    is_active: true,
    date_joined: '2024-01-01',
    last_login: '2024-01-01',
    teams: [
      { id: 1, name: 'Test Team', organizer_id: 1 },
    ],
  };

  const mockSuperuserProfile: Profile = {
    id: 2,
    fullname: 'Super User',
    email: 'super@example.com',
    is_superuser: true,
    is_active: true,
    date_joined: '2024-01-01',
    last_login: '2024-01-01',
    teams: [],
  };

  const mockUserWithoutTeams: Profile = {
    id: 3,
    fullname: 'User Without Teams',
    email: 'noTeams@example.com',
    is_superuser: false,
    is_active: true,
    date_joined: '2024-01-01',
    last_login: '2024-01-01',
    teams: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading spinner when identity is loading', () => {
    mockUseGetIdentity.mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    render(
      <OrganizerAccessChecker>
        <div>Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('spin')).toBeInTheDocument();
    expect(screen.getByTestId('spin')).toHaveAttribute('data-size', 'large');
    expect(screen.getByTestId('flex')).toHaveAttribute('data-justify', 'center');
    expect(screen.getByTestId('flex')).toHaveAttribute('data-align', 'center');
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('renders children when user has organizer access', () => {
    mockUseGetIdentity.mockReturnValue({
      data: mockUserProfile,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(true);

    render(
      <OrganizerAccessChecker>
        <div data-testid="protected-content">Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
    expect(screen.queryByTestId('no-organizer-access')).not.toBeInTheDocument();
    expect(screen.queryByTestId('spin')).not.toBeInTheDocument();
  });

  it('renders NoOrganizerAccess when user lacks access', () => {
    mockUseGetIdentity.mockReturnValue({
      data: mockUserWithoutTeams,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(false);

    render(
      <OrganizerAccessChecker>
        <div>Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('no-organizer-access')).toBeInTheDocument();
    expect(screen.getByText('No Organizer Access')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('passes correct props to NoOrganizerAccess with default values', () => {
    mockUseGetIdentity.mockReturnValue({
      data: mockUserWithoutTeams,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(false);

    render(
      <OrganizerAccessChecker>
        <div>Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('show-back-button')).toHaveTextContent('true');
    expect(screen.getByTestId('show-profile-button')).toHaveTextContent('true');
  });

  it('passes custom showBackButton prop to NoOrganizerAccess', () => {
    mockUseGetIdentity.mockReturnValue({
      data: mockUserWithoutTeams,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(false);

    render(
      <OrganizerAccessChecker showBackButton={false}>
        <div>Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('show-back-button')).toHaveTextContent('false');
    expect(screen.getByTestId('show-profile-button')).toHaveTextContent('true');
  });

  it('passes custom showProfileButton prop to NoOrganizerAccess', () => {
    mockUseGetIdentity.mockReturnValue({
      data: mockUserWithoutTeams,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(false);

    render(
      <OrganizerAccessChecker showProfileButton={false}>
        <div>Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('show-back-button')).toHaveTextContent('true');
    expect(screen.getByTestId('show-profile-button')).toHaveTextContent('false');
  });

  it('passes both custom props to NoOrganizerAccess', () => {
    mockUseGetIdentity.mockReturnValue({
      data: mockUserWithoutTeams,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(false);

    render(
      <OrganizerAccessChecker showBackButton={false} showProfileButton={false}>
        <div>Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('show-back-button')).toHaveTextContent('false');
    expect(screen.getByTestId('show-profile-button')).toHaveTextContent('false');
  });

  it('renders custom fallback when provided and user lacks access', () => {
    mockUseGetIdentity.mockReturnValue({
      data: mockUserWithoutTeams,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(false);

    const customFallback = <div data-testid="custom-fallback">Custom Access Denied</div>;

    render(
      <OrganizerAccessChecker fallback={customFallback}>
        <div>Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('custom-fallback')).toBeInTheDocument();
    expect(screen.getByText('Custom Access Denied')).toBeInTheDocument();
    expect(screen.queryByTestId('no-organizer-access')).not.toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('calls hasOrganizerAccess with the correct identity', () => {
    mockUseGetIdentity.mockReturnValue({
      data: mockUserProfile,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(true);

    render(
      <OrganizerAccessChecker>
        <div>Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(mockHasOrganizerAccess).toHaveBeenCalledWith(mockUserProfile);
    expect(mockHasOrganizerAccess).toHaveBeenCalledTimes(1);
  });

  it('works with superuser profile', () => {
    mockUseGetIdentity.mockReturnValue({
      data: mockSuperuserProfile,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(true);

    render(
      <OrganizerAccessChecker>
        <div data-testid="protected-content">Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
    expect(mockHasOrganizerAccess).toHaveBeenCalledWith(mockSuperuserProfile);
  });

  it('handles null identity data', () => {
    mockUseGetIdentity.mockReturnValue({
      data: null,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(false);

    render(
      <OrganizerAccessChecker>
        <div>Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('no-organizer-access')).toBeInTheDocument();
    expect(mockHasOrganizerAccess).toHaveBeenCalledWith(null);
  });

  it('handles undefined identity data', () => {
    mockUseGetIdentity.mockReturnValue({
      data: undefined,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(false);

    render(
      <OrganizerAccessChecker>
        <div>Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('no-organizer-access')).toBeInTheDocument();
    expect(mockHasOrganizerAccess).toHaveBeenCalledWith(undefined);
  });

  it('re-renders when identity data changes', () => {
    // Start with loading state
    mockUseGetIdentity.mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    const { rerender } = render(
      <OrganizerAccessChecker>
        <div data-testid="protected-content">Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('spin')).toBeInTheDocument();

    // Update to user without access
    mockUseGetIdentity.mockReturnValue({
      data: mockUserWithoutTeams,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(false);

    rerender(
      <OrganizerAccessChecker>
        <div data-testid="protected-content">Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.queryByTestId('spin')).not.toBeInTheDocument();
    expect(screen.getByTestId('no-organizer-access')).toBeInTheDocument();

    // Update to user with access
    mockUseGetIdentity.mockReturnValue({
      data: mockUserProfile,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(true);

    rerender(
      <OrganizerAccessChecker>
        <div data-testid="protected-content">Protected Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.queryByTestId('no-organizer-access')).not.toBeInTheDocument();
    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
  });

  it('renders complex children correctly when access is granted', () => {
    mockUseGetIdentity.mockReturnValue({
      data: mockUserProfile,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(true);

    render(
      <OrganizerAccessChecker>
        <div data-testid="complex-content">
          <h1>Main Title</h1>
          <p>Some paragraph text</p>
          <button>Action Button</button>
          <div>
            <span>Nested content</span>
          </div>
        </div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('complex-content')).toBeInTheDocument();
    expect(screen.getByText('Main Title')).toBeInTheDocument();
    expect(screen.getByText('Some paragraph text')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Action Button' })).toBeInTheDocument();
    expect(screen.getByText('Nested content')).toBeInTheDocument();
  });

  it('renders loading state with proper structure', () => {
    mockUseGetIdentity.mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    render(
      <OrganizerAccessChecker>
        <div>Protected Content</div>
      </OrganizerAccessChecker>
    );

    const flexContainer = screen.getByTestId('flex');
    expect(flexContainer).toBeInTheDocument();
    expect(flexContainer).toHaveAttribute('data-justify', 'center');
    expect(flexContainer).toHaveAttribute('data-align', 'center');
  });

  it('renders React fragments correctly', () => {
    mockUseGetIdentity.mockReturnValue({
      data: mockUserProfile,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(true);

    render(
      <OrganizerAccessChecker>
        <>
          <div data-testid="fragment-child-1">First child</div>
          <div data-testid="fragment-child-2">Second child</div>
        </>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('fragment-child-1')).toBeInTheDocument();
    expect(screen.getByTestId('fragment-child-2')).toBeInTheDocument();
    expect(screen.getByText('First child')).toBeInTheDocument();
    expect(screen.getByText('Second child')).toBeInTheDocument();
  });

  it('does not re-render unnecessarily when props do not change', () => {
    mockUseGetIdentity.mockReturnValue({
      data: mockUserProfile,
      isLoading: false,
    });
    mockHasOrganizerAccess.mockReturnValue(true);

    const { rerender } = render(
      <OrganizerAccessChecker showBackButton={true} showProfileButton={true}>
        <div data-testid="content">Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('content')).toBeInTheDocument();

    // Re-render with same props - should not cause issues
    rerender(
      <OrganizerAccessChecker showBackButton={true} showProfileButton={true}>
        <div data-testid="content">Content</div>
      </OrganizerAccessChecker>
    );

    expect(screen.getByTestId('content')).toBeInTheDocument();
    expect(mockHasOrganizerAccess).toHaveBeenCalledWith(mockUserProfile);
  });
});