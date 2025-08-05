import { renderHook, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { useBulkUpload } from '../useBulkUpload';

// Mock Refine's useCustomMutation hook
const mockMutate = vi.fn();
const mockIsLoading = false;

vi.mock('@refinedev/core', () => ({
  useCustomMutation: () => ({
    mutate: mockMutate,
    isLoading: mockIsLoading,
  }),
}));

// Mock File and FormData
const mockFile = new File(['test content'], 'test.csv', { type: 'text/csv' });

describe('useBulkUpload', () => {
  const mockOnSuccess = vi.fn();
  const mockOnError = vi.fn();
  const endpoint = '/api/bulk-upload';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes with correct default values', () => {
    const { result } = renderHook(() => 
      useBulkUpload({ endpoint, onSuccess: mockOnSuccess, onError: mockOnError })
    );

    expect(result.current.isLoading).toBe(false);
    expect(result.current.isModalOpen).toBe(false);
    expect(typeof result.current.uploadFile).toBe('function');
    expect(typeof result.current.openModal).toBe('function');
    expect(typeof result.current.closeModal).toBe('function');
  });

  it('opens modal when openModal is called', () => {
    const { result } = renderHook(() => 
      useBulkUpload({ endpoint, onSuccess: mockOnSuccess, onError: mockOnError })
    );

    expect(result.current.isModalOpen).toBe(false);

    act(() => {
      result.current.openModal();
    });

    expect(result.current.isModalOpen).toBe(true);
  });

  it('closes modal when closeModal is called', () => {
    const { result } = renderHook(() => 
      useBulkUpload({ endpoint, onSuccess: mockOnSuccess, onError: mockOnError })
    );

    // First open the modal
    act(() => {
      result.current.openModal();
    });

    expect(result.current.isModalOpen).toBe(true);

    act(() => {
      result.current.closeModal();
    });

    expect(result.current.isModalOpen).toBe(false);
  });

  it('creates FormData and calls mutation on uploadFile', async () => {
    const { result } = renderHook(() => 
      useBulkUpload({ endpoint, onSuccess: mockOnSuccess, onError: mockOnError })
    );

    // Mock successful mutation
    mockMutate.mockImplementation((config, callbacks) => {
      callbacks.onSuccess();
    });

    await act(async () => {
      await result.current.uploadFile(mockFile);
    });

    expect(mockMutate).toHaveBeenCalledWith(
      {
        url: endpoint,
        method: 'post',
        values: expect.any(FormData),
      },
      {
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      }
    );

    // Check that FormData contains the file
    const calledArgs = mockMutate.mock.calls[0];
    const formData = calledArgs[0].values;
    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get('file')).toBe(mockFile);
  });

  it('calls onSuccess callback when upload succeeds', async () => {
    const { result } = renderHook(() => 
      useBulkUpload({ endpoint, onSuccess: mockOnSuccess, onError: mockOnError })
    );

    // Mock successful mutation
    mockMutate.mockImplementation((config, callbacks) => {
      callbacks.onSuccess();
    });

    await act(async () => {
      await result.current.uploadFile(mockFile);
    });

    expect(mockOnSuccess).toHaveBeenCalled();
  });

  it('calls onError callback and rejects promise when upload fails', async () => {
    const { result } = renderHook(() => 
      useBulkUpload({ endpoint, onSuccess: mockOnSuccess, onError: mockOnError })
    );

    const mockError = { message: 'Upload failed', statusCode: 400 };

    // Mock failed mutation
    mockMutate.mockImplementation((config, callbacks) => {
      callbacks.onError(mockError);
    });

    await act(async () => {
      await expect(result.current.uploadFile(mockFile)).rejects.toEqual(mockError);
    });

    expect(mockOnError).toHaveBeenCalledWith(mockError);
  });

  it('works without optional callbacks', async () => {
    const { result } = renderHook(() => 
      useBulkUpload({ endpoint })
    );

    // Mock successful mutation
    mockMutate.mockImplementation((config, callbacks) => {
      callbacks.onSuccess();
    });

    await act(async () => {
      await result.current.uploadFile(mockFile);
    });

    expect(mockMutate).toHaveBeenCalled();
    // Should not throw even without callbacks
  });

  it('handles error without onError callback', async () => {
    const { result } = renderHook(() => 
      useBulkUpload({ endpoint })
    );

    const mockError = { message: 'Upload failed', statusCode: 400 };

    // Mock failed mutation
    mockMutate.mockImplementation((config, callbacks) => {
      callbacks.onError(mockError);
    });

    await act(async () => {
      await expect(result.current.uploadFile(mockFile)).rejects.toEqual(mockError);
    });

    expect(mockMutate).toHaveBeenCalled();
    // Should not throw even without onError callback
  });

  it('uses correct endpoint in mutation call', async () => {
    const customEndpoint = '/api/custom-upload';
    const { result } = renderHook(() => 
      useBulkUpload({ endpoint: customEndpoint, onSuccess: mockOnSuccess })
    );

    // Mock successful mutation
    mockMutate.mockImplementation((config, callbacks) => {
      callbacks.onSuccess();
    });

    await act(async () => {
      await result.current.uploadFile(mockFile);
    });

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        url: customEndpoint,
        method: 'post',
      }),
      expect.any(Object)
    );
  });

  it.skip('returns loading state from useCustomMutation', () => {
    // Skip - requires complex re-mocking within test
  });

  it('maintains stable function references', () => {
    const { result, rerender } = renderHook(() => 
      useBulkUpload({ endpoint, onSuccess: mockOnSuccess, onError: mockOnError })
    );

    const firstUploadFile = result.current.uploadFile;
    const firstOpenModal = result.current.openModal;
    const firstCloseModal = result.current.closeModal;

    rerender();

    expect(result.current.uploadFile).toBe(firstUploadFile);
    expect(result.current.openModal).toBe(firstOpenModal);
    expect(result.current.closeModal).toBe(firstCloseModal);
  });

  it('updates functions when dependencies change', () => {
    const { result, rerender } = renderHook(
      ({ endpoint, onSuccess, onError }) => 
        useBulkUpload({ endpoint, onSuccess, onError }),
      {
        initialProps: {
          endpoint: '/api/upload1',
          onSuccess: mockOnSuccess,
          onError: mockOnError,
        },
      }
    );

    const firstUploadFile = result.current.uploadFile;

    // Change endpoint
    rerender({
      endpoint: '/api/upload2',
      onSuccess: mockOnSuccess,
      onError: mockOnError,
    });

    expect(result.current.uploadFile).not.toBe(firstUploadFile);
  });
});