import { PlusSquareOutlined, UserOutlined } from "@ant-design/icons";
import { useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import { TEAMS_MANAGEMENT_RESOURCE } from "@shared-constants";
import { useUserPermissions } from "@shared-hooks";
import { Button, Flex, Typography } from "antd";
import { useRef } from "react";
import {
  TeamManagementCreateDrawer,
  TeamManagementEditDrawer,
  TeamsManagementTable,
  UsersModal,
  UsersModalRef,
} from "../components";
import { TeamCreate, TeamUpdate } from "../types";

export const TeamsManagementPage = () => {
  const translate = useTranslate();
  const usersModalRef = useRef<UsersModalRef>(null);
  const { canChangeTeams, canChangeOrganizerSettings } =
    useUserPermissions();

  const hasChangeTeamsPermission = canChangeTeams();
  const hasChangeOrganizerSettingsPermission = canChangeOrganizerSettings();

  const {
    show: showCreateDrawer,
    close: closeCreateDrawer,
    drawerProps: createDrawerProps,
    formProps: createFormProps,
    saveButtonProps: createSaveButtonProps,
  } = useDrawerForm<TeamCreate>({
    resource: TEAMS_MANAGEMENT_RESOURCE.name,
    action: "create",
    redirect: false,
    queryOptions: {
      enabled: hasChangeTeamsPermission,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  // Edit drawer form hook
  const {
    show: showEditDrawer,
    close: closeEditDrawer,
    drawerProps: editDrawerProps,
    formProps: editFormProps,
    saveButtonProps: editSaveButtonProps,
  } = useDrawerForm<TeamUpdate>({
    resource: TEAMS_MANAGEMENT_RESOURCE.name,
    action: "edit",
    redirect: false,
    queryOptions: {
      enabled: hasChangeTeamsPermission,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  return (
    <UserPermissionAccessChecker requiredPermissions={["canChangeTeams"]}>
      <Flex justify="space-between">
        <Typography.Title level={3}>
          {translate("teams_management.title")}
        </Typography.Title>
        <Flex gap={8}>
          {hasChangeOrganizerSettingsPermission && (
            <Button
              icon={<UserOutlined />}
              onClick={() => usersModalRef.current?.show()}
            >
              {translate("teams_management.view_all_users", "View All Users")}
            </Button>
          )}
          {hasChangeTeamsPermission && (
            <Button
              type="primary"
              icon={<PlusSquareOutlined />}
              onClick={() => showCreateDrawer()}
            >
              {translate("common.create")}
            </Button>
          )}
        </Flex>
      </Flex>

      <TeamsManagementTable showEditDrawer={showEditDrawer} />

      {hasChangeTeamsPermission && (
        <TeamManagementCreateDrawer
          drawerProps={createDrawerProps}
          formProps={createFormProps}
          saveButtonProps={createSaveButtonProps}
          onClose={closeCreateDrawer}
        />
      )}

      {hasChangeTeamsPermission && (
        <TeamManagementEditDrawer
          drawerProps={editDrawerProps}
          formProps={editFormProps}
          saveButtonProps={editSaveButtonProps}
          onClose={closeEditDrawer}
        />
      )}

      {hasChangeOrganizerSettingsPermission && <UsersModal ref={usersModalRef} />}
    </UserPermissionAccessChecker>
  );
};
