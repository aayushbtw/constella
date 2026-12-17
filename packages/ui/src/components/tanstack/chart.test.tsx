import { barY, cell, defineChart } from "@tanstack/charts";
import type { ChartPoint } from "@tanstack/charts";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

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
