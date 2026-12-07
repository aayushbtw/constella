"use client";

import * as stylex from "@stylexjs/stylex";
import {
  DrawerBackdrop as DrawerBackdropPrimitive,
  DrawerClose as DrawerClosePrimitive,
  DrawerContent as DrawerContentPrimitive,
  DrawerDescription as DrawerDescriptionPrimitive,
  DrawerHandle as DrawerHandlePrimitive,
  Drawer as DrawerPrimitive,
  DrawerTitle as DrawerTitlePrimitive,
  DrawerTrigger as DrawerTriggerPrimitive,
} from "@ui-sdk/react/drawer";
import type { DrawerProps } from "@ui-sdk/react/drawer";
import { createContext, use, useMemo } from "react";
import type { ComponentProps, ReactNode } from "react";

import { dialogStyles } from "@/components/primitives/dialog";
import { sheetStyles } from "@/components/primitives/sheet";
import type { Sx } from "@/lib/constella/styles";
import { popupReset, typeStyles, withStyles } from "@/lib/constella/styles";
import {
  colors,
  durations,
  media,
  motion,
  radii,
  sizes,
  space,
} from "@/lib/constella/tokens.stylex";

const drawerSides = ["top", "right", "bottom", "left"] as const;

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

type DrawerContentProps = Omit<
  Styled<ComponentProps<typeof DrawerContentPrimitive>>,
  "children"
> & {
  children?: ReactNode;
};

const vertical = ":is([data-side='top'], [data-side='bottom'])";
const onSide = {
  bottom: ":is([data-side='bottom'])",
  left: ":is([data-side='left'])",
  right: ":is([data-side='right'])",
  top: ":is([data-side='top'])",
} as const;
const inSideways = ":is([data-side='left'] > *, [data-side='right'] > *)";
const inSide = {
  left: ":is([data-side='left'] > *)",
  right: ":is([data-side='right'] > *)",
  top: ":is([data-side='top'] > *)",
} as const;
const snapped = ":is([data-snap-point]):not([data-snap-point='content'])";
const dragging = ":is([data-dragging])";
const afterHandle =
  ":is([data-side='bottom'] > [data-slot='drawer-handle'] + *)";

// A page edge stays in view above a full drawer, so it still reads as a sheet over the page.
const tallest = `calc(100% - ${space.xl})`;
const stack = "var(--drawer-stack, 0)";
const lift = `calc(${stack} * ${space.sm})`;
const shrink = `scale(calc(1 - ${stack} * ${motion.stackScale}))`;
const handlePadding = `calc((${sizes.hitArea} - ${space.xxs}) / 2)`;
// Centers a side drawer's bar in the sheet's inline padding.
const handleInset = `calc(${space.md} / 2 - ${sizes.hitArea} / 2)`;

const styles = stylex.create({
  drawer: {
    borderBottomLeftRadius: {
      default: null,
      [onSide.right]: radii.xl,
      [onSide.top]: radii.xl,
    },
    borderBottomRightRadius: {
      default: null,
      [onSide.left]: radii.xl,
      [onSide.top]: radii.xl,
    },
    borderTopLeftRadius: {
      default: null,
      [onSide.bottom]: radii.xl,
      [onSide.right]: radii.xl,
    },
    borderTopRightRadius: {
      default: null,
      [onSide.bottom]: radii.xl,
      [onSide.left]: radii.xl,
    },
    marginInlineEnd: { default: null, [vertical]: "auto" },
    marginInlineStart: { default: null, [vertical]: "auto" },
    maxHeight: { default: "100%", [vertical]: tallest },
    maxWidth: { default: null, [vertical]: sizes.dialogLg },
    // ui-sdk caps snap points at the sheet's CSS size, so `1` needs the sheet at its tallest.
    minHeight: { default: null, [snapped]: tallest },
    // `translate` is the drawer's own; ui-sdk animates --drawer-stack per frame, so no transition.
    transform: {
      default: null,
      [onSide.bottom]: `translateY(calc(-1 * ${lift})) ${shrink}`,
      [onSide.left]: `translateX(${lift}) ${shrink}`,
      [onSide.right]: `translateX(calc(-1 * ${lift})) ${shrink}`,
      [onSide.top]: `translateY(${lift}) ${shrink}`,
    },
    transformOrigin: {
      default: null,
      [onSide.bottom]: "top",
      [onSide.left]: "right",
      [onSide.right]: "left",
      [onSide.top]: "bottom",
    },
    userSelect: { default: "text", [dragging]: "none" },
  },
  header: {
    paddingBlockStart: { default: space.md, [afterHandle]: 0 },
  },
  // The bar is the content box; the padding around it makes the hit area.
  handle: {
    alignSelf: "center",
    backgroundClip: "content-box",
    backgroundColor: {
      default: colors.border,
      [media.hover]: { default: colors.border, ":hover": colors.borderStrong },
    },
    borderEndEndRadius: radii.full,
    borderEndStartRadius: radii.full,
    borderStartEndRadius: radii.full,
    borderStartStartRadius: radii.full,
    bottom: { default: null, [inSideways]: 0 },
    cursor: { default: "grab", ":active": "grabbing" },
    flexShrink: 0,
    height: sizes.hitArea,
    left: { default: null, [inSide.right]: handleInset },
    marginBlockEnd: { default: null, [inSideways]: "auto" },
    marginBlockStart: { default: null, [inSideways]: "auto" },
    order: { default: null, [inSide.top]: 1 },
    paddingBlockEnd: { default: handlePadding, [inSideways]: 0 },
    paddingBlockStart: { default: handlePadding, [inSideways]: 0 },
    paddingInlineEnd: { default: 0, [inSideways]: handlePadding },
    paddingInlineStart: { default: 0, [inSideways]: handlePadding },
    position: { default: null, [inSideways]: "absolute" },
    right: { default: null, [inSide.left]: handleInset },
    top: { default: null, [inSideways]: 0 },
    transitionDuration: durations.hover,
    transitionProperty: "background-color",
    transitionTimingFunction: "ease",
    width: sizes.hitArea,
  },
});

const DrawerContext = createContext({ backdrop: true, handleMoves: false });

function Drawer({ physics, side = "bottom", ...props }: DrawerProps) {
  // ui-sdk marks no backdrop of a drawer that leaves the page usable, so it isn't rendered.
  const backdrop = (props.modal ?? true) === true;
  const handleMoves = (props.snapPoints?.length ?? 0) > 1;
  const context = useMemo(
    () => ({ backdrop, handleMoves }),
    [backdrop, handleMoves]
  );
  return (
    <DrawerContext value={context}>
      <DrawerPrimitive
        physics={{ response: Number(motion.sheetResponse), ...physics }}
        side={side}
        {...props}
      />
    </DrawerContext>
  );
}

function DrawerTrigger({
  sx,
  ...props
}: Styled<ComponentProps<typeof DrawerTriggerPrimitive>>) {
  return <DrawerTriggerPrimitive {...withStyles(props, stylex.props(sx))} />;
}

function DrawerClose({
  sx,
  ...props
}: Styled<ComponentProps<typeof DrawerClosePrimitive>>) {
  return <DrawerClosePrimitive {...withStyles(props, stylex.props(sx))} />;
}

/** Renders the backdrop and the sheet. */
function DrawerContent({ children, sx, ...props }: DrawerContentProps) {
  return (
    <>
      {use(DrawerContext).backdrop && (
        <DrawerBackdropPrimitive
          {...stylex.props(dialogStyles.backdropSurface)}
        />
      )}
      <DrawerContentPrimitive
        {...withStyles(
          props,
          stylex.props(
            popupReset.base,
            typeStyles.textSm,
            sheetStyles.popup,
            styles.drawer,
            sx
          )
        )}
      >
        {children}
      </DrawerContentPrimitive>
    </>
  );
}

/** A button that steps through the snap points, or a decorative bar when there's one to rest on. */
function DrawerHandle({
  "aria-label": label = "Resize",
  sx,
  ...props
}: Styled<ComponentProps<typeof DrawerHandlePrimitive>>) {
  if (!use(DrawerContext).handleMoves) {
    return (
      <div
        aria-hidden
        data-slot="drawer-handle"
        {...stylex.props(styles.handle, sx)}
      />
    );
  }
  return (
    <DrawerHandlePrimitive
      aria-label={label}
      {...withStyles(props, stylex.props(styles.handle, sx))}
    />
  );
}

function DrawerHeader({ sx, ...props }: Styled<ComponentProps<"div">>) {
  return (
    <div
      data-slot="drawer-header"
      {...withStyles(
        props,
        stylex.props(sheetStyles.header, styles.header, sx)
      )}
    />
  );
}

function DrawerBody({ sx, ...props }: Styled<ComponentProps<"div">>) {
  return (
    <div
      data-slot="drawer-body"
      {...withStyles(props, stylex.props(sheetStyles.body, sx))}
    />
  );
}

function DrawerFooter({ sx, ...props }: Styled<ComponentProps<"div">>) {
  return (
    <div
      data-slot="drawer-footer"
      {...withStyles(props, stylex.props(sheetStyles.footer, sx))}
    />
  );
}

function DrawerTitle({
  sx,
  ...props
}: Styled<ComponentProps<typeof DrawerTitlePrimitive>>) {
  return (
    <DrawerTitlePrimitive
      {...withStyles(props, stylex.props(dialogStyles.title, sx))}
    />
  );
}

function DrawerDescription({
  sx,
  ...props
}: Styled<ComponentProps<typeof DrawerDescriptionPrimitive>>) {
  return (
    <DrawerDescriptionPrimitive
      {...withStyles(props, stylex.props(dialogStyles.description, sx))}
    />
  );
}

export {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  drawerSides,
  DrawerTitle,
  DrawerTrigger,
};
export type { DrawerContentProps };
