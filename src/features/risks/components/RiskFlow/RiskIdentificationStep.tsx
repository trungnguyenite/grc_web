import { RisksTable, RiskCreateDrawer, RiskEditDrawer } from "@features-risks/components";
import { RiskFlowContextType } from "./types";
import { RiskFlowNavigation } from "./RiskFlowNavigation";

type Props = {
  context: RiskFlowContextType;
  canEditRisks: boolean;
  canDeleteRisks: boolean;
};

export const RiskIdentificationStep = ({ context, canEditRisks, canDeleteRisks }: Props) => {
  const {
    selectedRisk,
    createDrawerOpen,
    editDrawerId,
    setSelectedRisk,
    setCreateDrawerOpen,
    setEditDrawerId,
  } = context;

  return (
    <>
      <RisksTable
        setEditDrawerId={setEditDrawerId}
        onRowSelectionChange={(_selectedRowKeys, selectedRows) => {
          setSelectedRisk(selectedRows[0]);
        }}
        defaultSelectedRowKeys={
          selectedRisk ? [selectedRisk.id] : undefined
        }
        handleCreateButtonClick={() => {
          setCreateDrawerOpen(true);
        }}
        canEditRisks={canEditRisks}
        canDeleteRisks={canDeleteRisks}
      />
      <RiskCreateDrawer 
        open={createDrawerOpen} 
        onClose={() => setCreateDrawerOpen(false)} 
      />
      <RiskEditDrawer
        id={editDrawerId}
        open={!!editDrawerId}
        onClose={() => setEditDrawerId(null)}
      />
      <RiskFlowNavigation context={context} />
    </>
  );
};