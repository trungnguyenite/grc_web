import { ResponsiveBar } from "@nivo/bar";
import { useMemo } from "react";

// Define the data type
export type ComplianceData = {
  framework: string;
  "Project Expired": number;
  "Project Task Expired": number;
  "Policy Review Expired": number;
  "Control Last Audit Failed": number;
  "Control Last Audit Expired": number;
  "Control Last Maintenance Expired": number;
  "Control Issues": number;
  "Control in Design": number;
};

const data: ComplianceData[] = [
  {
    framework: "CIS v8",
    "Project Expired": 42,
    "Project Task Expired": 26,
    "Policy Review Expired": 68,
    "Control Last Audit Failed": 0,
    "Control Last Audit Expired": 0,
    "Control Last Maintenance Expired": 0,
    "Control Issues": 0,
    "Control in Design": 0,
  },
  {
    framework: "NIST Cyber Security Framework v2",
    "Project Expired": 25,
    "Project Task Expired": 17,
    "Policy Review Expired": 40,
    "Control Last Audit Failed": 0,
    "Control Last Audit Expired": 0,
    "Control Last Maintenance Expired": 0,
    "Control Issues": 0,
    "Control in Design": 0,
  },
  {
    framework: "ISO 27001:20022",
    "Project Expired": 13,
    "Project Task Expired": 12,
    "Policy Review Expired": 30,
    "Control Last Audit Failed": 0,
    "Control Last Audit Expired": 0,
    "Control Last Maintenance Expired": 0,
    "Control Issues": 0,
    "Control in Design": 0,
  },
  {
    framework: "ISO 27002:2022",
    "Project Expired": 13,
    "Project Task Expired": 12,
    "Policy Review Expired": 30,
    "Control Last Audit Failed": 0,
    "Control Last Audit Expired": 0,
    "Control Last Maintenance Expired": 0,
    "Control Issues": 0,
    "Control in Design": 0,
  },
];

const keys = [
  "Project Expired",
  "Project Task Expired",
  "Policy Review Expired",
  "Control Last Audit Failed",
  "Control Last Audit Expired",
  "Control Last Maintenance Expired",
  "Control Issues",
  "Control in Design",
];

const colors = {
  "Project Expired": "#5B8FF9",
  "Project Task Expired": "#5AD8A6",
  "Policy Review Expired": "#5D7092",
  "Control Last Audit Failed": "#F6BD16",
  "Control Last Audit Expired": "#E8684A",
  "Control Last Maintenance Expired": "#6DC8EC",
  "Control Issues": "#9270CA",
  "Control in Design": "#FF9D4D",
};

export const CurrentComplianceStatusChart = () => {
  const chartData = useMemo(() => data, []);

  return (
    <div style={{ height: 400 }}>
      <ResponsiveBar
        data={chartData}
        keys={keys}
        indexBy="framework"
        layout="horizontal"
        margin={{ top: 16, right: 180, bottom: 20, left: 190 }}
        padding={0.3}
        valueScale={{ type: "linear" }}
        indexScale={{ type: "band", round: true }}
        colors={({ id }) => colors[id as keyof typeof colors]}
        borderColor={{ from: "color", modifiers: [["darker", 1.6]] }}
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: 5,
          tickPadding: 5,
          tickRotation: 0,
        }}
        axisLeft={{
          tickSize: 5,
          tickPadding: 5,
          tickRotation: 0,
        }}
        labelSkipWidth={12}
        labelSkipHeight={12}
        labelTextColor={{ from: "color", modifiers: [["darker", 1.6]] }}
        legends={[
          {
            dataFrom: "keys",
            anchor: "right",
            direction: "column",
            justify: false,
            translateX: 110,
            translateY: 0,
            itemsSpacing: 2,
            itemWidth: 100,
            itemHeight: 20,
            itemDirection: "left-to-right",
            itemOpacity: 0.85,
            symbolSize: 15,
            effects: [
              {
                on: "hover",
                style: {
                  itemOpacity: 1,
                },
              },
            ],
          },
        ]}
        theme={{
          axis: {
            domain: {
              line: {
                stroke: "#777777",
                strokeWidth: 1,
              },
            },
            ticks: {
              line: {
                stroke: "#777777",
                strokeWidth: 1,
              },
              text: {
                fill: "#333333",
              },
            },
          },
          legends: {
            text: {
              fontSize: 9,
            },
          },
        }}
        role="application"
        ariaLabel="Compliance Status Chart"
        barAriaLabel={(e) =>
          `${e.id}: ${e.value} in framework: ${e.indexValue}`
        }
      />
    </div>
  );
};
