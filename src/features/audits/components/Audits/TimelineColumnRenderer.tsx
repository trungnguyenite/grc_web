import { Audit } from "@features-audits/types";
import { formatMMM, formatStandardDate, getYear } from "@shared-utils";
import { Flex, theme, Tooltip } from "antd";
import dayjs from "dayjs";
import { useMemo } from "react";

type Props = {
  audit: Audit;
  currentYear: number;
};

export const TimelineColumnRenderer = ({ audit, currentYear }: Props) => {
  const { token } = theme.useToken();
  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => dayjs(`${currentYear}-${i + 1}-01`)),
    [currentYear]
  );
  const from = useMemo(
    () => dayjs(audit.audit_timeline_from),
    [audit.audit_timeline_from]
  );
  const to = useMemo(
    () => dayjs(audit.audit_timeline_to),
    [audit.audit_timeline_to]
  );

  return (
    <Flex>
      {months.map((month) => {
        const isInRange =
          month.endOf("month").isAfter(from) &&
          month.startOf("month").isBefore(to);
        const isMonthInFirstRange = month.isSame(from, "month");
        const isMonthInLastRange = month.isSame(to, "month");

        return (
          <Tooltip
            key={formatMMM(month)}
            title={
              isInRange
                ? `${formatStandardDate(from)} - ${formatStandardDate(to)}`
                : ""
            }
          >
            <div
              style={{
                minWidth: 51.5,
                textAlign: "center",
                height: 22,
                background: isInRange
                  ? token.colorSuccessActive
                  : "transparent",
                color: isInRange ? "#fff" : "inherit",
                borderTopLeftRadius: isMonthInFirstRange ? 6 : 0,
                borderBottomLeftRadius: isMonthInFirstRange ? 6 : 0,
                borderTopRightRadius: isMonthInLastRange ? 6 : 0,
                borderBottomRightRadius: isMonthInLastRange ? 6 : 0,
              }}
            />
          </Tooltip>
        );
      })}
    </Flex>
  );
};
