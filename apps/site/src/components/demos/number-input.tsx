import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Button } from "@/components/primitives/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/primitives/field";
import {
  InputGroupAddon,
  InputGroupText,
} from "@/components/primitives/input-group";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
} from "@/components/primitives/number-input";
import type {
  NumberInputProps,
  NumberInputSize,
} from "@/components/primitives/number-input";
import { space } from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

const styles = stylex.create({
  field: { maxWidth: 240, width: "100%" },
  stack: {
    display: "grid",
    gap: space.lg,
    maxWidth: 240,
    width: "100%",
  },
  sizes: {
    display: "grid",
    gap: space.sm,
    maxWidth: 240,
    width: "100%",
  },
  frame: { maxWidth: 240, width: "100%" },
  grid: {
    display: "grid",
    gap: space.xs,
    gridTemplateColumns: "1fr 1fr",
  },
  controlled: {
    alignItems: "flex-end",
    display: "flex",
    gap: space.xs,
    maxWidth: 280,
    width: "100%",
  },
  grow: { flexGrow: 1, minWidth: 0 },
});

function Stepper({
  label,
  name,
  size,
  ...props
}: Omit<NumberInputProps, "children"> & {
  label?: string;
  name?: string;
  size?: NumberInputSize;
}) {
  const suffix = name === undefined ? "" : ` ${name}`;

  return (
    <NumberInput {...props}>
      <NumberInputGroup size={size}>
        <InputGroupAddon>
          <NumberInputDecrement aria-label={`Decrease${suffix}`} />
        </InputGroupAddon>
        <NumberInputControl aria-label={label} />
        <InputGroupAddon align="inline-end">
          <NumberInputIncrement aria-label={`Increase${suffix}`} />
        </InputGroupAddon>
      </NumberInputGroup>
    </NumberInput>
  );
}

function NumberInputDemo() {
  return (
    <DemoRow>
      <Field sx={styles.field}>
        <NumberInput defaultValue={1} min={1}>
          <NumberInputScrubArea pixelsPerStep={4}>
            <FieldLabel>Quantity</FieldLabel>
            <NumberInputScrubAreaCursor />
          </NumberInputScrubArea>
          <NumberInputGroup>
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
    </DemoRow>
  );
}

function NumberInputSizeDemo() {
  return (
    <DemoRow>
      <div {...stylex.props(styles.sizes)}>
        <Stepper defaultValue={1} label="Small" name="small" size="sm" />
        <Stepper defaultValue={1} label="Default" name="default" />
        <Stepper defaultValue={1} label="Large" name="large" size="lg" />
      </div>
    </DemoRow>
  );
}

function NumberInputMinMaxDemo() {
  return (
    <DemoRow>
      <Field sx={styles.field}>
        <FieldLabel>Guests</FieldLabel>
        <Stepper defaultValue={2} max={8} min={1} />
        <FieldDescription>Tables seat between 1 and 8 guests.</FieldDescription>
      </Field>
    </DemoRow>
  );
}

function NumberInputStepDemo() {
  return (
    <DemoRow>
      <Field sx={styles.field}>
        <FieldLabel>Hours</FieldLabel>
        <Stepper
          defaultValue={1.5}
          largeStep={1}
          max={24}
          min={0}
          smallStep={0.05}
          step={0.25}
        />
        <FieldDescription>Logged in quarter hours.</FieldDescription>
      </Field>
    </DemoRow>
  );
}

const formats = [
  {
    label: "Price",
    defaultValue: 19.99,
    step: 0.01,
    format: { style: "currency", currency: "USD" },
  },
  {
    label: "Discount",
    defaultValue: 0.15,
    step: 0.01,
    format: { style: "percent" },
  },
  {
    label: "Weight",
    defaultValue: 2.5,
    step: 0.1,
    format: { style: "unit", unit: "kilogram" },
  },
] satisfies {
  label: string;
  defaultValue: number;
  step: number;
  format: Intl.NumberFormatOptions;
}[];

function NumberInputFormatDemo() {
  return (
    <DemoRow>
      <div {...stylex.props(styles.stack)}>
        {formats.map(({ label, ...options }) => (
          <Field key={label}>
            <FieldLabel>{label}</FieldLabel>
            <Stepper {...options} min={0} name={label.toLowerCase()} />
          </Field>
        ))}
      </div>
    </DemoRow>
  );
}

const frame = [
  { label: "X position", handle: "X", defaultValue: 120 },
  { label: "Y position", handle: "Y", defaultValue: 48 },
  { label: "Width", handle: "W", defaultValue: 320, min: 0 },
  { label: "Height", handle: "H", defaultValue: 240, min: 0 },
];

function NumberInputScrubAreaDemo() {
  return (
    <DemoRow>
      <FieldSet sx={styles.frame}>
        <FieldLegend variant="label">Frame</FieldLegend>
        <div {...stylex.props(styles.grid)}>
          {frame.map(({ label, handle, ...options }) => (
            <NumberInput key={label} {...options}>
              <NumberInputGroup size="sm">
                <InputGroupAddon>
                  <NumberInputScrubArea pixelsPerStep={1}>
                    <InputGroupText aria-hidden>{handle}</InputGroupText>
                    <NumberInputScrubAreaCursor />
                  </NumberInputScrubArea>
                </InputGroupAddon>
                <NumberInputControl aria-label={label} />
              </NumberInputGroup>
            </NumberInput>
          ))}
        </div>
      </FieldSet>
    </DemoRow>
  );
}

function NumberInputReadOnlyDemo() {
  return (
    <DemoRow>
      <Field sx={styles.field}>
        <FieldLabel>Seats included</FieldLabel>
        <Stepper defaultValue={5} readOnly />
        <FieldDescription>Set by your plan.</FieldDescription>
      </Field>
    </DemoRow>
  );
}

function NumberInputDisabledDemo() {
  return (
    <DemoRow>
      <Field sx={styles.field}>
        <FieldLabel>Quantity</FieldLabel>
        <Stepper defaultValue={3} disabled />
        <FieldDescription>This item is sold out.</FieldDescription>
      </Field>
    </DemoRow>
  );
}

function NumberInputInvalidDemo() {
  return (
    <DemoRow>
      <Field invalid sx={styles.field}>
        <FieldLabel>Tickets</FieldLabel>
        <Stepper defaultValue={0} min={0} />
        <FieldError match>Choose at least 1 ticket.</FieldError>
      </Field>
    </DemoRow>
  );
}

function NumberInputControlledDemo() {
  const [value, setValue] = useState<number | null>(4);

  return (
    <DemoRow>
      <div {...stylex.props(styles.controlled)}>
        <Field sx={styles.grow}>
          <FieldLabel>Servings</FieldLabel>
          <Stepper max={12} min={1} onValueChange={setValue} value={value} />
        </Field>
        <Button
          onClick={() => {
            setValue(4);
          }}
          variant="outline"
        >
          Reset
        </Button>
      </div>
    </DemoRow>
  );
}

function NumberInputFieldDemo() {
  return (
    <DemoRow>
      <Field sx={styles.field}>
        <FieldLabel>Tickets</FieldLabel>
        <Stepper defaultValue={2} min={1} />
        <FieldDescription>
          Each ticket admits one person to the workshop.
        </FieldDescription>
      </Field>
    </DemoRow>
  );
}

export {
  NumberInputControlledDemo,
  NumberInputDemo,
  NumberInputDisabledDemo,
  NumberInputFieldDemo,
  NumberInputFormatDemo,
  NumberInputInvalidDemo,
  NumberInputMinMaxDemo,
  NumberInputReadOnlyDemo,
  NumberInputScrubAreaDemo,
  NumberInputSizeDemo,
  NumberInputStepDemo,
};
