import { SearchOutlined } from "@ant-design/icons";
import { useTranslation } from "@refinedev/core";
import { Input } from "antd";
import { useCallback, useEffect, useRef } from "react";

type SearchInputProps = {
  onSearch: (query: string) => void;
  debounceMs?: number;
};

export const SearchInput = ({
  onSearch,
  debounceMs = 300,
}: SearchInputProps) => {
  const { translate } = useTranslation();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const debouncedSearch = useCallback(
    (value: string) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        onSearch(value);
      }, debounceMs);
    },
    [debounceMs, onSearch]
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <Input
      style={{ width: 200 }}
      prefix={<SearchOutlined style={{ color: "#999" }} />}
      placeholder={translate("toolbar.search")}
      onChange={(e) => debouncedSearch(e.target.value)}
      allowClear
    />
  );
};
