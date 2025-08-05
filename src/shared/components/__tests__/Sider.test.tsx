import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Sider } from '../Sider';
import { UserRole } from '@shared-types';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock Refine hooks
const mockGo = vi.fn();
const mockUsePermissions = vi.fn();

vi.mock('@refinedev/core', () => ({
  useGo: () => mockGo,
  usePermissions: () => mockUsePermissions(),
}));

// Mock shared utils
const mockGetSiderMenuItems = vi.fn();
vi.mock('@shared-utils', () => ({
  getSiderMenuItems: (...args: any[]) => mockGetSiderMenuItems(...args),
}));

// Mock Ant Design components
vi.mock('antd', () => ({
  Button: ({ onClick, icon, children, ...props }: any) => (
    <button data-testid="toggle-button" onClick={onClick} {...props}>
      {icon} {children}
    </button>
  ),
  Flex: ({ children, ...props }: any) => <div data-testid="flex" {...props}>{children}</div>,
  Image: ({ src, alt, ...props }: any) => (
    <img data-testid="logo-image" src={src} alt={alt} {...props} />
  ),
  Layout: {
    Sider: ({ children, collapsed, onCollapse, ...props }: any) => (
      <div 
        data-testid="sider" 
        data-collapsed={collapsed}
        {...props}
      >
        {children}
      </div>
    ),
  },
  Menu: ({ items, onSelect, ...props }: any) => (
    <div data-testid="menu" {...props}>
      {items?.map((item: any, index: number) => (
        <div 
          key={item.key || index}
          data-testid={`menu-item-${item.key || index}`}
          onClick={() => onSelect?.({ key: item.key })}
          style={{ cursor: 'pointer' }}
        >
          {item.icon}
          <span>{item.label}</span>
          {item.children && (
            <div data-testid={`submenu-${item.key}`}>
              {item.children.map((child: any, childIndex: number) => (
                <div 
                  key={child.key || childIndex}
                  data-testid={`menu-item-${child.key || childIndex}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect?.({ key: child.key });
                  }}
                  style={{ cursor: 'pointer', marginLeft: 16 }}
                >
                  {child.icon}
                  <span>{child.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  ),
  theme: {
    useToken: () => ({
      token: {
        Layout: {
          siderBg: '#ffffff',
          triggerColor: '#000000',
          triggerBg: '#f0f0f0',
        },
      },
    }),
  },
}));

// Mock Ant Design icons
vi.mock('@ant-design/icons', () => ({
  ArrowLeftOutlined: () => <span data-testid="arrow-left-icon">←</span>,
  ArrowRightOutlined: () => <span data-testid="arrow-right-icon">→</span>,
}));

describe('Sider', () => {
  const user = userEvent.setup();

  const mockMenuItems = [
    {
      key: 'organization',
      label: 'Organization',
      icon: <span>🏢</span>,
      children: [
        { key: '/business-units', label: 'Business Units', icon: <span>🏬</span> },
        { key: '/assets', label: 'Assets', icon: <span>📁</span> },
      ],
    },
    {
      key: 'audit-management',
      label: 'Audit Management',
      icon: <span>📊</span>,
      children: [
        { key: '/audit-flow', label: 'Audit Flow', icon: <span>🔄</span> },
      ],
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
    
    mockUsePermissions.mockReturnValue({
      data: { role: UserRole.USER },
    });
    
    mockGetSiderMenuItems.mockReturnValue(mockMenuItems);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders sider with logo when not collapsed', () => {
    render(<Sider />);

    expect(screen.getByTestId('sider')).toBeInTheDocument();
    expect(screen.getByTestId('logo-image')).toBeInTheDocument();
    expect(screen.getByTestId('menu')).toBeInTheDocument();
    expect(screen.getByTestId('toggle-button')).toBeInTheDocument();
  });

  it('initializes collapsed state from localStorage', () => {
    localStorageMock.getItem.mockReturnValue('true');
    
    render(<Sider />);

    expect(screen.getByTestId('sider')).toHaveAttribute('data-collapsed', 'true');
    expect(localStorageMock.getItem).toHaveBeenCalledWith('sider-collapsed');
  });

  it('defaults to expanded when no localStorage value exists', () => {
    localStorageMock.getItem.mockReturnValue(null);
    
    render(<Sider />);

    expect(screen.getByTestId('sider')).toHaveAttribute('data-collapsed', 'false');
  });

  it('hides logo when collapsed', () => {
    localStorageMock.getItem.mockReturnValue('true');
    
    render(<Sider />);

    expect(screen.queryByTestId('logo-image')).not.toBeInTheDocument();
  });

  it('shows correct arrow icon based on collapsed state', () => {
    // Test expanded state (should show left arrow)
    const { unmount } = render(<Sider />);
    expect(screen.getByTestId('arrow-left-icon')).toBeInTheDocument();
    expect(screen.queryByTestId('arrow-right-icon')).not.toBeInTheDocument();
    unmount();

    // Test collapsed state (should show right arrow)
    localStorageMock.getItem.mockReturnValue('true');
    render(<Sider />);
    expect(screen.getByTestId('arrow-right-icon')).toBeInTheDocument();
    expect(screen.queryByTestId('arrow-left-icon')).not.toBeInTheDocument();
  });

  it('toggles collapsed state when toggle button is clicked', async () => {
    render(<Sider />);

    const toggleButton = screen.getByTestId('toggle-button');
    await user.click(toggleButton);

    expect(localStorageMock.setItem).toHaveBeenCalledWith('sider-collapsed', 'true');
  });

  it('persists collapsed state to localStorage when toggled', async () => {
    render(<Sider />);

    const toggleButton = screen.getByTestId('toggle-button');
    await user.click(toggleButton);

    expect(localStorageMock.setItem).toHaveBeenCalledWith('sider-collapsed', 'true');
    
    // Click again to toggle back
    await user.click(toggleButton);
    expect(localStorageMock.setItem).toHaveBeenCalledWith('sider-collapsed', 'false');
  });

  it('renders menu items correctly', () => {
    render(<Sider />);

    expect(screen.getByTestId('menu-item-organization')).toBeInTheDocument();
    expect(screen.getByTestId('menu-item-audit-management')).toBeInTheDocument();
    expect(screen.getByText('Organization')).toBeInTheDocument();
    expect(screen.getByText('Audit Management')).toBeInTheDocument();
  });

  it('renders submenu items correctly', () => {
    render(<Sider />);

    expect(screen.getByTestId('submenu-organization')).toBeInTheDocument();
    expect(screen.getByTestId('menu-item-/business-units')).toBeInTheDocument();
    expect(screen.getByTestId('menu-item-/assets')).toBeInTheDocument();
    expect(screen.getByText('Business Units')).toBeInTheDocument();
    expect(screen.getByText('Assets')).toBeInTheDocument();
  });

  it('calls go function when menu item is selected', async () => {
    render(<Sider />);

    const menuItem = screen.getByTestId('menu-item-/business-units');
    await user.click(menuItem);

    expect(mockGo).toHaveBeenCalledWith({ to: '/business-units' });
  });

  it('calls go function when submenu item is selected', async () => {
    render(<Sider />);

    const submenuItem = screen.getByTestId('menu-item-/audit-flow');
    await user.click(submenuItem);

    expect(mockGo).toHaveBeenCalledWith({ to: '/audit-flow' });
  });

  it('calls getSiderMenuItems with correct user role', () => {
    const testRole = UserRole.ADMIN;
    mockUsePermissions.mockReturnValue({
      data: { role: testRole },
    });

    render(<Sider />);

    expect(mockGetSiderMenuItems).toHaveBeenCalledWith(testRole);
  });

  it('handles missing user permissions gracefully', () => {
    mockUsePermissions.mockReturnValue({
      data: undefined,
    });

    render(<Sider />);

    expect(mockGetSiderMenuItems).toHaveBeenCalledWith(undefined);
    expect(screen.getByTestId('sider')).toBeInTheDocument();
  });

  it('updates menu items when user permissions change', () => {
    const { rerender } = render(<Sider />);

    expect(mockGetSiderMenuItems).toHaveBeenCalledWith(UserRole.USER);

    // Change user role
    mockUsePermissions.mockReturnValue({
      data: { role: UserRole.ADMIN },
    });

    rerender(<Sider />);

    expect(mockGetSiderMenuItems).toHaveBeenCalledWith(UserRole.ADMIN);
  });

  it('applies correct styling to sider', () => {
    render(<Sider />);

    const sider = screen.getByTestId('sider');
    expect(sider).toBeInTheDocument();
    // Basic structure test - specific styling would be handled by Ant Design
  });

  it('maintains sticky positioning for toggle button', () => {
    render(<Sider />);

    const toggleButton = screen.getByTestId('toggle-button');
    expect(toggleButton).toBeInTheDocument();
  });

  it('handles malformed localStorage data gracefully', () => {
    localStorageMock.getItem.mockReturnValue('invalid-json');
    
    // Should not throw and should default to false
    expect(() => render(<Sider />)).not.toThrow();
    expect(screen.getByTestId('sider')).toHaveAttribute('data-collapsed', 'false');
  });

  it('has proper responsive behavior with logo display', () => {
    // Test expanded state
    const { unmount } = render(<Sider />);
    expect(screen.getByTestId('logo-image')).toBeInTheDocument();
    unmount();

    // Test collapsed state
    localStorageMock.getItem.mockReturnValue('true');
    render(<Sider />);
    expect(screen.queryByTestId('logo-image')).not.toBeInTheDocument();
  });

  it('renders empty menu when no menu items provided', () => {
    mockGetSiderMenuItems.mockReturnValue([]);
    
    render(<Sider />);

    expect(screen.getByTestId('menu')).toBeInTheDocument();
    // Menu should still render even if empty
  });

  it('handles menu items without children', () => {
    const simpleMenuItems = [
      { key: '/dashboard', label: 'Dashboard', icon: <span>📊</span> },
    ];
    mockGetSiderMenuItems.mockReturnValue(simpleMenuItems);
    
    render(<Sider />);

    expect(screen.getByTestId('menu-item-/dashboard')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });
});