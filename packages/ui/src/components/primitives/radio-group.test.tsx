import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { checkPattern } from "@ui-sdk/core/testing";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "./field";
import { Label } from "./label";
import { RadioGroup, RadioGroupItem } from "./radio-group";

const agent = createAgent();

function Settings() {
  return (
    <>
      <RadioGroup aria-label="Density" defaultValue="comfortable">
        <Label>
          <RadioGroupItem size="sm" value="default" />
          Default
        </Label>
        <Label>
          <RadioGroupItem value="comfortable" />
          Comfortable
        </Label>
        <Label>
          <RadioGroupItem value="compact" />
          Compact
        </Label>
      </RadioGroup>
      <FieldSet>
        <FieldLegend id="plan-legend" variant="label">
          Plan
        </FieldLegend>
        <RadioGroup aria-labelledby="plan-legend" defaultValue="plus">
          <Field>
            <FieldLabel>
              <FieldContent>
                <FieldTitle>Plus</FieldTitle>
                <FieldDescription>For small teams.</FieldDescription>
              </FieldContent>
              <RadioGroupItem value="plus" />
            </FieldLabel>
          </Field>
          <Field>
            <FieldLabel>
              <FieldContent>
                <FieldTitle>Pro</FieldTitle>
                <FieldDescription>For growing businesses.</FieldDescription>
              </FieldContent>
              <RadioGroupItem value="pro" />
            </FieldLabel>
          </Field>
        </RadioGroup>
      </FieldSet>
      <RadioGroup aria-label="Backups" defaultValue="daily">
        <Field disabled orientation="horizontal">
          <RadioGroupItem value="hourly" />
          <FieldLabel>Hourly</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <RadioGroupItem value="daily" />
          <FieldLabel>Daily</FieldLabel>
        </Field>
        <Field invalid orientation="horizontal">
          <RadioGroupItem value="weekly" />
          <FieldLabel>Weekly</FieldLabel>
        </Field>
      </RadioGroup>
    </>
  );
}

describe("radio-group", () => {
  it("the group and items carry their slots and size, and the dot shows on the checked one", () => {
    render(<Settings />);

    expect(
      screen.getByRole("radiogroup", { name: "Plan" }).dataset
    ).toMatchObject({ slot: "radio-group" });

    const small = screen.getByRole("radio", { name: "Default" });

    expect(small.dataset).toMatchObject({ size: "sm", slot: "radio" });

    const comfortable = screen.getByRole("radio", { name: "Comfortable" });

    expect(
      comfortable.querySelector("[data-slot='radio-indicator'][data-checked]")
    ).not.toBeNull();
    expect(small.querySelector("[data-slot='radio-indicator']")).toBeNull();
  });

  it("arrow keys move the choice, and a label or a card's description picks one", () => {
    render(<Settings />);
    const comfortable = screen.getByRole("radio", { name: "Comfortable" });
    fireEvent.keyDown(comfortable, { key: "ArrowDown" });

    expect(
      screen
        .getByRole("radio", { name: "Compact" })
        .getAttribute("aria-checked")
    ).toBe("true");

    fireEvent.click(screen.getByText("Default"));

    expect(
      screen
        .getByRole("radio", { name: "Default" })
        .getAttribute("aria-checked")
    ).toBe("true");

    fireEvent.click(screen.getByText("For growing businesses."));
    const pro = screen.getByRole("radio", { name: /Pro/u });

    expect(pro.getAttribute("aria-checked")).toBe("true");
    expect(pro.getAttribute("aria-describedby")).toBe(
      screen.getByText("For growing businesses.").id
    );
  });

  it("a disabled field skips its item, and an invalid one marks it", () => {
    render(<Settings />);
    const hourly = screen.getByRole("radio", { name: "Hourly" });

    expect(hourly.matches(":disabled[data-disabled]")).toBe(true);

    fireEvent.keyDown(screen.getByRole("radio", { name: "Daily" }), {
      key: "ArrowUp",
    });

    expect(hourly.getAttribute("aria-checked")).toBe("false");

    const weekly = screen.getByRole("radio", { name: "Weekly" });

    expect(weekly.matches("[aria-invalid='true'][data-invalid]")).toBe(true);
    expect(
      screen.getByRole("radio", { name: "Daily" }).hasAttribute("aria-invalid")
    ).toBe(false);
  });

  it("an agent finds every group by its name and picks a choice", async () => {
    render(<Settings />);

    const entries = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.component !== "more");

    for (const entry of entries) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toMatch(/\S/u);
    }

    expect(entries.map((entry) => entry.label)).toStrictEqual([
      "Density",
      "Plan",
      "Backups",
    ]);

    const result = await agent.act({
      steps: [{ action: "setValue", args: ["pro"], ref: "Plan" }],
    });

    expect(result.ok, result.error?.message).toBe(true);
    expect(
      screen.getByRole("radio", { name: /Pro/u }).getAttribute("aria-checked")
    ).toBe("true");
  });

  it("a group in a set takes the legend as its name and the set's description as its description", async () => {
    render(
      <FieldSet>
        <FieldLegend id="billing-legend">Billing period</FieldLegend>
        <FieldDescription id="billing-description">
          Yearly billing gets you two months free.
        </FieldDescription>
        <RadioGroup
          aria-describedby="billing-description"
          aria-labelledby="billing-legend"
          defaultValue="monthly"
        >
          <Field orientation="horizontal">
            <RadioGroupItem value="monthly" />
            <FieldLabel>Monthly</FieldLabel>
          </Field>
        </RadioGroup>
      </FieldSet>
    );
    const group = screen.getByRole("radiogroup", { name: "Billing period" });

    expect(group.getAttribute("aria-describedby")).toBe("billing-description");

    await waitFor(() => {
      expect(
        screen
          .getByRole("group", { name: "Billing period" })
          .getAttribute("aria-describedby")
      ).toBe("billing-description");
    });
  });

  it("a group follows the WAI-ARIA radio group pattern", async () => {
    render(<Settings />);
    await checkPattern(
      screen.getByRole("radiogroup", { name: "Density" }),
      "radio-group"
    );
  });
});
