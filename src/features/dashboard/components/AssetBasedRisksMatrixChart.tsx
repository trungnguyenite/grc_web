import { ResponsiveHeatMap } from "@nivo/heatmap";
import React from "react";

const data = [
  {
    id: "Group A",
    data: [
      { x: "Low", y: 10 },
      { x: "Medium", y: 20 },
      { x: "High", y: 30 },
    ],
  },
  {
    id: "Group B",
    data: [
      { x: "Low", y: 15 },
      { x: "Medium", y: 25 },
      { x: "High", y: 35 },
    ],
  },
  {
    id: "Group C",
    data: [
      { x: "Low", y: 5 },
      { x: "Medium", y: 10 },
      { x: "High", y: 20 },
    ],
  },
];

export const AssetBasedRisksMatrixChart: React.FC = () => {
  return (
    <div style={{ width: "100%", height: "500px" }}>
      <ResponsiveHeatMap
        data={data}
        margin={{ top: 50, right: 60, bottom: 50, left: 60 }}
        axisTop={{
          legend: "Impact",
          legendPosition: "start",
          legendOffset: -14,
          tickValues: [],
        }}
        axisBottom={{}}
        axisLeft={{}}
        axisRight={{
          legend: "Likelihood",
          legendPosition: "start",
          legendOffset: 14,
          tickValues: [],
        }}
        borderWidth={1}
        borderColor={{ from: "color", modifiers: [["darker", 0.4]] }}
        labelTextColor={{ from: "color", modifiers: [["darker", 1.8]] }}
        animate={true}
        colors={{
          type: "diverging",
          scheme: "red_yellow_green",
          divergeAt: 0.8,
          minValue: 5,
          maxValue: 30,
        }}
      />
    </div>
  );
};
