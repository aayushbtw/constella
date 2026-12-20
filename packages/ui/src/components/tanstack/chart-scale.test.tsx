import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { useState } from "react";
import { describe, expect, it } from "vite-plus/test";

import { colors } from "@/lib/constella/tokens.stylex";

import { ChartScaleContent, chartLevels } from "./chart-scale";

const agent = createAgent();

const { config, level: quarter } = chartLevels({ domain: [0, 100], steps: 4 });

function Scale() {
  const [picked, setPicked] = useState<string[]>([]);

  return (
    <>
      <ChartScaleContent
        aria-label="Commits"
        config={config}
        onValueChange={setPicked}
        value={picked}
      />
      <output>{picked.join(",")}</output>
    </>
  );
}

const shares = (options: Partial<Parameters<typeof chartLevels>[0]>) =>
  Object.values(chartLevels({ domain: [-1, 1], ...options }).config).map(
    (entry) => /oklab, (?<share>\w+ \d+%)/u.exec(entry.color ?? "")?.[1]
  );

describe(chartLevels, () => {
  const { color, ink, level } = chartLevels({ domain: [0, 100] });

  it.each([
    [0, "0 – 25"],
    [24.9, "0 – 25"],
    [25, "25 – 50"],
    [75, "75 – 100"],
    [100, "75 – 100"],
    [-5, "0 – 25"],
    [500, "75 – 100"],
  ])("%d falls in the level %s", (value, expected) => {
    expect(config[quarter(value)]?.label).toBe(expected);
  });

  it("a value on a label's fractional edge falls in the upper level", () => {
    const tenths = chartLevels({ domain: [0, 1], steps: 10 });

    for (let edge = 1; edge < 10; edge += 1) {
      expect(tenths.level(edge / 10)).toBe(Object.keys(tenths.config)[edge]);
    }
  });

  it("a domain from high to low runs its levels that way", () => {
    const reversed = chartLevels({ domain: [100, 0], steps: 4 });

    expect(
      [120, 100, 75, 10, 0, -5].map(
        (value) => reversed.config[reversed.level(value)]?.label
      )
    ).toStrictEqual([
      "100 – 75",
      "100 – 75",
      "75 – 50",
      "25 – 0",
      "25 – 0",
      "25 – 0",
    ]);
  });

  it("a label's fractional edge has no rounding noise", () => {
    const thirds = chartLevels({ domain: [0, 0.3], steps: 3 });

    expect(
      Object.values(thirds.config).map(({ label }) => label)
    ).toStrictEqual(["0 – 0.1", "0.1 – 0.2", "0.2 – 0.3"]);
  });

  it.each([null, undefined, Number.NaN])("%s is the empty level", (value) => {
    expect(level(value)).toBe("No data");
    expect(ink(value)).toBe(colors.textMuted);
    expect(color.range[color.domain.indexOf(level(value))]).toBe(
      colors.fillSubtle
    );
  });

  it("a flat domain puts its one value in the first level", () => {
    const flat = chartLevels({ domain: [3, 3] });
    const [first] = Object.keys(flat.config);

    expect(flat.level(3)).toBe(first);
    expect(JSON.stringify(flat)).not.toContain("NaN");
  });

  it("a value outside the picked levels recedes to the empty one", () => {
    const picked = [level(90)];

    expect(level(95, picked)).toBe(level(95));
    expect(level(10, picked)).toBe("No data");
    expect(ink(10, picked)).toBe(colors.textMuted);
    expect(ink(95, picked)).toBe(ink(95));
    expect(level(10, [])).toBe(level(10));
  });

  it("the config runs low to high, and the color adds the empty level last", () => {
    const twelve = chartLevels({ domain: [0, 12], steps: 12 });
    const keys = Object.keys(twelve.config);

    expect(
      Object.values(twelve.config).map((entry) => entry.label)
    ).toStrictEqual(
      Array.from({ length: 12 }, (_, index) => `${index} – ${index + 1}`)
    );
    expect(twelve.color.domain).toStrictEqual([...keys, "No data"]);
    expect(twelve.color.range).toHaveLength(13);
  });

  it("one color rises to its full hue, and two fall to a neutral middle", () => {
    expect(shares({ color: "red" })).toStrictEqual([
      "red 20%",
      "red 40%",
      "red 60%",
      "red 80%",
      "red 100%",
    ]);
    expect(shares({ color: ["blue", "red"] })).toStrictEqual([
      "blue 100%",
      "blue 50%",
      "red 0%",
      "red 50%",
      "red 100%",
    ]);
    expect(shares({ color: ["blue", "red"], steps: 4 })).toStrictEqual([
      "blue 100%",
      "blue 33%",
      "red 33%",
      "red 100%",
    ]);
    expect(shares({ color: ["blue", "red"], steps: 1 })).toStrictEqual([
      "red 0%",
    ]);
  });
});

describe(ChartScaleContent, () => {
  it("a press picks a level, and another press drops it", () => {
    render(<Scale />);
    const low = screen.getByRole("button", { name: "0 – 25" });
    const high = screen.getByRole("button", { name: "75 – 100" });

    fireEvent.click(high);
    fireEvent.click(low);

    expect(low.matches("[data-chart-scale-item][data-pressed]")).toBe(true);
    expect(screen.getByRole("status").textContent).toBe(
      Object.keys(config)
        .filter((_, index) => index % 3 === 0)
        .join(",")
    );

    fireEvent.click(low);
    fireEvent.click(high);

    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("the ends are labeled outside the group", () => {
    render(<ChartScaleContent aria-label="Load" config={config} high="Hot" />);
    const group = screen.getByRole("group", { name: "Load" });

    for (const end of ["Less", "Hot"]) {
      expect(group.parentElement?.textContent).toContain(end);
      expect(group.textContent).not.toContain(end);
    }
  });

  it("an agent finds the scale and each level by name, and picks one", async () => {
    render(<Scale />);

    const labels = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.component !== "more")
      .map((entry) => entry.label);

    for (const name of [
      "Commits",
      ...Object.values(config).map((entry) => entry.label),
    ]) {
      expect(labels, `${name} is missing from the snapshot`).toContain(name);
    }

    const result = await agent.act({
      steps: [{ action: "setPressed", args: [true], ref: "25 – 50" }],
    });

    expect(result.ok, result.error?.message).toBe(true);
    expect(screen.getByRole("status").textContent).toBe(Object.keys(config)[1]);
  });
});
