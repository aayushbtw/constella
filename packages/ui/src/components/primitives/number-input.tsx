"use client";

import {
  ArrowHorizontalIcon,
  MinusSignIcon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as stylex from "@stylexjs/stylex";
import {
  NumberInputControl as NumberInputControlPrimitive,
  NumberInputDecrement as NumberInputDecrementPrimitive,
  NumberInputGroup as NumberInputGroupPrimitive,
  NumberInputIncrement as NumberInputIncrementPrimitive,
  NumberInput as NumberInputPrimitive,
  NumberInputScrubAreaCursor as NumberInputScrubAreaCursorPrimitive,
  NumberInputScrubArea as NumberInputScrubAreaPrimitive,
} from "@ui-sdk/react/number-input";
import type { ComponentProps } from "react";

import {
  InputGroup,
  InputGroupButton,
  inputGroupInputStyles,
  inputGroupSizes,
} from "@/components/primitives/input-group";
import type { InputGroupSize } from "@/components/primitives/input-group";
import type { Sx } from "@/lib/constella/styles";
import { withStyles } from "@/lib/constella/styles";
import {
  colors,
  layers,
  sizes,
  space,
  strokes,
} from "@/lib/constella/tokens.stylex";

const numberInputSizes = inputGroupSizes;

type NumberInputSize = InputGroupSize;

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

type NumberInputProps = Styled<ComponentProps<typeof NumberInputPrimitive>>;

type NumberInputGroupProps = Omit<
  Styled<ComponentProps<typeof NumberInputGroupPrimitive>>,
  "render"
> & {
  size?: NumberInputSize;
};

// Native `size` counts characters; width comes from layout here.
type NumberInputControlProps = Omit<
  Styled<ComponentProps<typeof NumberInputControlPrimitive>>,
  "size"
>;

type NumberInputDecrementProps = Omit<
  Styled<ComponentProps<typeof NumberInputDecrementPrimitive>>,
  "render"
> & { "aria-label": string };

type NumberInputIncrementProps = Omit<
  Styled<ComponentProps<typeof NumberInputIncrementPrimitive>>,
  "render"
> & { "aria-label": string };

type NumberInputScrubAreaProps = Styled<
  ComponentProps<typeof NumberInputScrubAreaPrimitive>
>;

type NumberInputScrubAreaCursorProps = Styled<
  ComponentProps<typeof NumberInputScrubAreaCursorPrimitive>
>;

const iconOffset = `calc(-0.5 * ${sizes.icon})`;

const styles = stylex.create({
  root: {
    alignItems: "flex-start",
    display: "flex",
    flexDirection: "column",
    gap: space.xs,
  },
  scrubArea: {
    alignItems: "center",
    cursor: {
      default: "ew-resize",
      ":is([data-orientation='vertical'])": "ns-resize",
    },
    display: "inline-flex",
    gap: space.xs,
    touchAction: "none",
    userSelect: "none",
  },
  scrubAreaCursor: {
    color: colors.textPrimary,
    display: "flex",
    // Physical, not logical: ui-sdk places it from the viewport's top left with a translate.
    marginLeft: iconOffset,
    marginTop: iconOffset,
    pointerEvents: "none",
    zIndex: layers.loadingBar,
  },
  control: {
    fontVariantNumeric: "tabular-nums",
  },
});

function NumberInput({ sx, ...props }: NumberInputProps) {
  return (
    <NumberInputPrimitive
      {...withStyles(props, stylex.props(styles.root, sx))}
    />
  );
}

function NumberInputScrubArea({ sx, ...props }: NumberInputScrubAreaProps) {
  return (
    <NumberInputScrubAreaPrimitive
      {...withStyles(props, stylex.props(styles.scrubArea, sx))}
    />
  );
}

function NumberInputScrubAreaCursor({
  children,
  sx,
  ...props
}: NumberInputScrubAreaCursorProps) {
  return (
    <NumberInputScrubAreaCursorPrimitive
      {...withStyles(props, stylex.props(styles.scrubAreaCursor, sx))}
    >
      {children ?? (
        <HugeiconsIcon
          aria-hidden
          icon={ArrowHorizontalIcon}
          size={sizes.icon}
          strokeWidth={Number(strokes.icon)}
        />
      )}
    </NumberInputScrubAreaCursorPrimitive>
  );
}

/** The input's box: an InputGroup that holds the control and addons with the step buttons. `sx` goes to the box. */
function NumberInputGroup({
  size = "default",
  sx,
  ...props
}: NumberInputGroupProps) {
  return (
    <NumberInputGroupPrimitive
      {...props}
      render={(rendered) => (
        <InputGroup
          {...rendered}
          // ui-sdk writes `number-input-group` over a passed slot; InputGroup's selectors and the focus ring read `input-group`.
          data-slot="input-group"
          size={size}
          sx={sx}
        />
      )}
    />
  );
}

function NumberInputControl({ sx, ...props }: NumberInputControlProps) {
  const input = inputGroupInputStyles();
  return (
    <span data-slot="input-group-input" {...stylex.props(input.slot)}>
      <NumberInputControlPrimitive
        {...withStyles(props, stylex.props(input.input, styles.control, sx))}
      />
    </span>
  );
}

function StepIcon({ icon }: { icon: typeof PlusSignIcon }) {
  return (
    <HugeiconsIcon
      aria-hidden
      icon={icon}
      size={sizes.icon}
      strokeWidth={Number(strokes.icon)}
    />
  );
}

function NumberInputDecrement({
  children,
  sx,
  ...props
}: NumberInputDecrementProps) {
  return (
    <NumberInputDecrementPrimitive
      {...props}
      render={<InputGroupButton size="icon-xs" sx={sx} variant="ghost" />}
    >
      {children ?? <StepIcon icon={MinusSignIcon} />}
    </NumberInputDecrementPrimitive>
  );
}

function NumberInputIncrement({
  children,
  sx,
  ...props
}: NumberInputIncrementProps) {
  return (
    <NumberInputIncrementPrimitive
      {...props}
      render={<InputGroupButton size="icon-xs" sx={sx} variant="ghost" />}
    >
      {children ?? <StepIcon icon={PlusSignIcon} />}
    </NumberInputIncrementPrimitive>
  );
}

export {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
  numberInputSizes,
};
export { createNumberInputController } from "@ui-sdk/react/number-input";
export type { NumberInputController } from "@ui-sdk/react/number-input";
export type {
  NumberInputControlProps,
  NumberInputDecrementProps,
  NumberInputGroupProps,
  NumberInputIncrementProps,
  NumberInputProps,
  NumberInputScrubAreaCursorProps,
  NumberInputScrubAreaProps,
  NumberInputSize,
};
