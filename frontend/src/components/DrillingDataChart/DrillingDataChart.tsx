import React, { useState, useEffect } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { DrillingDataPoint } from "../../types";
import { drillingDataService } from "../../services/api";

interface DrillingDataChartProps {
  refreshTrigger?: number;
}

const ROCK_COLORS: Record<string, string> = {
  SH: "#e87c86",
  SS: "#4ecdc4",
  LS: "#5ab4d6",
  DOL: "#f9ca24",
  ANH: "#a29bfe",
  Coal: "#e17055",
  Salt: "#b2bec3",
};

const LEGEND_ITEMS = [
  { key: "SH", color: ROCK_COLORS.SH },
  { key: "SS", color: ROCK_COLORS.SS },
  { key: "LS", color: ROCK_COLORS.LS },
  { key: "DOL", color: ROCK_COLORS.DOL },
  { key: "ANH", color: ROCK_COLORS.ANH },
  { key: "Coal", color: ROCK_COLORS.Coal },
  { key: "Salt", color: ROCK_COLORS.Salt },
];

const DrillingDataChart: React.FC<DrillingDataChartProps> = React.memo(({
  refreshTrigger,
}) => {
  const [data, setData] = useState<DrillingDataPoint[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (refreshTrigger && refreshTrigger > 0) {
      fetchData();
    }
  }, [refreshTrigger]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const drillingData = await drillingDataService.getDrillingData();
      setData(drillingData.sort((a, b) => a.depth - b.depth));
    } catch (error) {
      console.error("Error fetching drilling data:", error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = data.map((d) => ({
    depth: d.depth,
    SH: d.sh,
    SS: d.ss,
    LS: d.ls,
    DOL: d.dol,
    ANH: d.anh,
    Coal: d.coal,
    Salt: d.salt,
    DT: d.dt,
    GR: d.gr,
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        Loading drilling data...
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-white dark:bg-[#161b22] rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2">
          Drilling Data Visualization
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Upload an Excel file to visualize drilling data.{" "}
          <a
            href="/assets/sample-drilling-data.xlsx"
            download
            className="text-blue-500 hover:underline"
          >
            Download sample file
          </a>
        </p>
      </div>
    );
  }

  const chartHeight = Math.max(400, data.length * 10);

  return (
    <div className="bg-white dark:bg-[#161b22] rounded-lg border border-gray-200 dark:border-gray-700 p-3">
      {/* Legend */}
      <div className="flex items-center gap-3 flex-wrap mb-3 px-1">
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 mr-1">
          Rock Composition
        </span>
        {LEGEND_ITEMS.map((item) => (
          <span key={item.key} className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: item.color }}
            />
            {item.key}
          </span>
        ))}
      </div>

      {/* Charts grid */}
      <div className="flex gap-0 overflow-x-auto">
        {/* Rock Composition Chart */}
        <div className="flex flex-col flex-shrink-0" style={{ width: "55%" }}>
          <div className="text-xs font-semibold text-center text-gray-600 dark:text-gray-400 mb-1 pb-1 border-b border-gray-100 dark:border-gray-700">
            Rock Composition
          </div>
          <ResponsiveContainer width="100%" height={chartHeight}>
            <ComposedChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 5, bottom: 5, left: 40 }}
            >
              <XAxis
                type="number"
                domain={[0, 1]}
                orientation="top"
                tick={{ fontSize: 10, fill: "currentColor" }}
                tickLine={false}
              />
              <YAxis
                type="number"
                dataKey="depth"
                domain={["dataMin", "dataMax"]}
                reversed={true}
                tick={{ fontSize: 10, fill: "currentColor" }}
                tickLine={false}
                width={38}
              />
              <Tooltip
                formatter={(value: number, name: string) => [
                  `${value.toFixed(1)}%`,
                  name,
                ]}
                labelFormatter={(label) => `Depth: ${label} ft`}
                contentStyle={{
                  fontSize: 12,
                  background: "var(--tooltip-bg, #fff)",
                  border: "1px solid #e5e7eb",
                }}
              />
              {Object.keys(ROCK_COLORS).map((key) => (
                <Bar
                  key={key}
                  dataKey={key}
                  stackId="rock"
                  fill={ROCK_COLORS[key]}
                  name={key}
                  isAnimationActive={false}
                />
              ))}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* DT Chart */}
        <div className="flex flex-col flex-shrink-0" style={{ width: "22.5%" }}>
          <div className="text-xs font-semibold text-center text-gray-600 dark:text-gray-400 mb-1 pb-1 border-b border-gray-100 dark:border-gray-700">
            DT
          </div>
          <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mb-0.5">
            <span className="flex items-center gap-1">
              <span className="inline-block w-3 h-0.5 bg-[#e87c86]" /> DT
            </span>
          </div>
          <ResponsiveContainer width="100%" height={chartHeight}>
            <ComposedChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 5, bottom: 5, left: 5 }}
            >
              <XAxis
                type="number"
                dataKey="DT"
                domain={["dataMin", "dataMax"]}
                orientation="top"
                tick={{ fontSize: 10, fill: "currentColor" }}
                tickLine={false}
              />
              <YAxis
                type="number"
                dataKey="depth"
                domain={["dataMin", "dataMax"]}
                reversed={true}
                hide={true}
              />
              <Tooltip
                formatter={(value: number) => [`${value.toFixed(1)}`, "DT"]}
                labelFormatter={(label) => `Depth: ${label} ft`}
                contentStyle={{ fontSize: 12, background: "var(--tooltip-bg, #fff)", border: "1px solid #e5e7eb" }}
              />
              <Line
                type="monotone"
                dataKey="DT"
                stroke="#e87c86"
                strokeWidth={1.5}
                dot={false}
                name="DT"
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* GR Chart */}
        <div className="flex flex-col flex-shrink-0" style={{ width: "22.5%" }}>
          <div className="text-xs font-semibold text-center text-gray-600 dark:text-gray-400 mb-1 pb-1 border-b border-gray-100 dark:border-gray-700">
            GR
          </div>
          <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mb-0.5">
            <span className="flex items-center gap-1">
              <span className="inline-block w-3 h-0.5 bg-[#4ecdc4]" /> GR
            </span>
          </div>
          <ResponsiveContainer width="100%" height={chartHeight}>
            <ComposedChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 5, bottom: 5, left: 5 }}
            >
              <XAxis
                type="number"
                dataKey="GR"
                domain={["dataMin", "dataMax"]}
                orientation="top"
                tick={{ fontSize: 10, fill: "currentColor" }}
                tickLine={false}
              />
              <YAxis
                type="number"
                dataKey="depth"
                domain={["dataMin", "dataMax"]}
                reversed={true}
                hide={true}
              />
              <Tooltip
                formatter={(value: number) => [`${value.toFixed(1)}`, "GR"]}
                labelFormatter={(label) => `Depth: ${label} ft`}
                contentStyle={{ fontSize: 12, background: "var(--tooltip-bg, #fff)", border: "1px solid #e5e7eb" }}
              />
              <Line
                type="monotone"
                dataKey="GR"
                stroke="#4ecdc4"
                strokeWidth={1.5}
                dot={false}
                name="GR"
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
});

export default DrillingDataChart;
