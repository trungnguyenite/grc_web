import { Divider, Flex, Space } from "antd";
import React, { useState } from "react";
import { useTranslation } from "@refinedev/core";
import { SearchInput } from "./SearchInput";
import { ViewSwitch } from "./ViewSwitch";
import { ViewConfig } from "./ViewConfig";

type View = {
  id: string;
  name: string;
};

type ToolbarProps = {
  onSearch: (query: string) => void;
  views: View[];
  onCreateView: () => void;
};

export const Toolbar: React.FC<ToolbarProps> = ({
  onSearch,
  views,
  onCreateView,
}) => {
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const { translate } = useTranslation();

  return (
    <>
      <div
        style={{
          border: "1px solid #d9d9d9",
          borderRadius: "8px",
          padding: "8px",
          marginBottom: "16px",
        }}
      >
        <Flex align="center" justify="space-between">
          <ViewSwitch />

          <Divider type="vertical" />

          <SearchInput onSearch={onSearch} />

          <Divider type="vertical" />

          <ViewConfig />
        </Flex>
        {isDetailVisible && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              padding: "8px",
              gap: "8px",
              borderRadius: "8px",
              marginTop: "8px",
            }}
          >
            <Flex gap={8} align="center">
              <strong>{translate("toolbar.filter")}:</strong>
              <Space wrap>
                <div
                  style={{
                    border: "1px solid #d9d9d9",
                    borderRadius: "4px",
                    padding: "4px 8px",
                  }}
                >
                  Name Equals
                </div>
                <div
                  style={{
                    border: "1px solid #d9d9d9",
                    borderRadius: "4px",
                    padding: "4px 8px",
                  }}
                >
                  Tags Includes
                </div>
              </Space>
            </Flex>
            <Flex gap={8} align="center">
              <strong>{translate("toolbar.sort")}:</strong>
              <Space wrap>
                <div
                  style={{
                    border: "1px solid #d9d9d9",
                    borderRadius: "4px",
                    padding: "4px 8px",
                  }}
                >
                  Created sort Descending
                </div>
              </Space>
            </Flex>
          </div>
        )}
      </div>
    </>
  );
};
