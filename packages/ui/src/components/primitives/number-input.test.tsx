import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vite-plus/test";

import { Field, FieldLabel } from "./field";
import { InputGroup, InputGroupAddon } from "./input-group";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
} from "./number-input";
import type { NumberInputProps, NumberInputSize } from "./number-input";

function Quantity({
  size,
  ...props
}: Omit<NumberInputProps, "children"> & { size?: NumberInputSize }) {
  return (
    <Field>
      <NumberInput max={10} min={0} name="quantity" {...props}>
        <NumberInputScrubArea>
          <FieldLabel>Quantity</FieldLabel>
          <NumberInputScrubAreaCursor />
        </NumberInputScrubArea>
        <NumberInputGroup size={size}>
          <InputGroupAddon>
            <NumberInputDecrement aria-label="Decrease" />
          </InputGroupAddon>
          <NumberInputControl />
          <InputGroupAddon align="inline-end">
            <NumberInputIncrement aria-label="Increase" />
          </InputGroupAddon>
        </NumberInputGroup>
      </NumberInput>
    </Field>
  );
}

const input = () =>
  screen.getByRole<HTMLInputElement>("textbox", { name: "Quantity" });

const decrease = () =>
  screen.getByRole<HTMLButtonElement>("button", { name: "Decrease" });

const increase = () =>
  screen.getByRole<HTMLButtonElement>("button", { name: "Increase" });

const press = (key: string, init: KeyboardEventInit = {}) => {
  fireEvent.keyDown(input(), { key, ...init });
  fireEvent.keyUp(input(), { key, ...init });
};

const type = (text: string) => {
  fireEvent.focus(input());
  fireEvent.input(input(), { target: { value: text } });
  fireEvent.blur(input());
};

describe("number-input", () => {
  it("starts with its value formatted, and arrow keys, Shift and Home and End step it", () => {
    render(<Quantity defaultValue={1234.5} max={5000} step={0.5} />);

    expect(input().value).toBe("1,234.5");

    press("ArrowUp");

    expect(input().value).toBe("1,235");

    press("ArrowDown");
    press("ArrowDown");

    expect(input().value).toBe("1,234");

    press("ArrowUp", { shiftKey: true });

    expect(input().value).toBe("1,239");

    press("End");

    expect(input().value).toBe("5,000");

    press("Home");

    expect(input().value).toBe("0");
  });

  it("the step buttons step, are named, stay out of the tab order, and disable at their bound", () => {
    render(<Quantity defaultValue={9} />);

    for (const button of [decrease(), increase()]) {
      expect(button.tabIndex).toBe(-1);
    }

    fireEvent.click(increase());

    expect(input().value).toBe("10");
    expect(increase().disabled).toBe(true);
    expect(increase().dataset.atBound).toBe("");
    expect(decrease().disabled).toBe(false);

    fireEvent.click(decrease());

    expect(input().value).toBe("9");
    expect(increase().disabled).toBe(false);
  });

  it("leaving the input clamps a typed value, snaps it to the step, and reverts text that isn't a number", () => {
    render(<Quantity defaultValue={4} />);
    type("25");

    expect(input().value).toBe("10");

    type("3.6");

    expect(input().value).toBe("4");

    type("abc");

    expect(input().value).toBe("4");
  });

  it("the group is the input's one InputGroup box, sized, with the control in its input slot", () => {
    render(
      <>
        <Quantity defaultValue={1} size="sm" />
        <InputGroup data-testid="plain" size="sm" />
      </>
    );
    const box = input().closest<HTMLElement>("[data-slot='input-group']");

    expect(box?.dataset.size).toBe("sm");
    expect(box?.getAttribute("role")).toBe("group");
    expect(box?.className).toBe(screen.getByTestId("plain").className);
    expect(
      screen.getAllByRole("group").filter((group) => group.contains(input()))
    ).toStrictEqual([box]);
    expect(input().matches("[data-slot='input-group-input'] > input")).toBe(
      true
    );
    expect(input().dataset.slot).toBe("number-input-control");
    expect(increase().matches("[data-input-group-button]")).toBe(true);
    expect(
      increase().closest("[data-slot='input-group-addon']")
    ).not.toBeNull();
  });

  it("a FieldLabel names the input, inside the scrub area or beside the number input", () => {
    render(
      <>
        <Quantity defaultValue={1} />
        <Field>
          <FieldLabel>Tickets</FieldLabel>
          <NumberInput defaultValue={2}>
            <NumberInputGroup>
              <NumberInputControl />
            </NumberInputGroup>
          </NumberInput>
        </Field>
      </>
    );

    expect(input().value).toBe("1");
    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Tickets" }).value
    ).toBe("2");
  });

  it("a controlled input reports each step and follows its value", () => {
    const onValueChange = vi.fn<(value: number | null) => void>();

    function Controlled() {
      const [value, setValue] = useState<number | null>(2);

      return (
        <Quantity
          onValueChange={(next) => {
            onValueChange(next);
            setValue(next);
          }}
          value={value}
        />
      );
    }

    render(<Controlled />);
    fireEvent.click(increase());
    press("ArrowUp");

    expect(onValueChange.mock.calls.map(([value]) => value)).toStrictEqual([
      3, 4,
    ]);
    expect(input().value).toBe("4");
  });

  it("a disabled input disables the control and both buttons", () => {
    render(<Quantity defaultValue={5} disabled />);

    expect(input().disabled).toBe(true);
    expect(decrease().disabled).toBe(true);
    expect(increase().disabled).toBe(true);
  });

  it("a form submits the plain number under its name", () => {
    render(
      <form aria-label="Order">
        <Quantity defaultValue={1234.5} max={5000} step={0.5} />
      </form>
    );

    expect(input().value).toBe("1,234.5");

    const form = screen.getByRole<HTMLFormElement>("form", { name: "Order" });

    expect(new FormData(form).get("quantity")).toBe("1234.5");
  });
});
