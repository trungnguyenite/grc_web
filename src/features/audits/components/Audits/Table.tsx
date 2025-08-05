import { PlusSquareOutlined } from "@ant-design/icons";
import {
  AuditEditDrawer,
  TimelineColumnRenderer,
  TimelineTitleColumn,
} from "@features-audits/components";
import { STATUS_COLORS } from "@features-audits/constants";
import { Audit, AuditStatus } from "@features-audits/types";
import { useTable } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components";
import { SearchInput } from "@shared-components/Toolbar/SearchInput";
import { AUDIT_RESOURCE } from "@shared-constants";
import { formatStandardDate, getYear, now } from "@shared-utils";
import { Button, Select, Space, Table, TableColumnsType, Tag } from "antd";
import { TableRowSelection } from "antd/es/table/interface";
import {
  memo,
  useCallback,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";

type Props = {
  handleCreateButtonClick?: () => void;
  onRowSelectionChange?: TableRowSelection<Audit>["onChange"];
  defaultSelectedRowKeys?: TableRowSelection<Audit>["defaultSelectedRowKeys"];
  canEditAudits: boolean;
  canDeleteAudits: boolean;
  canCreateAudits: boolean;
};

export const AuditTable = memo(
  ({
    handleCreateButtonClick,
    onRowSelectionChange,
    defaultSelectedRowKeys,
    canEditAudits,
    canDeleteAudits,
    canCreateAudits,
  }: Props) => {
    const translate = useTranslate();
    const editDrawerRef = useRef<{ show: (id: number) => void }>(null);
    const currentYear = useMemo(() => now().year(), []);
    const yearOptions = useMemo(
      () =>
        Array.from({ length: 60 }, (_, i) => {
          const year = currentYear + 30 - i;
          return { label: year.toString(), value: year };
        }),
      [currentYear]
    );
    const [selectedYear, setSelectedYear] = useState<number>(currentYear);
    const [isSelectedYearPending, startSelectedYearTransition] =
      useTransition();

    const { tableProps, setFilters } = useTable<Audit>({
      resource: AUDIT_RESOURCE.name,
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });

    const handleEdit = useCallback((recordId: number) => {
      editDrawerRef.current?.show(recordId);
    }, []);

    const handleSearchTitle = useCallback(
      (query: string) => {
        setFilters(
          [{ field: "title", operator: "contains", value: query }],
          "replace"
        );
      },
      [setFilters]
    );

    const filteredData = useMemo(() => {
      return tableProps.dataSource?.filter((item) => {
        return (
          getYear(item.audit_timeline_from) === selectedYear ||
          getYear(item.audit_timeline_to) === selectedYear
        );
      });
    }, [tableProps.dataSource, selectedYear]);

    const handleYearChange = useCallback(
      (year: number) => {
        startSelectedYearTransition(() => {
          setSelectedYear(year);
        });
      },
      [setSelectedYear, startSelectedYearTransition]
    );

    const columns: TableColumnsType<Audit> = useMemo(
      () => [
        {
          title: translate("audits.audit_plans.columns.audit_title"),
          dataIndex: "title",
          key: "title",
          minWidth: 200,
          fixed: "left",
        },
        {
          title: <TimelineTitleColumn />,
          key: "months",
          render: (_: unknown, record: Audit) => {
            return (
              <TimelineColumnRenderer
                audit={record}
                currentYear={selectedYear}
              />
            );
          },
        },
        {
          title: translate("audits.audit_plans.columns.timeline"),
          key: "timeline",
          render: (_: unknown, record: Audit) =>
            `${formatStandardDate(
              record.audit_timeline_from
            )} - ${formatStandardDate(record.audit_timeline_to)}`,
          minWidth: 200,
        },
        {
          title: translate("audits.audit_plans.columns.status"),
          dataIndex: "status",
          key: "status",
          render: (status: AuditStatus) => (
            <Tag color={STATUS_COLORS[status] || "default"}>
              {translate(`audits.options.status.${status.toLowerCase()}`)}
            </Tag>
          ),
        },
        {
          title: translate("audits.audit_plans.columns.type"),
          dataIndex: "type",
          key: "type",
          render: (_: unknown, record: Audit) =>
            translate(`audits.options.type.${record.type.toLowerCase()}`),
          minWidth: 200,
        },
        {
          title: translate("common.actions"),
          key: "actions",
          fixed: "right",
          render: (_: unknown, record: Audit) => (
            <ActionsColumnTable
              resourceName={AUDIT_RESOURCE.name}
              recordItemId={record.id}
              handleEdit={() => handleEdit(record.id)}
              hasEdit={canEditAudits}
              hasDelete={canDeleteAudits}
              hasView={true}
            />
          ),
        },
      ],
      [handleEdit, selectedYear, translate, canEditAudits, canDeleteAudits]
    );

    return (
      <>
        <Space
          direction="horizontal"
          style={{ width: "100%", marginBottom: 16 }}
        >
          <SearchInput onSearch={handleSearchTitle} debounceMs={800} />
          <Select
            style={{ width: 120 }}
            options={yearOptions}
            value={selectedYear}
            onChange={handleYearChange}
            placeholder={translate("common.year")}
          />

          {handleCreateButtonClick && canCreateAudits && (
            <Button
              icon={<PlusSquareOutlined />}
              type="primary"
              onClick={handleCreateButtonClick}
            >
              {translate("common.create")}
            </Button>
          )}
        </Space>

        <Table
          {...tableProps}
          loading={tableProps.loading || isSelectedYearPending}
          dataSource={filteredData}
          columns={columns}
          rowKey="id"
          scroll={{ x: true }}
          tableLayout="auto"
          rowSelection={
            onRowSelectionChange
              ? {
                  type: "radio",
                  onChange: onRowSelectionChange,
                  defaultSelectedRowKeys,
                }
              : undefined
          }
        />

        {canEditAudits && <AuditEditDrawer ref={editDrawerRef} />}
      </>
    );
  }
);
