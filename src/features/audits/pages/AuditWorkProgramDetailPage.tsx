import { ArrowLeftOutlined, HistoryOutlined } from "@ant-design/icons";
import {
  AuditTestsTable,
  AuditWorkProgramCriticalityColumnRenderer,
  ObservationsTable,
  WorkProgramEditDrawer,
  WorkProgramEditDrawerRef,
  WorkProgramGeneralInfo,
} from "@features-audits/components";
import { AuditWorkProgramDetail } from "@features-audits/types";
import {
  AuditCriticality,
  AuditMeasurementClass,
} from "@features-configuration/types";
import { useList, useNavigation, useShow, useTranslate } from "@refinedev/core";
import {
  AUDIT_CRITICALITIES_RESOURCE,
  AUDIT_MEASUREMENT_CLASSES_RESOURCE,
  AUDIT_RESOURCE,
  AUDIT_SUB_RESOURCE_NAME,
} from "@shared-constants";
import {
  Button,
  Card,
  Descriptions,
  Flex,
  Spin,
  Table,
  Typography,
} from "antd";
import { memo, useMemo, useRef } from "react";
import { useParams } from "react-router";
import { LogEntriesModal, LogEntriesModalRef } from "@features-log-entries/components";
import { LogEntryModel } from "@features-log-entries/types";

export const AuditWorkProgramDetailPage = memo(() => {
  const { id, auditId } = useParams<{ id: string; auditId: string }>();
  const translate = useTranslate();
  const { goBack } = useNavigation();
  const workProgramEditDrawerRef = useRef<WorkProgramEditDrawerRef>(null);
  const logModalRef = useRef<LogEntriesModalRef>(null);

  const {
    query: { data, isLoading },
  } = useShow<AuditWorkProgramDetail>({
    resource: `internal-${AUDIT_RESOURCE.name}`,
    id,
    meta: {
      subResource: AUDIT_SUB_RESOURCE_NAME.workPrograms,
      id: auditId,
    },
  });

  const { data: criticalitiesData } = useList<AuditCriticality>({
    resource: AUDIT_CRITICALITIES_RESOURCE.name,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const criticalities = useMemo(
    () => criticalitiesData?.data ?? [],
    [criticalitiesData]
  );

  const { data: measurementClassesData } = useList<AuditMeasurementClass>({
    resource: AUDIT_MEASUREMENT_CLASSES_RESOURCE.name,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const measurementClasses = useMemo(
    () => measurementClassesData?.data ?? [],
    [measurementClassesData]
  );

  const workProgram = useMemo(() => data?.data, [data]);

  // Find the selected measurement properties based on the work program's audit_measurement_properties
  const selectedProperties = useMemo(() => {
    if (!workProgram || !measurementClasses.length) return [];

    const result: { class: string; property: string }[] = [];

    measurementClasses.forEach((measurementClass) => {
      const selectedProperty = measurementClass.properties.find((property) =>
        workProgram.audit_measurement_properties.some(
          (p) => p.id === property.id
        )
      );

      if (selectedProperty) {
        result.push({
          class: measurementClass.name,
          property: selectedProperty.name,
        });
      }
    });

    return result;
  }, [workProgram, measurementClasses]);

  const handleEdit = () => {
    if (!workProgramEditDrawerRef.current || !id) return;
    workProgramEditDrawerRef.current.show(Number(id));
  };

  const handleViewLogs = () => {
    if (id) {
      logModalRef.current?.show(
        LogEntryModel.AUDIT_TESTING,
        parseInt(id),
        translate('audits.work_programs.logs.title', 'Work Program Activity Log')
      );
    }
  };

  if (isLoading) {
    return (
      <Flex align="center" justify="center" style={{ height: "100vh" }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (!workProgram) {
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
        <Button onClick={goBack} icon={<ArrowLeftOutlined />}>
          {translate("common.back")}
        </Button>
      </Flex>
    );
  }

  return (
    <>
      <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
        <Flex align="center" gap={16}>
          <Button icon={<ArrowLeftOutlined />} onClick={goBack}>
            {translate("common.back")}
          </Button>
          <Typography.Title level={3} style={{ marginBottom: 0 }}>
            {translate("audits.work_programs.detail.title")}
          </Typography.Title>
        </Flex>
        <Flex gap={8}>
          <Button 
            icon={<HistoryOutlined />} 
            onClick={handleViewLogs}
            type="default"
          >
            {translate("common.view_logs", "View Logs")}
          </Button>
          <Button type="primary" onClick={handleEdit}>
            {translate("common.edit")}
          </Button>
        </Flex>
      </Flex>

      <WorkProgramGeneralInfo workProgram={workProgram} />

      <Card
        title={translate("audits.work_programs.detail.test_of_control")}
        style={{ marginTop: 16 }}
      >
        <Typography.Paragraph style={{ whiteSpace: "pre-wrap" }}>
          {workProgram.test_of_control}
        </Typography.Paragraph>
      </Card>

      <Card
        title={translate("audits.work_programs.detail.measurements")}
        style={{ marginTop: 16 }}
      >
        <Descriptions
          column={{ xs: 1, sm: 1, md: 1, lg: 2, xl: 2, xxl: 2 }}
          layout="horizontal"
        >
          {selectedProperties.map((item, index) => (
            <Descriptions.Item key={index} label={item.class}>
              {item.property}
            </Descriptions.Item>
          ))}
        </Descriptions>
      </Card>

      <Card
        title={translate("audits.work_programs.detail.criticalities")}
        style={{ marginTop: 16 }}
      >
        <Table dataSource={criticalities} rowKey="id" pagination={false}>
          <Table.Column
            title={translate("audit_criticalities.table.name")}
            dataIndex="name"
          />
          <Table.Column
            title={translate("audit_criticalities.table.value")}
            render={(_, record: AuditCriticality) => (
              <AuditWorkProgramCriticalityColumnRenderer
                criticality={record}
                auditWorkProgram={workProgram}
                measurementClasses={measurementClasses}
              />
            )}
          />
        </Table>
      </Card>

      <AuditTestsTable
        auditId={auditId as string}
        workProgramId={id as string}
      />

      <ObservationsTable
        auditId={auditId as string}
        workProgramId={id as string}
      />

      <WorkProgramEditDrawer
        ref={workProgramEditDrawerRef}
        auditId={auditId as string}
      />

      <LogEntriesModal ref={logModalRef} />
    </>
  );
});
