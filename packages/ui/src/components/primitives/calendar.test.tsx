import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it, vi } from "vite-plus/test";

import {
  Calendar,
  CalendarCaption,
  CalendarGrid,
  CalendarHeading,
  CalendarMonths,
  CalendarMonthSelect,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
} from "./calendar";
import type { CalendarValue } from "./calendar";

const agent = createAgent();

const entries = () =>
  agent
    .snapshot()
    .filter((entry) => entry.offPage !== true && entry.component !== "more");

const selectedDays = () =>
  screen
    .queryAllByRole("gridcell", { selected: true })
    .map((day) => day.getAttribute("aria-label"));

function BirthDate() {
  return (
    <Calendar
      aria-label="Date of birth"
      defaultMonth="1990-06"
      max="2026-06-18"
      min="1930-03-15"
      today="2026-06-18"
    >
      <CalendarMonths>
        <CalendarHeading />
        <CalendarGrid>
          <CalendarCaption>
            <CalendarMonthSelect />
            <CalendarYearSelect />
          </CalendarCaption>
          <CalendarWeekdays />
          <CalendarWeeks />
        </CalendarGrid>
      </CalendarMonths>
    </Calendar>
  );
}

describe("calendar", () => {
  it("an agent finds the calendar by its label, sets a range and turns the month, and the grids show it", async () => {
    render(
      <Calendar
        aria-label="Trip dates"
        mode="range"
        months={2}
        today="2026-06-18"
      />
    );

    const components = entries();

    for (const entry of components) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toMatch(/\S/u);
    }

    const calendar = components.find((entry) => entry.label === "Trip dates");

    expect(calendar?.actions).toStrictEqual(
      expect.arrayContaining(["setValue", "previous", "next"])
    );

    const result = await agent.act({
      steps: [
        {
          action: "setValue",
          args: [["2026-06-29", "2026-07-02"]],
          ref: "Trip dates",
        },
        { action: "next", ref: "Trip dates" },
      ],
    });

    expect(result.ok, result.error?.message).toBe(true);
    expect(
      screen.getAllByRole("grid").map((grid) => grid.getAttribute("aria-label"))
    ).toStrictEqual(["July 2026", "August 2026"]);
    expect(
      [...document.querySelectorAll("caption")].map(
        (caption) => caption.textContent
      )
    ).toStrictEqual(["July 2026", "August 2026"]);
    expect(selectedDays()).toStrictEqual([
      "Wednesday, July 1, 2026",
      "Thursday, July 2, 2026",
    ]);
    expect(
      screen.getByRole("gridcell", { name: "Thursday, July 2, 2026" }).dataset
    ).toHaveProperty("rangeEnd");
  });

  it("a day outside its month shows nowhere, and a month shown twice doesn't repeat its days", () => {
    render(
      <Calendar
        aria-label="Trip dates"
        defaultMonth="2026-06"
        months={2}
        today="2026-06-18"
      />
    );

    expect(screen.queryByRole("gridcell", { name: /May 31/u })).toBeNull();
    expect(screen.getAllByRole("gridcell", { name: /June 30/u })).toHaveLength(
      1
    );
    expect(screen.getAllByRole("gridcell", { name: /July 1,/u })).toHaveLength(
      1
    );
  });

  it("the month and year selects move the month shown, and the years run from min to max", () => {
    render(<BirthDate />);
    const month = screen.getByRole("combobox", { name: "Month" });
    const year = screen.getByRole("combobox", { name: "Year" });

    fireEvent.change(month, { target: { value: "2" } });

    expect(screen.getByRole("grid").getAttribute("aria-label")).toBe(
      "February 1990"
    );

    fireEvent.change(year, { target: { value: "1955" } });

    expect(screen.getByRole("grid").getAttribute("aria-label")).toBe(
      "February 1955"
    );
    expect(month.nextElementSibling?.textContent).toBe("February");

    const years = [...year.querySelectorAll("option")].map(
      (option) => option.value
    );

    expect([years[0], years.at(-1), years.length]).toStrictEqual([
      "1930",
      "2026",
      97,
    ]);

    fireEvent.change(year, { target: { value: "1930" } });

    expect(
      [...month.querySelectorAll("option:disabled")].map(
        (option) => option.textContent
      )
    ).toStrictEqual(["January", "February"]);
  });

  it("an agent jumps the calendar to a month with setMonth, and the selects follow", async () => {
    render(<BirthDate />);
    const calendar = entries().find((entry) => entry.label === "Date of birth");

    expect(calendar).toMatchObject({ max: "2026-06-18", min: "1930-03-15" });
    expect(calendar?.actions).toContain("setMonth");

    const result = await agent.act({
      steps: [{ action: "setMonth", args: ["1975-11"], ref: "Date of birth" }],
    });

    expect(result.ok, result.error?.message).toBe(true);
    expect(
      [
        screen.getByRole("combobox", { name: "Month" }),
        screen.getByRole("combobox", { name: "Year" }),
      ].map((select) => select.nextElementSibling?.textContent)
    ).toStrictEqual(["November", "1975"]);
  });

  it("a pressed day reaches onValueChange as an ISO date, and a day past max can't be picked", () => {
    const onValueChange = vi.fn<(value: CalendarValue) => void>();
    render(
      <Calendar
        aria-label="Due date"
        max="2026-06-18"
        onValueChange={onValueChange}
        today="2026-06-18"
      />
    );
    fireEvent.click(screen.getByRole("gridcell", { name: /June 10,/u }));
    fireEvent.click(screen.getByRole("gridcell", { name: /June 25,/u }));

    expect(onValueChange.mock.calls.map(([value]) => value)).toStrictEqual([
      "2026-06-10",
    ]);
    expect(selectedDays()).toStrictEqual(["Wednesday, June 10, 2026"]);
    expect(
      screen
        .getByRole("gridcell", { name: /June 25,/u })
        .getAttribute("aria-disabled")
    ).toBe("true");
    expect(
      screen.getByRole("button", { name: "Next month" }).dataset
    ).toHaveProperty("disabled");
  });
});
