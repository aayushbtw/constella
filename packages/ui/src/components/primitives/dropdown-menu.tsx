"use client";

import { ArrowRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as stylex from "@stylexjs/stylex";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import type {
  MenuController,
  MenuProps,
  MenuSubProps,
} from "@ui-sdk/react/menu";
import { createContext, use } from "react";
import type { ComponentProps, ReactNode } from "react";

import {
  createSkipMotion,
  popupMotion,
  skipsMotion,
} from "@/lib/constella/motion";
import type { Sx } from "@/lib/constella/styles";
import {
  popupReset,
  popupSurface,
  typeStyles,
  withStyles,
} from "@/lib/constella/styles";
import {
  colors,
  durations,
  easings,
  fontWeights,
  media,
  offsets,
  opacities,
  radii,
  sizes,
  space,
  strokes,
} from "@/lib/constella/tokens.stylex";

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

type WithChildren<T> = Omit<T, "children"> & { children?: ReactNode };

interface Inset {
  inset?: boolean;
}

const dropdownMenuSizes = ["sm", "default", "lg"] as const;

type DropdownMenuSize = (typeof dropdownMenuSizes)[number];

type DropdownMenuTriggerProps<Payload> = Styled<
  Omit<ComponentProps<typeof MenuTrigger>, "controller" | "payload">
> & {
  controller?: MenuController<Payload>;
  payload?: NoInfer<Payload>;
};

type DropdownMenuContentProps<Payload = unknown> = Styled<
  ComponentProps<typeof MenuContent<Payload>>
> & { size?: DropdownMenuSize };

const highlighted = ":is([data-highlighted], [data-open])";
const destructive = ":is([data-destructive])";
const off = ":is([data-disabled])";
const unchecked = ":is([data-unchecked])";
const inset = ":is([data-inset])";

// An inset row starts where the text of a row with an icon does.
const insetStart = (padding: string) =>
  `calc(${padding} + ${sizes.icon} + ${space.row})`;

const styles = stylex.create({
  popup: {
    maxHeight: "var(--available-height)",
    maxWidth: "var(--available-width)",
    // Wide enough for a label beside its value.
    minWidth: `max(var(--anchor-width), ${sizes.menuLg})`,
    overflowY: "auto",
    paddingBlockEnd: space.xxs,
    paddingBlockStart: space.xxs,
    paddingInlineEnd: space.xxs,
    paddingInlineStart: space.xxs,
  },
  popupSm: {
    minWidth: `max(var(--anchor-width), ${sizes.menu})`,
  },
  // Select's item, so a menu and a select read as one family.
  item: {
    alignItems: "center",
    backgroundColor: {
      default: "transparent",
      [highlighted]: colors.fillSubtle,
      [`${destructive}${highlighted}`]: colors.dangerSubtle,
    },
    borderStartStartRadius: radii.md,
    borderStartEndRadius: radii.md,
    borderEndStartRadius: radii.md,
    borderEndEndRadius: radii.md,
    color: { default: colors.textPrimary, [destructive]: colors.dangerText },
    cursor: { default: "pointer", [off]: "not-allowed" },
    display: "flex",
    gap: space.row,
    minHeight: sizes.controlMd,
    opacity: { default: 1, [off]: opacities.disabled },
    overflowWrap: "anywhere",
    paddingInlineEnd: space.sm,
    paddingInlineStart: { default: space.sm, [inset]: insetStart(space.sm) },
    position: "relative",
    textDecorationLine: "none",
    userSelect: "none",
  },
  itemSm: {
    minHeight: sizes.controlSm,
    paddingInlineEnd: space.row,
    paddingInlineStart: { default: space.row, [inset]: insetStart(space.row) },
  },
  itemLg: {
    minHeight: sizes.controlLg,
    paddingInlineEnd: space.md,
    paddingInlineStart: { default: space.md, [inset]: insetStart(space.md) },
  },
  // Room on the end for the tick, as in a select.
  checkable: {
    paddingInlineEnd: `calc(${sizes.icon} + ${space.sm})`,
  },
  checkableSm: {
    paddingInlineEnd: `calc(${sizes.icon} + ${space.row} * 2)`,
  },
  checkableLg: {
    paddingInlineEnd: `calc(${sizes.icon} + ${space.md})`,
  },
  indicator: {
    alignItems: "center",
    clipPath: {
      default: "inset(0)",
      [unchecked]: {
        default: "inset(0 100% 0 0)",
        [media.reducedMotion]: "inset(0)",
      },
    },
    display: "flex",
    insetInlineEnd: space.sm,
    justifyContent: "center",
    opacity: { default: 1, [unchecked]: 0 },
    pointerEvents: "none",
    position: "absolute",
    transitionDelay: { default: "0s", [unchecked]: `0s, ${durations.hover}` },
    transitionDuration: {
      default: `0s, ${durations.move}`,
      [unchecked]: `${durations.hover}, 0s`,
    },
    transitionProperty: {
      default: "opacity, clip-path",
      [media.reducedMotion]: "opacity",
    },
    transitionTimingFunction: easings.out,
  },
  indicatorSm: {
    insetInlineEnd: space.row,
  },
  indicatorLg: {
    insetInlineEnd: space.md,
  },
  chevron: {
    color: colors.textMuted,
    display: "flex",
    marginInlineStart: "auto",
  },
  label: {
    color: colors.textMuted,
    fontWeight: fontWeights.medium,
    paddingBlockEnd: space.xxs,
    paddingBlockStart: space.xxs,
    paddingInlineEnd: space.sm,
    paddingInlineStart: { default: space.sm, [inset]: insetStart(space.sm) },
  },
  labelSm: {
    paddingInlineEnd: space.row,
    paddingInlineStart: { default: space.row, [inset]: insetStart(space.row) },
  },
  labelLg: {
    paddingInlineEnd: space.md,
    paddingInlineStart: { default: space.md, [inset]: insetStart(space.md) },
  },
  // In line with the rows' text.
  separator: {
    backgroundColor: colors.borderSubtle,
    height: strokes.border,
    marginBlock: space.xxs,
    marginInlineEnd: space.sm,
    marginInlineStart: space.sm,
  },
  separatorSm: {
    marginInlineEnd: space.row,
    marginInlineStart: space.row,
  },
  separatorLg: {
    marginInlineEnd: space.md,
    marginInlineStart: space.md,
  },
});

function Glyph({ icon }: { icon: typeof Tick02Icon }) {
  return (
    <HugeiconsIcon
      aria-hidden
      icon={icon}
      size={sizes.icon}
      strokeWidth={Number(strokes.icon)}
    />
  );
}

const sizeStyles = {
  default: {
    checkable: null,
    indicator: null,
    item: null,
    label: null,
    popup: null,
    separator: null,
    text: typeStyles.textMd,
  },
  lg: {
    checkable: styles.checkableLg,
    indicator: styles.indicatorLg,
    item: styles.itemLg,
    label: styles.labelLg,
    popup: null,
    separator: styles.separatorLg,
    text: typeStyles.textBase,
  },
  sm: {
    checkable: styles.checkableSm,
    indicator: styles.indicatorSm,
    item: styles.itemSm,
    label: styles.labelSm,
    popup: styles.popupSm,
    separator: styles.separatorSm,
    text: typeStyles.textSm,
  },
} satisfies Record<
  DropdownMenuSize,
  Record<
    | "checkable"
    | "indicator"
    | "item"
    | "label"
    | "popup"
    | "separator"
    | "text",
    stylex.StyleXStyles | null
  >
>;

const [MenuSkipMotion, useMenuSkipMotion] = createSkipMotion();

// A menubar closes the open menu with `submenu-switch`, then opens the next one with the same event.
const switchEvents = new WeakSet<Event>();

// A top-level menu gets `trigger-hover` or `submenu-switch` only from a menubar, where a switch is instant.
function switchesMenu(
  open: boolean,
  details: { event?: Event; reason: string; source: string }
) {
  if (details.reason === "submenu-switch" && details.event) {
    switchEvents.add(details.event);
  }
  return (
    skipsMotion(open, details) ||
    details.reason === "trigger-hover" ||
    details.reason === "submenu-switch" ||
    (details.event !== undefined && switchEvents.has(details.event))
  );
}
const Size = createContext<DropdownMenuSize>("default");

function useSizeStyles() {
  return sizeStyles[use(Size)];
}

function DropdownMenu({
  onOpenChange,
  onOpenChangeComplete,
  ...props
}: MenuProps) {
  return (
    <MenuSkipMotion
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
      skips={switchesMenu}
    >
      {(handlers) => <Menu {...handlers} {...props} />}
    </MenuSkipMotion>
  );
}

function DropdownMenuTrigger<Payload = unknown>({
  sx,
  ...props
}: DropdownMenuTriggerProps<Payload>) {
  return <MenuTrigger {...withStyles(props, stylex.props(sx))} />;
}

function Popup<Payload>({
  nested = false,
  size: ownSize,
  sx,
  ...props
}: DropdownMenuContentProps<Payload> & { nested?: boolean }) {
  const skip = useMenuSkipMotion();
  // A submenu takes its parent's size unless it sets its own.
  const size = ownSize ?? use(Size);
  const Part = nested ? MenuSubContent : MenuContent;
  return (
    <Size value={size}>
      <Part<Payload>
        data-size={size}
        data-skip-motion={skip || undefined}
        {...withStyles(
          props,
          stylex.props(
            [
              popupReset.base,
              popupReset.borderless,
              popupSurface.base,
              styles.popup,
            ],
            sizeStyles[size].popup,
            popupMotion.popover,
            nested && popupMotion.submenu,
            sx
          )
        )}
      />
    </Size>
  );
}

function DropdownMenuContent<Payload = unknown>({
  align = "start",
  sideOffset = Number(offsets.popover),
  ...props
}: DropdownMenuContentProps<Payload>) {
  return (
    <Popup<Payload>
      align={align}
      sideOffset={sideOffset}
      {...props}
    />
  );
}

function DropdownMenuGroup({
  sx,
  ...props
}: Styled<ComponentProps<typeof MenuGroup>>) {
  return <MenuGroup {...withStyles(props, stylex.props(sx))} />;
}

function DropdownMenuLabel({
  inset: isInset = false,
  sx,
  ...props
}: Styled<ComponentProps<typeof MenuGroupLabel>> & Inset) {
  return (
    <MenuGroupLabel
      data-inset={isInset || undefined}
      {...withStyles(
        props,
        stylex.props(
          [typeStyles.captionLg, styles.label],
          useSizeStyles().label,
          sx
        )
      )}
    />
  );
}

function DropdownMenuItem({
  inset: isInset = false,
  sx,
  ...props
}: Styled<ComponentProps<typeof MenuItem>> & Inset) {
  const size = useSizeStyles();
  return (
    <MenuItem
      data-inset={isInset || undefined}
      {...withStyles(
        props,
        stylex.props([size.text, styles.item], size.item, sx)
      )}
    />
  );
}

function DropdownMenuSub({
  onOpenChange,
  onOpenChangeComplete,
  ...props
}: MenuSubProps) {
  return (
    <MenuSkipMotion
      inherit
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      {(handlers) => <MenuSub {...handlers} {...props} />}
    </MenuSkipMotion>
  );
}

function DropdownMenuSubTrigger({
  children,
  inset: isInset = false,
  sx,
  ...props
}: Styled<WithChildren<ComponentProps<typeof MenuSubTrigger>>> & Inset) {
  const size = useSizeStyles();
  return (
    <MenuSubTrigger
      data-inset={isInset || undefined}
      {...withStyles(
        props,
        stylex.props([size.text, styles.item], size.item, sx)
      )}
    >
      {children}
      <MenuItemIcon mirror {...stylex.props(styles.chevron)}>
        <Glyph icon={ArrowRight01Icon} />
      </MenuItemIcon>
    </MenuSubTrigger>
  );
}

function DropdownMenuSubContent({
  sideOffset = 0,
  ...props
}: DropdownMenuContentProps) {
  return <Popup nested sideOffset={sideOffset} {...props} />;
}

function Indicator() {
  const size = useSizeStyles();
  return (
    <MenuItemIndicator
      keepMounted
      {...stylex.props(styles.indicator, size.indicator)}
    >
      <Glyph icon={Tick02Icon} />
    </MenuItemIndicator>
  );
}

function DropdownMenuCheckboxItem({
  children,
  inset: isInset = false,
  sx,
  ...props
}: Styled<WithChildren<ComponentProps<typeof MenuCheckboxItem>>> & Inset) {
  const size = useSizeStyles();
  return (
    <MenuCheckboxItem
      data-inset={isInset || undefined}
      {...withStyles(
        props,
        stylex.props(
          [size.text, styles.item],
          size.item,
          styles.checkable,
          size.checkable,
          sx
        )
      )}
    >
      {children}
      <Indicator />
    </MenuCheckboxItem>
  );
}

function DropdownMenuRadioGroup<T extends string = string>({
  sx,
  ...props
}: Styled<ComponentProps<typeof MenuRadioGroup<T>>>) {
  return <MenuRadioGroup<T> {...withStyles(props, stylex.props(sx))} />;
}

function DropdownMenuRadioItem({
  children,
  inset: isInset = false,
  sx,
  ...props
}: Styled<WithChildren<ComponentProps<typeof MenuRadioItem>>> & Inset) {
  const size = useSizeStyles();
  return (
    <MenuRadioItem
      data-inset={isInset || undefined}
      {...withStyles(
        props,
        stylex.props(
          [size.text, styles.item],
          size.item,
          styles.checkable,
          size.checkable,
          sx
        )
      )}
    >
      {children}
      <Indicator />
    </MenuRadioItem>
  );
}

function DropdownMenuSeparator({
  sx,
  ...props
}: Styled<ComponentProps<typeof MenuSeparator>>) {
  return (
    <MenuSeparator
      {...withStyles(
        props,
        stylex.props(styles.separator, useSizeStyles().separator, sx)
      )}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  dropdownMenuSizes,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
};
export { createMenuController as createDropdownMenuController } from "@ui-sdk/react/menu";
export type { MenuController as DropdownMenuController } from "@ui-sdk/react/menu";
export type {
  DropdownMenuContentProps,
  DropdownMenuSize,
  DropdownMenuTriggerProps,
};
