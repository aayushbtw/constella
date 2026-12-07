---
title: Number Input
description: A text input for numbers, with step buttons, locale formats and a scrub area.
---

<!-- ::demo name="number-input" -->

```tsx
<Field>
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
```

## Installation

<!-- ::install name="number-input" -->

## Usage

```tsx
import { InputGroupAddon } from "@/components/primitives/input-group";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/primitives/number-input";
```

```tsx
<NumberInput defaultValue={1} min={0}>
  <NumberInputGroup>
    <InputGroupAddon>
      <NumberInputDecrement aria-label="Decrease" />
    </InputGroupAddon>
    <NumberInputControl aria-label="Quantity" />
    <InputGroupAddon align="inline-end">
      <NumberInputIncrement aria-label="Increase" />
    </InputGroupAddon>
  </NumberInputGroup>
</NumberInput>
```

## Composition

```text
NumberInput
├── NumberInputScrubArea
│   └── NumberInputScrubAreaCursor
└── NumberInputGroup
    ├── InputGroupAddon
    │   └── NumberInputDecrement
    ├── NumberInputControl
    └── InputGroupAddon
        └── NumberInputIncrement
```

`NumberInputGroup` is an [Input Group](/docs/components/input-group), so the step buttons go in an `InputGroupAddon`, like any other button in the box.

## Size

Use the `size` prop on `NumberInputGroup` to match the input to the controls beside it.

| Size      | Height | Text |
| --------- | ------ | ---- |
| `sm`      | 28px   | 12px |
| `default` | 32px   | 13px |
| `lg`      | 36px   | 13px |

<!-- ::demo name="number-input-size" -->

```tsx
<NumberInput defaultValue={1}>
  <NumberInputGroup size="sm">
    <InputGroupAddon>
      <NumberInputDecrement aria-label="Decrease small" />
    </InputGroupAddon>
    <NumberInputControl aria-label="Small" />
    <InputGroupAddon align="inline-end">
      <NumberInputIncrement aria-label="Increase small" />
    </InputGroupAddon>
  </NumberInputGroup>
</NumberInput>
<NumberInput defaultValue={1}>…</NumberInput>
<NumberInput defaultValue={1}>
  <NumberInputGroup size="lg">…</NumberInputGroup>
</NumberInput>
```

## Min and Max

Use `min` and `max` to set the bounds. A step button disables at its bound, and a typed value outside the bounds is clamped when the input commits it.

<!-- ::demo name="number-input-min-max" -->

```tsx
<Field>
  <FieldLabel>Guests</FieldLabel>
  <NumberInput defaultValue={2} max={8} min={1}>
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
  <FieldDescription>Tables seat between 1 and 8 guests.</FieldDescription>
</Field>
```

## Step

Use `step` for the usual increment, and `largeStep` and `smallStep` for the modifier keys. Steps count from `min`, or from zero without one.

| Prop | Keys | Default |
| --- | --- | --- |
| `step` | ArrowUp, ArrowDown, or a step button | `1` |
| `largeStep` | Shift with an arrow or a button, Page Up, Page Down | Ten steps |
| `smallStep` | Alt (Option) with an arrow key | A tenth of a step |

<!-- ::demo name="number-input-step" -->

```tsx
<Field>
  <FieldLabel>Hours</FieldLabel>
  <NumberInput
    defaultValue={1.5}
    largeStep={1}
    max={24}
    min={0}
    smallStep={0.05}
    step={0.25}
  >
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
  <FieldDescription>Logged in quarter hours.</FieldDescription>
</Field>
```

## Format

Pass `Intl.NumberFormat` options to the `format` prop. The input shows and reads that format, and the value stays a plain number: a percent is a fraction, so `0.15` shows as 15%. Set `locale` to choose the separators and the currency symbol.

<!-- ::demo name="number-input-format" -->

```tsx
<Field>
  <FieldLabel>Price</FieldLabel>
  <NumberInput
    defaultValue={19.99}
    format={{ style: "currency", currency: "USD" }}
    min={0}
    step={0.01}
  >
    <NumberInputGroup>
      <InputGroupAddon>
        <NumberInputDecrement aria-label="Decrease price" />
      </InputGroupAddon>
      <NumberInputControl />
      <InputGroupAddon align="inline-end">
        <NumberInputIncrement aria-label="Increase price" />
      </InputGroupAddon>
    </NumberInputGroup>
  </NumberInput>
</Field>
<Field>
  <FieldLabel>Discount</FieldLabel>
  <NumberInput defaultValue={0.15} format={{ style: "percent" }} min={0} step={0.01}>
    …
  </NumberInput>
</Field>
<Field>
  <FieldLabel>Weight</FieldLabel>
  <NumberInput
    defaultValue={2.5}
    format={{ style: "unit", unit: "kilogram" }}
    min={0}
    step={0.1}
  >
    …
  </NumberInput>
</Field>
```

## Scrub Area

Wrap a handle in `NumberInputScrubArea` to change the value by dragging it sideways. The handle can be the label, as in the preview, or a letter in an `InputGroupAddon`, as in a design tool. Use `pixelsPerStep` to set how far the pointer moves for one step. `NumberInputScrubAreaCursor` draws the cursor while the pointer is locked.

<!-- ::demo name="number-input-scrub-area" -->

```tsx
<FieldSet>
  <FieldLegend variant="label">Frame</FieldLegend>
  <div>
    <NumberInput defaultValue={120}>
      <NumberInputGroup size="sm">
        <InputGroupAddon>
          <NumberInputScrubArea pixelsPerStep={1}>
            <InputGroupText aria-hidden>X</InputGroupText>
            <NumberInputScrubAreaCursor />
          </NumberInputScrubArea>
        </InputGroupAddon>
        <NumberInputControl aria-label="X position" />
      </NumberInputGroup>
    </NumberInput>
    <NumberInput defaultValue={48}>…</NumberInput>
    <NumberInput defaultValue={320} min={0}>
      …
    </NumberInput>
    <NumberInput defaultValue={240} min={0}>
      …
    </NumberInput>
  </div>
</FieldSet>
```

## Read-Only

Use the `readOnly` prop to keep the input focusable and in the form data, but stop edits and steps.

<!-- ::demo name="number-input-read-only" -->

```tsx
<Field>
  <FieldLabel>Seats included</FieldLabel>
  <NumberInput defaultValue={5} readOnly>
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
  <FieldDescription>Set by your plan.</FieldDescription>
</Field>
```

## Disabled

Use the `disabled` prop to disable the input and both step buttons. Set `disabled` on one step button to turn off only that direction.

<!-- ::demo name="number-input-disabled" -->

```tsx
<Field>
  <FieldLabel>Quantity</FieldLabel>
  <NumberInput defaultValue={3} disabled>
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
  <FieldDescription>This item is sold out.</FieldDescription>
</Field>
```

## Invalid

Use the `invalid` prop on `Field` to mark the input. On a bare input, add `aria-invalid` to `NumberInputControl`.

<!-- ::demo name="number-input-invalid" -->

```tsx
<Field invalid>
  <FieldLabel>Tickets</FieldLabel>
  <NumberInput defaultValue={0} min={0}>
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
  <FieldError match>Choose at least 1 ticket.</FieldError>
</Field>
```

## Controlled

Use `value` and `onValueChange` to control the input. The value is `null` when the input is empty.

<!-- ::demo name="number-input-controlled" -->

```tsx
const [value, setValue] = useState<number | null>(4);

<Field>
  <FieldLabel>Servings</FieldLabel>
  <NumberInput max={12} min={1} onValueChange={setValue} value={value}>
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
<Button onClick={() => setValue(4)} variant="outline">
  Reset
</Button>;
```

## Field

Put the input in a [Field](/docs/components/field) to give it a label and a description. The label names the input, so `NumberInputControl` needs no `aria-label`.

<!-- ::demo name="number-input-field" -->

```tsx
<Field>
  <FieldLabel>Tickets</FieldLabel>
  <NumberInput defaultValue={2} min={1}>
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
  <FieldDescription>
    Each ticket admits one person to the workshop.
  </FieldDescription>
</Field>
```

## API Reference

`NumberInputGroup` adds:

| Prop   | Type                        | Default     |
| ------ | --------------------------- | ----------- |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` |
| `sx`   | `Sx`, applied to the box    |             |

`NumberInputDecrement` and `NumberInputIncrement` require `aria-label`. With no children, they show a minus and a plus icon, and `NumberInputScrubAreaCursor` shows a horizontal arrow. Every part takes `sx`, applied last. On `NumberInputControl`, `sx` goes to the `<input>`. Parts keep ui-sdk's `data-slot` names, except `NumberInputGroup`, which is `input-group`.

For the rest, see [UI SDK Number Input](https://ui-sdk.dev/docs/react/components/number-input).
