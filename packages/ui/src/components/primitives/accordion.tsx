"use client";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as stylex from "@stylexjs/stylex";
import {
  AccordionHeader as AccordionHeaderPrimitive,
  AccordionItem as AccordionItemPrimitive,
  AccordionPanel as AccordionPanelPrimitive,
  Accordion as AccordionPrimitive,
  AccordionTrigger as AccordionTriggerPrimitive,
} from "@ui-sdk/react/accordion";
import type { ComponentProps, ReactNode } from "react";

import { createSkipMotion } from "@/lib/constella/motion";
import type { Styled } from "@/lib/constella/styles";
import { typeStyles, withStyles } from "@/lib/constella/styles";
import {
  colors,
  durations,
  easings,
  fontWeights,
  lineHeights,
  media,
  opacities,
  radii,
  sizes,
  space,
  strokes,
} from "@/lib/constella/tokens.stylex";

const closing = ":is([data-ending-style])";

// ui-sdk holds the starting style one frame, which a 0s open would show as an empty panel.
const opening = ":is([data-starting-style]):not([data-accordion-instant])";
const disabled = ":is([data-disabled])";
const hovered = ":hover:not([data-disabled])";
const pressed = ":active:not([data-disabled])";
const turned = ":is([data-slot='accordion-trigger'][data-open] *)";

const turning =
  ":is([data-slot='accordion-trigger'][data-open]:not([data-accordion-instant]) *)";

const snapped =
  ":is([data-slot='accordion-trigger'][data-accordion-instant] *)";

const styles = stylex.create({
  root: {
    color: colors.textPrimary,
    display: "flex",
    flexDirection: "column",
    width: "100%",
  },
  item: {
    borderBlockEndColor: colors.borderSubtle,
    borderBlockEndStyle: "solid",
    borderBlockEndWidth: { default: strokes.border, ":last-child": 0 },
  },
  header: {
    display: "flex",
    marginBlock: 0,
    marginInline: 0,
  },
  trigger: {
    alignItems: "flex-start",
    backgroundColor: "transparent",
    borderBlockEndWidth: 0,
    borderBlockStartWidth: 0,
    borderInlineEndWidth: 0,
    borderInlineStartWidth: 0,
    borderStartStartRadius: radii.sm,
    borderStartEndRadius: radii.sm,
    borderEndStartRadius: radii.sm,
    borderEndEndRadius: radii.sm,
    color: "inherit",
    cursor: { default: "pointer", [disabled]: "not-allowed" },
    display: "flex",
    flexGrow: 1,
    fontFamily: "inherit",
    fontWeight: fontWeights.medium,
    gap: space.md,
    justifyContent: "space-between",
    marginBlock: 0,
    marginInline: 0,
    opacity: { default: 1, [disabled]: opacities.disabled },
    paddingBlockEnd: space.popup,
    paddingBlockStart: space.popup,
    paddingInlineEnd: 0,
    paddingInlineStart: 0,
    textAlign: "start",
    textDecorationColor: colors.textPrimary,
    textDecorationLine: {
      default: "none",
      [media.hover]: { default: "none", [hovered]: "underline" },
      [pressed]: "underline",
    },
    textUnderlineOffset: space.xxs,
  },
  icon: {
    alignItems: "center",
    color: colors.textMuted,
    display: "flex",
    flexShrink: 0,
    height: lineHeights.textMd,
    pointerEvents: "none",
    transform: { default: "none", [turned]: "rotate(180deg)" },
    transitionDuration: {
      default: durations.layoutExit,
      [turning]: { default: durations.layout, [media.reducedMotion]: "0s" },
      [media.reducedMotion]: "0s",
      [snapped]: "0s",
    },
    transitionProperty: "transform",
    transitionTimingFunction: {
      default: easings.out,
      [turned]: easings.layout,
    },
  },
  panel: {
    height: {
      default: "var(--accordion-panel-height)",
      [closing]: 0,
      [opening]: {
        default: 0,
        [media.reducedMotion]: "var(--accordion-panel-height)",
      },
    },
    opacity: {
      default: 1,
      [closing]: 0,
      [opening]: { default: 0, [media.reducedMotion]: 1 },
    },
    overflow: "hidden",
    transitionDuration: {
      default: durations.layout,
      [`${closing}:not([data-accordion-instant])`]: {
        default: durations.layoutExit,
        [media.reducedMotion]: "0s",
      },
      [media.reducedMotion]: "0s",
      ":is([data-accordion-instant])": "0s",
    },
    transitionProperty: "height, opacity",
    transitionTimingFunction: {
      default: easings.layout,
      [closing]: easings.out,
    },
  },
  content: {
    color: colors.textSecondary,
    fontWeight: fontWeights.regular,
    paddingBlockEnd: space.popup,
  },
});

const [AccordionSkipMotion, useAccordionSkipMotion] = createSkipMotion();

function Accordion<Value extends string = string>({
  onValueChange,
  sx,
  ...props
}: Styled<ComponentProps<typeof AccordionPrimitive<Value>>>) {
  return (
    <AccordionSkipMotion onOpenChange={onValueChange} value={props.value}>
      {({ onOpenChange: handleValueChange }) => (
        <AccordionPrimitive<Value>
          onValueChange={handleValueChange}
          {...withStyles(props, stylex.props(styles.root, sx))}
        />
      )}
    </AccordionSkipMotion>
  );
}

function AccordionItem({
  sx,
  ...props
}: Styled<ComponentProps<typeof AccordionItemPrimitive>>) {
  return (
    <AccordionItemPrimitive
      {...withStyles(props, stylex.props(styles.item, sx))}
    />
  );
}

type AccordionTriggerProps = Styled<
  Omit<ComponentProps<typeof AccordionTriggerPrimitive>, "children" | "render">
> & {
  children?: ReactNode;
};

/** Renders its heading and chevron. Carries `data-accordion-instant` after a keyboard toggle. */
function AccordionTrigger({ children, sx, ...props }: AccordionTriggerProps) {
  return (
    <AccordionHeaderPrimitive {...stylex.props(styles.header)}>
      <AccordionTriggerPrimitive
        data-accordion-instant={useAccordionSkipMotion() || undefined}
        {...withStyles(
          props,
          stylex.props(typeStyles.textMd, styles.trigger, sx)
        )}
      >
        {children}
        <span
          aria-hidden
          data-slot="accordion-trigger-icon"
          {...stylex.props(styles.icon)}
        >
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            size={sizes.icon}
            strokeWidth={Number(strokes.icon)}
          />
        </span>
      </AccordionTriggerPrimitive>
    </AccordionHeaderPrimitive>
  );
}

type AccordionContentProps = Styled<
  Omit<ComponentProps<typeof AccordionPanelPrimitive>, "children">
> & {
  children?: ReactNode;
};

function AccordionContent({ children, sx, ...props }: AccordionContentProps) {
  return (
    <AccordionPanelPrimitive
      data-accordion-instant={useAccordionSkipMotion() || undefined}
      {...withStyles(props, stylex.props(styles.panel))}
    >
      <div
        data-slot="accordion-content"
        {...stylex.props(typeStyles.textMd, styles.content, sx)}
      >
        {children}
      </div>
    </AccordionPanelPrimitive>
  );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
