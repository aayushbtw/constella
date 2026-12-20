import { barY, cell, defineChart } from "@tanstack/charts";
import type { ChartPoint } from "@tanstack/charts";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { portal } from "@tanstack/charts/tooltip/portal";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { Chart, chartCell } from "./chart";

// Column b has no middle row.
const rows = ["a1", "a2", "a3", "b1", "b3", "c1", "c2", "c3"].map((id) => ({
  id,
  x: id[0],
  y: id[1],
}));

const scales = { x: { scale: scaleBand }, y: { scale: scaleBand } };

const grid = (data = rows) =>
  defineChart({
    marks: [cell(data, { ...chartCell, x: "x", y: "y" })],
    scales,
    focusRing: false,
    tooltip,
  });

const bars = defineChart({
  marks: [barY(rows.slice(0, 3), { x: "id", y: (row) => Number(row.y) })],
  scales: { x: { scale: scaleBand }, y: { scale: scaleLinear } },
});

const onFocusChange =
  vi.fn<(point: ChartPoint<{ id: string }> | null) => void>();

const at = () => onFocusChange.mock.lastCall?.[0]?.datum.id;

const draw = (
  definition: Parameters<typeof Chart<(typeof rows)[number]>>[0]["definition"]
) => (
  <Chart
    ariaLabel="Load"
    definition={definition}
    height={300}
    onFocusChange={onFocusChange}
    width={300}
  />
);

/** Draws a chart, focuses it on its first point and returns its focusable element. */
const focusChart = (definition: Parameters<typeof draw>[0]) => {
  const view = render(draw(definition));
  const chart = screen.getByLabelText("Load");
  fireEvent.focusIn(chart);

  const press = (...keys: string[]) => {
    for (const key of keys) {
      fireEvent.keyDown(chart, { key });
    }

    return at();
  };

  return { chart, press, ...view };
};

describe(Chart, () => {
  afterEach(() => {
    onFocusChange.mockReset();
  });

  it("on a grid, arrows move along the row and the column", () => {
    const { press } = focusChart(grid());

    expect(at()).toBe("a1");
    expect(press("ArrowRight")).toBe("b1");
    expect(press("ArrowRight")).toBe("c1");
    expect(press("ArrowDown")).toBe("c2");
    expect(press("ArrowUp")).toBe("c1");
    expect(press("ArrowLeft")).toBe("b1");
  });

  it("on a grid, arrows skip a hole", () => {
    const { press } = focusChart(grid());

    expect(press("ArrowDown", "ArrowRight")).toBe("c2");
    expect(press("ArrowLeft")).toBe("a2");
    expect(press("ArrowUp", "ArrowRight", "ArrowDown")).toBe("b3");
  });

  it("on a grid, arrows stay put at the edges", () => {
    const { chart, press } = focusChart(grid());

    expect(press("ArrowLeft", "ArrowUp")).toBe("a1");
    expect(press("End", "ArrowRight", "ArrowDown")).toBe("c3");
    expect(fireEvent.keyDown(chart, { key: "ArrowDown" })).toBe(false);
  });

  it("on a grid, Home and End still go to the first and last point", () => {
    const { press } = focusChart(grid());

    expect(press("ArrowRight", "End")).toBe("c3");
    expect(press("ArrowLeft", "Home")).toBe("a1");
  });

  it("the focused cell takes a stroke", () => {
    const { container, press } = focusChart(grid());
    press("ArrowRight");

    expect(container.querySelectorAll("rect[stroke-width='2']")).toHaveLength(
      1
    );
  });

  it("leaving a grid clears the point an arrow reached, also after new data", () => {
    const { chart, press, rerender } = focusChart(grid());
    press("ArrowRight");
    rerender(draw(grid(rows.map((row) => ({ ...row })))));

    expect(at()).toBe("b1");

    fireEvent.focusOut(chart);

    expect(onFocusChange).toHaveBeenLastCalledWith(null);
  });

  it("leaving a grid keeps a tooltip Enter pinned", () => {
    const { chart, press } = focusChart(grid());
    press("ArrowRight", "Enter");
    fireEvent.focusOut(chart);

    expect(at()).toBe("b1");
  });

  it("on a grid, a shortcut's arrow is left alone", () => {
    const { chart } = focusChart(grid());
    onFocusChange.mockClear();

    expect(at()).toBeUndefined();

    fireEvent.keyDown(chart, { altKey: true, key: "ArrowRight" });

    // TanStack's own walk, down the column.
    expect(at()).toBe("a2");
  });

  it("without keyboard, arrows do nothing on a grid", () => {
    const { press } = focusChart(defineChart({ ...grid(), keyboard: false }));

    expect(press("ArrowRight")).toBeUndefined();
  });

  it("on a bar chart, every arrow still walks the bars", () => {
    const { press } = focusChart(bars);

    expect(press("ArrowRight")).toBe("a2");
    expect(press("ArrowDown")).toBe("a3");
    expect(press("ArrowUp")).toBe("a2");
    expect(press("ArrowLeft")).toBe("a1");
  });
});

const weeks = Array.from({ length: 24 }, (_, index) => ({
  id: `w${index + 1}`,
  visitors: 100 + index,
}));

const timeline = defineChart({
  marks: [barY(weeks, { x: "id", y: "visitors" })],
  scales: { x: { scale: scaleBand }, y: { scale: scaleLinear } },
  tooltip,
});

const wideGrid = defineChart({
  marks: [
    cell(
      weeks.flatMap(({ id }) =>
        ["top", "bottom"].map((y) => ({ id: `${id}-${y}`, x: id, y }))
      ),
      { ...chartCell, x: "x", y: "y" }
    ),
  ],
  scales,
});

type ChartProps = ComponentProps<typeof Chart<{ id: string }>>;

const setBox = (width: number) =>
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(width);

/** Draws a chart 1000px wide in a box `box` wide, as jsdom has no layout. */
const drawScroll = (props: Partial<ChartProps> = {}, box = 400) => {
  setBox(box);

  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(
    Math.max(box, 1000)
  );

  const { container } = render(
    <Chart
      ariaLabel="Visitors"
      definition={timeline}
      height={240}
      minWidth={1000}
      onFocusChange={onFocusChange}
      {...props}
    />
  );

  const part = (slot: string) => {
    const el = container.querySelector(`[data-slot="${slot}"]`);

    if (!(el instanceof Element)) {
      throw new TypeError(`No ${slot}`);
    }

    return el;
  };

  const scroller = part("chart-scroll");

  const scrollTo = (left: number) => {
    scroller.scrollLeft = left;
    fireEvent.scroll(scroller);
  };

  return {
    axis: part("chart-axis"),
    container,
    plot: within(container).getByLabelText("Visitors"),
    scrollTo,
    scroller,
  };
};

/** Where the focused point sits in the scroller's 400px window. */
const inWindow = (scroller: Element) =>
  (onFocusChange.mock.lastCall?.[0]?.x ?? Number.NaN) - scroller.scrollLeft;

/** The chart's markup, with a fixed id so two compare. */
const markup = (extra: Partial<ChartProps>) =>
  render(
    <Chart
      ariaLabel="Visitors"
      definition={timeline}
      idPrefix="same"
      {...extra}
    />
  ).container.innerHTML;

const yLabels = (root: Element) =>
  [...root.querySelectorAll("[data-ts-key^='y-tick-label']")].map((label) => [
    label.textContent,
    label.getAttribute("x"),
    label.getAttribute("y"),
  ]);

const opacities = (root: Element) =>
  [...root.querySelectorAll("[data-ts-key^='y-tick-label']")].map((label) =>
    label.getAttribute("opacity")
  );

/** Whether the tooltip of a definition's focused point is in the top layer. */
const portalled = (definition: ChartProps["definition"]) => {
  const { container, plot } = drawScroll({ definition });
  plot.focus();

  return container.querySelector("[data-ts-chart-tooltip-portal]") !== null;
};

describe("Chart minWidth", () => {
  beforeEach(() => {
    Object.assign(HTMLElement.prototype, { setPointerCapture: () => {} });
  });

  afterEach(() => {
    onFocusChange.mockReset();
    vi.restoreAllMocks();
    Reflect.deleteProperty(HTMLElement.prototype, "setPointerCapture");
  });

  it.each<[string, Partial<ChartProps>]>([
    ["a width", { minWidth: 1000, width: 300 }],
    ["a minWidth of 0", { minWidth: 0 }],
    ["a negative minWidth", { minWidth: -1 }],
    ["an infinite minWidth", { minWidth: Number.POSITIVE_INFINITY }],
    ["a minWidth that isn't a number", { minWidth: Number.NaN }],
  ])("with %s, draws what it draws without minWidth", (_name, props) => {
    const plain = markup({ width: props.width });

    expect(plain).not.toContain("chart-scroll");
    expect(markup(props)).toBe(plain);
  });

  it.each([
    [undefined, 1000],
    [1200, 1200],
  ])(
    "with an initialWidth of %s, first draws %s wide",
    (initialWidth, width) => {
      const { container, plot } = drawScroll({ initialWidth });

      expect(plot.getAttribute("viewBox")).toBe(`0 0 ${width} 240`);
      expect(
        container.querySelector(".ts-chart-host")?.getAttribute("style")
      ).toContain("1000px");
    }
  );

  it("opens on its last x value, or its first with scrollStart", () => {
    expect(drawScroll().scroller.scrollLeft).toBe(600);
    expect(drawScroll({ scrollStart: "start" }).scroller.scrollLeft).toBe(0);
  });

  it("opens on the right under RTL too, where scrollLeft counts down from 0", () => {
    document.documentElement.style.direction = "rtl";

    expect(drawScroll().scroller.scrollLeft).toBe(0);
    expect(drawScroll({ scrollStart: "start" }).scroller.scrollLeft).toBe(-600);

    document.documentElement.style.direction = "";
  });

  it("pins a copy of the y labels once the plot moves under them", () => {
    const { axis, plot, scrollTo } = drawScroll({ scrollStart: "start" });
    const hidden = axis.getAttribute("class");
    scrollTo(100);

    expect(yLabels(axis).length).toBeGreaterThan(1);
    expect(yLabels(axis)).toStrictEqual(yLabels(plot));
    expect(axis.getAttribute("class")).not.toBe(hidden);

    scrollTo(0);

    expect(axis.getAttribute("class")).toBe(hidden);
  });

  it("the pinned labels dim with the focused point, and restore after it", () => {
    const { axis, plot } = drawScroll({
      definition: defineChart({
        ...wideGrid,
        scales: {
          ...scales,
          y: {
            ...scales.y,
            axis: {
              tickLabels: {
                opacity: ({ focus, value }) =>
                  focus === null || focus.primary.yValue === value ? 1 : 0.5,
              },
            },
          },
        },
      }),
    });

    const resting = opacities(axis);
    plot.focus();

    expect(opacities(axis)).toContain("0.5");
    expect(opacities(axis)).toStrictEqual(opacities(plot));

    plot.blur();

    expect(opacities(axis)).toStrictEqual(resting);
  });

  it("where the data fits, nothing pins, drags or takes Tab", () => {
    const fits = drawScroll({}, 1200);
    const resting = fits.scroller.getAttribute("class");
    const hidden = fits.axis.getAttribute("class");
    fireEvent.scroll(fits.scroller);

    expect(fits.scroller.getAttribute("class")).toBe(resting);
    expect(fits.axis.getAttribute("class")).toBe(hidden);

    const scrolls = drawScroll();

    expect(scrolls.scroller.getAttribute("class")).not.toBe(resting);
    expect(scrolls.axis.getAttribute("class")).not.toBe(hidden);
  });

  it("keeps the point an arrow reaches in view", () => {
    const { plot, scroller } = drawScroll({ scrollStart: "start" });
    plot.focus();

    expect(at()).toBe("w1");
    expect(scroller.scrollLeft).toBe(0);

    fireEvent.pointerMove(scroller);

    for (let press = 0; press < 12; press += 1) {
      fireEvent.keyDown(plot, { key: "ArrowRight" });
    }

    expect(at()).toBe("w13");
    expect(inWindow(scroller)).toBeGreaterThan(0);
    expect(inWindow(scroller)).toBeLessThan(400);

    fireEvent.keyDown(plot, { key: "Home" });

    expect(at()).toBe("w1");
    expect(scroller.scrollLeft).toBe(0);
  });

  it("keeps the cell an arrow reaches on a grid in view", () => {
    const { plot, scroller } = drawScroll({
      definition: wideGrid,
      scrollStart: "start",
    });

    plot.focus();

    for (let press = 0; press < 12; press += 1) {
      fireEvent.keyDown(plot, { key: "ArrowRight" });
    }

    expect(at()).toBe("w13-top");
    expect(inWindow(scroller)).toBeGreaterThan(0);
    expect(inWindow(scroller)).toBeLessThan(400);
  });

  it("stays put for a point the pointer reaches", () => {
    let focus: (() => void) | undefined;

    const { plot, scroller } = drawScroll({
      onRender: ({ interaction, scene }) => {
        focus = () => {
          interaction.setControlledFocus(scene.points.at(-1) ?? null);
        };
      },
      scrollStart: "start",
    });

    fireEvent.keyDown(plot, { key: "Shift" });
    fireEvent.pointerMove(plot);
    focus?.();

    expect(at()).toBe("w24");
    expect(scroller.scrollLeft).toBe(0);
  });

  it("clears the focused point when the reader scrolls, not when it's revealed", () => {
    const { plot, scrollTo, scroller } = drawScroll();
    // The scroll to the end on mount.
    fireEvent.scroll(scroller);
    plot.focus();

    expect(scroller.scrollLeft).toBe(0);

    fireEvent.scroll(scroller);

    expect(at()).toBe("w1");

    scrollTo(200);

    expect(onFocusChange).toHaveBeenLastCalledWith(null);
  });

  it("the keyboard keeps its point when the plot scrolls under a still mouse", () => {
    const { plot, scroller } = drawScroll({ scrollStart: "start" });
    const still = { clientX: 200, clientY: 100 };
    fireEvent.pointerMove(plot, still);
    plot.focus();
    fireEvent.keyDown(plot, { key: "End" });
    fireEvent.pointerMove(plot, still);

    expect(at()).toBe("w24");

    fireEvent.keyDown(plot, { key: "Home" });

    expect(at()).toBe("w1");
    expect(scroller.scrollLeft).toBe(0);
  });

  it("keeps the keyboard's point when a resize, not the reader, moves the plot", () => {
    const { plot, scrollTo } = drawScroll({ scrollStart: "start" });
    plot.focus();
    fireEvent.keyDown(plot, { key: "End" });

    setBox(900);
    scrollTo(100);

    expect(at()).toBe("w24");

    scrollTo(50);

    expect(onFocusChange).toHaveBeenLastCalledWith(null);
  });

  it("a mouse drag scrolls, and its click picks nothing", () => {
    const onSelect = vi.fn<() => void>();
    const { plot, scroller } = drawScroll({ onSelect });
    const mouse = { buttons: 1, pointerType: "mouse" };

    fireEvent.pointerDown(plot, { ...mouse, clientX: 200 });
    fireEvent.pointerMove(plot, { ...mouse, clientX: 203 });

    expect(scroller.scrollLeft).toBe(600);

    fireEvent.pointerMove(plot, { ...mouse, clientX: 330 });

    expect(scroller.scrollLeft).toBe(470);
    expect(scroller).toHaveProperty("dataset.panning", "");

    fireEvent.pointerUp(plot, { pointerType: "mouse" });
    fireEvent.click(plot);

    expect(scroller).not.toHaveProperty("dataset.panning");
    expect(onSelect).not.toHaveBeenCalled();

    fireEvent.pointerDown(plot, { ...mouse, clientX: 200 });
    fireEvent.pointerUp(plot, { pointerType: "mouse" });
    fireEvent.click(plot);

    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("leaves a touch to the browser's own scrolling", () => {
    const { plot, scroller } = drawScroll();
    const touch = { buttons: 1, pointerType: "touch" };
    fireEvent.pointerDown(plot, { ...touch, clientX: 200 });
    fireEvent.pointerMove(plot, { ...touch, clientX: 330 });

    expect(scroller.scrollLeft).toBe(600);
  });

  it("the tooltip leaves the scroller's clip, by the definition's own portal if it has one", () => {
    const create = vi.fn<typeof portal.create>(portal.create);
    const own = { ...portal, create };

    expect(portalled(timeline)).toBe(true);
    expect(portalled(defineChart({ ...timeline, tooltip: false }))).toBe(false);
    expect(create).not.toHaveBeenCalled();

    portalled(
      defineChart({ ...timeline, tooltip: { portal: own, use: tooltip } })
    );

    expect(create).toHaveBeenCalledOnce();
  });

  it("the scroller takes Tab only where the plot doesn't", () => {
    const still = defineChart({ ...timeline, keyboard: false });

    expect(drawScroll().scroller).toHaveProperty("tabIndex", -1);
    expect(drawScroll({ definition: still }).scroller).toHaveProperty(
      "tabIndex",
      0
    );
    expect(drawScroll({ definition: still }, 1200).scroller).toHaveProperty(
      "tabIndex",
      -1
    );
  });
});
