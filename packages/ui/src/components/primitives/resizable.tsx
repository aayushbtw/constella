import * as stylex from "@stylexjs/stylex";
import {
  Resizable,
  ResizableHandle as ResizableHandlePrimitive,
  ResizablePanel as ResizablePanelPrimitive,
} from "@ui-sdk/react/resizable";
import type { ComponentProps, ReactNode } from "react";

import type { Sx } from "@/lib/constella/styles";
import { withStyles } from "@/lib/constella/styles";
import {
  colors,
  durations,
  media,
  opacities,
  radii,
  sizes,
  strokes,
} from "@/lib/constella/tokens.stylex";

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

type ResizablePanelGroupProps = Styled<ComponentProps<typeof Resizable>>;

type ResizablePanelProps = Styled<
  ComponentProps<typeof ResizablePanelPrimitive>
>;

type ResizableHandleProps = Styled<
  Omit<ComponentProps<typeof ResizableHandlePrimitive>, "children">
> & {
  "aria-label": string;
  children?: ReactNode;
};

const vertical = ":is([data-orientation='vertical'])";
const inVertical = ":is([data-orientation='vertical'] > *)";
const hovering = ":is([data-hovering])";
const dragging = ":is([data-dragging])";

const styles = stylex.create({
  group: {
    height: "100%",
    width: "100%",
  },
  panel: {
    overflow: "hidden",
  },
  handle: {
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: {
      default: colors.border,
      [media.hover]: {
        default: colors.border,
        [hovering]: colors.borderStrong,
        [dragging]: colors.borderStrong,
      },
      [dragging]: colors.borderStrong,
    },
    display: "flex",
    height: { default: "auto", [vertical]: strokes.border },
    justifyContent: "center",
    opacity: { default: 1, ":is([data-disabled])": opacities.disabled },
    position: "relative",
    transitionDuration: durations.hover,
    transitionProperty: "background-color",
    transitionTimingFunction: "ease",
    width: { default: strokes.border, [vertical]: "100%" },
  },
  grip: {
    backgroundColor: "inherit",
    borderStartStartRadius: radii.full,
    borderStartEndRadius: radii.full,
    borderEndStartRadius: radii.full,
    borderEndEndRadius: radii.full,
    flexShrink: 0,
    height: { default: sizes.grip, [inVertical]: strokes.track },
    width: { default: strokes.track, [inVertical]: sizes.grip },
  },
});

function ResizablePanelGroup({ sx, ...props }: ResizablePanelGroupProps) {
  return <Resizable {...withStyles(props, stylex.props(styles.group, sx))} />;
}

function ResizablePanel({ sx, ...props }: ResizablePanelProps) {
  return (
    <ResizablePanelPrimitive
      {...withStyles(props, stylex.props(styles.panel, sx))}
    />
  );
}

/** `aria-label` names the separator, and an agent names the group by it. */
function ResizableHandle({ children, sx, ...props }: ResizableHandleProps) {
  return (
    <ResizableHandlePrimitive
      {...withStyles(props, stylex.props(styles.handle, sx))}
    >
      {children}
    </ResizableHandlePrimitive>
  );
}

/** A pill on the handle's line, in its color. */
function ResizableGrip({ sx, ...props }: Styled<ComponentProps<"div">>) {
  return (
    <div
      aria-hidden
      data-slot="resizable-grip"
      {...withStyles(props, stylex.props(styles.grip, sx))}
    />
  );
}

export { ResizableGrip, ResizableHandle, ResizablePanel, ResizablePanelGroup };

export type {
  ResizableHandleProps,
  ResizablePanelGroupProps,
  ResizablePanelProps,
};
