"use client";

import * as React from "react";
import { ResponsiveContainer, Tooltip, type TooltipProps } from "recharts";

import { cn } from "@/lib/utils";

type ChartConfigItem = {
  label?: string;
  color?: string;
};

export type ChartConfig = Record<string, ChartConfigItem>;

type ChartContextValue = {
  config: ChartConfig;
};

const ChartContext = React.createContext<ChartContextValue | null>(null);

function useChartConfig() {
  const context = React.useContext(ChartContext);
  if (!context) {
    throw new Error("Chart components must be used within a ChartContainer.");
  }
  return context;
}

type ChartContainerProps = React.HTMLAttributes<HTMLDivElement> & {
  config: ChartConfig;
};

const ChartContainer = React.forwardRef<HTMLDivElement, ChartContainerProps>(
  ({ className, children, config, style, ...props }, ref) => {
    const cssVars = Object.entries(config).reduce<Record<string, string>>((acc, [key, item]) => {
      if (item?.color) {
        acc[`--color-${key}`] = item.color;
      }
      return acc;
    }, {});

    const mergedStyle: React.CSSProperties = {
      ...cssVars,
      ...(style ?? {}),
    };

    return (
      <ChartContext.Provider value={{ config }}>
        <div
          ref={ref}
          className={cn("relative flex h-full w-full flex-col", className)}
          style={mergedStyle}
          {...props}
        >
          <ResponsiveContainer width="100%" height="100%">
            {children}
          </ResponsiveContainer>
        </div>
      </ChartContext.Provider>
    );
  }
);
ChartContainer.displayName = "ChartContainer";

type ChartTooltipProps = TooltipProps<number, string>;

function ChartTooltip(props: ChartTooltipProps) {
  return <Tooltip {...props} />;
}

type ChartTooltipContentProps = TooltipProps<number, string> & {
  className?: string;
};

function ChartTooltipContent({ active, payload, label, className }: ChartTooltipContentProps) {
  const { config } = useChartConfig();

  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div
      className={cn(
        "rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg",
        className
      )}
    >
      {label ? <div className="mb-1 font-medium">{label}</div> : null}
      <div className="flex flex-col gap-1">
        {payload.map((item) => {
          const key = String(item.dataKey ?? "");
          const configItem = config[key];
          const color = item.color ?? configItem?.color ?? "hsl(var(--foreground))";

          return (
            <div key={key} className="flex items-center gap-2">
              <span
                className="flex h-2 w-2 flex-none rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="flex-1">
                {configItem?.label ?? key}
              </span>
              <span className="font-medium text-foreground">
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export { ChartContainer, ChartTooltip, ChartTooltipContent };
