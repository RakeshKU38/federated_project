"use client"

import { TrendingDown } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import { type ChartData } from "./accuracy-chart"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

const chartConfig = {
  loss: {
    label: "Loss",
    color: "hsl(var(--accent))",
  },
}

type LossChartProps = {
  data: ChartData;
};


export function LossChart({ data }: LossChartProps) {
  const lastThreeRounds = data.slice(-3);
  const trend = lastThreeRounds.length > 1 ? lastThreeRounds[lastThreeRounds.length - 1].loss! - lastThreeRounds[0].loss! : 0;
  const isLocal = data.length > 1 && data[1].round === 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Model Loss</CardTitle>
        <CardDescription>{isLocal ? "Your local model's loss." : "Loss reduction across global training rounds."}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <LineChart
            accessibilityLayer
            data={data}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="round"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => isLocal ? `T${value}` : `R${value}`}
              type="number"
              domain={['dataMin', 'dataMax']}
            />
            <YAxis domain={[0, 0.7]} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
            <Line
              dataKey="loss"
              type="natural"
              stroke="var(--color-loss)"
              strokeWidth={2}
              dot={true}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
       <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          {data.length > 1 ? (
            <>
              Trending down by {Math.abs(trend).toFixed(2)} in the last {lastThreeRounds.length} round(s) <TrendingDown className="h-4 w-4" />
            </>
          ) : (
            "Awaiting more training data."
          )}
        </div>
        <div className="leading-none text-muted-foreground">
           {isLocal ? `Showing ${data.length-1} local training steps.` : `Showing last ${data.length} global rounds.`}
        </div>
      </CardFooter>
    </Card>
  )
}
