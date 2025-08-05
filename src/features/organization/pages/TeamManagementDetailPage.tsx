import {
  ArrowLeftOutlined,
  CheckOutlined,
  CloseOutlined,
  HistoryOutlined,
  PlusSquareOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  LogEntriesModal,
  LogEntriesModalRef,
} from "@features-log-entries/components";
import { LogEntryModel } from "@features-log-entries/types";
import { useDrawerForm, useTable } from "@refinedev/antd";
import { useNavigation, useOne, useTranslate } from "@refinedev/core";
import {
  ActionsColumnTable,
  UserPermissionAccessChecker,
} from "@shared-components";
import {
  TEAMS_MANAGEMENT_RESOURCE,
  TEAMS_MANAGEMENT_SUB_RESOURCE_NAME,
} from "@shared-constants";
import { useUserPermissions } from "@shared-hooks";
import { formatStandardDate } from "@shared-utils";
import {
  Button,
  Card,
  Descriptions,
  Drawer,
  Flex,
  Form,
  Input,
  Table,
  Typography,
} from "antd";
import { memo, useRef, useState, useMemo } from "react";
import { useParams } from "react-router";
import { Team, TeamInvite, TeamMember, TeamMemberInvite } from "../types";
import { TEAM_PERMISSION_GROUPS } from "../constants/team-permissions";
import type { TeamPermissionKeys } from "../utils/permission-utils";

export const TeamManagementDetailPage = memo(() => {
  const { id } = useParams();
  const teamId = id ? parseInt(id) : null;
  const translate = useTranslate();
  const { goBack } = useNavigation();
  const { canChangeTeams } = useUserPermissions();
  const logModalRef = useRef<LogEntriesModalRef>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: teamData } = useOne<Team>({
    resource: TEAMS_MANAGEMENT_RESOURCE.name,
    id: teamId?.toString() ?? "",
    queryOptions: {
      enabled: !!teamId,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const { tableProps, tableQueryResult } = useTable<TeamMember>({
    resource: TEAMS_MANAGEMENT_RESOURCE.name,
    meta: {
      subResource: TEAMS_MANAGEMENT_SUB_RESOURCE_NAME.members,
      id: teamId,
    },
    queryOptions: {
      enabled: !!teamId,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const { tableProps: invitesTableProps } = useTable<TeamInvite>({
    resource: TEAMS_MANAGEMENT_RESOURCE.name,
    meta: {
      subResource: TEAMS_MANAGEMENT_SUB_RESOURCE_NAME.invites,
      id: teamId,
    },
    queryOptions: {
      enabled: !!teamId,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const {
    drawerProps,
    formProps,
    show: showAddMemberDrawer,
  } = useDrawerForm<TeamMemberInvite>({
    action: "create",
    resource: TEAMS_MANAGEMENT_RESOURCE.name,
    meta: {
      subResource: TEAMS_MANAGEMENT_SUB_RESOURCE_NAME.invites,
      id: teamId,
    },
    redirect: false,
    onMutationSuccess: () => {
      tableQueryResult.refetch();
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const team = teamData?.data;

  // Filter permissions based on search term
  const filteredGroups = useMemo(() => {
    if (!searchTerm.trim()) {
      return TEAM_PERMISSION_GROUPS;
    }

    const searchLower = searchTerm.toLowerCase();
    
    return TEAM_PERMISSION_GROUPS.map((group) => {
      const filteredPermissions = group.permissions.filter((permission) => {
        const permissionName = permission.name.toLowerCase();
        const translatedLabel = translate(permission.labelKey).toLowerCase();
        const groupTitle = translate(group.titleKey).toLowerCase();
        
        return (
          permissionName.includes(searchLower) ||
          translatedLabel.includes(searchLower) ||
          groupTitle.includes(searchLower)
        );
      });

      return {
        ...group,
        permissions: filteredPermissions,
      };
    }).filter((group) => group.permissions.length > 0);
  }, [searchTerm, translate]);

  const handleViewLogs = () => {
    if (id) {
      logModalRef.current?.show(
        LogEntryModel.TEAM,
        parseInt(id),
        translate("teams.logs.title", "Team Activity Log")
      );
    }
  };

  if (!team) return null;

  return (
    <UserPermissionAccessChecker requiredPermissions={["canChangeTeams"]}>
      <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
        <Flex align="center" gap={16}>
          <Button icon={<ArrowLeftOutlined />} onClick={goBack}>
            {translate("common.back")}
          </Button>
          <Typography.Title level={3} style={{ marginBottom: 0 }}>
            {translate("teams_management.view.title")}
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
          column={{ xs: 1, sm: 1, md: 1, lg: 2, xl: 2, xxl: 2 }}
          title={translate("teams_management.view.team_info")}
          layout="horizontal"
          bordered
        >
          <Descriptions.Item label={translate("teams_management.create.name")}>
            {team.name}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
          <Typography.Title level={5} style={{ marginBottom: 0 }}>
            {translate("teams_management.view.permissions")}
          </Typography.Title>
        </Flex>

        {/* Search Input */}
        <Input
          prefix={<SearchOutlined />}
          placeholder="Search permissions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          allowClear
          style={{ marginBottom: 16 }}
        />

        {/* Show search results count */}
        {searchTerm && (
          <div style={{ marginBottom: 16, color: '#666', fontSize: '14px' }}>
            Found {filteredGroups.reduce((total, group) => total + group.permissions.length, 0)} permissions
            {filteredGroups.length > 0 && ` in ${filteredGroups.length} categories`}
          </div>
        )}

        {/* Render filtered permission groups */}
        {filteredGroups.length > 0 ? (
          filteredGroups.map((group) => (
            <div key={group.key}>
              <Typography.Title level={5} style={{ marginTop: group === filteredGroups[0] ? 0 : 16 }}>
                {translate(group.titleKey)}
              </Typography.Title>
              <Descriptions
                column={{ xs: 1, sm: 1, md: 1, lg: 2, xl: 2, xxl: 2 }}
                layout="horizontal"
                bordered
                size="small"
                style={{ marginBottom: 16 }}
                labelStyle={{ width: '300px' }}
                contentStyle={{ textAlign: 'center' }}
              >
                {group.permissions.map((permission) => (
                  <Descriptions.Item
                    key={permission.name}
                    label={translate(permission.labelKey)}
                  >
                    {team[permission.name as TeamPermissionKeys] ? (
                      <CheckOutlined style={{ color: '#52c41a' }} />
                    ) : (
                      <CloseOutlined style={{ color: '#ff4d4f' }} />
                    )}
                  </Descriptions.Item>
                ))}
              </Descriptions>
            </div>
          ))
        ) : searchTerm ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px 20px', 
            color: '#999',
            fontStyle: 'italic'
          }}>
            No permissions found matching "{searchTerm}"
          </div>
        ) : null}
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
            {translate("teams_management.view.team_members")}
          </Typography.Title>
          {canChangeTeams() && (
            <Button
              type="primary"
              icon={<PlusSquareOutlined />}
              onClick={() => showAddMemberDrawer()}
            >
              {translate("teams_management.invite.add_member")}
            </Button>
          )}
        </Flex>
        <Table {...tableProps} rowKey="id" scroll={{ x: true }}>
          <Table.Column
            title={translate("teams_management.view.member_name")}
            dataIndex="fullname"
          />
          <Table.Column
            title={translate("teams_management.view.member_email")}
            dataIndex="email"
          />
          <Table.Column
            title={translate("teams_management.view.member_2fa")}
            dataIndex="require_2fa"
            render={(value) => (value ? <CheckOutlined /> : <CloseOutlined />)}
          />
          <Table.Column
            title={translate("common.actions")}
            fixed="right"
            render={(value) => (
              <ActionsColumnTable
                meta={{
                  subResource: TEAMS_MANAGEMENT_SUB_RESOURCE_NAME.members,
                  id: teamId,
                }}
                recordItemId={value.id}
                hasEdit={false}
                hasView={false}
                hasDelete={canChangeTeams()}
                resourceName={TEAMS_MANAGEMENT_RESOURCE.name}
              />
            )}
          />
        </Table>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <Typography.Title level={5}>
          {translate(
            "teams_management.pending_invites.title",
            "Pending Invites"
          )}
        </Typography.Title>
        <Table {...invitesTableProps} rowKey="id" scroll={{ x: true }}>
          <Table.Column
            title={translate("teams_management.pending_invites.email", "Email")}
            dataIndex="email"
          />
          <Table.Column
            title={translate(
              "teams_management.pending_invites.status",
              "Status"
            )}
            dataIndex="status"
            render={(status) => (
              <span
                style={{
                  color:
                    status === "pending"
                      ? "#faad14"
                      : status === "accepted"
                      ? "#52c41a"
                      : "#ff4d4f",
                  textTransform: "capitalize",
                }}
              >
                {status}
              </span>
            )}
          />
          <Table.Column
            title={translate(
              "teams_management.pending_invites.created_at",
              "Invited At"
            )}
            dataIndex="created_at"
            render={(date) => formatStandardDate(date)}
          />
          <Table.Column
            title={translate("common.actions")}
            fixed="right"
            render={(value) => (
              <ActionsColumnTable
                meta={{
                  subResource: TEAMS_MANAGEMENT_SUB_RESOURCE_NAME.invites,
                  id: teamId,
                }}
                recordItemId={value.id}
                hasEdit={false}
                hasView={false}
                hasDelete={canChangeTeams()}
                resourceName={TEAMS_MANAGEMENT_RESOURCE.name}
              />
            )}
          />
        </Table>
      </Card>

      {canChangeTeams() && (
        <Drawer
          {...drawerProps}
          title={translate("teams_management.invite.add_member")}
          width={400}
        >
          <Form {...formProps} layout="vertical">
            <Form.Item
              label={translate("teams_management.view.member_email")}
              name="email"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
              <Flex justify="end" gap={8}>
                <Button onClick={(e) => drawerProps.onClose?.(e)}>
                  {translate("common.cancel")}
                </Button>
                <Button type="primary" htmlType="submit">
                  {translate("common.submit")}
                </Button>
              </Flex>
            </Form.Item>
          </Form>
        </Drawer>
      )}

      <LogEntriesModal ref={logModalRef} />
    </UserPermissionAccessChecker>
  );
});
