import { Modal } from "antd";
import { memo } from "react";
import { useTranslate } from "@refinedev/core";

type UnsavedChangesModalProps = {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export const UnsavedChangesModal = memo(({ open, onConfirm, onCancel }: UnsavedChangesModalProps) => {
  const t = useTranslate();

  return (
    <Modal
      title={t("common.unsaved_changes.title")}
      open={open}
      onOk={onConfirm}
      onCancel={onCancel}
      okText={t("common.unsaved_changes.discard")}
      cancelText={t("common.unsaved_changes.keep_editing")}
      okType="danger"
    >
      <p>{t("common.unsaved_changes.message")}</p>
    </Modal>
  );
});