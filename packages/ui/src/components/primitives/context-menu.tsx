"use client";

import * as stylex from "@stylexjs/stylex";
import { MenuContextTrigger } from "@ui-sdk/react/menu";
import type { MenuController } from "@ui-sdk/react/menu";
import type { ComponentProps } from "react";

import { DropdownMenuContent } from "@/components/primitives/dropdown-menu";
import type { DropdownMenuContentProps } from "@/components/primitives/dropdown-menu";
import type { Sx } from "@/lib/constella/styles";
import { withStyles } from "@/lib/constella/styles";
import { sizes } from "@/lib/constella/tokens.stylex";

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

type ContextMenuTriggerProps<Payload> = Styled<
  Omit<ComponentProps<typeof MenuContextTrigger>, "controller" | "payload">
> & {
  controller?: MenuController<Payload>;
  payload?: NoInfer<Payload>;
};

const styles = stylex.create({
  trigger: {
    userSelect: "none",
  },
  // A keyboard open anchors to the whole area, so the menu doesn't grow to its width.
  popup: {
    minWidth: sizes.menuLg,
  },
  popupSm: {
    minWidth: sizes.menu,
  },
});

function ContextMenuTrigger<Payload = unknown>({
  sx,
  tabIndex = 0,
  ...props
}: ContextMenuTriggerProps<Payload>) {
  return (
    <MenuContextTrigger
      tabIndex={tabIndex}
      {...withStyles(props, stylex.props(styles.trigger, sx))}
    />
  );
}

function ContextMenuContent<Payload = unknown>({
  align = "start",
  side = "bottom",
  sideOffset = 0,
  size,
  sx,
  ...props
}: DropdownMenuContentProps<Payload>) {
  return (
    <DropdownMenuContent<Payload>
      align={align}
      side={side}
      sideOffset={sideOffset}
      size={size}
      sx={[size === "sm" ? styles.popupSm : styles.popup, sx]}
      {...props}
    />
  );
}

export { ContextMenuContent, ContextMenuTrigger };
export {
  DropdownMenu as ContextMenu,
  DropdownMenuCheckboxItem as ContextMenuCheckboxItem,
  DropdownMenuGroup as ContextMenuGroup,
  DropdownMenuItem as ContextMenuItem,
  dropdownMenuSizes as contextMenuSizes,
  DropdownMenuLabel as ContextMenuLabel,
  DropdownMenuRadioGroup as ContextMenuRadioGroup,
  DropdownMenuRadioItem as ContextMenuRadioItem,
  DropdownMenuSeparator as ContextMenuSeparator,
  DropdownMenuSub as ContextMenuSub,
  DropdownMenuSubContent as ContextMenuSubContent,
  DropdownMenuSubTrigger as ContextMenuSubTrigger,
} from "@/components/primitives/dropdown-menu";
export type {
  DropdownMenuContentProps as ContextMenuContentProps,
  DropdownMenuSize as ContextMenuSize,
} from "@/components/primitives/dropdown-menu";
export { createMenuController as createContextMenuController } from "@ui-sdk/react/menu";
export type { MenuController as ContextMenuController } from "@ui-sdk/react/menu";
export type { ContextMenuTriggerProps };
