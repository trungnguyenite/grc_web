import { useCustomMutation } from "@refinedev/core";
import { useState, useCallback } from "react";
import type { HttpError } from "@refinedev/core";

type BulkUploadOptions = {
  endpoint: string;
  onSuccess?: () => void;
  onError?: (error: HttpError) => void;
};

type BulkUploadResult = {
  uploadFile: (file: File) => Promise<void>;
  isLoading: boolean;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
};

export const useBulkUpload = ({
  endpoint,
  onSuccess,
  onError,
}: BulkUploadOptions): BulkUploadResult => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { mutate: bulkUpload, isLoading } = useCustomMutation();

  const uploadFile = useCallback(
    async (file: File): Promise<void> => {
      const formData = new FormData();
      formData.append("file", file);

      return new Promise<void>((resolve, reject) => {
        bulkUpload(
          {
            url: endpoint,
            method: "post",
            values: formData,
            // Let the browser set Content-Type automatically for FormData
          },
          {
            onSuccess: () => {
              onSuccess?.();
              resolve();
            },
            onError: (error: HttpError) => {
              onError?.(error);
              reject(error);
            },
          }
        );
      });
    },
    [bulkUpload, endpoint, onSuccess, onError]
  );

  const openModal = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  return {
    uploadFile,
    isLoading,
    isModalOpen,
    openModal,
    closeModal,
  };
};