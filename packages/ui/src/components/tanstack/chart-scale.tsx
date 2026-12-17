"use client";

import * as stylex from "@stylexjs/stylex";
import type { ComponentProps, ReactNode } from "react";

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/primitives/toggle-group";
import type { ToggleGroupProps } from "@/components/primitives/toggle-group";
import type { ChartConfig } from "@/components/tanstack/chart-legend";
import { typeStyles } from "@/lib/constella/styles";
import {
  colors,
  durations,
  media,
  opacities,
  radii,
  sizes,
  space,
  strokes,
} from "@/lib/constella/tokens.stylex";

// Mixed from an opaque gray, not from transparent, so a level reads the same on any surface.
const tint = (hue: string, share: number) =>
  `color-mix(in oklab, ${hue} ${Math.round(share * 100)}%, ${colors.fillOpaque})`;

const levelPaint = (
  color: string | readonly [string, string],
  index: number,
  steps: number
) => {
  // oxlint-disable-next-line anti-slop/no-runtime-typeof -- one hue is a string, a diverging pair an array
  if (typeof color === "string") {
    return tint(color, (index + 1) / steps);
  }

  const fromMiddle = 2 * index - (steps - 1);

  return tint(
    color[fromMiddle < 0 ? 0 : 1],
    Math.abs(fromMiddle) / Math.max(1, steps - 1)
  );
};

// Black or white by the paint's lightness, in CSS since the theme decides the paint.
const inkOn = (paint: string) =>
  `oklch(from ${paint} clamp(0.2, (0.62 - l) * 1000, 0.99) 0 0)`;

/**
 * Splits a number range into `steps` equal levels, each a `ChartConfig` entry. Two `color`s
 * diverge from a neutral middle. `level` gives a value's key for the mark's `color`, and `ink` the
 * text color that reads on it; a missing value, or one whose level isn't in `picked`, is `empty`.
 */
const chartLevels = ({
  color = colors.chart1,
  domain: [low, high],
  empty = "No data",
  format = String,
  steps = 5,
}: {
  color?: string | readonly [string, string];
  domain: readonly [number, number];
  empty?: string;
  format?: (value: number) => string;
  steps?: number;
}) => {
  // A domain can run high to low, for a measure where less is better.
  const direction = high < low ? -1 : 1;

  const edges = Array.from(
    { length: steps + 1 },
    // Rounded, or a third of 0.3 labels its edge 0.09999999999999999.
    (_, index) => Number((low + ((high - low) * index) / steps).toPrecision(12))
  );

  const levels = Array.from({ length: steps }, (_, index) => ({
    color: levelPaint(color, index, steps),
    // Not a bare number, which an object would sort ahead of its other keys.
    key: `level-${index + 1}`,
    label: `${format(edges[index])} – ${format(edges[index + 1])}`,
  }));

  const find = (
    value: number | null | undefined,
    picked: readonly string[] = []
  ) => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return null;
    }

    // A flat domain has every edge at `low`, and its one value belongs in the first level.
    const index =
      (value - low) * direction > 0
        ? edges.slice(1, -1).filter((edge) => (value - edge) * direction >= 0)
            .length
        : 0;

    const found = levels[index];

    return picked.length === 0 || picked.includes(found.key) ? found : null;
  };

  const config = Object.fromEntries(
    levels.map(({ key, ...level }) => [key, level])
  );

  return {
    color: {
      domain: [...levels.map(({ key }) => key), empty],
      range: [...levels.map((level) => level.color), colors.fillSubtle],
    },
    config,
    ink: (value: number | null | undefined, picked?: readonly string[]) => {
      const found = find(value, picked);

      return found === null ? colors.textMuted : inkOn(found.color);
    },
    level: (value: number | null | undefined, picked?: readonly string[]) =>
      find(value, picked)?.key ?? empty,
  };
};

const pressed = ":is([data-chart-scale-item][data-pressed] > *)";

const unpressed =
  ":is([data-chart-scale]:has([data-pressed]) > [data-chart-scale-item]:not([data-pressed]) > *)";

const hovered =
  ":is([data-chart-scale-item]:hover:not([data-pressed], [data-disabled]) > *)";

const active =
  ":is([data-chart-scale-item]:active:not([data-pressed], [data-disabled]) > *)";

const ring = `inset 0 0 0 ${strokes.indicator} ${colors.textPrimary}`;
const hoverRing = `inset 0 0 0 ${strokes.border} ${colors.borderStrong}`;
const noRing = `inset 0 0 0 ${strokes.border} transparent`;

const styles = stylex.create({
  content: {
    alignItems: "center",
    color: colors.textMuted,
    columnGap: space.xs,
    display: "flex",
    whiteSpace: "nowrap",
    width: "fit-content",
  },
  // The targets touch; each swatch is inset by its item's border, so they read as one strip.
  scale: { gap: 0 },
  // The swatch answers hover and pressed, so the target around it stays clear.
  item: {
    backgroundColor: "transparent",
    borderStartStartRadius: radii.xs,
    borderStartEndRadius: radii.xs,
    borderEndStartRadius: radii.xs,
    borderEndEndRadius: radii.xs,
    boxShadow: "none",
  },
  swatch: (color: string) => ({
    backgroundColor: color,
    borderStartStartRadius: radii.xs,
    borderStartEndRadius: radii.xs,
    borderEndStartRadius: radii.xs,
    borderEndEndRadius: radii.xs,
    boxShadow: {
      default: noRing,
      [media.hover]: {
        default: noRing,
        [hovered]: hoverRing,
        [pressed]: ring,
      },
      [active]: hoverRing,
      [pressed]: ring,
    },
    height: sizes.iconXs,
    opacity: { default: 1, [unpressed]: opacities.disabled },
    transitionDuration: durations.hover,
    transitionProperty: "box-shadow, opacity",
    transitionTimingFunction: "ease",
    width: "100%",
  }),
});

/** A scale's levels, each a toggle; `value` lists the picked ones, and none picked shows them all. */
function ChartScale({ sx, ...props }: Omit<ToggleGroupProps, "multiple">) {
  return (
    <ToggleGroup
      data-chart-scale=""
      size="icon-xs"
      spacing={1}
      {...props}
      multiple
      sx={[styles.scale, sx]}
    />
  );
}

function ChartScaleItem({
  color,
  sx,
  ...props
}: Omit<ComponentProps<typeof ToggleGroupItem>, "children"> & {
  color: string;
}) {
  return (
    <ToggleGroupItem data-chart-scale-item="" {...props} sx={[styles.item, sx]}>
      <span
        data-slot="chart-scale-swatch"
        {...stylex.props(styles.swatch(color))}
      />
    </ToggleGroupItem>
  );
}

/** Renders a `ChartScale` with an item per level in `config`, between its `low` and `high` labels. */
function ChartScaleContent({
  config,
  high = "More",
  low = "Less",
  sx,
  ...props
}: Omit<ComponentProps<typeof ChartScale>, "children"> & {
  config: ChartConfig;
  high?: ReactNode;
  low?: ReactNode;
}) {
  return (
    <div
      data-slot="chart-scale-content"
      {...stylex.props([typeStyles.captionLg, styles.content], sx)}
    >
      {low}
      <ChartScale {...props}>
        {Object.entries(config).map(
          ([key, { color = colors.textMuted, label }]) => (
            <ChartScaleItem
              // oxlint-disable-next-line anti-slop/no-runtime-typeof -- a label can be any node, a name only text
              aria-label={typeof label === "string" ? label : key}
              color={color}
              key={key}
              value={key}
            />
          )
        )}
      </ChartScale>
      {high}
    </div>
  );
}

export { ChartScale, ChartScaleContent, ChartScaleItem, chartLevels };
