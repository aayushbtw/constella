import { render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";

import { Meter, MeterLabel, MeterValue } from "./meter";

const agent = createAgent();

function Seats({ value }: { value: number }) {
  return (
    <Meter format={(seats) => `${seats} of 10`} max={10} value={value}>
      <MeterLabel>Seats</MeterLabel>
      <MeterValue />
    </Meter>
  );
}

describe("meter", () => {
  it("a meter is named by its label, reads its value, and fills its bar to it", () => {
    render(
      <Meter color="warning" value={24}>
        <MeterLabel>Storage</MeterLabel>
        <MeterValue />
      </Meter>
    );
    const storage = screen.getByRole("meter", { name: "Storage" });

    expect(storage.getAttribute("aria-valuenow")).toBe("24");
    expect(screen.getByText("24%").getAttribute("aria-hidden")).toBe("true");
    expect(storage.dataset).toMatchObject({ color: "warning", variant: "bar" });
    expect(
      storage.querySelector<HTMLElement>("[data-slot='meter-indicator']")?.style
        .width
    ).toBe("24%");
  });

  it("format writes both the visible value and what screen readers hear", () => {
    render(<Seats value={7} />);
    const seats = screen.getByRole("meter", { name: "Seats" });

    expect(screen.getByText("7 of 10").dataset.slot).toBe("meter-value");
    expect(seats.getAttribute("aria-valuetext")).toBe("7 of 10");
  });

  it("a ring renders before its children, with no bar", () => {
    render(
      <Meter color="danger" max={10} value={7} variant="ring">
        <MeterLabel>Seats</MeterLabel>
        <MeterValue />
      </Meter>
    );
    const seats = screen.getByRole("meter", { name: "Seats" });

    expect(seats.dataset).toMatchObject({ color: "danger", variant: "ring" });
    expect(
      [...seats.querySelectorAll<HTMLElement | SVGElement>(":scope > *")].map(
        (child) => child.dataset.slot
      )
    ).toStrictEqual(["meter-ring", "meter-label", "meter-value"]);
    expect(seats.querySelector("[data-slot='meter-track']")).toBeNull();
  });

  it("an agent reads each meter by its label", () => {
    render(
      <>
        <Seats value={7} />
        <Meter value={24}>
          <MeterLabel>Storage</MeterLabel>
        </Meter>
      </>
    );

    const components = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.component !== "more");

    expect(
      components.map(({ component, label, value }) => ({
        component,
        label,
        value,
      }))
    ).toStrictEqual([
      { component: "meter", label: "Seats", value: 7 },
      { component: "meter", label: "Storage", value: 24 },
    ]);
  });
});
