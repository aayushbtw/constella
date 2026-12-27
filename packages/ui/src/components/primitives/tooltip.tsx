"use client";

import * as stylex from "@stylexjs/stylex";
import {
  TooltipContent as TooltipContentPrimitive,
  Tooltip as TooltipPrimitive,
  TooltipTrigger as TooltipTriggerPrimitive,
} from "@ui-sdk/react/tooltip";
import type { TooltipProps } from "@ui-sdk/react/tooltip";
import type { ComponentProps } from "react";

import { createSkipMotion, popupMotion } from "@/lib/constella/motion";
import type { Styled } from "@/lib/constella/styles";
import { popupReset, typeStyles, withStyles } from "@/lib/constella/styles";
import {
  colors,
  durations,
  fontWeights,
  offsets,
  radii,
  sizes,
  space,
} from "@/lib/constella/tokens.stylex";

const styles = stylex.create({
  content: {
    alignItems: "center",
    backgroundColor: colors.invertedSolid,
    borderStartStartRadius: radii.sm,
    borderStartEndRadius: radii.sm,
    borderEndStartRadius: radii.sm,
    borderEndEndRadius: radii.sm,
    color: colors.invertedOnSolid,
    display: "flex",
    fontWeight: fontWeights.medium,
    gap: space.xs,
    maxWidth: `min(${sizes.tooltip}, var(--available-width))`,
    paddingBlock: space.xxs,
    paddingInlineEnd: {
      default: space.xs,
      ":has(> [data-slot^='kbd']:last-child)": space.xxs,
    },
    paddingInlineStart: space.xs,
  },
});

const [TooltipSkipMotion, useTooltipSkipMotion] = createSkipMotion();

function Tooltip({
  delay = Number.parseFloat(durations.tooltipDelay),
  onOpenChange,
  ...props
}: TooltipProps) {
  return (
    <TooltipSkipMotion onOpenChange={onOpenChange}>
      {({ onOpenChange: handleOpenChange }) => (
        <TooltipPrimitive
          delay={delay}
          onOpenChange={handleOpenChange}
          {...props}
        />
      )}
    </TooltipSkipMotion>
  );
}

function TooltipTrigger({
  sx,
  ...props
}: Styled<ComponentProps<typeof TooltipTriggerPrimitive>>) {
  return <TooltipTriggerPrimitive {...withStyles(props, stylex.props(sx))} />;
}

function TooltipContent({
  sideOffset = Number(offsets.tooltip),
  sx,
  ...props
}: Styled<ComponentProps<typeof TooltipContentPrimitive>>) {
  return (
    <TooltipContentPrimitive
      data-skip-motion={useTooltipSkipMotion() || undefined}
      sideOffset={sideOffset}
      {...withStyles(
        props,
        stylex.props(
          [typeStyles.captionLg, popupReset.base, styles.content],
          popupMotion.tooltip,
          sx
        )
      )}
    />
  );
}

export { Tooltip, TooltipContent, TooltipTrigger };
