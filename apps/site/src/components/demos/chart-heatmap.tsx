import * as stylex from "@stylexjs/stylex";
import { cell, defineChart, text } from "@tanstack/charts";
import type { ChartAxisTickLabelOpacityContext } from "@tanstack/charts";
import { decorative } from "@tanstack/charts/mark/decorative";
import { scaleBand } from "@tanstack/charts/scales/band";
import { tooltip } from "@tanstack/charts/tooltip";
import { portal } from "@tanstack/charts/tooltip/portal";
import { useMemo, useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/primitives/card";
import { Field, FieldLabel } from "@/components/primitives/field";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/primitives/segmented-control";
import { Chart, chartCell } from "@/components/tanstack/chart";
import {
  ChartScaleContent,
  chartLevels,
} from "@/components/tanstack/chart-scale";
import type { Sx } from "@/lib/constella/styles";
import { colors, space } from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

const styles = stylex.create({
  stage: { width: "100%" },
  card: { maxWidth: "100%", width: 480 },
  wide: { width: 560 },
  content: { display: "flex", flexDirection: "column", gap: space.sm },
  scale: { alignSelf: "flex-end" },
});

// Fades every label but the focused cell's own row and column.
const tickLabels = {
  opacity: ({ focus, value }: ChartAxisTickLabelOpacityContext) =>
    focus === null ||
    [focus.primary.xValue, focus.primary.yValue].includes(value)
      ? undefined
      : 0.5,
};

const axis = { line: false, ticks: { size: 0 }, tickLabels };

// Centered over the cell, clear of its edge by the popup gap. In the top layer, since a grid
// this short has no room for it on either side.
const aboveCell = (rowHeight: number) =>
  ({
    use: tooltip,
    portal,
    placement: ["top", "bottom"],
    offset: rowHeight / 2 + 4,
  }) as const;

type Levels = ReturnType<typeof chartLevels>;

function HeatmapCard({
  children,
  controls,
  description,
  sx,
  title,
}: {
  children: React.ReactNode;
  controls?: React.ReactNode;
  description: string;
  sx?: Sx;
  title: string;
}) {
  return (
    <DemoRow controls={controls} sx={styles.stage}>
      <Card sx={[styles.card, sx]}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent sx={styles.content}>{children}</CardContent>
      </Card>
    </DemoRow>
  );
}

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hours = Array.from({ length: 24 }, (_, hour) => hour);

const workday = [
  10, 7, 5, 4, 5, 9, 21, 49, 102, 158, 182, 177, 138, 150, 185, 190, 167, 128,
  83, 61, 49, 37, 26, 15,
];

const weekend = [
  14, 9, 7, 5, 4, 5, 8, 15, 29, 44, 58, 66, 70, 71, 68, 65, 60, 54, 51, 48, 43,
  36, 27, 19,
];

const dayLoad = [0.92, 1.02, 1.06, 1, 0.82, 1, 0.86];

// Tracking was down on Thursday from 1 to 3 PM.
const isOutage = (day: string, hour: number) =>
  day === "Thu" && (hour === 13 || hour === 14);

const sessions = days.flatMap((day, index) =>
  (index < 5 ? workday : weekend).map((typical, hour) => ({
    day,
    hour,
    // Up to 4% off the usual curve, the same on the server and the client.
    sessions: isOutage(day, hour)
      ? null
      : Math.round(
          typical * dayLoad[index] * (0.96 + ((index * 5 + hour * 7) % 9) / 100)
        ),
  }))
);

const hourLabel = (hour: number) =>
  `${((hour + 11) % 12) + 1} ${hour < 12 ? "AM" : "PM"}`;

const count = new Intl.NumberFormat("en-US");

const sessionsRow = 18;

const sessionsDefinition = (levels: Levels, picked: readonly string[]) =>
  defineChart({
    marks: [
      cell(sessions, {
        ...chartCell,
        x: "hour",
        y: "day",
        color: (row) => levels.level(row.sessions, picked),
      }),
    ],
    scales: {
      x: {
        scale: () => scaleBand<number>().domain(hours),
        axis: {
          ...axis,
          ticks: { ...axis.ticks, format: hourLabel, values: [0, 6, 12, 18] },
        },
      },
      y: { scale: () => scaleBand().domain(days), axis },
    },
    color: levels.color,
    focusRing: false,
    tooltip: {
      ...aboveCell(sessionsRow),
      content: ([{ color, datum }]) => ({
        title: `${datum.day}, ${hourLabel(datum.hour)}`,
        rows: [
          {
            color,
            label: "Sessions",
            value:
              datum.sessions === null
                ? "No data"
                : count.format(datum.sessions),
          },
        ],
      }),
    },
  });

const stepCounts = ["3", "5", "7"] as const;

type StepCount = (typeof stepCounts)[number];

const hues = {
  plum: { color: colors.chart1, label: "Plum" },
  teal: { color: colors.chart2, label: "Teal" },
  orange: { color: colors.chart5, label: "Orange" },
};

type Hue = keyof typeof hues;

function ChartHeatmapDemo() {
  const [steps, setSteps] = useState<StepCount>("5");
  const [hue, setHue] = useState<Hue>("plum");
  const [picked, setPicked] = useState<string[]>([]);

  const levels = useMemo(
    () =>
      chartLevels({
        color: hues[hue].color,
        domain: [0, 210],
        steps: Number(steps),
      }),
    [hue, steps]
  );

  const definition = useMemo(
    () => sessionsDefinition(levels, picked),
    [levels, picked]
  );

  return (
    <HeatmapCard
      controls={
        <>
          <Field>
            <FieldLabel>Steps</FieldLabel>
            <SegmentedControl
              onValueChange={(value) => {
                if (value !== null) {
                  setSteps(value);
                  setPicked([]);
                }
              }}
              value={steps}
            >
              {stepCounts.map((value) => (
                <SegmentedControlItem key={value} value={value}>
                  {value}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </Field>
          <Field>
            <FieldLabel>Color</FieldLabel>
            <SegmentedControl
              onValueChange={(value) => {
                if (value !== null) {
                  setHue(value);
                }
              }}
              value={hue}
            >
              {Object.entries(hues).map(([value, { label }]) => (
                <SegmentedControlItem key={value} value={value}>
                  {label}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </Field>
        </>
      }
      description="Last week, by weekday and hour"
      sx={styles.wide}
      title="Sessions"
    >
      <Chart
        ariaLabel="Sessions by weekday and hour, last week"
        definition={definition}
        height={days.length * sessionsRow + 24}
        initialWidth={512}
        minWidth={hours.length * 20}
        scrollStart="start"
      />
      <ChartScaleContent
        aria-label="Sessions"
        config={levels.config}
        high="More"
        low="Less"
        onValueChange={setPicked}
        sx={styles.scale}
        value={picked}
      />
    </HeatmapCard>
  );
}

// Each signup week, how many signed up and the percent active in every week since.
const cohorts = [
  { cohort: "Mar 2", size: 1240, active: [46, 37, 31, 28, 26, 25] },
  { cohort: "Mar 9", size: 1318, active: [44, 35, 30, 27, 24] },
  { cohort: "Mar 16", size: 1105, active: [49, 41, 35, 31] },
  { cohort: "Mar 23", size: 1452, active: [52, 43, 38] },
  { cohort: "Mar 30", size: 1387, active: [55, 47] },
  { cohort: "Apr 6", size: 1520, active: [57] },
];

const weeks = [1, 2, 3, 4, 5, 6];

const retention = cohorts.flatMap(({ active, cohort, size }) =>
  active.map((percent, index) => ({
    cohort,
    rate: percent / 100,
    size,
    week: index + 1,
  }))
);

const percent = new Intl.NumberFormat("en-US", { style: "percent" });

const retentionLevels = chartLevels({
  domain: [0.2, 0.6],
  format: (value) => percent.format(value),
  steps: 4,
});

const labeledRow = 32;

const retentionDefinition = (picked: readonly string[]) =>
  defineChart({
    marks: [
      cell(retention, {
        ...chartCell,
        x: "week",
        y: "cohort",
        color: (row) => retentionLevels.level(row.rate, picked),
      }),
      decorative(
        text(retention, {
          x: "week",
          y: "cohort",
          // No percent sign, so it fits a phone's cell; the scale's ends carry the unit.
          text: (row) => Math.round(row.rate * 100),
          fill: (row) => retentionLevels.ink(row.rate, picked),
          fontSize: 12,
        })
      ),
    ],
    scales: {
      x: {
        scale: () => scaleBand<number>().domain(weeks),
        side: "top",
        axis: {
          ...axis,
          ticks: { ...axis.ticks, format: (week: number) => `W${week}` },
        },
      },
      y: {
        scale: () => scaleBand().domain(cohorts.map(({ cohort }) => cohort)),
        axis,
      },
    },
    color: retentionLevels.color,
    focusRing: false,
    // Just the gap between cells, so the empty corner doesn't answer for its neighbor.
    maxFocusDistance: 2,
    tooltip: {
      ...aboveCell(labeledRow),
      content: ([{ color, datum }]) => ({
        title: `${datum.cohort}, week ${datum.week}`,
        rows: [
          { color, label: "Active", value: percent.format(datum.rate) },
          { label: "Signed up", value: count.format(datum.size) },
        ],
      }),
    },
  });

function ChartHeatmapLabelsDemo() {
  const [picked, setPicked] = useState<string[]>([]);
  const definition = useMemo(() => retentionDefinition(picked), [picked]);

  return (
    <HeatmapCard
      description="Share active each week after signing up"
      title="Retention"
    >
      <Chart
        ariaLabel="Weekly retention by signup week, March 2 to April 6"
        definition={definition}
        height={cohorts.length * labeledRow + 24}
        initialWidth={432}
      />
      <ChartScaleContent
        aria-label="Retention"
        config={retentionLevels.config}
        high="60%"
        low="20%"
        onValueChange={setPicked}
        sx={styles.scale}
        value={picked}
      />
    </HeatmapCard>
  );
}

const products = ["Desks", "Chairs", "Beds", "Lamps"];

// Orders last month and this month, per product.
const orders = [
  {
    region: "North",
    months: [
      [420, 478],
      [910, 1010],
      [310, 254],
      [640, 648],
    ],
  },
  {
    region: "South",
    months: [
      [380, 365],
      [720, 878],
      [260, 239],
      [510, 592],
    ],
  },
  {
    region: "East",
    months: [
      [540, 680],
      [860, 903],
      [190, 137],
      [730, 664],
    ],
  },
  {
    region: "West",
    months: [
      [120, 131],
      [240, 211],
      [90, 92],
      [180, 229],
    ],
  },
];

const changes = orders.flatMap(({ months, region }) =>
  months.map(([before, now], index) => ({
    before,
    change: now / before - 1,
    now,
    product: products[index],
    region,
  }))
);

const signed = new Intl.NumberFormat("en-US", {
  signDisplay: "exceptZero",
  style: "percent",
});

const signedPercent = (value: number) => signed.format(value).replace("-", "−");

const changeLevels = chartLevels({
  color: [colors.chart5, colors.chart2],
  domain: [-0.3, 0.3],
  format: signedPercent,
});

const changeDefinition = (picked: readonly string[]) =>
  defineChart({
    marks: [
      cell(changes, {
        ...chartCell,
        x: "product",
        y: "region",
        color: (row) => changeLevels.level(row.change, picked),
      }),
      decorative(
        text(changes, {
          x: "product",
          y: "region",
          text: (row) => signedPercent(row.change),
          fill: (row) => changeLevels.ink(row.change, picked),
          fontSize: 12,
        })
      ),
    ],
    scales: {
      x: {
        scale: () => scaleBand().domain(products),
        side: "top",
        axis,
      },
      y: {
        scale: () => scaleBand().domain(orders.map(({ region }) => region)),
        axis,
      },
    },
    color: changeLevels.color,
    focusRing: false,
    tooltip: {
      ...aboveCell(labeledRow),
      content: ([{ color, datum }]) => ({
        title: `${datum.product}, ${datum.region}`,
        rows: [
          { color, label: "Change", value: signedPercent(datum.change) },
          { label: "This month", value: count.format(datum.now) },
          { label: "Last month", value: count.format(datum.before) },
        ],
      }),
    },
  });

function ChartHeatmapDivergingDemo() {
  const [picked, setPicked] = useState<string[]>([]);
  const definition = useMemo(() => changeDefinition(picked), [picked]);

  return (
    <HeatmapCard
      description="Change against last month, by region and product"
      title="Orders"
    >
      <Chart
        ariaLabel="Change in orders against last month, by region and product"
        definition={definition}
        height={orders.length * labeledRow + 24}
        initialWidth={432}
      />
      <ChartScaleContent
        aria-label="Change"
        config={changeLevels.config}
        high="+30%"
        low="−30%"
        onValueChange={setPicked}
        sx={styles.scale}
        value={picked}
      />
    </HeatmapCard>
  );
}

export { ChartHeatmapDemo, ChartHeatmapDivergingDemo, ChartHeatmapLabelsDemo };
