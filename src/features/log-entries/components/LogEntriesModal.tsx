import { Modal } from 'antd';
import { memo, forwardRef, useImperativeHandle, useState } from 'react';
import { useTranslate } from '@refinedev/core';
import { LogEntriesTable } from './LogEntriesTable';
import { LogEntryModel } from '@features-log-entries/types';

type LogEntriesModalRef = {
  show: (model: LogEntryModel, objectId: number, title?: string) => void;
  hide: () => void;
};

type Props = {
  width?: number;
};

export const LogEntriesModal = memo(forwardRef<LogEntriesModalRef, Props>(
  ({ width = 1000 }, ref) => {
    const translate = useTranslate();
    const [isVisible, setIsVisible] = useState(false);
    const [model, setModel] = useState<LogEntryModel>(LogEntryModel.RISK);
    const [objectId, setObjectId] = useState<number>(0);
    const [modalTitle, setModalTitle] = useState<string>('');

    useImperativeHandle(ref, () => ({
      show: (model: LogEntryModel, objectId: number, title?: string) => {
        setModel(model);
        setObjectId(objectId);
        setModalTitle(title || translate('log_entries.modal.title'));
        setIsVisible(true);
      },
      hide: () => {
        setIsVisible(false);
      },
    }));

    const handleCancel = () => {
      setIsVisible(false);
    };

    return (
      <Modal
        title={modalTitle}
        open={isVisible}
        onCancel={handleCancel}
        footer={null}
        width={width}
        destroyOnClose
      >
        {isVisible && (
          <LogEntriesTable
            model={model}
            objectId={objectId}
            showCard={false}
          />
        )}
      </Modal>
    );
  }
));

export type { LogEntriesModalRef };