import { useState, useEffect, useCallback } from "react";
import { FormInstance } from "antd";

type UseFormPersistenceOptions = {
  form: FormInstance;
  enabled?: boolean;
};

export const useFormPersistence = ({ form, enabled = true }: UseFormPersistenceOptions) => {
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [initialValues, setInitialValues] = useState<any>(null);

  useEffect(() => {
    if (!enabled) return;

    const currentValues = form.getFieldsValue();
    setInitialValues(currentValues);
  }, [form, enabled]);

  const checkForChanges = useCallback(() => {
    if (!enabled || !initialValues) return false;

    const currentValues = form.getFieldsValue();
    const hasChanges = JSON.stringify(currentValues) !== JSON.stringify(initialValues);
    setHasUnsavedChanges(hasChanges);
    return hasChanges;
  }, [form, initialValues, enabled]);

  useEffect(() => {
    if (!enabled) return;

    const handleFieldsChange = () => {
      checkForChanges();
    };

    // Use a timeout to check for changes periodically
    const interval = setInterval(() => {
      checkForChanges();
    }, 500);

    return () => {
      clearInterval(interval);
    };
  }, [checkForChanges, enabled]);

  const resetPersistence = useCallback(() => {
    setHasUnsavedChanges(false);
    setInitialValues(form.getFieldsValue());
  }, [form]);

  return {
    hasUnsavedChanges,
    checkForChanges,
    resetPersistence,
  };
};