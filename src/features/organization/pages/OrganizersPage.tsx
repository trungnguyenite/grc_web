import { PlusSquareOutlined } from "@ant-design/icons";
import { useTranslate } from "@refinedev/core";
import { Button, Flex, Typography } from "antd";
import { useState } from "react";
import { OrganizersCreateDrawer, OrganizersTable } from "../components";

export const OrganizersPage = () => {
  const translate = useTranslate();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Flex
        justify="space-between"
        align="center"
        style={{ marginBottom: 16 }}
        gap={16}
      >
        <Typography.Title level={3} style={{ marginBottom: 0 }}>
          {translate("organizers.title")}
        </Typography.Title>

        <Button
          type="primary"
          icon={<PlusSquareOutlined />}
          onClick={() => setOpen(true)}
        >
          {translate("common.create")}
        </Button>
      </Flex>

      <OrganizersTable />
      <OrganizersCreateDrawer open={open} onClose={() => setOpen(false)} />
    </>
  );
};
