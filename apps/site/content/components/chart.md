---
title: Chart
description: Renders a TanStack Charts definition in the theme's series palette, with a tooltip and a legend that toggles series.
section: TanStack
---

<!-- ::demo name="chart" -->

```tsx
const config = {
  desktop: { label: "Desktop" },
  mobile: { label: "Mobile" },
} satisfies ChartConfig;

const definition = useMemo(
  () =>
    defineChart({
      marks: [
        crosshair({
          x: { band: { fill: colors.fillSubtle, fillOpacity: 1, radius: 4 } },
          y: false,
        }),
        barY(rows, {
          x: "month",
          y: "visitors",
          z: "device",
          color: "device",
          layout: group({ scale: chartGroupScale(weights) }),
          radius: 4,
          inset: 1,
        }),
      ],
      scales: {
        x: { scale: () => scaleBand().padding(0.25) },
        y: { scale: scaleLinear().domain([0, max]), grid: true },
      },
      color: chartColor(config),
      focus: "group-x",
      tooltip,
    }),
  [max, rows, weights]
);

<ChartLegendContent config={config} onValueChange={setShown} value={shown} />
<Chart
  animate={animate}
  ariaLabel="Monthly visitors"
  config={config}
  definition={definition}
  height={240}
/>;
```

## Installation

<!-- ::install name="chart" -->

## Usage

```tsx
import { Chart } from "@/components/tanstack/chart";
import {
  ChartLegendContent,
  chartColor,
} from "@/components/tanstack/chart-legend";
import type { ChartConfig } from "@/components/tanstack/chart-legend";
import {
  ChartScaleContent,
  chartLevels,
} from "@/components/tanstack/chart-scale";
```

`chart-legend` holds the config, the legend and `ChartIndicator`, and loads none of TanStack Charts, so a page can show the legend while a lazy `Chart` loads.

Build the chart with [TanStack Charts](https://tanstack.com/charts)' `defineChart` and pass it to `Chart` with an `ariaLabel` that names the metric and period. Marks, scales, focus and the tooltip's behavior stay in the definition; `Chart` draws it in the theme's palette, with axes, ticks and grid lines in `textMuted`.

```tsx
<Chart
  ariaLabel="Monthly visitors, January to June"
  config={config}
  definition={definition}
  height={240}
/>
```

**Keep the definition outside the component**, or in a `useMemo` on the values it reads. A new definition rebuilds the chart.

## Composition

```
Chart
└── ChartTooltipContent
    └── ChartTooltip
        ├── ChartTooltipTitle
        └── ChartTooltipRow
            ├── ChartIndicator
            ├── ChartTooltipLabel
            └── ChartTooltipValue
ChartLegendContent
└── ChartLegend
    └── ChartLegendItem
        └── ChartIndicator
ChartScaleContent
└── ChartScale
    └── ChartScaleItem
```

## Config

Name each series once in a `ChartConfig`, keyed by its value in the data. Pass `chartColor(config)` as the definition's `color`, and the same `config` to `Chart` and `ChartLegendContent`, so the tooltip and legend name it and every part paints it alike. Hiding a series never repaints the rest.

```tsx
const config = {
  desktop: { label: "Desktop" },
  mobile: { label: "Mobile", color: colors.chart5 },
} satisfies ChartConfig;
```

A series without a `color` takes the next in the palette, in the config's order. Past six, fold the rest into one gray "Other" with `chartFold`, which sums their rows that share every other field:

```tsx
const { config, rows } = chartFold(allConfig, allRows, {
  series: "device",
  value: "visitors",
});
```

| Series | Token           | Hue    |
| ------ | --------------- | ------ |
| 1      | `colors.chart1` | Plum   |
| 2      | `colors.chart2` | Teal   |
| 3      | `colors.chart3` | Violet |
| 4      | `colors.chart4` | Cyan   |
| 5      | `colors.chart5` | Orange |
| 6      | `colors.chart6` | Pink   |

## Tooltip

Add TanStack's `tooltip` to the definition and `Chart` renders it as `ChartTooltipContent`, naming each series from `config`. Leave `tooltip` out for none. To change its indicator or drop its title, render it yourself:

```tsx
<Chart
  renderTooltipBody={({ content }) => (
    <ChartTooltipContent
      config={config}
      content={content}
      hideLabel
      indicator="dot"
    />
  )}
  {...props}
/>
```

To change what it holds, compose the parts, here with a total under the stack.

<!-- ::demo name="chart-area" -->

```tsx
<Chart
  renderTooltipBody={({ points, primaryPoint }) => (
    <ChartTooltip>
      <ChartTooltipTitle>{points[0]?.datum.month}</ChartTooltipTitle>
      {points.map((point) => (
        <ChartTooltipRow active={point === primaryPoint} key={point.key}>
          <ChartIndicator color={point.color} variant="line" />
          <ChartTooltipLabel>
            {config[point.datum.device].label}
          </ChartTooltipLabel>
          <ChartTooltipValue>{point.datum.visitors}</ChartTooltipValue>
        </ChartTooltipRow>
      ))}
      <ChartTooltipRow>
        <ChartTooltipLabel>Total</ChartTooltipLabel>
        <ChartTooltipValue>{total(points)}</ChartTooltipValue>
      </ChartTooltipRow>
    </ChartTooltip>
  )}
  {...props}
/>
```

## Legend

Use `ChartLegendContent` with `config` for a toggle per series; `value` lists the shown ones. Filter the definition's rows by it.

<!-- ::demo name="chart-pie" -->

```tsx
<ChartLegendContent
  config={config}
  onValueChange={(next) => {
    if (next.length > 0) {
      setShown(next);
    }
  }}
  value={shown}
/>
```

For your own items, compose `ChartLegend`, `ChartLegendItem` and `ChartIndicator`.

```tsx
<ChartLegend onValueChange={setShown} value={shown}>
  <ChartLegendItem value="chrome">
    <ChartIndicator color={colors.chart1} />
    Chrome
  </ChartLegendItem>
</ChartLegend>
```

## Animate

Ease the values with `useChartTween` and pass `animate` to `Chart` for a change from a click, never a key press.

```tsx
const [animate, setAnimate] = useState(false);
const target = useMemo(
  () =>
    Object.fromEntries(
      rows.map((row) => [
        `${row.month}-${row.device}`,
        shown.includes(row.device) ? row.visitors : 0,
      ])
    ),
  [shown]
);
const values = useChartTween(target, animate);

<ChartLegendContent
  config={config}
  onValueChange={(next, { event }) => {
    setShown(next);
    // A key press reports a `detail` of 0.
    setAnimate(event instanceof MouseEvent && event.detail > 0);
  }}
  value={shown}
/>
<Chart animate={animate} definition={definition} {...props} />;
```

**Set the axis to where the change ends**, and scale the eased values onto it. An axis that eases re-ticks every frame. `animate` then fades in the tick labels that arrive, move or change.

```tsx
const { max = target.max } = useChartTween(target, animate);

barY(rows.map((row) => ({ ...row, visitors: (row.visitors * target.max) / max })), …);
// scales.y
{ scale: scaleLinear().domain([0, target.max]), grid: true }
```

### Group Scale

For grouped bars, ease each series' slot with `chartGroupScale`. Give it a weight from 0 to 1 per series, and put a closing series' rows first, so its bars sit under the ones that widen over them.

```tsx
layout: group({
  scale: chartGroupScale([
    ["desktop", values.desktop],
    ["mobile", values.mobile],
  ]),
}),
```

## Min Width

Use `minWidth` to set the narrowest the chart draws, in px. In a narrower container it scrolls sideways instead of squeezing the marks, and the y labels on the left stay in view.

<!-- ::demo name="chart-scroll" -->

```tsx
<Chart
  ariaLabel="Weekly visitors, last 24 weeks"
  definition={definition}
  height={240}
  minWidth={weeks.length * 56}
/>
```

Multiply the number of x values by the room each one needs:

| Chart        | px per x value |
| ------------ | -------------- |
| Grouped bars | 56             |
| Single bars  | 48             |
| Line or area | 32             |
| Heatmap      | 20             |

**Set `height`, not `aspectRatio`**, or the height follows the drawn width and the chart grows tall. **Leave `minWidth` off a pie**, which has no x values to scroll along.

### Scroll Start

The chart opens on its last x value, the latest on a timeline. Set `scrollStart="start"` to open on the first, as for a ranking.

<!-- ::demo name="chart-scroll-start" -->

```tsx
<Chart
  ariaLabel="Visitors by country, highest first"
  definition={definition}
  height={240}
  minWidth={countries.length * 48}
  scrollStart="start"
/>
```

Tab focuses the first point and scrolls to it. End jumps to the last.

## Line

<!-- ::demo name="chart-line" -->

```tsx
defineChart({
  marks: [
    crosshair({ x: true, y: false }),
    // A line per series, so a leaving one can fade alone.
    ...opacities.map(([device, opacity]) =>
      lineY(
        rows.filter((row) => row.device === device),
        {
          id: `line-${device}`,
          x: "month",
          y: "visitors",
          color: "device",
          strokeOpacity: opacity,
          strokeWidth: 2,
        }
      )
    ),
  ],
  clip: true,
  scales: {
    x: { scale: () => scalePoint().padding(0.25) },
    y: { scale: scaleLinear().domain(domain), grid: true },
  },
  color: chartColor(config),
  focus: "group-x",
  maxFocusDistance: Number.POSITIVE_INFINITY,
  tooltip,
});
```

## Heatmap

Use `chartLevels` from `@/components/tanstack/chart-scale` with TanStack's `cell` mark and `chartCell` from `@/components/tanstack/chart` to bin values into equal-width levels on two band scales. Set `focusRing: false` in the definition, since `chartCell` outlines the focused cell. Arrow keys move between cells in both directions when both axes use `scaleBand`.

<!-- ::demo name="chart-heatmap" -->

```tsx
const levels = chartLevels({
  domain: [0, 80],
  format: (value) => `${value} sessions`,
});

const [picked, setPicked] = useState<string[]>([]);

const definition = useMemo(
  () =>
    defineChart({
      marks: [
        cell(rows, {
          ...chartCell,
          x: "hour",
          y: "day",
          color: (row) => levels.level(row.sessions, picked),
        }),
      ],
      scales: {
        x: { scale: () => scaleBand() },
        y: { scale: () => scaleBand() },
      },
      color: levels.color,
      focusRing: false,
      tooltip,
    }),
  [picked, rows]
);

<Chart
  ariaLabel="Sessions by weekday and hour"
  definition={definition}
  height={150}
/>
<ChartScaleContent
  aria-label="Sessions"
  config={levels.config}
  high="More"
  low="Less"
  onValueChange={setPicked}
  value={picked}
/>;
```

**Fix `domain` in your app**, not from the current data's min and max, so the same value keeps the same color across views. Values past `domain` clamp to the end levels. A row with a `null` value draws an empty cell, and a missing row draws nothing. Set `maxFocusDistance: 2` in the definition when rows are missing, or a hole shows its neighbor's tooltip.

**Add TanStack's `portal` to the tooltip on a short grid**, so it can leave the plot instead of covering its cell:

```tsx
import { tooltip } from "@tanstack/charts/tooltip";
import { portal } from "@tanstack/charts/tooltip/portal";

// Half a row, plus a gap.
const aboveCell = {
  use: tooltip,
  portal,
  placement: ["top", "bottom"],
  offset: 20,
} as const;

defineChart({ marks, scales, color: levels.color, tooltip: aboveCell });
```

| Option | Default | Purpose |
| --- | --- | --- |
| `domain` | Required | Fixed range for the bins. `[max, min]` runs them high to low |
| `color` | `colors.chart1` | One hue, or `[low, high]` for a diverging scale |
| `steps` | `5` | Number of equal-width levels. With a color pair, an odd count has a neutral middle |
| `format` | `String` | Formats level bounds for `config` labels |
| `empty` | `"No data"` | Names the level that `null` values and receded cells take |

### Scale

Use `ChartScaleContent` with `levels.config` to render swatches between `low` and `high` labels. Pressing a swatch isolates its cells and recedes the rest to the empty paint, pressing several keeps all of them, and pressing none shows every level. The plot snaps when levels change.

For your own layout, compose `ChartScale` and `ChartScaleItem`.

```tsx
<ChartScale aria-label="Sessions" onValueChange={setPicked} value={picked}>
  {Object.entries(levels.config).map(([key, item]) => (
    <ChartScaleItem
      aria-label={item.label}
      color={item.color}
      key={key}
      value={key}
    />
  ))}
</ChartScale>
```

### Labels

Add a `text` mark to print each cell's value, with `levels.ink` as its `fill`, so the label reads on every level. **Wrap it in `decorative`**, or the text takes the pointer and arrow keys from its cell.

<!-- ::demo name="chart-heatmap-labels" -->

```tsx
import { decorative } from "@tanstack/charts/mark/decorative";

const levels = chartLevels({
  domain: [0, 100],
  format: (value) => `${value}%`,
});

defineChart({
  marks: [
    cell(rows, {
      ...chartCell,
      x: "week",
      y: "cohort",
      color: (row) => levels.level(row.retention, picked),
    }),
    decorative(
      text(rows, {
        x: "week",
        y: "cohort",
        text: "retention",
        fill: (row) => levels.ink(row.retention, picked),
        fontSize: 12,
      })
    ),
  ],
  scales: {
    x: { scale: () => scaleBand() },
    y: { scale: () => scaleBand() },
  },
  color: levels.color,
  focusRing: false,
  tooltip,
});
```

### Diverging

Pass a `[low, high]` pair to `color` with an odd `steps` count and a `domain` symmetric around the neutral value.

<!-- ::demo name="chart-heatmap-diverging" -->

```tsx
const levels = chartLevels({
  domain: [-30, 30],
  color: [colors.chart5, colors.chart2],
  steps: 5,
  format: (value) => `${value > 0 ? "+" : ""}${value}%`,
});

defineChart({
  marks: [
    cell(rows, {
      ...chartCell,
      x: "product",
      y: "region",
      color: (row) => levels.level(row.change, picked),
    }),
  ],
  scales: {
    x: { scale: () => scaleBand() },
    y: { scale: () => scaleBand() },
  },
  color: levels.color,
  focusRing: false,
  tooltip,
});
```

## Agent

What `agent.snapshot()` lists for the preview example:

| Label   | Component | Actions              |
| ------- | --------- | -------------------- |
| Desktop | toggle    | `setPressed`         |
| Mobile  | toggle    | `setPressed`         |
| Series  | toggle    | `setValue`, `toggle` |

Only the legend joins the agent bridge. The plot adds no entry. The legend is the Series group, with a toggle named for each series. `setPressed` with `false` on a series hides it.

## API Reference

`Chart` takes TanStack Charts' React `Chart` props, with `sx` for `className` and `style`. The rest wrap a single element and take `sx`.

| Part | Adds |
| --- | --- |
| `Chart` | `config`, naming series in the default tooltip; `renderTooltipBody`, `ChartTooltipContent` by default; `animate`, fading in tick labels a change adds or moves; `minWidth`, the narrowest it draws, in px, before it scrolls sideways; `scrollStart`, the x end it opens on, `end` by default or `start`. Sets every axis's `tickLabels.fontSize` to 12 unless the definition sets its own. With `minWidth`, gives the tooltip TanStack's `portal` unless the definition sets its own |
| `ChartTooltipContent` | `content`, TanStack's title and rows, or its text; `config`; `indicator`, `line` by default; `hideLabel` |
| `ChartTooltipRow` | `active`, the series under the pointer or keyboard |
| `ChartIndicator` | `color`, the series' paint; `variant`, `dot` or `line`; hollow in a hidden legend item |
| `ChartLegendContent` | `config`, and Chart Legend's props |
| `ChartLegend` | Toggle Group's props, always `multiple` |
| `ChartLegendItem` | Toggle Group Item's props |
| `chartColor` | `config` in, the definition's `color` out: every series' domain and paint |
| `chartFold` | `config`, `rows`, and `{ series, value }`, the rows' field names; `label`, `Other` by default; the first six series and one `other`, summed |
| `chartTickFormat` | `locale` in, an axis's `ticks.format` out: compact counts (`12M`), whole numbers only |
| `useChartTween` | `target`, values by key; `animate`; returns them eased over `dialog` on `out`, or at once when `animate` is false or motion is reduced |
| `chartGroupScale` | `weights`, each series' share of a slot from 0 to 1; `padding`, 0 by default, as each bar's `inset: 1` already sets them 2px apart; a band scale for `group({ scale })` |
| `ChartScaleContent` | `config`, `low` and `high` end labels, and Chart Scale's props |
| `ChartScale` | Toggle Group's props, always `multiple` |
| `ChartScaleItem` | Toggle Group Item's props, plus `color`, the swatch's paint. It draws no text, so name it with `aria-label` |
| `chartLevels` | `{ domain, color, steps, format, empty }` in, and `{ color, config, level, ink }` out. Bins values into equal-width levels, clamps past `domain`, and maps `null` to the empty level |
| `chartCell` | Mark options spread into `cell()`, giving 1px inset, 4px corners, and a `textPrimary` focus outline |
