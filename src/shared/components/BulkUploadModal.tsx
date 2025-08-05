import { memo, useState } from "react";
import { Modal, Upload, Button, Typography, Alert, Space, Divider } from "antd";
import { UploadOutlined, DownloadOutlined, InfoCircleOutlined } from "@ant-design/icons";
import { useTranslate, useNotification } from "@refinedev/core";
import type { UploadFile, UploadProps } from "antd";

const { Text, Title } = Typography;

type Props = {
  visible: boolean;
  onClose: () => void;
  onUpload: (file: File) => Promise<void>;
  title: string;
  templateUrl?: string;
  templateFileName?: string;
  uploadDescription?: string;
  acceptedFormats?: string[];
  maxFileSize?: number; // in MB
  loading?: boolean;
};

export const BulkUploadModal = memo(({
  visible,
  onClose,
  onUpload,
  title,
  templateUrl,
  templateFileName = "template.csv",
  uploadDescription,
  acceptedFormats = [".csv"],
  maxFileSize = 5,
  loading = false,
}: Props) => {
  const t = useTranslate();
  const { open } = useNotification();
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const handleUpload = async () => {
    if (fileList.length === 0) {
      open?.({
        type: "error",
        message: t("bulk_upload.no_file_selected", "Please select a file to upload"),
      });
      return;
    }

    const file = fileList[0].originFileObj;
    if (!file) {
      open?.({
        type: "error",
        message: t("bulk_upload.invalid_file", "Invalid file selected"),
      });
      return;
    }

    try {
      await onUpload(file);
      setFileList([]);
      onClose();
      open?.({
        type: "success",
        message: t("bulk_upload.success", "File uploaded successfully"),
      });
    } catch (error) {
      open?.({
        type: "error",
        message: t("bulk_upload.error", "Failed to upload file"),
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  const handleDownloadTemplate = () => {
    if (templateUrl) {
      const link = document.createElement('a');
      link.href = templateUrl;
      link.download = templateFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const uploadProps: UploadProps = {
    beforeUpload: (file) => {
      // Check file type
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      if (!acceptedFormats.includes(fileExtension)) {
        open?.({
          type: "error",
          message: t("bulk_upload.invalid_format", "Invalid file format"),
          description: t("bulk_upload.accepted_formats", `Accepted formats: ${acceptedFormats.join(', ')}`),
        });
        return false;
      }

      // Check file size
      const fileSizeMB = file.size / 1024 / 1024;
      if (fileSizeMB > maxFileSize) {
        open?.({
          type: "error",
          message: t("bulk_upload.file_too_large", "File too large"),
          description: t("bulk_upload.max_size", `Maximum file size: ${maxFileSize}MB`),
        });
        return false;
      }

      return false; // Prevent auto upload
    },
    fileList,
    onChange: ({ fileList: newFileList }) => {
      setFileList(newFileList.slice(-1)); // Keep only the last file
    },
    multiple: false,
    accept: acceptedFormats.join(','),
  };

  const handleCancel = () => {
    setFileList([]);
    onClose();
  };

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={handleCancel}
      width={600}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          {t("common.cancel", "Cancel")}
        </Button>,
        <Button
          key="upload"
          type="primary"
          onClick={handleUpload}
          loading={loading}
          disabled={fileList.length === 0}
          icon={<UploadOutlined />}
        >
          {t("bulk_upload.upload_button", "Upload File")}
        </Button>,
      ]}
    >
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        {/* Template Download Section */}
        {templateUrl && (
          <div>
            <Title level={5}>
              <DownloadOutlined /> {t("bulk_upload.download_template", "Download Template")}
            </Title>
            <Text type="secondary">
              {t("bulk_upload.template_description", "Download the CSV template to ensure your data is formatted correctly.")}
            </Text>
            <br />
            <Button
              type="link"
              icon={<DownloadOutlined />}
              onClick={handleDownloadTemplate}
              style={{ padding: 0, marginTop: 8 }}
            >
              {templateFileName}
            </Button>
          </div>
        )}

        <Divider />

        {/* Upload Section */}
        <div>
          <Title level={5}>
            <UploadOutlined /> {t("bulk_upload.upload_file", "Upload File")}
          </Title>
          {uploadDescription && (
            <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
              {uploadDescription}
            </Text>
          )}
          
          <Upload.Dragger {...uploadProps}>
            <p className="ant-upload-drag-icon">
              <UploadOutlined />
            </p>
            <p className="ant-upload-text">
              {t("bulk_upload.drag_text", "Click or drag file to this area to upload")}
            </p>
            <p className="ant-upload-hint">
              {t("bulk_upload.drag_hint", `Support for ${acceptedFormats.join(', ')} files up to ${maxFileSize}MB`)}
            </p>
          </Upload.Dragger>
        </div>

        {/* Information Section */}
        <Alert
          message={t("bulk_upload.info_title", "Important Information")}
          description={
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>{t("bulk_upload.info_1", "Ensure your CSV file follows the exact format shown in the template")}</li>
              <li>{t("bulk_upload.info_2", "The first row should contain column headers")}</li>
              <li>{t("bulk_upload.info_3", "Empty rows will be skipped")}</li>
              <li>{t("bulk_upload.info_4", "Existing records with the same identifier will be updated")}</li>
            </ul>
          }
          type="info"
          icon={<InfoCircleOutlined />}
          showIcon
        />
      </Space>
    </Modal>
  );
});