"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

type MetricDataPoint = {
  period: string;
  value: number;
};

export type MetricCardData = {
  id: string;
  title: string;
  value: string;
  change: string;
  positive?: boolean;
  data: readonly MetricDataPoint[];
};

type KeyMetricsProps = {
  filters: readonly string[];
  metrics: readonly MetricCardData[];
};

export function KeyMetrics({ filters, metrics }: KeyMetricsProps) {
  return (
    <Card className="flex flex-col bg-card">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base font-semibold">Key metrics</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            {filters.map((filter, index) => (
              <Button
                key={filter}
                variant={index === 0 ? "secondary" : "outline"}
                size="sm"
                className="h-7"
              >
                {filter}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-6 pb-6">
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex w-max gap-4 pr-1">
            {metrics.map((metric) => (
              <MetricCard key={metric.id} metric={metric} />
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

type MetricCardProps = {
  metric: MetricCardData;
};

function MetricCard({ metric }: MetricCardProps) {
  const gradientId = `metric-${metric.id}-gradient`;
  const positiveColor = "var(--chart-2)";
  const negativeColor = "var(--chart-5)";
  const color = metric.positive === false ? negativeColor : positiveColor;
  const config: ChartConfig = {
    value: {
      label: metric.title,
      color,
    },
  };
  const TrendIcon = metric.positive === false ? TrendingDown : TrendingUp;

  return (
    <Card className="flex w-64 flex-none flex-col rounded-2xl border border-border/60 bg-card/70">
      <CardHeader className="space-y-1 px-4 pb-2 pt-3">
        <div className="flex items-center justify-between text-[11px] font-medium uppercase text-muted-foreground/80">
          <span className="tracking-[0.12em]">{metric.title}</span>
          <span
            className={`flex items-center gap-1 ${
              metric.positive === false ? "text-destructive" : "text-emerald-400"
            }`}
          >
            <TrendIcon className="h-3.5 w-3.5" />
            {metric.change}
          </span>
        </div>
        <p className="text-lg font-semibold text-foreground">{metric.value}</p>
      </CardHeader>
      <CardContent className="px-4 pb-3 pt-0">
        <ChartContainer config={config} className="h-14 w-full">
          <AreaChart
            accessibilityLayer
            data={metric.data}
            margin={{ left: 8, right: 8, top: 8, bottom: 0 }}
          >
            <CartesianGrid vertical={false} stroke="hsl(var(--border)/0.35)" />
            <XAxis
              dataKey="period"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value: string) => value.slice(0, 3)}
            />
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.8} />
                <stop offset="95%" stopColor={color} stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <Area
              type="natural"
              dataKey="value"
              fill={`url(#${gradientId})`}
              fillOpacity={0.4}
              stroke={color}
              strokeWidth={2}
              isAnimationActive={false}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
