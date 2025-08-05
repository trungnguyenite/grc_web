import { renderHook, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useFormPersistence } from '../useFormPersistence';
import { FormInstance } from 'antd';

// Mock timers for testing intervals
vi.useFakeTimers();

describe('useFormPersistence', () => {
  let mockForm: FormInstance;

  beforeEach(() => {
    // Create a mock FormInstance
    mockForm = {
      getFieldsValue: vi.fn(),
      setFieldsValue: vi.fn(),
      resetFields: vi.fn(),
      validateFields: vi.fn(),
      getFieldValue: vi.fn(),
      setFieldValue: vi.fn(),
    } as any;

    // Default mock implementation
    mockForm.getFieldsValue.mockReturnValue({ field1: 'value1', field2: 'value2' });
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.clearAllTimers();
  });

  it('initializes with correct default values', () => {
    const { result } = renderHook(() => useFormPersistence({ form: mockForm }));

    expect(result.current.hasUnsavedChanges).toBe(false);
    expect(typeof result.current.checkForChanges).toBe('function');
    expect(typeof result.current.resetPersistence).toBe('function');
  });

  it('captures initial form values on mount', () => {
    const initialValues = { field1: 'initial1', field2: 'initial2' };
    mockForm.getFieldsValue.mockReturnValue(initialValues);

    renderHook(() => useFormPersistence({ form: mockForm }));

    expect(mockForm.getFieldsValue).toHaveBeenCalled();
  });

  it('detects changes when form values change', () => {
    const initialValues = { field1: 'initial1', field2: 'initial2' };
    const changedValues = { field1: 'changed1', field2: 'initial2' };

    mockForm.getFieldsValue.mockReturnValueOnce(initialValues);
    
    const { result } = renderHook(() => useFormPersistence({ form: mockForm }));

    // Initially no changes
    expect(result.current.hasUnsavedChanges).toBe(false);

    // Change form values
    mockForm.getFieldsValue.mockReturnValue(changedValues);

    // Trigger change detection
    act(() => {
      const hasChanges = result.current.checkForChanges();
      expect(hasChanges).toBe(true);
    });

    expect(result.current.hasUnsavedChanges).toBe(true);
  });

  it('does not detect changes when values remain the same', () => {
    const values = { field1: 'value1', field2: 'value2' };
    mockForm.getFieldsValue.mockReturnValue(values);

    const { result } = renderHook(() => useFormPersistence({ form: mockForm }));

    act(() => {
      const hasChanges = result.current.checkForChanges();
      expect(hasChanges).toBe(false);
    });

    expect(result.current.hasUnsavedChanges).toBe(false);
  });

  it('automatically checks for changes every 500ms', () => {
    const initialValues = { field1: 'initial1' };
    const changedValues = { field1: 'changed1' };

    mockForm.getFieldsValue.mockReturnValueOnce(initialValues);
    
    const { result } = renderHook(() => useFormPersistence({ form: mockForm }));

    // Change the form values
    mockForm.getFieldsValue.mockReturnValue(changedValues);

    // Initially no changes detected
    expect(result.current.hasUnsavedChanges).toBe(false);

    // Advance time by 500ms to trigger the interval
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current.hasUnsavedChanges).toBe(true);
  });

  it('resets persistence and updates initial values', () => {
    const initialValues = { field1: 'initial1' };
    const newValues = { field1: 'new1' };

    mockForm.getFieldsValue.mockReturnValueOnce(initialValues);
    
    const { result } = renderHook(() => useFormPersistence({ form: mockForm }));

    // Change values and detect changes
    mockForm.getFieldsValue.mockReturnValue(newValues);
    act(() => {
      result.current.checkForChanges();
    });

    expect(result.current.hasUnsavedChanges).toBe(true);

    // Reset persistence
    act(() => {
      result.current.resetPersistence();
    });

    expect(result.current.hasUnsavedChanges).toBe(false);
    expect(mockForm.getFieldsValue).toHaveBeenCalledTimes(3); // initial + check + reset
  });

  it('does not track changes when disabled', () => {
    const { result } = renderHook(() => useFormPersistence({ 
      form: mockForm, 
      enabled: false 
    }));

    // Should not call getFieldsValue when disabled
    expect(mockForm.getFieldsValue).not.toHaveBeenCalled();

    // checkForChanges should return false when disabled
    act(() => {
      const hasChanges = result.current.checkForChanges();
      expect(hasChanges).toBe(false);
    });

    expect(result.current.hasUnsavedChanges).toBe(false);
  });

  it('stops interval checking when disabled', () => {
    const { rerender } = renderHook(
      ({ enabled }) => useFormPersistence({ form: mockForm, enabled }),
      { initialProps: { enabled: true } }
    );

    // Change to disabled
    rerender({ enabled: false });

    // Clear previous calls
    vi.clearAllMocks();

    // Advance time - should not trigger checks when disabled
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(mockForm.getFieldsValue).not.toHaveBeenCalled();
  });

  it('handles complex object comparisons correctly', () => {
    const initialValues = {
      user: { name: 'John', age: 30 },
      tags: ['tag1', 'tag2'],
      active: true
    };
    
    const sameValues = {
      user: { name: 'John', age: 30 },
      tags: ['tag1', 'tag2'],
      active: true
    };

    const differentValues = {
      user: { name: 'Jane', age: 30 },
      tags: ['tag1', 'tag2'],
      active: true
    };

    mockForm.getFieldsValue.mockReturnValueOnce(initialValues);
    
    const { result } = renderHook(() => useFormPersistence({ form: mockForm }));

    // Test with same values (different object reference)
    mockForm.getFieldsValue.mockReturnValue(sameValues);
    act(() => {
      const hasChanges = result.current.checkForChanges();
      expect(hasChanges).toBe(false);
    });

    // Test with different values
    mockForm.getFieldsValue.mockReturnValue(differentValues);
    act(() => {
      const hasChanges = result.current.checkForChanges();
      expect(hasChanges).toBe(true);
    });
  });

  it('cleans up interval on unmount', () => {
    const clearIntervalSpy = vi.spyOn(global, 'clearInterval');
    
    const { unmount } = renderHook(() => useFormPersistence({ form: mockForm }));

    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
  });

  it('handles null initial values gracefully', () => {
    mockForm.getFieldsValue.mockReturnValue(null);
    
    const { result } = renderHook(() => useFormPersistence({ form: mockForm }));

    act(() => {
      const hasChanges = result.current.checkForChanges();
      expect(hasChanges).toBe(false);
    });

    expect(result.current.hasUnsavedChanges).toBe(false);
  });

  it('re-initializes when form instance changes', () => {
    const mockForm2: FormInstance = {
      getFieldsValue: vi.fn().mockReturnValue({ field3: 'value3' }),
      setFieldsValue: vi.fn(),
      resetFields: vi.fn(),
      validateFields: vi.fn(),
      getFieldValue: vi.fn(),
      setFieldValue: vi.fn(),
    } as any;

    const { result, rerender } = renderHook(
      ({ form }) => useFormPersistence({ form }),
      { initialProps: { form: mockForm } }
    );

    expect(mockForm.getFieldsValue).toHaveBeenCalled();

    // Change form instance
    rerender({ form: mockForm2 });

    expect(mockForm2.getFieldsValue).toHaveBeenCalled();
  });
});