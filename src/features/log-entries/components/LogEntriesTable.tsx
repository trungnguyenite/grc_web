import { useTranslate } from '@refinedev/core';
import { Table, Tag, Typography, Avatar, Tooltip, Card } from 'antd';
import { memo } from 'react';
import { useLogEntries } from '@features-log-entries/hooks';
import { LogEntry, LogEntryModel } from '@features-log-entries/types';
import { formatStandardDate } from '@shared-utils';

type Props = {
  model: LogEntryModel;
  objectId: number;
  title?: string;
  showCard?: boolean;
};

const getActionColor = (action: string): string => {
  const actionLower = action.toLowerCase();
  if (actionLower.includes('create')) {
    return 'green';
  }
  if (actionLower.includes('change') || actionLower.includes('update')) {
    return 'blue';
  }
  if (actionLower.includes('delete')) {
    return 'red';
  }
  if (actionLower.includes('view')) {
    return 'purple';
  }
  return 'default';
};

const formatData = (dataString: string): string => {
  if (!dataString) return '-';
  
  try {
    const data = JSON.parse(dataString);
    if (!data || typeof data !== 'object') return '-';
    
    const entries = Object.entries(data);
    if (entries.length === 0) return '-';
    
    const summary = entries
      .slice(0, 3)
      .map(([field, value]) => {
        if (Array.isArray(value)) {
          return `${field}: [${value.length} items]`;
        }
        if (typeof value === 'object' && value !== null) {
          return `${field}: ${JSON.stringify(value)}`;
        }
        return `${field}: ${value}`;
      })
      .join(', ');
      
    return entries.length > 3 ? `${summary}... (+${entries.length - 3} more)` : summary;
  } catch (error) {
    return dataString.length > 50 ? `${dataString.substring(0, 50)}...` : dataString;
  }
};

export const LogEntriesTable = memo(({ 
  model, 
  objectId, 
  title,
  showCard = true 
}: Props) => {
  const translate = useTranslate();
  const { data, isLoading } = useLogEntries({ model, objectId });
  console.log(data);

  // Extract log entries from the useCustom response structure
  const logEntries = data?.data?.log_entries || [];

  const columns = [
    {
      title: translate('log_entries.table.timestamp'),
      dataIndex: 'datetime',
      key: 'datetime',
      minWidth: 160,
      render: (datetime: string) => (
        <Typography.Text style={{ fontSize: 12 }}>
          {formatStandardDate(datetime)}
        </Typography.Text>
      ),
    },
    {
      title: translate('log_entries.table.user'),
      dataIndex: 'user',
      key: 'user',
      minWidth: 200,
      render: (userEmail: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar size={24} style={{ backgroundColor: '#1677ff', fontSize: 12 }}>
            {userEmail?.[0]?.toUpperCase() || '?'}
          </Avatar>
          <div>
            <Typography.Text style={{ fontSize: 12, fontWeight: 500 }}>
              {userEmail || 'Unknown User'}
            </Typography.Text>
          </div>
        </div>
      ),
    },
    {
      title: translate('log_entries.table.action'),
      dataIndex: 'action_type',
      key: 'action_type',
      minWidth: 120,
      render: (actionType: string) => {
        const action = actionType?.split('.')?.pop() || actionType || 'unknown';
        return (
          <Tag color={getActionColor(action)} style={{ fontSize: 11 }}>
            {action.toUpperCase()}
          </Tag>
        );
      },
    },
    {
      title: translate('log_entries.table.changes'),
      dataIndex: 'data',
      key: 'data',
      render: (dataString: string) => (
        <Tooltip title={dataString} placement="topLeft">
          <Typography.Text 
            style={{ fontSize: 12, cursor: 'help' }}
            ellipsis={{ tooltip: false }}
          >
            {formatData(dataString)}
          </Typography.Text>
        </Tooltip>
      ),
    },
  ];

  const tableContent = (
    <Table<LogEntry>
      dataSource={logEntries}
      columns={columns}
      loading={isLoading}
      rowKey="id"
      size="small"
      pagination={{
        size: 'small',
        showSizeChanger: true,
        showTotal: (total, range) =>
          `${range[0]}-${range[1]} of ${total} entries`,
      }}
      scroll={{ x: 600 }}
      tableLayout="auto"
    />
  );

  if (!showCard) {
    return tableContent;
  }

  return (
    <Card
      title={title || translate('log_entries.title')}
      style={{ marginTop: 16 }}
      size="small"
    >
      {tableContent}
    </Card>
  );
});