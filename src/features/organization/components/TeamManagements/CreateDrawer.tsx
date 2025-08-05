import { SaveButtonProps } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import {
  Button,
  Drawer,
  DrawerProps,
  FormProps,
  Space,
} from "antd";
import { TeamManagementForm } from "./Form";

type TeamManagementCreateDrawerProps = {
  drawerProps: DrawerProps;
  formProps: FormProps;
  saveButtonProps: SaveButtonProps;
  onClose: () => void;
};

export const TeamManagementCreateDrawer = ({
  drawerProps,
  formProps,
  saveButtonProps,
  onClose,
}: TeamManagementCreateDrawerProps) => {
  const translate = useTranslate();

  return (
    <Drawer
      {...drawerProps}
      title={translate("teams_management.create.title")}
      width={500}
      destroyOnClose
    >
      <TeamManagementForm formProps={formProps} />
      <Space>
        <Button onClick={onClose}>{translate("common.cancel")}</Button>
        <Button {...saveButtonProps} type="primary">
          {translate("common.submit")}
        </Button>
      </Space>
    </Drawer>
  );
};
