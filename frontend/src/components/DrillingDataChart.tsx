import React, { useState, useEffect } from "react";
import { Box, Title, Grid, Card, Text } from "@mantine/core";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { DrillingDataPoint } from "../types";
import { drillingDataService } from "../services/api";

interface DrillingDataChartProps {
  refreshTrigger?: number;
}

const DrillingDataChart: React.FC<DrillingDataChartProps> = ({
  refreshTrigger,
}) => {
  const [chartHeight, setChartHeight] = useState(800);

  // Window resize handler for chart height
  useEffect(() => {
    const handleResize = () => {
      const windowHeight = window.innerHeight;
      // Calculate appropriate chart height based on window size
      const newHeight = Math.max(300, Math.max(800, windowHeight - 700));
      setChartHeight(newHeight);
    };

    // Set initial height
    handleResize();

    // Add event listener
    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Default mock data for immediate display
  const defaultData: DrillingDataPoint[] = [];

  const [data, setData] = useState<DrillingDataPoint[]>(defaultData);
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
      // Sort by depth for better visualization
      const sortedData = drillingData.sort((a, b) => a.depth - b.depth);
      setData(sortedData);
    } catch (error) {
      console.error("Error fetching drilling data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box className="bg-white rounded-lg border border-gray-200 p-6">
        <Text>Loading drilling data...</Text>
      </Box>
    );
  }

  // Note: We now always have default data, so this condition is rarely reached
  if (data.length === 0) {
    return (
      <Box className="bg-white rounded-lg border border-gray-200 p-6">
        <Title order={3} mb="md" className="text-gray-800">
          Drilling Data Visualization
        </Title>
        <Text c="dimmed">
          Loading data from sample file.
          <a
            href="/assets/sample-drilling-data.xlsx"
            download
            className="text-blue-500 hover:underline"
          >
            Click here to download
          </a>
        </Text>
      </Box>
    );
  }

  // Prepare integrated chart data
  const prepareChartData = () => {
    return data.map((d) => ({
      depth: d.depth,
      // Rock composition as percentages
      SH: d.sh,
      SS: d.ss,
      LS: d.ls,
      DOL: d.dol,
      ANH: d.anh,
      Coal: d.coal,
      Salt: d.salt,
      // DT and GR values
      DT: d.dt,
      GR: d.gr,
    }));
  };

  const chartData = prepareChartData();

  return (
    <Box className="bg-white rounded-lg border border-gray-200 p-6">
      <Grid>
        {/* Rock Composition Bar Chart */}
        <Grid.Col span={4}>
          <Card p="md" className="h-full border">
            <Title order={4} mb="md" className="text-center">
              Rock Composition
            </Title>
            <div className="h-96">
              <ResponsiveContainer width="100%" height={chartHeight}>
                <ComposedChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 20, right: 30, bottom: 20, left: 40 }}
                >
                  <XAxis
                    type="number"
                    domain={["dataMin", "dataMax"]}
                    tickFormatter={(value) => value}
                    orientation="top"
                  />
                  <YAxis
                    type="number"
                    dataKey="depth"
                    domain={["dataMin", "dataMax"]}
                    reversed={true}
                    tick={{ fontSize: 10 }}
                  />
                  <Tooltip
                    formatter={(value: any, name: string) => [
                      `${value.toFixed(1)}%`,
                      name,
                    ]}
                    labelFormatter={(label) => `Depth: ${label} ft`}
                  />
                  <Legend verticalAlign="top" align="center" />
                  <Bar dataKey="SH" stackId="rock" fill="#ff6b8a" name="SH" />
                  <Bar dataKey="SS" stackId="rock" fill="#4ecdc4" name="SS" />
                  <Bar dataKey="LS" stackId="rock" fill="#45b7d1" name="LS" />
                  <Bar dataKey="DOL" stackId="rock" fill="#f9ca24" name="DOL" />
                  <Bar dataKey="ANH" stackId="rock" fill="#6c5ce7" name="ANH" />
                  <Bar
                    dataKey="Coal"
                    stackId="rock"
                    fill="#2d3436"
                    name="Coal"
                  />
                  <Bar
                    dataKey="Salt"
                    stackId="rock"
                    fill="#00b894"
                    name="Salt"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Grid.Col>

        {/* DT Line Chart */}
        <Grid.Col span={4}>
          <Card p="md" className="h-full border">
            <Title order={4} mb="md" className="text-center">
              DT
            </Title>
            <div className="h-96">
              <ResponsiveContainer width="100%" height={chartHeight}>
                <ComposedChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 20, right: 30, bottom: 20, left: 40 }}
                >
                  <XAxis
                    type="number"
                    dataKey="DT"
                    domain={["dataMin", "dataMax"]}
                    orientation="top"
                  />
                  <YAxis
                    type="number"
                    dataKey="depth"
                    domain={["dataMin", "dataMax"]}
                    reversed={true}
                    hide={true}
                  />
                  <Tooltip
                    formatter={(value: any) => [value.toFixed(1), "DT"]}
                    labelFormatter={(label) => `Depth: ${label} ft`}
                  />
                  <Line
                    type="monotone"
                    dataKey="DT"
                    stroke="#ff6b8a"
                    strokeWidth={2}
                    dot={{ fill: "#ff6b8a", r: 2 }}
                    name="DT"
                  />
                  <Legend verticalAlign="top" align="center" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Grid.Col>

        {/* GR Line Chart */}
        <Grid.Col span={4}>
          <Card p="md" className="h-full border">
            <Title order={4} mb="md" className="text-center">
              GR
            </Title>
            <div className="h-96">
              <ResponsiveContainer width="100%" height={chartHeight}>
                <ComposedChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 20, right: 30, bottom: 20, left: 40 }}
                >
                  <XAxis
                    type="number"
                    dataKey="GR"
                    domain={["dataMin", "dataMax"]}
                    orientation="top"
                  />
                  <YAxis
                    type="number"
                    dataKey="depth"
                    domain={["dataMin", "dataMax"]}
                    reversed={true}
                    hide={true}
                  />
                  <Tooltip
                    formatter={(value: any) => [value.toFixed(1), "GR"]}
                    labelFormatter={(label) => `Depth: ${label} ft`}
                  />
                  <Line
                    type="monotone"
                    dataKey="GR"
                    stroke="#4ecdc4"
                    strokeWidth={2}
                    dot={{ fill: "#4ecdc4", r: 2 }}
                    name="GR"
                  />
                  <Legend verticalAlign="top" align="center" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Grid.Col>

        {/* Data Summary */}
        <Grid.Col span={12}>
          <Card p="md" className="border">
            <Title order={4} mb="md">
              Data Summary
            </Title>
            <Grid>
              <Grid.Col span={{ base: 6, md: 3 }}>
                <Box className="text-center">
                  <Text fw={600} className="text-xl text-green-600">
                    {data.length}
                  </Text>
                  <Text size="sm" c="dimmed">
                    Total Data Points
                  </Text>
                </Box>
              </Grid.Col>
              <Grid.Col span={{ base: 6, md: 3 }}>
                <Box className="text-center">
                  <Text fw={600} className="text-xl text-blue-600">
                    {Math.min(...data.map((d) => d.depth)).toLocaleString()}
                  </Text>
                  <Text size="sm" c="dimmed">
                    Min Depth (ft)
                  </Text>
                </Box>
              </Grid.Col>
              <Grid.Col span={{ base: 6, md: 3 }}>
                <Box className="text-center">
                  <Text fw={600} className="text-xl text-purple-600">
                    {Math.max(...data.map((d) => d.depth)).toLocaleString()}
                  </Text>
                  <Text size="sm" c="dimmed">
                    Max Depth (ft)
                  </Text>
                </Box>
              </Grid.Col>
              <Grid.Col span={{ base: 6, md: 3 }}>
                <Box className="text-center">
                  <Text fw={600} className="text-xl text-orange-600">
                    {(
                      Math.max(...data.map((d) => d.depth)) -
                      Math.min(...data.map((d) => d.depth))
                    ).toLocaleString()}
                  </Text>
                  <Text size="sm" c="dimmed">
                    Depth Range (ft)
                  </Text>
                </Box>
              </Grid.Col>
            </Grid>
          </Card>
        </Grid.Col>
      </Grid>
    </Box>
  );
};

export default DrillingDataChart;
