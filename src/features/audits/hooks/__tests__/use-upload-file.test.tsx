// Move mocks to the very top
const mockUploadMutate = vi.fn();
const mockDeleteMutate = vi.fn();
const mockTranslate = vi.fn((key) => key);

vi.mock('@refinedev/core', () => {
  return {
    useCustomMutation: (type) => {
      if (type && type.name === 'FileUpload') {
        return { mutate: mockUploadMutate };
      }
      return { mutate: mockDeleteMutate };
    },
    useTranslate: () => mockTranslate,
  };
});

vi.mock('antd', async () => {
  const antd = await vi.importActual('antd');
  return {
    ...antd,
    message: {
      error: vi.fn(),
    },
  };
});

import { renderHook, act, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { useUploadFile } from '../use-upload-file';
import type { UploadFile } from 'antd/es/upload';
import type { FileUpload } from '../../../../shared/types/file-upload';
import { render, fireEvent, screen } from '@testing-library/react';
import React from 'react';

type TestComponentProps = {
  file: File;
  onUpload?: () => void;
  onError?: () => void;
};

const TestUploadComponent = (props: TestComponentProps) => {
  const { fileList, uploadFile } = useUploadFile();
  async function handleClick() {
    await uploadFile({
      file: props.file,
      onSuccess: props.onUpload,
      onError: props.onError,
      action: '',
      method: 'post',
    });
  }
  return React.createElement(
    'div',
    null,
    React.createElement('button', { type: 'button', onClick: handleClick }, 'Upload'),
    React.createElement('div', { 'data-testid': 'file-count' }, fileList.length),
    fileList.map((f) =>
      React.createElement('div', { key: f.uid, 'data-testid': 'file-name' }, f.name)
    )
  );
};

describe('useUploadFile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDeleteMutate.mockImplementation(() => {});
  });

  it('uploads a file and adds to fileList on success', async () => {
    const uploaded: FileUpload = {
      id: '1',
      name: 'test.txt',
      alt_name: null,
      description: null,
      tags: null,
      is_public: true,
      filename: 'test.txt',
      file_path: null,
      file_url: 'http://test.com/test.txt',
      file_size: '123',
      mime_type: 'text/plain',
      extension: 'txt',
      uploaded_by: { fullname: 'Test User', email: 'test@example.com', id: 'u1', role: 'user', permission: { canAccessAllAuditProjects: true } },
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
    };
    mockUploadMutate.mockImplementation(async (config, { onSuccess }) => {
      await act(async () => {
        onSuccess({ data: uploaded });
      });
      return Promise.resolve();
    });
    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    const { result, rerender } = renderHook(() => useUploadFile());
    await act(async () => {
      await result.current.uploadFile({
        file,
        onSuccess: vi.fn(),
        onError: vi.fn(),
        action: '',
        method: 'post',
      });
    });
    await Promise.resolve();
    rerender();
    await waitFor(() => {
      expect(result.current.fileList.length).toBe(1);
    });
    expect(result.current.fileList[0].name).toBe('test.txt');
    expect(result.current.fileList[0].url).toBe('http://test.com/test.txt');
  });

  it('calls onError and shows message on upload error', async () => {
    const { message } = require('antd');
    const errorSpy = vi.spyOn(message, 'error');
    mockUploadMutate.mockImplementation(async (config, { onError: onErr }) => {
      await act(async () => {
        onErr(new Error('fail'));
      });
      return Promise.resolve();
    });
    const file = new File(['fail'], 'fail.txt', { type: 'text/plain' });
    const onError = vi.fn();
    const { result, rerender } = renderHook(() => useUploadFile());
    await act(async () => {
      await result.current.uploadFile({
        file,
        onSuccess: vi.fn(),
        onError,
        action: '',
        method: 'post',
      });
    });
    await Promise.resolve();
    rerender();
    await waitFor(() => {
      expect(onError).toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalledWith('File upload failed');
    });
  });

  it('initializes with empty fileList', () => {
    const { result } = renderHook(() => useUploadFile());
    expect(result.current.fileList).toEqual([]);
  });

  it('removes a file from fileList', async () => {
    mockDeleteMutate.mockImplementation((config, { onSuccess }) => {
      onSuccess();
    });
    const { result } = renderHook(() => useUploadFile());
    const fileObj: UploadFile<FileUpload> = {
      uid: '1',
      name: 'test.txt',
      url: 'http://test.com/test.txt',
      status: 'done',
      response: { id: '1', name: 'test.txt', file_url: 'http://test.com/test.txt' } as FileUpload,
    };
    act(() => {
      result.current.fileList.push(fileObj);
    });
    await act(async () => {
      await result.current.removeFile(fileObj);
    });
    expect(result.current.fileList.length).toBe(0);
  });

  it('removes all files from fileList', async () => {
    mockDeleteMutate.mockImplementation((config, { onSuccess }) => {
      onSuccess();
    });
    const { result } = renderHook(() => useUploadFile());
    const fileA: UploadFile<FileUpload> = { uid: '1', name: 'a.txt', url: 'a', status: 'done', response: {} as FileUpload };
    const fileB: UploadFile<FileUpload> = { uid: '2', name: 'b.txt', url: 'b', status: 'done', response: {} as FileUpload };
    act(() => {
      result.current.fileList.push(fileA, fileB);
    });
    await act(async () => {
      await result.current.removeAllFiles();
    });
    expect(result.current.fileList.length).toBe(0);
  });

  it('getFileById returns correct file from fileList', async () => {
    const { result } = renderHook(() => useUploadFile());
    const fileA: UploadFile<FileUpload> = { uid: '1', name: 'a.txt', url: 'a', status: 'done', response: {} as FileUpload };
    const fileB: UploadFile<FileUpload> = { uid: '2', name: 'b.txt', url: 'b', status: 'done', response: {} as FileUpload };
    act(() => {
      result.current.fileList.push(fileA, fileB);
    });
    const found = await result.current.getFileById('2');
    expect(found?.name).toBe('b.txt');
  });

  it('getFilesByIds returns correct files and updates fileList', async () => {
    const { result } = renderHook(() => useUploadFile());
    const fileA: UploadFile<FileUpload> = { uid: '1', name: 'a.txt', url: 'a', status: 'done', response: {} as FileUpload };
    const fileB: UploadFile<FileUpload> = { uid: '2', name: 'b.txt', url: 'b', status: 'done', response: {} as FileUpload };
    act(() => {
      result.current.fileList.push(fileA, fileB);
    });
    await act(async () => {
      await result.current.getFilesByIds(['1', '2']);
    });
    expect(result.current.fileList.length).toBe(2);
    expect(result.current.fileList[0].name).toBe('a.txt');
    expect(result.current.fileList[1].name).toBe('b.txt');
  });
}); 