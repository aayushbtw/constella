"use client";

import * as stylex from "@stylexjs/stylex";
import { Menubar as MenubarPrimitive } from "@ui-sdk/react/menubar";
import type { ComponentProps } from "react";

import { Button } from "@/components/primitives/button";
import { DropdownMenuTrigger } from "@/components/primitives/dropdown-menu";
import type { DropdownMenuTriggerProps } from "@/components/primitives/dropdown-menu";
import type { Sx } from "@/lib/constella/styles";
import { withStyles } from "@/lib/constella/styles";
import {
  colors,
  radii,
  shadows,
  sizes,
  space,
  strokes,
} from "@/lib/constella/tokens.stylex";

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

type MenubarProps = Styled<ComponentProps<typeof MenubarPrimitive>> & {
  "aria-label": string;
};

type MenubarTriggerProps<Payload = unknown> = Omit<
  DropdownMenuTriggerProps<Payload>,
  "render"
>;

const vertical = ":is([data-orientation='vertical'])";
const inVertical = ":is([data-orientation='vertical'] > *)";

// An xs button's even inset in an input group at the default height.
const inset = `calc((${sizes.controlMd} - ${sizes.controlXs}) / 2 - ${strokes.border})`;

const styles = stylex.create({
  bar: {
    alignItems: { default: "center", [vertical]: "stretch" },
    backgroundClip: "padding-box",
    backgroundColor: colors.background,
    borderBlockEndColor: colors.border,
    borderBlockStartColor: colors.border,
    borderInlineEndColor: colors.border,
    borderInlineStartColor: colors.border,
    borderBlockEndStyle: "solid",
    borderBlockStartStyle: "solid",
    borderInlineEndStyle: "solid",
    borderInlineStartStyle: "solid",
    borderBlockEndWidth: strokes.border,
    borderBlockStartWidth: strokes.border,
    borderInlineEndWidth: strokes.border,
    borderInlineStartWidth: strokes.border,
    borderStartStartRadius: radii.md,
    borderStartEndRadius: radii.md,
    borderEndStartRadius: radii.md,
    borderEndEndRadius: radii.md,
    boxShadow: shadows.default,
    display: "flex",
    flexDirection: { default: "row", [vertical]: "column" },
    gap: space.xxxs,
    minHeight: sizes.controlMd,
    paddingBlockEnd: inset,
    paddingBlockStart: inset,
    paddingInlineEnd: inset,
    paddingInlineStart: inset,
    width: "fit-content",
  },
  // Concentric with the bar's corner at the even inset, as an input group's xs button.
  trigger: {
    justifyContent: { default: null, [inVertical]: "flex-start" },
    paddingInlineEnd: space.row,
    paddingInlineStart: space.row,
  },
});

/** `aria-label` names the bar for screen readers and agents. */
function Menubar({ sx, ...props }: MenubarProps) {
  return (
    <MenubarPrimitive {...withStyles(props, stylex.props(styles.bar, sx))} />
  );
}

function MenubarTrigger<Payload = unknown>({
  sx,
  ...props
}: MenubarTriggerProps<Payload>) {
  return (
    <DropdownMenuTrigger<Payload>
      render={
        <Button
          corners="rounded"
          size="xs"
          sx={[styles.trigger, sx]}
          variant="ghost"
        />
      }
      {...props}
    />
  );
}

export { Menubar, MenubarTrigger };
export {
  DropdownMenuCheckboxItem as MenubarCheckboxItem,
  DropdownMenuContent as MenubarContent,
  DropdownMenuGroup as MenubarGroup,
  DropdownMenuItem as MenubarItem,
  DropdownMenuLabel as MenubarLabel,
  DropdownMenu as MenubarMenu,
  DropdownMenuRadioGroup as MenubarRadioGroup,
  DropdownMenuRadioItem as MenubarRadioItem,
  DropdownMenuSeparator as MenubarSeparator,
  dropdownMenuSizes as menubarSizes,
  DropdownMenuSub as MenubarSub,
  DropdownMenuSubContent as MenubarSubContent,
  DropdownMenuSubTrigger as MenubarSubTrigger,
} from "@/components/primitives/dropdown-menu";
export type {
  DropdownMenuContentProps as MenubarContentProps,
  DropdownMenuSize as MenubarSize,
} from "@/components/primitives/dropdown-menu";
export { createMenubarController } from "@ui-sdk/react/menubar";
export type { MenubarController } from "@ui-sdk/react/menubar";
export type { MenubarProps, MenubarTriggerProps };
