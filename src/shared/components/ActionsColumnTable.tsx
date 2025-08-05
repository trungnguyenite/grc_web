import { DeleteOutlined } from "@ant-design/icons";
import { DeleteButton, EditButton, ShowButton } from "@refinedev/antd";
import { BaseKey, MetaQuery, useTranslate } from "@refinedev/core";
import { Button, Space, Tooltip } from "antd";

type Props = {
  handleEdit?: () => void;
  handleView?: () => void;
  handleDelete?: () => void;
  resourceName?: string;
  dataProviderName?: string;
  recordItemId: BaseKey;
  hasView?: boolean;
  hasEdit?: boolean;
  hasDelete?: boolean;
  meta?: MetaQuery;
  onDeleteSuccess?: () => void;
};
export const ActionsColumnTable = ({
  handleEdit,
  handleView,
  handleDelete,
  resourceName,
  dataProviderName,
  recordItemId,
  hasView = true,
  hasEdit = true,
  hasDelete = true,
  meta,
  onDeleteSuccess,
}: Props) => {
  const translate = useTranslate();

  return (
    <Space>
      {hasView && (
        <Tooltip title={translate("common.view")}>
          <ShowButton
            type="text"
            recordItemId={recordItemId}
            resource={resourceName}
            meta={meta}
            onClick={handleView}
          />
        </Tooltip>
      )}
      {hasEdit && (
        <Tooltip title={translate("common.edit")}>
          <EditButton type="text" onClick={handleEdit} />
        </Tooltip>
      )}
      {hasDelete && (
        <Tooltip title={translate("common.delete")}>
          {handleDelete ? (
            <Button
              type="text"
              icon={<DeleteOutlined />}
              danger
              onClick={handleDelete}
            />
          ) : (
            <DeleteButton
              type="text"
              resource={resourceName}
              dataProviderName={dataProviderName}
              recordItemId={recordItemId}
              confirmTitle={translate("common.confirm_delete")}
              confirmCancelText={translate("common.cancel")}
              confirmOkText={translate("common.delete")}
              meta={meta}
              onSuccess={onDeleteSuccess}
            />
          )}
        </Tooltip>
      )}
    </Space>
  );
};
