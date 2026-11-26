"use client";

import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartConfig = {
  count: {
    label: "Orders",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

type AnalyticsChartProps = {
  chartData: {
    day: string;
    count: number;
  }[];
};

const AnalyticsChart = ({ chartData }: AnalyticsChartProps) => {
  const hasData = chartData.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Orders</CardTitle>

        <CardDescription>
          Number of orders over the week
        </CardDescription>
      </CardHeader>

      <CardContent>
        {hasData ? (
          <ChartContainer
            config={chartConfig}
            className="h-72 w-full sm:h-90"
          >
            <AreaChart
              accessibilityLayer
              data={chartData}
              margin={{
                left: 12,
                right: 12,
                top: 12,
              }}
            >
              <CartesianGrid vertical={false} />

              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />

              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent indicator="line" />
                }
              />

              <Area
                dataKey="count"
                type="monotone"
                fill="var(--color-count)"
                fillOpacity={0.15}
                stroke="var(--color-count)"
                strokeWidth={2}
              />
            </AreaChart>
          </ChartContainer>
        ) : (
          <div className="flex h-72 items-center justify-center">
            <p className="text-muted-foreground">
              No weekly order data available.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AnalyticsChart;