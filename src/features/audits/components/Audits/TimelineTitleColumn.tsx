import { formatMMM, now } from "@shared-utils";
import { Divider, Space } from "antd";

export const TimelineTitleColumn = () => {
  return (
    <Space size={0} split={<Divider type="vertical" />}>
      {Array.from({ length: 12 }, (_, i) => (
        <span
          key={i}
          style={{
            minWidth: 36,
            textAlign: "center",
            display: "inline-block",
          }}
        >
          {formatMMM(now().month(i))}
        </span>
      ))}
    </Space>
  );
};
