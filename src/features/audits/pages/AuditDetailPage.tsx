import {
  ArrowLeftOutlined,
  FileExcelFilled,
  FileImageFilled,
  FileMarkdownFilled,
  FilePdfFilled,
  FileTextFilled,
  FileUnknownFilled,
  FileWordFilled,
  FileZipFilled,
  HistoryOutlined,
} from "@ant-design/icons";
import {
  AuditGeneralInfo,
  AuditWorkProgramsTable,
  WorkProgramCreateDrawer,
  WorkProgramDrawerRef,
} from "@features-audits/components";
import { useUploadFile } from "@features-audits/hooks";
import { AuditDetail } from "@features-audits/types";
import {
  LogEntriesModal,
  LogEntriesModalRef,
} from "@features-log-entries/components";
import { LogEntryModel } from "@features-log-entries/types";
import { FileField } from "@refinedev/antd";
import { useNavigation, useShow, useTranslate } from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import { useUserPermissions } from "@shared-hooks";
import { AUDIT_RESOURCE } from "@shared-constants";
import { formatStandardDate } from "@shared-utils";
import {
  Avatar,
  Button,
  Card,
  Col,
  Descriptions,
  Flex,
  List,
  Row,
  Spin,
  Typography,
} from "antd";
import { memo, useRef } from "react";
import { useParams } from "react-router";

export const AuditDetailPage = memo(() => {
  const { id } = useParams<{ id: string }>();
  const translate = useTranslate();
  const { goBack, list } = useNavigation();
  const workProgramDrawerRef = useRef<WorkProgramDrawerRef>(null);
  const logModalRef = useRef<LogEntriesModalRef>(null);
  const {
    canChangeAuditWorkPrograms,
    canViewBusinessUnits,
    canChangeAuditCriticalityRatings,
  } = useUserPermissions();
  const { fileList, getFilesByIds } = useUploadFile();

  const {
    query: { data, isLoading },
  } = useShow<AuditDetail>({
    resource: AUDIT_RESOURCE.name,
    id,
    queryOptions: {
      onSuccess: (data) => {
        const fileIds = data.data.initial_document_request?.split(",") ?? [];
        if (fileIds.length > 0 && fileIds.every((id) => !!id)) {
          getFilesByIds(fileIds);
        }
      },
    },
  });

  const audit = data?.data;

  const handleViewLogs = () => {
    if (id) {
      logModalRef.current?.show(
        LogEntryModel.INTERNAL_AUDIT,
        parseInt(id),
        translate("audits.logs.title", "Audit Activity Log")
      );
    }
  };

  const formatFileSize = (size?: string | null): string => {
    if (!size) return "-";
    const bytes = Number(size);
    if (isNaN(bytes)) return size;
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(2)} KB`;
    const mb = kb / 1024;
    if (mb < 1024) return `${mb.toFixed(2)} MB`;
    const gb = mb / 1024;
    return `${gb.toFixed(2)} GB`;
  };

  const getFileIcon = (extension?: string) => {
    switch ((extension || "").toLowerCase()) {
      case "pdf":
        return <FilePdfFilled style={{ color: "#E25555", fontSize: 20 }} />;
      case "doc":
      case "docx":
        return <FileWordFilled style={{ color: "#1D4CA7", fontSize: 20 }} />;
      case "xls":
      case "xlsx":
        return <FileExcelFilled style={{ color: "#037333", fontSize: 20 }} />;
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
      case "bmp":
      case "svg":
        return <FileImageFilled style={{ color: "#F5A623", fontSize: 20 }} />;
      case "zip":
      case "rar":
      case "7z":
        return <FileZipFilled style={{ color: "#BFA32C", fontSize: 20 }} />;
      case "txt":
        return <FileTextFilled style={{ color: "#595959", fontSize: 20 }} />;
      case "md":
        return (
          <FileMarkdownFilled style={{ color: "#595959", fontSize: 20 }} />
        );
      default:
        return <FileUnknownFilled style={{ color: "#8e8e8e", fontSize: 20 }} />;
    }
  };

  if (isLoading) {
    return (
      <Flex align="center" justify="center" style={{ height: "100vh" }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (!audit) {
    return (
      <Flex
        align="center"
        justify="center"
        style={{ height: "100vh" }}
        vertical
      >
        <Typography.Title level={4}>
          {translate("common.not_found")}
        </Typography.Title>
        <Button
          onClick={() => list(AUDIT_RESOURCE.name)}
          icon={<ArrowLeftOutlined />}
        >
          {translate("common.back")}
        </Button>
      </Flex>
    );
  }

  return (
    <UserPermissionAccessChecker
      requiredPermissions={[
        "canAccessAllAuditProjects",
        "canViewAssignedAuditsOnly",
      ]}
      requireAll={false}
    >
      <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
        <Flex align="center" gap={16}>
          <Button icon={<ArrowLeftOutlined />} onClick={goBack}>
            {translate("common.back")}
          </Button>
          <Typography.Title level={3} style={{ marginBottom: 0 }}>
            {translate("audits.audit_plans.details.title")}
          </Typography.Title>
        </Flex>
        <Button
          icon={<HistoryOutlined />}
          onClick={handleViewLogs}
          type="default"
        >
          {translate("common.view_logs", "View Logs")}
        </Button>
      </Flex>

      <AuditGeneralInfo
        audit={audit}
        canViewBusinessUnits={canViewBusinessUnits()}
      />

      <Card
        title={translate("audits.audit_plans.details.audit_team")}
        style={{ marginTop: 16 }}
      >
        <Descriptions
          column={{ xs: 1, sm: 1, md: 1, lg: 2, xl: 2, xxl: 2 }}
          layout="horizontal"
          bordered
        >
          <Descriptions.Item
            label={translate("audits.audit_plans.details.auditor")}
          >
            {audit.auditor?.email || "-"}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("audits.audit_plans.details.senior_auditor")}
          >
            {audit.senior_auditor?.email || "-"}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("audits.audit_plans.details.audit_coordinator")}
          >
            {audit.audit_coordinator?.email || "-"}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("audits.audit_plans.details.auditee")}
          >
            {audit.auditee?.email || "-"}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card
        title={translate("audits.audit_plans.details.scope_document")}
        style={{ marginTop: 16 }}
      >
        <Typography.Paragraph style={{ whiteSpace: "pre-wrap" }}>
          {audit.scope_of_work}
        </Typography.Paragraph>
      </Card>

      <Card
        title={translate("audits.audit_plans.details.initial_document_request")}
        style={{ marginTop: 16 }}
      >
        {fileList.length > 0 ? (
          <List
            dataSource={fileList}
            itemLayout="horizontal"
            renderItem={(file) => {
              const fileSize = formatFileSize(file.response?.file_size);
              const uploadDate = file.response?.created_at
                ? formatStandardDate(file.response.created_at)
                : "-";
              const fileExtension = file.response?.extension;
              const ownerProfile = file.response?.uploaded_by;
              const ownerName =
                ownerProfile?.fullname || ownerProfile?.email || "N/A";
              const ownerInitial = ownerName[0]?.toUpperCase() || "?";
              return (
                <List.Item key={file.uid} style={{ padding: "12px 0" }}>
                  <Row
                    align="middle"
                    style={{ width: "100%" }}
                    gutter={[8, 8]}
                    wrap
                  >
                    <Col xs={24} sm={2} style={{ textAlign: "center" }}>
                      {getFileIcon(fileExtension)}
                    </Col>
                    <Col xs={24} sm={7}>
                      <FileField src={file.url || ""} title={file.name} />
                    </Col>
                    <Col
                      xs={24}
                      sm={5}
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <Avatar
                        style={{
                          backgroundColor: "#e6f4ff",
                          color: "#1677ff",
                          fontWeight: 600,
                          fontSize: 14,
                        }}
                        size={28}
                      >
                        {ownerInitial}
                      </Avatar>
                      <span style={{ fontSize: 13 }}>{ownerName}</span>
                    </Col>
                    <Col xs={12} sm={5} style={{ fontSize: 13, color: "#888" }}>
                      {uploadDate}
                    </Col>
                    <Col xs={12} sm={5} style={{ fontSize: 13, color: "#888" }}>
                      {fileSize}
                    </Col>
                  </Row>
                </List.Item>
              );
            }}
            style={{ paddingLeft: 0 }}
          />
        ) : (
          <Typography.Paragraph>-</Typography.Paragraph>
        )}
      </Card>

      <AuditWorkProgramsTable
        auditId={id as string}
        workProgramDrawerRef={workProgramDrawerRef}
        canChangeAuditWorkPrograms={canChangeAuditWorkPrograms()}
        canChangeAuditCriticalityRatings={
          canChangeAuditCriticalityRatings()
        }
      />

      <WorkProgramCreateDrawer
        ref={workProgramDrawerRef}
        auditId={id as string}
      />

      <LogEntriesModal ref={logModalRef} />
    </UserPermissionAccessChecker>
  );
});
