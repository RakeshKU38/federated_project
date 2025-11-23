"use client"

import { TrendingUp } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"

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

export type ChartData = {
  round: number;
  accuracy?: number;
  loss?: number;
}[];

const chartConfig = {
  accuracy: {
    label: "Accuracy",
    color: "hsl(var(--primary))",
  },
}

type AccuracyChartProps = {
  data: ChartData;
};


export function AccuracyChart({ data }: AccuracyChartProps) {
  const lastThreeRounds = data.slice(-3);
  const trend = lastThreeRounds.length > 1 ? lastThreeRounds[lastThreeRounds.length - 1].accuracy! - lastThreeRounds[0].accuracy! : 0;
  const isLocal = data.length > 1 && data[1].round === 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Model Accuracy</CardTitle>
        <CardDescription>{isLocal ? "Your local model's accuracy." : "Accuracy across global training rounds."}</CardDescription>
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
            <YAxis
                domain={[60, 100]}
                tickFormatter={(value) => `${value}%`}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
            <Line
              dataKey="accuracy"
              type="natural"
              stroke="var(--color-accuracy)"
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
              Trending up by {trend.toFixed(1)}% in the last {lastThreeRounds.length} round(s) <TrendingUp className="h-4 w-4" />
            </>
          ) : (
            "Awaiting more training data."
          )}
        </div>
        <div className="leading-none text-muted-foreground">
          {isLocal ? `Showing ${data.length -1} local training steps.` : `Showing last ${data.length} global rounds.`}
        </div>
      </CardFooter>
    </Card>
  )
}
