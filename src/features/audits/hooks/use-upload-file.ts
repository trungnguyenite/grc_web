import { useCustomMutation, useTranslate } from "@refinedev/core";
import { FILE_UPLOAD_RESOURCE } from "@shared-constants";
import { FileUpload } from "@shared-types";
import { authApiGet, getResourceEnpoint } from "@shared-utils";
import { message, Upload, UploadFile } from "antd";
import { ComponentProps, useMemo, useState } from "react";

import { useCallback } from "react";

export const useUploadFile = () => {
  const { mutate: uploadMutate } = useCustomMutation<FileUpload>();
  const { mutate: deleteMutate } = useCustomMutation<Record<string, unknown>>();
  const [fileList, setFileList] = useState<UploadFile<FileUpload>[]>([]);
  const translate = useTranslate();

  const uploadFile: ComponentProps<typeof Upload.Dragger>["customRequest"] =
    useCallback(
      ({
        file,
        onSuccess,
        onError,
      }: Parameters<
        NonNullable<ComponentProps<typeof Upload.Dragger>["customRequest"]>
      >[0]) => {
        const formData = new FormData();
        formData.append("file", file);
        uploadMutate(
          {
            url: `${FILE_UPLOAD_RESOURCE.name}/`,
            method: "post",
            values: formData,
            config: { headers: { "Content-Type": "multipart/form-data" } },
          },
          {
            onSuccess: (response) => {
              const uploaded = response.data;
              setFileList((prev) => [
                ...prev,
                {
                  uid: uploaded.id,
                  name: uploaded.name,
                  status: "done",
                  url: uploaded.file_url ?? undefined,
                  response: uploaded,
                },
              ]);
              onSuccess && onSuccess(uploaded, file);
            },
            onError: (err) => {
              message.error("File upload failed");
              onError && onError(err as unknown as Error);
            },
          }
        );
      },
      [uploadMutate]
    );

  const removeFile = useCallback(
    (file: UploadFile<FileUpload>) => {
      return new Promise<boolean>((resolve) => {
        deleteMutate(
          {
            url: `${FILE_UPLOAD_RESOURCE.name}/${file.uid}/`,
            method: "delete",
            values: {},
          },
          {
            onSuccess: () => {
              setFileList((prev) => prev.filter((f) => f.uid !== file.uid));
              resolve(true);
            },
            onError: () => {
              message.error(
                translate("audits.fields.delete_file_failed") || "Delete failed"
              );
              resolve(false);
            },
          }
        );
      });
    },
    [deleteMutate, translate]
  );

  const removeAllFiles = useCallback(async () => {
    await Promise.all(fileList.map((f) => removeFile(f)));
    setFileList([]);
  }, [fileList, removeFile]);

  const emptyFileList = useCallback(() => {
    setFileList([]);
  }, []);

  const getFileById = useCallback(
    async (id: string) => {
      const clienFile = fileList.find((f) => f.uid === id);
      if (clienFile) {
        return clienFile;
      }

      try {
        const res = await authApiGet<FileUpload>({
          url: `${getResourceEnpoint(FILE_UPLOAD_RESOURCE.name)}/${id}/`,
        });
        const file = res.data;
        return {
          uid: file.id,
          name: file.name,
          status: "done" as const,
          url: file.file_url ?? undefined,
          response: file,
        };
      } catch {
        return undefined;
      }
    },
    [fileList]
  );

  const getFilesByIds = useCallback(
    async (ids: string[]) => {
      const files = await Promise.all(ids.map((id) => getFileById(id)));
      setFileList(files.filter(Boolean) as UploadFile<FileUpload>[]);
    },
    [getFileById]
  );

  const val = useMemo(
    () => ({
      fileList,
      uploadFile,
      removeFile,
      removeAllFiles,
      emptyFileList,
      getFileById,
      getFilesByIds,
    }),
    [
      fileList,
      uploadFile,
      removeFile,
      removeAllFiles,
      emptyFileList,
      getFileById,
      getFilesByIds,
    ]
  );

  return val;
};
