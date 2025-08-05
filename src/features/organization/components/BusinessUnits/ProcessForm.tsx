import { useTranslate } from "@refinedev/core";
import { Button, Form, FormProps, Input, InputNumber, Flex } from "antd";
import { memo } from "react";

type Props = FormProps<Record<string, unknown>> & {
  onCancel?: () => void;
};

export const ProcessForm = memo((props: Props) => {
  const { onCancel, ...formProps } = props;
  const translate = useTranslate();

  return (
    <Form {...formProps} layout="vertical">
      <Form.Item
        name="name"
        label={translate("business_units.processes.name")}
        rules={[{ required: true }]}
      >
        <Input />
      </Form.Item>

      <Form.Item
        name="description"
        label={translate("business_units.processes.description")}
      >
        <Input.TextArea rows={4} />
      </Form.Item>

      <Form.Item
        name="rto"
        label={translate("business_units.processes.rto")}
        rules={[{ required: true }]}
        hidden={true}
        initialValue={0}
      >
        <InputNumber min={0} style={{ width: "100%" }} />
      </Form.Item>

      <Form.Item
        name="rpo"
        label={translate("business_units.processes.rpo")}
        rules={[{ required: true }]}
        hidden={true}
        initialValue={0}
      >
        <InputNumber min={0} style={{ width: "100%" }} />
      </Form.Item>

      <Form.Item
        name="rpd"
        label={translate("business_units.processes.rpd")}
        rules={[{ required: true }]}
        hidden={true}
        initialValue={0}
      >
        <InputNumber min={0} style={{ width: "100%" }} />
      </Form.Item>

      <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
        <Flex justify="end" gap={8}>
          {onCancel && (
            <Button onClick={onCancel}>{translate("common.cancel")}</Button>
          )}
          <Button type="primary" htmlType="submit">
            {translate("common.submit")}
          </Button>
        </Flex>
      </Form.Item>
    </Form>
  );
});
