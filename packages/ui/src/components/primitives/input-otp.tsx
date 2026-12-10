"use client";

import { MinusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as stylex from "@stylexjs/stylex";
import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from "@ui-sdk/react/otp-input";
import type { ComponentProps } from "react";

import type { Sx } from "@/lib/constella/styles";
import { withStyles } from "@/lib/constella/styles";
import {
  colors,
  durations,
  fontSizes,
  lineHeights,
  media,
  opacities,
  radii,
  shadows,
  sizes,
  space,
  strokes,
} from "@/lib/constella/tokens.stylex";

const inputOTPSizes = ["sm", "default", "lg"] as const;

type InputOTPSize = (typeof inputOTPSizes)[number];

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

type InputOTPProps = Styled<ComponentProps<typeof OTPInput>> & {
  size?: InputOTPSize;
};

type InputOTPGroupProps = Styled<ComponentProps<typeof OTPInputGroup>>;

type InputOTPSlotProps = Styled<ComponentProps<typeof OTPInputSlot>>;

type InputOTPSeparatorProps = Styled<ComponentProps<typeof OTPInputSeparator>>;

const disabled = ":is([data-disabled])";

const invalid =
  ":is([data-slot='otp-input']:has(> input:is([aria-invalid='true'], [data-invalid])) *)";

const sm = ":is([data-slot='otp-input'][data-size='sm'] *)";
const lg = ":is([data-slot='otp-input'][data-size='lg'] *)";
const fakeCaret = ":is([data-fake-caret])";

const square = {
  default: sizes.controlMd,
  [sm]: sizes.controlSm,
  [lg]: sizes.controlLg,
};

const edgeColor = { default: colors.border, [invalid]: colors.dangerBorder };
const startRadius = { default: 0, ":first-child": radii.md };
const endRadius = { default: 0, ":last-child": radii.md };

const sharedEdge = {
  default: null,
  ":not(:first-child)": `calc(-1 * ${strokes.border})`,
};

const blink = stylex.keyframes({
  "0%": { opacity: 1 },
  "50%": { opacity: 0 },
  "100%": { opacity: 0 },
});

const styles = stylex.create({
  root: {
    alignItems: "center",
    display: "inline-flex",
    gap: space.xs,
    opacity: { default: 1, [disabled]: opacities.disabled },
  },
  group: {
    alignItems: "center",
    display: "flex",
    // Keeps the active slot's raise inside the group, so the real input still lies over every slot.
    isolation: "isolate",
  },
  slot: {
    alignItems: "center",
    backgroundClip: "padding-box",
    backgroundColor: colors.background,
    borderBlockEndColor: edgeColor,
    borderBlockEndStyle: "solid",
    borderBlockEndWidth: strokes.border,
    borderBlockStartColor: edgeColor,
    borderBlockStartStyle: "solid",
    borderBlockStartWidth: strokes.border,
    borderInlineEndColor: edgeColor,
    borderInlineEndStyle: "solid",
    borderInlineEndWidth: strokes.border,
    borderInlineStartColor: edgeColor,
    borderInlineStartStyle: "solid",
    borderInlineStartWidth: strokes.border,
    borderStartStartRadius: startRadius,
    borderEndStartRadius: startRadius,
    borderStartEndRadius: endRadius,
    borderEndEndRadius: endRadius,
    boxShadow: { default: shadows.default, [invalid]: shadows.defaultInvalid },
    color: colors.textPrimary,
    display: "flex",
    fontSize: { default: fontSizes.textSm, [sm]: fontSizes.captionLg },
    fontVariantNumeric: "tabular-nums",
    height: square,
    justifyContent: "center",
    lineHeight: { default: lineHeights.textSm, [sm]: lineHeights.captionLg },
    marginInlineStart: sharedEdge,
    position: "relative",
    transitionDuration: durations.hover,
    transitionProperty: "border-color, box-shadow",
    transitionTimingFunction: "ease",
    width: square,
    zIndex: { default: null, ":is([data-active])": 1 },
    "::after": {
      animationDuration: durations.caretBlink,
      animationIterationCount: "infinite",
      animationName: { default: blink, [media.reducedMotion]: "none" },
      animationTimingFunction: "step-end",
      backgroundColor: colors.accentSolid,
      content: { default: null, [fakeCaret]: "''" },
      height: "1em",
      width: strokes.border,
    },
  },
  separator: {
    alignItems: "center",
    color: colors.textMuted,
    display: "flex",
  },
});

function InputOTP({ size = "default", sx, ...props }: InputOTPProps) {
  return (
    <OTPInput
      data-size={size}
      {...withStyles(props, stylex.props(styles.root, sx))}
    />
  );
}

function InputOTPGroup({ sx, ...props }: InputOTPGroupProps) {
  return (
    <OTPInputGroup {...withStyles(props, stylex.props(styles.group, sx))} />
  );
}

function InputOTPSlot({ sx, ...props }: InputOTPSlotProps) {
  return <OTPInputSlot {...withStyles(props, stylex.props(styles.slot, sx))} />;
}

function InputOTPSeparator({ children, sx, ...props }: InputOTPSeparatorProps) {
  return (
    <OTPInputSeparator
      {...withStyles(props, stylex.props(styles.separator, sx))}
    >
      {children ?? (
        <HugeiconsIcon
          aria-hidden
          icon={MinusSignIcon}
          size={sizes.icon}
          strokeWidth={Number(strokes.icon)}
        />
      )}
    </OTPInputSeparator>
  );
}

export {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  inputOTPSizes,
  InputOTPSlot,
};

export type {
  InputOTPGroupProps,
  InputOTPProps,
  InputOTPSeparatorProps,
  InputOTPSize,
  InputOTPSlotProps,
};
