import {
  AuditOutlined,
  ExperimentOutlined,
  EyeOutlined,
  FileSyncOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { ObservationsTable } from "@features-audits/components";
import {
  AuditCreateDrawer,
  AuditCreateDrawerRef,
  AuditGeneralInfo,
  AuditTable,
} from "@features-audits/components/Audits";
import { AuditTestsTable } from "@features-audits/components/Tests";
import {
  AuditWorkProgramsTable,
  WorkProgramCreateDrawer,
  WorkProgramDrawerRef,
  WorkProgramGeneralInfo,
} from "@features-audits/components/WorkPrograms";
import { Audit, AuditWorkProgramDetail } from "@features-audits/types";
import { useTranslate } from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import { useUserPermissions } from "@shared-hooks";

import {
  Badge,
  Button,
  Card,
  Flex,
  message,
  Progress,
  Spin,
  Steps,
  Typography,
} from "antd";
import { useCallback, useRef, useState, useTransition } from "react";

enum AuditFlowStep {
  AUDIT_PLANS = 0,
  AUDIT_WORK_PROGRAMS = 1,
  AUDIT_TESTS = 2,
  AUDIT_OBSERVATIONS = 3,
}

export const AuditFlowPage = () => {
  const translate = useTranslate();
  const [current, setCurrent] = useState<AuditFlowStep>(
    AuditFlowStep.AUDIT_PLANS
  );
  const [isSetCurrentPending, startSetCurrentTransition] = useTransition();
  const workProgramDrawerRef = useRef<WorkProgramDrawerRef>(null);
  const createInternalDrawerRef = useRef<AuditCreateDrawerRef>(null);
  const [selectedAudit, setSelectedAudit] = useState<Audit | null>(null);
  const [selectedWorkProgram, setSelectedWorkProgram] =
    useState<AuditWorkProgramDetail | null>(null);

  const {
    canCreateAudits,
    canEditAudits,
    canDeleteAudits,
    canChangeAuditWorkPrograms,
    canChangeBusinessUnits,
    canChangeOrganizerSettings,
    canViewBusinessUnits,
    canChangeAuditCriticalityRatings,
  } = useUserPermissions();

  const handleChangeStep = useCallback(
    (value: AuditFlowStep) => {
      // Allow going backward to any completed step
      if (value < current) {
        startSetCurrentTransition(() => {
          setCurrent(value);
        });
        return;
      }

      // Check requirements for moving forward
      if (value !== AuditFlowStep.AUDIT_PLANS && !selectedAudit) {
        message.warning(translate("audit_flow.warnings.select_audit"));
        return;
      }

      if (
        (value === AuditFlowStep.AUDIT_TESTS ||
          value === AuditFlowStep.AUDIT_OBSERVATIONS) &&
        !selectedWorkProgram
      ) {
        message.warning(translate("audit_flow.warnings.select_work_program"));
        return;
      }

      // Allow moving to the next step or same step
      if (value <= current + 1) {
        startSetCurrentTransition(() => {
          setCurrent(value);
        });
      } else {
        // Show guidance for skipping ahead
        let warningMessage = "";
        if (value === AuditFlowStep.AUDIT_WORK_PROGRAMS && !selectedAudit) {
          warningMessage = translate("audit_flow.warnings.select_audit");
        } else if (
          value === AuditFlowStep.AUDIT_TESTS &&
          !selectedWorkProgram
        ) {
          warningMessage = translate("audit_flow.warnings.select_work_program");
        } else if (
          value === AuditFlowStep.AUDIT_OBSERVATIONS &&
          !selectedWorkProgram
        ) {
          warningMessage = translate("audit_flow.warnings.select_work_program");
        } else {
          warningMessage = "Please complete the previous steps first";
        }
        message.warning(warningMessage);
      }
    },
    [current, selectedAudit, selectedWorkProgram, translate]
  );

  // Calculate progress percentage
  const progressPercentage = ((current + 1) / 4) * 100;

  // Helper function to get step description
  const getStepDescription = (step: AuditFlowStep) => {
    switch (step) {
      case AuditFlowStep.AUDIT_PLANS:
        return "Select and configure audit plans";
      case AuditFlowStep.AUDIT_WORK_PROGRAMS:
        return "Define work programs and procedures";
      case AuditFlowStep.AUDIT_TESTS:
        return "Execute tests and document results";
      case AuditFlowStep.AUDIT_OBSERVATIONS:
        return "Record observations and findings";
      default:
        return "";
    }
  };

  // Navigation functions
  const handlePreviousStep = useCallback(() => {
    if (current > 0) {
      handleChangeStep(current - 1);
    }
  }, [current, handleChangeStep]);

  const handleNextStep = useCallback(() => {
    if (current < 3) {
      handleChangeStep(current + 1);
    }
  }, [current, handleChangeStep]);

  // Check if next step is available
  const canGoNext = useCallback(() => {
    if (current === AuditFlowStep.AUDIT_PLANS) {
      return selectedAudit !== null;
    }
    if (current === AuditFlowStep.AUDIT_WORK_PROGRAMS) {
      return selectedWorkProgram !== null;
    }
    return current < 3;
  }, [current, selectedAudit, selectedWorkProgram]);

  return (
    <UserPermissionAccessChecker
      requiredPermissions={[
        "canAccessAllAuditProjects",
        "canViewAssignedAuditsOnly",
        "canViewAudits",
      ]}
    >
      {/* Enhanced Step Navigation Card */}
      <Card
        style={{
          marginBottom: 24,
          borderRadius: 12,
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
          border: "1px solid #f0f0f0",
        }}
        styles={{ body: { padding: "24px" } }}
      >
        {/* Progress Header */}
        <Flex
          justify="space-between"
          align="center"
          style={{ marginBottom: 16 }}
        >
          <div>
            <Typography.Title level={4} style={{ margin: 0, color: "#1f2937" }}>
              Audit Flow Progress
            </Typography.Title>
            <Typography.Text type="secondary" style={{ fontSize: 14 }}>
              {getStepDescription(current)}
            </Typography.Text>
          </div>
          <div style={{ textAlign: "right" }}>
            <Progress
              percent={progressPercentage}
              size="small"
              style={{ minWidth: 200, marginBottom: 4 }}
              strokeColor={{
                "0%": "#1890ff",
                "100%": "#52c41a",
              }}
            />
            <Typography.Text style={{ fontSize: 12, color: "#6b7280" }}>
              Step {current + 1} of 4 • {Math.round(progressPercentage)}%
              Complete
            </Typography.Text>
          </div>
        </Flex>

        {/* Enhanced Steps Component */}
        <Steps
          type="navigation"
          current={current}
          onChange={handleChangeStep}
          style={{
            marginTop: 8,
          }}
          items={[
            {
              status:
                current == 0 ? "process" : current > 0 ? "finish" : "wait",
              title: (
                <Flex align="center" gap={8}>
                  <span>{translate("audit_flow.steps.audits")}</span>
                  {selectedAudit && (
                    <Badge
                      count={1}
                      size="small"
                      style={{
                        backgroundColor: "#52c41a",
                        fontSize: "10px",
                        height: "18px",
                        minWidth: "18px",
                        lineHeight: "18px",
                        borderRadius: "50%",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 0,
                      }}
                    />
                  )}
                </Flex>
              ),
              icon: <AuditOutlined />,
              disabled: isSetCurrentPending,
            },
            {
              status:
                current == 1 ? "process" : current > 1 ? "finish" : "wait",
              title: (
                <Flex align="center" gap={8}>
                  <span>{translate("audit_flow.steps.work_programs")}</span>
                  {selectedWorkProgram && (
                    <Badge
                      count={1}
                      size="small"
                      style={{
                        backgroundColor: "#52c41a",
                        fontSize: "10px",
                        height: "18px",
                        minWidth: "18px",
                        lineHeight: "18px",
                        borderRadius: "50%",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 0,
                      }}
                    />
                  )}
                </Flex>
              ),
              icon: <FileSyncOutlined />,
              disabled: isSetCurrentPending,
            },
            {
              status:
                current == 2 ? "process" : current > 2 ? "finish" : "wait",
              title: translate("audit_flow.steps.tests"),
              icon: <ExperimentOutlined />,
              disabled: isSetCurrentPending,
            },
            {
              status:
                current == 3 ? "process" : current > 3 ? "finish" : "wait",
              title: translate("audit_flow.steps.observations"),
              icon: <EyeOutlined />,
              disabled: isSetCurrentPending,
            },
          ]}
        />

        {/* Selected Items Summary */}
        {(selectedAudit || selectedWorkProgram) && (
          <Flex
            gap={16}
            style={{
              marginTop: 20,
              padding: "12px 16px",
              backgroundColor: "#f8fafc",
              borderRadius: 8,
              border: "1px solid #e2e8f0",
            }}
          >
            {selectedAudit && (
              <div>
                <Typography.Text
                  strong
                  style={{ fontSize: 12, color: "#374151" }}
                >
                  Selected Audit:
                </Typography.Text>
                <br />
                <Typography.Text style={{ fontSize: 13, color: "#6b7280" }}>
                  {selectedAudit.title}
                </Typography.Text>
              </div>
            )}
            {selectedWorkProgram && (
              <div>
                <Typography.Text
                  strong
                  style={{ fontSize: 12, color: "#374151" }}
                >
                  Selected Work Program:
                </Typography.Text>
                <br />
                <Typography.Text style={{ fontSize: 13, color: "#6b7280" }}>
                  {selectedWorkProgram.control_objective}
                </Typography.Text>
              </div>
            )}
          </Flex>
        )}
      </Card>

      {isSetCurrentPending ? (
        <Flex justify="center" align="center" style={{ minHeight: 400 }}>
          <Spin />
        </Flex>
      ) : (
        <>
          {current === AuditFlowStep.AUDIT_PLANS && (
            <>
              <AuditTable
                canCreateAudits={canCreateAudits()}
                canEditAudits={canEditAudits()}
                canDeleteAudits={canDeleteAudits()}
                handleCreateButtonClick={() => {
                  createInternalDrawerRef.current?.show();
                }}
                onRowSelectionChange={(_selectedRowKeys, selectedRows) => {
                  setSelectedAudit(selectedRows[0]);
                }}
                defaultSelectedRowKeys={
                  selectedAudit ? [selectedAudit.id] : undefined
                }
              />
              <AuditCreateDrawer
                ref={createInternalDrawerRef}
                canChangeBusinessUnits={canChangeBusinessUnits()}
                canChangeOrganizerSettings={canChangeOrganizerSettings()}
              />

              {/* Navigation Buttons */}
              <Card style={{ marginTop: 24 }}>
                <Flex justify="space-between" align="center">
                  <Button
                    icon={<LeftOutlined />}
                    disabled={current === 0}
                    style={{ opacity: current === 0 ? 0.5 : 1 }}
                  >
                    {translate("audit_flow.navigation.previous_step")}
                  </Button>
                  <Button
                    type="primary"
                    icon={<RightOutlined />}
                    iconPosition="end"
                    onClick={handleNextStep}
                    disabled={!canGoNext()}
                  >
                    {translate("audit_flow.navigation.next_step")}
                  </Button>
                </Flex>
              </Card>
            </>
          )}
          {current === AuditFlowStep.AUDIT_WORK_PROGRAMS && selectedAudit && (
            <>
              <AuditGeneralInfo
                audit={selectedAudit}
                canViewBusinessUnits={canViewBusinessUnits()}
              />

              <AuditWorkProgramsTable
                canChangeAuditCriticalityRatings={
                  canChangeAuditCriticalityRatings()
                }
                canChangeAuditWorkPrograms={canChangeAuditWorkPrograms()}
                auditId={selectedAudit.id.toString()}
                workProgramDrawerRef={workProgramDrawerRef}
                onRowSelectionChange={(_selectedRowKeys, selectedRows) => {
                  setSelectedWorkProgram(selectedRows[0]);
                }}
                defaultSelectedRowKeys={
                  selectedWorkProgram ? [selectedWorkProgram.id] : undefined
                }
              />

              <WorkProgramCreateDrawer
                ref={workProgramDrawerRef}
                auditId={selectedAudit.id.toString()}
              />

              {/* Navigation Buttons */}
              <Card style={{ marginTop: 24 }}>
                <Flex justify="space-between" align="center">
                  <Button icon={<LeftOutlined />} onClick={handlePreviousStep}>
                    {translate("audit_flow.navigation.previous_step")}
                  </Button>
                  <Button
                    type="primary"
                    icon={<RightOutlined />}
                    iconPosition="end"
                    onClick={handleNextStep}
                    disabled={!canGoNext()}
                  >
                    {translate("audit_flow.navigation.next_step")}
                  </Button>
                </Flex>
              </Card>
            </>
          )}
          {current === AuditFlowStep.AUDIT_TESTS &&
            selectedAudit &&
            selectedWorkProgram && (
              <>
                <AuditGeneralInfo
                  audit={selectedAudit}
                  canViewBusinessUnits={canViewBusinessUnits()}
                />

                <WorkProgramGeneralInfo workProgram={selectedWorkProgram} />

                <AuditTestsTable
                  auditId={selectedAudit.id.toString()}
                  workProgramId={selectedWorkProgram.id.toString()}
                />

                {/* Navigation Buttons */}
                <Card style={{ marginTop: 24 }}>
                  <Flex justify="space-between" align="center">
                    <Button
                      icon={<LeftOutlined />}
                      onClick={handlePreviousStep}
                    >
                      {translate("audit_flow.navigation.previous_step")}
                    </Button>
                    <Button
                      type="primary"
                      icon={<RightOutlined />}
                      iconPosition="end"
                      onClick={handleNextStep}
                      disabled={current >= 3}
                    >
                      {translate("audit_flow.navigation.next_step")}
                    </Button>
                  </Flex>
                </Card>
              </>
            )}
          {current === AuditFlowStep.AUDIT_OBSERVATIONS &&
            selectedAudit &&
            selectedWorkProgram && (
              <>
                <AuditGeneralInfo
                  audit={selectedAudit}
                  canViewBusinessUnits={canViewBusinessUnits()}
                />

                <WorkProgramGeneralInfo workProgram={selectedWorkProgram} />

                <ObservationsTable
                  auditId={selectedAudit.id.toString()}
                  workProgramId={selectedWorkProgram.id.toString()}
                />

                {/* Navigation Buttons */}
                <Card style={{ marginTop: 24 }}>
                  <Flex justify="space-between" align="center">
                    <Button
                      icon={<LeftOutlined />}
                      onClick={handlePreviousStep}
                    >
                      {translate("audit_flow.navigation.previous_step")}
                    </Button>
                    <Button type="primary" disabled style={{ opacity: 0.6 }}>
                      {translate("audit_flow.navigation.finish")}
                    </Button>
                  </Flex>
                </Card>
              </>
            )}
        </>
      )}
    </UserPermissionAccessChecker>
  );
};
