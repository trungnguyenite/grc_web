export enum LogEntryModel {
  ASSET = 'asset',
  AUDIT_TESTING = 'audittesting',
  BUSINESS_UNIT = 'businessunit',
  EXCEPTION = 'exception',
  INTERNAL_AUDIT = 'internalaudit',
  ISSUE = 'issue',
  PROCESS = 'process',
  RECOMMENDATION = 'recommendation',
  RISK = 'risk',
  TEAM = 'team',
  THREAT = 'threat',
}

export type ContentType = {
  id: number;
  app_label: string;
  model: string;
};

export type LogEntry = {
  id: number;
  datetime: string;
  user: string;
  action_type: string;
  data: string;
  visible: boolean;
  content_type: number;
  object_id: number;
};

export type LogEntriesResponse = {
  content_type: ContentType;
  log_entries: LogEntry[];
};

export type LogEntriesParams = {
  model: LogEntryModel;
  object_id: number;
  ordering?: string;
  page?: number;
  page_size?: number;
};

export type UseLogEntriesParams = {
  model: LogEntryModel;
  objectId: number;
  enabled?: boolean;
};