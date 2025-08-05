import {
  ArrowLeftOutlined,
  HistoryOutlined,
  PlusSquareOutlined,
} from "@ant-design/icons";
import {
  LogEntriesModal,
  LogEntriesModalRef,
} from "@features-log-entries/components";
import { LogEntryModel } from "@features-log-entries/types";
import { useDrawerForm, useTable } from "@refinedev/antd";
import {
  useNavigation,
  useOne,
  useSelect,
  useTranslate,
} from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components";
import {
  BUSINESS_UNITS_RESOURCE,
  BUSINESS_UNITS_SUB_RESOURCE_NAME,
  USERS_RESOURCE,
} from "@shared-constants";
import { Profile } from "@shared-types";
import {
  Button,
  Card,
  Descriptions,
  Drawer,
  Flex,
  Form,
  Select,
  Table,
  Typography,
} from "antd";
import { memo, useRef } from "react";
import { useParams } from "react-router";
import {
  ProcessCreateDrawer,
  ProcessCreateDrawerRef,
  ProcessTable,
} from "../components";
import {
  BusinessUnit,
  BusinessUnitMember,
  BusinessUnitMemberInvite,
} from "../types";

export const BusinessUnitDetailPage = memo(() => {
  const { id } = useParams();
  const { goBack } = useNavigation();
  const processCreateDrawerRef = useRef<ProcessCreateDrawerRef>(null);
  const logModalRef = useRef<LogEntriesModalRef>(null);
  const businessUnitId = id ? parseInt(id) : null;
  const translate = useTranslate();

  const { data } = useOne<BusinessUnit>({
    id: businessUnitId ?? 0,
    queryOptions: {
      enabled: !!businessUnitId,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const businessUnit = data?.data;

  const handleViewLogs = () => {
    if (id) {
      logModalRef.current?.show(
        LogEntryModel.BUSINESS_UNIT,
        parseInt(id),
        translate("business_units.logs.title", "Business Unit Activity Log")
      );
    }
  };

  // Members Table
  const {
    tableProps: membersTableProps,
    tableQueryResult: membersTableQueryResult,
  } = useTable<BusinessUnitMember>({
    resource: BUSINESS_UNITS_RESOURCE.name,
    meta: {
      subResource: BUSINESS_UNITS_SUB_RESOURCE_NAME.members,
      id: businessUnitId,
    },
    queryOptions: {
      enabled: !!businessUnitId,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  // User Selection
  const userSelectProps = useSelect<Profile>({
    resource: USERS_RESOURCE.name,
    optionLabel: (record) => `${record.fullname} (${record.email})`,
    optionValue: "email",
    queryOptions: {
      enabled: !!businessUnitId,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  // Invite Drawer
  const {
    drawerProps: inviteDrawerProps,
    formProps: inviteFormProps,
    show: showInviteDrawer,
  } = useDrawerForm<BusinessUnitMemberInvite>({
    action: "create",
    resource: BUSINESS_UNITS_RESOURCE.name,
    meta: {
      subResource: BUSINESS_UNITS_SUB_RESOURCE_NAME.invites,
      id: businessUnitId,
    },
    redirect: false,
    onMutationSuccess: () => {
      membersTableQueryResult.refetch();
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  if (!businessUnit) return null;

  return (
    <>
      <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
        <Flex align="center" gap={16}>
          <Button icon={<ArrowLeftOutlined />} onClick={goBack}>
            {translate("common.back")}
          </Button>
          <Typography.Title level={3} style={{ marginBottom: 0 }}>
            {translate("business_units.detail.title")}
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

      <Card>
        <Descriptions
          title={translate("business_units.detail.info")}
          column={{ xs: 1, sm: 1, md: 1, lg: 2, xl: 2, xxl: 2 }}
          layout="horizontal"
          bordered
        >
          <Descriptions.Item label={translate("business_units.detail.name")}>
            {businessUnit.name}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("business_units.detail.description")}
          >
            {businessUnit.description}
          </Descriptions.Item>
          <Descriptions.Item
            label={translate("business_units.detail.contact_user")}
          >
            {businessUnit.contact_user
              ? `${businessUnit.contact_user.fullname} (${businessUnit.contact_user.email})`
              : "-"}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <Flex
          justify="space-between"
          align="center"
          style={{
            marginBottom: 16,
          }}
        >
          <Typography.Title level={5}>
            {translate("business_units.detail.processes")}
          </Typography.Title>

          <Button
            type="primary"
            onClick={() => {
              processCreateDrawerRef.current?.show();
            }}
            icon={<PlusSquareOutlined />}
          >
            {translate("common.create")}
          </Button>
        </Flex>

        <ProcessTable businessUnitId={businessUnitId} />
      </Card>

      <Card style={{ marginTop: 16 }}>
        <Flex
          justify="space-between"
          align="center"
          style={{ marginBottom: 16 }}
        >
          <Typography.Title level={5}>
            {translate("business_units.detail.members")}
          </Typography.Title>
          <Button
            type="primary"
            icon={<PlusSquareOutlined />}
            onClick={() => showInviteDrawer()}
          >
            {translate("business_units.members.invite")}
          </Button>
        </Flex>
        <Table {...membersTableProps} rowKey="id" scroll={{ x: true }}>
          <Table.Column
            title={translate("business_units.members.name")}
            dataIndex="fullname"
          />
          <Table.Column
            title={translate("business_units.members.email")}
            dataIndex="email"
          />
          <Table.Column
            title={translate("common.actions")}
            fixed="right"
            render={(_, record: BusinessUnitMember) => (
              <ActionsColumnTable
                meta={{
                  subResource: BUSINESS_UNITS_SUB_RESOURCE_NAME.members,
                  id: businessUnitId,
                }}
                recordItemId={record.id}
                hasEdit={false}
                hasView={false}
                resourceName={BUSINESS_UNITS_RESOURCE.name}
              />
            )}
          />
        </Table>
      </Card>
      <Drawer
        {...inviteDrawerProps}
        title={translate("business_units.members.add_member")}
        width={400}
      >
        <Form {...inviteFormProps} layout="vertical">
          <Form.Item
            label={translate("business_units.members.email")}
            name="email"
            rules={[{ required: true }]}
          >
            <Select
              {...userSelectProps}
              showSearch
              placeholder={translate("business_units.members.email")}
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
            <Flex justify="end" gap={8}>
              <Button onClick={(e) => inviteDrawerProps.onClose?.(e)}>
                {translate("common.cancel")}
              </Button>
              <Button type="primary" htmlType="submit">
                {translate("common.submit")}
              </Button>
            </Flex>
          </Form.Item>
        </Form>
      </Drawer>

      <ProcessCreateDrawer
        ref={processCreateDrawerRef}
        businessUnitId={businessUnitId}
      />

      <LogEntriesModal ref={logModalRef} />
    </>
  );
});
