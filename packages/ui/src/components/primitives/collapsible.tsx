"use client";

import * as stylex from "@stylexjs/stylex";
import {
  CollapsiblePanel as CollapsiblePanelPrimitive,
  Collapsible as CollapsiblePrimitive,
  CollapsibleTrigger as CollapsibleTriggerPrimitive,
} from "@ui-sdk/react/collapsible";
import type { ComponentProps } from "react";

import { createSkipMotion } from "@/lib/constella/motion";
import type { Styled } from "@/lib/constella/styles";
import { withStyles } from "@/lib/constella/styles";
import { durations, easings, media } from "@/lib/constella/tokens.stylex";

const closing = ":is([data-ending-style])";

// ui-sdk holds the starting style one frame, which a 0s open would show as an empty panel.
const opening = ":is([data-starting-style]):not([data-collapsible-instant])";

const styles = stylex.create({
  // Content below has to make room, so the panel grows to ui-sdk's measured height.
  content: {
    height: {
      default: "var(--collapsible-panel-height)",
      [closing]: 0,
      [opening]: {
        default: 0,
        [media.reducedMotion]: "var(--collapsible-panel-height)",
      },
    },
    opacity: {
      default: 1,
      [closing]: 0,
      [opening]: { default: 0, [media.reducedMotion]: 1 },
    },
    overflow: "hidden",
    // Shutting is quicker and drops the gentle settle, whose long tail reads as stuck.
    transitionDuration: {
      default: durations.layout,
      [`${closing}:not([data-collapsible-instant])`]: {
        default: durations.layoutExit,
        [media.reducedMotion]: "0s",
      },
      [media.reducedMotion]: "0s",
      ":is([data-collapsible-instant])": "0s",
    },
    transitionProperty: "height, opacity",
    transitionTimingFunction: {
      default: easings.layout,
      [closing]: easings.out,
    },
  },
});

// Per root, so a nested collapsible opened by keyboard doesn't snap its parent.
const [CollapsibleSkipMotion, useCollapsibleSkipMotion] = createSkipMotion();

function Collapsible({
  onOpenChange,
  sx,
  ...props
}: Styled<ComponentProps<typeof CollapsiblePrimitive>>) {
  return (
    <CollapsibleSkipMotion onOpenChange={onOpenChange} value={props.open}>
      {({ onOpenChange: handleOpenChange }) => (
        <CollapsiblePrimitive
          onOpenChange={handleOpenChange}
          {...withStyles(props, stylex.props(sx))}
        />
      )}
    </CollapsibleSkipMotion>
  );
}

/** Carries `data-collapsible-instant` after a keyboard toggle, so its own icons can snap too. */
function CollapsibleTrigger({
  sx,
  ...props
}: Styled<ComponentProps<typeof CollapsibleTriggerPrimitive>>) {
  return (
    <CollapsibleTriggerPrimitive
      data-collapsible-instant={useCollapsibleSkipMotion() || undefined}
      {...withStyles(props, stylex.props(sx))}
    />
  );
}

function CollapsibleContent({
  sx,
  ...props
}: Styled<ComponentProps<typeof CollapsiblePanelPrimitive>>) {
  return (
    <CollapsiblePanelPrimitive
      data-collapsible-instant={useCollapsibleSkipMotion() || undefined}
      {...withStyles(props, stylex.props(styles.content, sx))}
    />
  );
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger };
