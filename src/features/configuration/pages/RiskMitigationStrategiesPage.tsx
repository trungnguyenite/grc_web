import { PlusSquareOutlined } from "@ant-design/icons";
import { RiskMitigationStrategyCreateDrawer } from "@features-configuration/components/RiskMitigationStrategies/CreateDrawer";
import { RiskMitigationStrategiesTable } from "@features-configuration/components/RiskMitigationStrategies/Table";
import { useTranslate } from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import { useUserPermissions } from "@shared-hooks";
import { Button, Flex, Typography } from "antd";
import { useState } from "react";

export const RiskMitigationStrategiesPage = () => {
  const [createOpen, setCreateOpen] = useState(false);
  const t = useTranslate();
  const { canChangeRiskRatings } =
    useUserPermissions();

  return (
    <UserPermissionAccessChecker requiredPermissions={["canChangeRiskRatings"]}>
      <Flex align="center" justify="space-between" style={{ marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          {t("risk_mitigation_strategies.title")}
        </Typography.Title>

        {canChangeRiskRatings() && (
          <Button
            type="primary"
            icon={<PlusSquareOutlined />}
            onClick={() => setCreateOpen(true)}
          >
            {t("common.create")}
          </Button>
        )}
      </Flex>

      <RiskMitigationStrategiesTable
        canChangeRiskRatings={canChangeRiskRatings()}
      />
      {canChangeRiskRatings() && (
        <RiskMitigationStrategyCreateDrawer
          open={createOpen}
          onClose={() => setCreateOpen(false)}
        />
      )}
    </UserPermissionAccessChecker>
  );
};
