"use client";

import * as stylex from "@stylexjs/stylex";
import type {
  ChartBuildContext,
  ChartPoint,
  ChartPositionScaleOptions,
  ChartRenderContext,
  ChartScene,
  ChartTooltipContent as ChartTooltipModel,
  ConfiguredScaleLike,
  ChartValue,
  DomChartDefinition,
} from "@tanstack/charts";
import { Chart as ChartPrimitive } from "@tanstack/charts/react/tooltip";
import type {
  ChartProps as ChartPrimitiveProps,
  ChartTooltipBodyRenderContext,
} from "@tanstack/charts/react/tooltip";
import { portal } from "@tanstack/charts/tooltip/portal";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ComponentProps, FocusEvent, KeyboardEvent } from "react";

import { ChartIndicator } from "@/components/tanstack/chart-legend";
import type {
  ChartConfig,
  ChartIndicatorVariant,
} from "@/components/tanstack/chart-legend";
import {
  chartScroll,
  useChartScroll,
} from "@/components/tanstack/use-chart-scroll";
import type { Sx } from "@/lib/constella/styles";
import { typeStyles, withStyles } from "@/lib/constella/styles";
import {
  colors,
  durations,
  easings,
  fonts,
  fontWeights,
  radii,
  shadows,
  sizes,
  space,
} from "@/lib/constella/tokens.stylex";

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

/**
 * An axis's `ticks.format` for counts: `1.2M`, not `1200000`, and no `0.2` steps on whole
 * numbers. Takes the locale, as the server's default can differ from the reader's.
 */
const chartTickFormat = (locale: Intl.LocalesArgument) => {
  const compact = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 1,
    notation: "compact",
  });

  return (value: number) =>
    Number.isInteger(value) ? compact.format(value) : "";
};

const styles = stylex.create({
  root: {
    // Axis labels, ticks and grid lines are drawn in `currentColor`.
    color: colors.textMuted,
    fontVariantNumeric: "tabular-nums",
    minWidth: 0,
  },
  // A popover's surface: it holds figures to read, not a one-line hint.
  // Rows share its columns (indicator, label, value), so one without an indicator still lines up.
  tooltip: {
    backgroundColor: colors.raised,
    borderStartStartRadius: radii.md,
    borderStartEndRadius: radii.md,
    borderEndStartRadius: radii.md,
    borderEndEndRadius: radii.md,
    boxShadow: shadows.lg,
    color: colors.textPrimary,
    columnGap: space.xs,
    display: "grid",
    fontWeight: fontWeights.regular,
    gridTemplateColumns: "auto minmax(0, 1fr) auto",
    maxWidth: sizes.tooltip,
    paddingBlock: space.popup,
    paddingInlineEnd: space.popup,
    paddingInlineStart: space.popup,
    rowGap: space.xxxs,
    whiteSpace: "pre-line",
  },
  title: {
    alignItems: "center",
    columnGap: space.xs,
    display: "flex",
    fontWeight: fontWeights.medium,
    gridColumnEnd: -1,
    gridColumnStart: 1,
    marginBlockEnd: space.xxs,
  },
  row: {
    alignItems: "center",
    display: "grid",
    gridColumnEnd: -1,
    gridColumnStart: 1,
    gridTemplateColumns: "subgrid",
  },
  // The series under the pointer reads a step stronger than its neighbors.
  label: {
    color: {
      default: colors.textSecondary,
      ":is([data-active] > *)": colors.textPrimary,
    },
    gridColumnStart: 2,
    minWidth: 0,
  },
  value: {
    fontFamily: fonts.mono,
    fontWeight: fontWeights.medium,
    gridColumnStart: 3,
    paddingInlineStart: space.md,
    textAlign: "end",
  },
});

function ChartTooltip({ sx, ...props }: Styled<ComponentProps<"div">>) {
  return (
    <div
      data-slot="chart-tooltip"
      {...withStyles(
        props,
        stylex.props([typeStyles.textSm, styles.tooltip], sx)
      )}
    />
  );
}

function ChartTooltipTitle({ sx, ...props }: Styled<ComponentProps<"div">>) {
  return (
    <div
      data-slot="chart-tooltip-title"
      {...withStyles(props, stylex.props(styles.title, sx))}
    />
  );
}

function ChartTooltipRow({
  active = false,
  sx,
  ...props
}: Styled<ComponentProps<"div">> & {
  /** The point under the pointer or keyboard, among the rows of its group. */
  active?: boolean;
}) {
  return (
    <div
      data-active={active ? "" : undefined}
      data-slot="chart-tooltip-row"
      {...withStyles(props, stylex.props(styles.row, sx))}
    />
  );
}

function ChartTooltipLabel({ sx, ...props }: Styled<ComponentProps<"span">>) {
  return (
    <span
      data-slot="chart-tooltip-label"
      {...withStyles(props, stylex.props(styles.label, sx))}
    />
  );
}

function ChartTooltipValue({ sx, ...props }: Styled<ComponentProps<"span">>) {
  return (
    <span
      data-slot="chart-tooltip-value"
      {...withStyles(props, stylex.props(styles.value, sx))}
    />
  );
}

/** Renders TanStack Charts' tooltip content as a `ChartTooltip`, naming each series by `config`. */
function ChartTooltipContent({
  config,
  content,
  hideLabel = false,
  indicator = "line",
  sx,
}: {
  config?: ChartConfig;
  content: ChartTooltipModel | string;
  /** Leaves out the title, the shared x value. */
  hideLabel?: boolean;
  indicator?: ChartIndicatorVariant;
  sx?: Sx;
}) {
  // oxlint-disable-next-line anti-slop/no-runtime-typeof -- TanStack Charts hands plain text when the definition sets `format`
  if (typeof content === "string") {
    return <ChartTooltip sx={sx}>{content}</ChartTooltip>;
  }

  return (
    <ChartTooltip sx={sx}>
      {hideLabel ||
      content.title === undefined ||
      content.title === "" ? null : (
        <ChartTooltipTitle>
          {content.color === undefined ? null : (
            <ChartIndicator color={content.color} variant={indicator} />
          )}
          {content.title}
        </ChartTooltipTitle>
      )}
      {content.rows.map((row, index) => (
        // Two marks on one series give two rows with its label.
        <ChartTooltipRow active={row.active} key={`${row.label}-${index}`}>
          {row.color === undefined ? null : (
            <ChartIndicator color={row.color} variant={indicator} />
          )}
          <ChartTooltipLabel>
            {config?.[row.label]?.label ?? row.label}
          </ChartTooltipLabel>
          <ChartTooltipValue>{row.value}</ChartTooltipValue>
        </ChartTooltipRow>
      ))}
    </ChartTooltip>
  );
}

const tweenFor = Number(durations.chart.slice(0, -"ms".length));

/**
 * Eases each value toward `target` over `durations.chart`, or jumps when `animate` is false or
 * motion is reduced. Memoize `target`: a new object restarts the tween. Keep one chart's values in
 * one tween, or in tweens that share `animate`, so its axis and marks move together.
 */
function useChartTween<T extends Record<string, number>>(
  target: T,
  animate: boolean
): T {
  const [current, setCurrent] = useState(target);
  const painted = useRef(target);
  // Before paint, so a jump lands in the same frame as the axis it belongs to.
  useLayoutEffect(() => {
    const from = painted.current;

    const duration =
      animate && !matchMedia("(prefers-reduced-motion: reduce)").matches
        ? tweenFor
        : 0;

    // A real animation keeps time, so the tween takes the `out` curve and follows DevTools' playback speed.
    const clock = document.documentElement.animate(null, {
      duration,
      easing: easings.out,
      fill: "forwards",
    });

    const paint = () => {
      const eased = clock.effect?.getComputedTiming().progress ?? 1;

      const next = {
        ...target,
        ...Object.fromEntries(
          Object.entries(target).map(([key, value]) => {
            const begin = from[key] ?? 0;

            return [key, begin + (value - begin) * eased];
          })
        ),
      };

      painted.current = next;
      setCurrent(next);
    };

    if (duration === 0) {
      paint();
    }

    const controller = new AbortController();
    requestAnimationFrame(function step() {
      // A cancelled clock reads as done, so a frame left over from cleanup would paint the old target.
      if (controller.signal.aborted) {
        return;
      }

      paint();

      if (clock.playState !== "finished") {
        requestAnimationFrame(step);
      }
    });

    return () => {
      controller.abort();
      clock.cancel();
    };
  }, [animate, target]);

  return current;
}

/**
 * A `group({ scale })` band scale where each series takes `weight` (0 to 1) of a slot, so a slot
 * eases open or shut with `useChartTween`. Every bar keeps the full bandwidth and is pulled inside
 * the group: put a closing series' rows first, and it paints under the bars that grow over it.
 */
const chartGroupScale = (
  weights: readonly (readonly [string, number])[],
  padding = 0
): ConfiguredScaleLike<string> => {
  let [from, to] = [0, 1];

  // At least one slot wide, so a last series closing doesn't stretch its bars.
  const total = Math.max(
    1,
    weights.reduce((sum, [, weight]) => sum + weight, 0)
  );

  const step = () => (to - from) / (total + padding);

  const scale = (key: string) => {
    const index = weights.findIndex(([member]) => member === key);

    // Not a member: NaN, which TanStack reports as a key outside the group's domain.
    if (index === -1) {
      return Number.NaN;
    }

    const before = weights
      .slice(0, index)
      .reduce((sum, [, weight]) => sum + weight, 0);

    const first = from + step() * padding;

    return Math.min(first + step() * before, first + step() * (total - 1));
  };

  const band = Object.assign(scale, {
    bandwidth: () => step() * (1 - padding),
    copy: () => chartGroupScale(weights, padding).range([from, to]),
    domain: () => weights.map(([member]) => member),
    // TanStack sets the range in place and reads the bandwidth after.
    range: (values: Iterable<number>) => {
      [from = 0, to = 1] = values;

      return band;
    },
  });

  return band;
};

/** Options to spread into TanStack's `cell`, for a heatmap. Pair it with the definition's `focusRing: false`, as the focused cell takes a stroke instead. */
const chartCell = {
  inset: 1,
  radius: 4,
  states: [
    {
      when: { focus: "primary" },
      style: { stroke: colors.textPrimary, strokeWidth: 2 },
    },
  ],
} as const;

interface GridStep {
  across: "x" | "y";
  along: "x" | "y";
  direction: -1 | 1;
}

const gridSteps = new Map<string, GridStep>([
  ["ArrowDown", { across: "x", along: "y", direction: 1 }],
  ["ArrowLeft", { across: "y", along: "x", direction: -1 }],
  ["ArrowRight", { across: "y", along: "x", direction: 1 }],
  ["ArrowUp", { across: "x", along: "y", direction: -1 }],
]);

/** The nearest point in `from`'s row or column, or `from` at the edge. */
const gridNeighbor = <
  TDatum,
  TXValue extends ChartValue,
  TYValue extends ChartValue,
>(
  { points, scales }: ChartScene<TDatum, TXValue, TYValue>,
  from: ChartPoint<TDatum, TXValue, TYValue>,
  { across, along, direction }: GridStep
) => {
  const ahead = (point: typeof from) =>
    (point[along] - from[along]) * direction;

  // Half a band, so marks stacked on one cell count as one, and the first drawn wins.
  const near = scales[along].bandwidth / 2;

  let nearest = from;

  for (const point of points) {
    const inLine =
      Math.abs(point[across] - from[across]) < scales[across].bandwidth / 2;

    if (
      inLine &&
      ahead(point) > near &&
      (nearest === from || ahead(point) < ahead(nearest) - near)
    ) {
      nearest = point;
    }
  }

  return nearest;
};

type ChartScales = Readonly<Record<string, ChartPositionScaleOptions | null>>;

// captionLg's 12, set on the axes, not in CSS: TanStack measures labels by this number for margins and thinning.
const tickLabelSize = 12;

const withTickLabelSize = <TSpec extends { scales?: ChartScales }>(
  spec: TSpec
): TSpec =>
  spec.scales === undefined
    ? spec
    : {
        ...spec,
        scales: Object.fromEntries(
          Object.entries(spec.scales).map(([id, options]) => [
            id,
            options === null ||
            options.axis === false ||
            options.axis?.tickLabels === false
              ? options
              : {
                  ...options,
                  axis: {
                    ...options.axis,
                    tickLabels: {
                      fontSize: tickLabelSize,
                      ...options.axis?.tickLabels,
                    },
                  },
                },
          ])
        ),
      };

const withChartDefaults = <
  TDatum,
  TXValue extends ChartValue,
  TYValue extends ChartValue,
>(
  definition: DomChartDefinition<TDatum, TXValue, TYValue>
): DomChartDefinition<TDatum, TXValue, TYValue> =>
  "chart" in definition
    ? {
        ...definition,
        chart: (context: ChartBuildContext) =>
          withTickLabelSize(definition.chart(context)),
      }
    : withTickLabelSize(definition);

// In the top layer, so the scroller's clip and fade spare the tooltip.
const withTooltipPortal = <
  TDatum,
  TXValue extends ChartValue,
  TYValue extends ChartValue,
>(
  definition: DomChartDefinition<TDatum, TXValue, TYValue>
): DomChartDefinition<TDatum, TXValue, TYValue> => {
  const { tooltip } = definition;

  if (tooltip === undefined || tooltip === false) {
    return definition;
  }

  const options = "use" in tooltip ? tooltip : { use: tooltip };

  return {
    ...definition,
    tooltip: { ...options, portal: options.portal ?? portal },
  };
};

// TanStack's own rule for when its svg is a tab stop.
const takesKeys = <
  TDatum,
  TXValue extends ChartValue,
  TYValue extends ChartValue,
>(
  { cursor, focus, keyboard }: DomChartDefinition<TDatum, TXValue, TYValue>,
  tabIndex = 0
) =>
  keyboard !== false &&
  focus !== false &&
  cursor?.mode !== "free" &&
  tabIndex >= 0;

const chartScrollStarts = ["start", "end"] as const;

type ChartScrollStart = (typeof chartScrollStarts)[number];

/** Renders a TanStack Charts definition in the theme's palette, with a `ChartTooltipContent` unless `renderTooltipBody` replaces it. Axis labels default to 12px. */
function Chart<
  TDatum,
  TXValue extends ChartValue = ChartValue,
  TYValue extends ChartValue = ChartValue,
>({
  animate = false,
  config,
  minWidth = 0,
  onFocusChange,
  onRender,
  renderTooltipBody,
  scrollStart = "end",
  sx,
  ...props
}: Styled<ChartPrimitiveProps<TDatum, TXValue, TYValue>> & {
  /** Axis labels that arrive, move or change with this definition fade in; set it for a click, not a key press. */
  animate?: boolean;
  /** Names the series in the default tooltip. */
  config?: ChartConfig;
  /** The narrowest the chart draws, in px. A narrower container scrolls it sideways instead of squeezing it. */
  minWidth?: number;
  /** The x end a scrolling chart opens on. `end` is the last x value, the right in every locale. */
  scrollStart?: ChartScrollStart;
}) {
  // Where each axis label was painted, so only the ones a change adds or moves fade in; a resize
  // moves labels too, so only a new definition counts.
  const placed = useRef(
    new WeakMap<Element, { text: string | null; x: number; y: number }>()
  );

  const painted = useRef(props.definition);

  const scrolls =
    props.width === undefined && Number.isFinite(minWidth) && minWidth > 0;

  const definition = useMemo(() => {
    const sized = withChartDefaults(props.definition);

    return scrolls ? withTooltipPortal(sized) : sized;
  }, [props.definition, scrolls]);

  const rendered = useRef<ChartRenderContext<TDatum, TXValue, TYValue>>(null);
  const focused = useRef<ChartPoint<TDatum, TXValue, TYValue>>(null);
  const keyedTo = useRef<string>(null);

  const scroll = useChartScroll({
    enabled: scrolls,
    focused,
    opensAtEnd: scrollStart === "end",
    plotTakesKeys: takesKeys(definition, props.tabIndex),
    rendered,
  });

  const trackFocus: typeof onFocusChange = (point) => {
    focused.current = point;
    scroll.follow(point);
    onFocusChange?.(point);
  };

  // TanStack walks x, then y, on every arrow, so on a grid Right would go down a column.
  const moveInGrid = (event: KeyboardEvent) => {
    scroll.trackKeys();
    const step = gridSteps.get(event.key);

    if (
      step === undefined ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      definition.keyboard === false ||
      rendered.current === null ||
      event.target !== rendered.current.surface.element
    ) {
      return;
    }

    const { interaction, scene } = rendered.current;

    // The focused point may be from before a resize, so it's read again from this scene.
    const from = scene.points.find(
      (point) => point.key === focused.current?.key
    );

    if (
      from === undefined ||
      !(scene.scales.x?.bandwidth > 0 && scene.scales.y?.bandwidth > 0)
    ) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    const to = gridNeighbor(scene, from, step);

    if (to !== from) {
      interaction.setControlledFocus(to);
      keyedTo.current = to.key;
    }
  };

  // TanStack clears only the focus its own keys moved, and keeps a pinned tooltip's.
  const clearInGrid = (event: FocusEvent) => {
    if (event.currentTarget.contains(event.relatedTarget)) {
      return;
    }

    if (
      keyedTo.current !== null &&
      keyedTo.current === focused.current?.key &&
      event.currentTarget.querySelector("[data-sticky='true']") === null
    ) {
      rendered.current?.interaction.setControlledFocus(null);
    }

    keyedTo.current = null;
  };

  const renderConfigTooltip = ({ content }: ChartTooltipBodyRenderContext) => (
    <ChartTooltipContent config={config} content={content} />
  );

  const fadeLabels: typeof onRender = (context) => {
    rendered.current = context;
    scroll.settle(context);
    const changed = painted.current !== props.definition;
    painted.current = props.definition;

    for (const label of context.svg.querySelectorAll<SVGTextElement>(
      ".ts-chart__axes text"
    )) {
      const at = {
        text: label.textContent,
        x: Number(label.getAttribute("x")),
        y: Number(label.getAttribute("y")),
      };

      const was = placed.current.get(label);

      // A label width change nudges the plot under a pixel; that isn't a move.
      const moved =
        was === undefined ||
        was.text !== at.text ||
        Math.hypot(at.x - was.x, at.y - was.y) >= 1;

      if (animate && changed && moved) {
        // From partway, never from nothing: the old label is already gone.
        for (const shown of [label, scroll.pinned(label)]) {
          shown?.animate([{ opacity: 0.4 }, { opacity: 1 }], {
            duration: tweenFor,
            easing: easings.crossfade,
          });
        }
      }

      placed.current.set(label, at);
    }

    onRender?.(context);
  };

  const primitiveProps = {
    onFocusChange: trackFocus,
    onRender: fadeLabels,
    renderTooltipBody: renderTooltipBody ?? renderConfigTooltip,
    ...props,
    definition,
  };

  return (
    <div
      data-slot="chart"
      onBlur={clearInGrid}
      onKeyDownCapture={moveInGrid}
      {...scroll.root}
      {...stylex.props(
        [typeStyles.captionLg, styles.root, scrolls && chartScroll.root],
        sx
      )}
    >
      {scrolls ? (
        <>
          <div
            data-scroll-start={scrollStart}
            data-slot="chart-scroll"
            {...scroll.scroller}
          >
            <ChartPrimitive
              {...primitiveProps}
              {...stylex.props(chartScroll.plot(minWidth))}
              initialWidth={Math.max(props.initialWidth ?? 640, minWidth)}
            />
          </div>
          <svg aria-hidden="true" data-slot="chart-axis" {...scroll.axis} />
        </>
      ) : (
        <ChartPrimitive {...primitiveProps} />
      )}
    </div>
  );
}

export {
  Chart,
  ChartTooltip,
  ChartTooltipContent,
  ChartTooltipLabel,
  ChartTooltipRow,
  ChartTooltipTitle,
  ChartTooltipValue,
  chartCell,
  chartGroupScale,
  chartScrollStarts,
  chartTickFormat,
  useChartTween,
};

export type { ChartScrollStart };
