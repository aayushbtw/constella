import { barY, defineChart } from "@tanstack/charts";
import { crosshair } from "@tanstack/charts/crosshair";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";

import { Chart } from "@/components/tanstack/chart";
import type { ChartConfig } from "@/components/tanstack/chart-legend";
import { colors } from "@/lib/constella/tokens.stylex";
import {
  ChartCard,
  axis,
  axisMax,
  besidePointer,
  deviceConfig,
  useDeviceBars,
  visitorsY,
} from "~/components/demos/chart";
import type { Visits } from "~/components/demos/chart";

const weekLabel = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

// A slow rise with a wobble, the same on the server and the client.
const weeklyVisitors = Array.from({ length: 24 }, (_, index): Visits[] => {
  const period = weekLabel.format(Date.UTC(2025, 0, 6 + index * 7));
  const typical = 140 + index * 6;

  return [
    { device: "desktop", period, visitors: typical + ((index * 37) % 90) },
    {
      device: "mobile",
      period,
      visitors: Math.round(typical * 0.6) + ((index * 53) % 70),
    },
  ];
}).flat();

function ChartScrollDemo() {
  const { animate, definition, legend } = useDeviceBars(weeklyVisitors);

  return (
    <ChartCard description="Last 24 weeks" legend={legend} title="Visitors">
      <Chart
        animate={animate}
        ariaLabel="Weekly visitors on desktop and mobile, last 24 weeks"
        config={deviceConfig}
        definition={definition}
        height={240}
        initialWidth={432}
        minWidth={24 * 56}
      />
    </ChartCard>
  );
}

const countries = [
  { country: "India", visitors: 1840 },
  { country: "Brazil", visitors: 1615 },
  { country: "Japan", visitors: 1490 },
  { country: "France", visitors: 1322 },
  { country: "Spain", visitors: 1208 },
  { country: "Italy", visitors: 1131 },
  { country: "Poland", visitors: 1014 },
  { country: "Turkey", visitors: 962 },
  { country: "Kenya", visitors: 885 },
  { country: "Egypt", visitors: 820 },
  { country: "Chile", visitors: 764 },
  { country: "Peru", visitors: 701 },
  { country: "Ghana", visitors: 655 },
  { country: "Greece", visitors: 604 },
  { country: "Jordan", visitors: 548 },
  { country: "Serbia", visitors: 497 },
  { country: "Nepal", visitors: 452 },
  { country: "Latvia", visitors: 401 },
  { country: "Qatar", visitors: 366 },
  { country: "Malta", visitors: 318 },
  { country: "Cuba", visitors: 274 },
  { country: "Fiji", visitors: 221 },
  { country: "Laos", visitors: 180 },
  { country: "Togo", visitors: 142 },
];

const countryConfig = {
  visitors: { label: "Visitors" },
} satisfies ChartConfig;

const countryDefinition = defineChart({
  marks: [
    crosshair({
      x: { band: { fill: colors.fillSubtle, fillOpacity: 1, radius: 4 } },
      y: false,
    }),
    barY(countries, {
      // With one series, the tooltip names its row by the mark's id.
      id: "visitors",
      x: "country",
      y: "visitors",
      fill: colors.chart1,
      radius: 4,
      inset: 1,
    }),
  ],
  scales: {
    x: { scale: () => scaleBand().padding(0.25), axis },
    y: {
      ...visitorsY,
      scale: scaleLinear().domain([
        0,
        axisMax(countries.map(({ visitors }) => visitors)),
      ]),
    },
  },
  focus: "group-x",
  focusRing: false,
  tooltip: besidePointer,
});

function ChartScrollStartDemo() {
  return (
    <ChartCard
      description="Last month, highest first"
      title="Visitors by country"
    >
      <Chart
        ariaLabel="Visitors by country last month, highest first"
        config={countryConfig}
        definition={countryDefinition}
        height={240}
        initialWidth={432}
        minWidth={countries.length * 48}
        scrollStart="start"
      />
    </ChartCard>
  );
}

export { ChartScrollDemo, ChartScrollStartDemo };
