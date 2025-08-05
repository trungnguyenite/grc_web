import { useCustom } from '@refinedev/core';
import { LOG_ENTRIES_RESOURCE } from '@shared-constants';
import { LogEntriesResponse, UseLogEntriesParams } from '@features-log-entries/types';

export const useLogEntries = ({
  model,
  objectId,
  enabled = true,
}: UseLogEntriesParams) => {
  return useCustom<LogEntriesResponse>({
    url: `${LOG_ENTRIES_RESOURCE.name}?model=${model}&object_id=${objectId}&ordering=-datetime`,
    method: 'get',
    meta: {
      noOrg: true,
    },
    queryOptions: {
      enabled: enabled && !!model && !!objectId,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
};