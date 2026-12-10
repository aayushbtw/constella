"use client";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as stylex from "@stylexjs/stylex";
import {
  NavigationMenuContent as NavigationMenuContentPrimitive,
  NavigationMenuIndicator as NavigationMenuIndicatorPrimitive,
  NavigationMenuItem as NavigationMenuItemPrimitive,
  NavigationMenuLinkIcon as NavigationMenuLinkIconPrimitive,
  NavigationMenuLink as NavigationMenuLinkPrimitive,
  NavigationMenuList as NavigationMenuListPrimitive,
  NavigationMenu as NavigationMenuPrimitive,
  NavigationMenuTrigger as NavigationMenuTriggerPrimitive,
  NavigationMenuViewport as NavigationMenuViewportPrimitive,
} from "@ui-sdk/react/navigation-menu";
import type {
  NavigationMenuProps as NavigationMenuPrimitiveProps,
  NavigationMenuValueChangeReason,
} from "@ui-sdk/react/navigation-menu";
import {
  createContext,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ComponentProps, ReactNode } from "react";
import { flushSync } from "react-dom";

import { buttonStyles } from "@/components/primitives/button";
import { popupMotion, useSkipMotion } from "@/lib/constella/motion";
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
  media,
  motion,
  navigationMenuVars,
  offsets,
  radii,
  sizes,
  space,
  strokes,
} from "@/lib/constella/tokens.stylex";

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

type WithChildren<T> = Omit<T, "children"> & { children?: ReactNode };

type NavigationMenuProps<Value extends string = string> = Styled<
  WithChildren<NavigationMenuPrimitiveProps<Value>>
>;

const vertical = ":is([data-orientation='vertical'])";
const rtl = ":is([dir='rtl'] *)";
const instant = ":is([data-skip-motion])";
const turned = ":is([data-slot='navigation-menu-trigger'][data-open] *)";

const turning =
  ":is([data-slot='navigation-menu-trigger'][data-open]:not([data-skip-motion]) *)";

const snapped =
  ":is([data-slot='navigation-menu-trigger'][data-skip-motion] *)";

const fromEnd =
  ":is([data-motion='from-end'][data-starting-style]):not([data-skip-motion])";

const fromStart =
  ":is([data-motion='from-start'][data-starting-style]):not([data-skip-motion])";

const styles = stylex.create({
  root: {
    display: "flex",
    position: "relative",
  },
  list: {
    alignItems: { default: "center", [vertical]: "stretch" },
    display: "flex",
    flexDirection: { default: "row", [vertical]: "column" },
    gap: space.xxxs,
    listStyle: "none",
    marginBlock: 0,
    marginInline: 0,
    paddingBlock: 0,
    paddingInline: 0,
  },
  chevron: {
    color: colors.textMuted,
    display: "flex",
    transform: { default: "none", [turned]: "rotate(180deg)" },
    transitionDuration: {
      default: durations.popoverExit,
      [turning]: { default: durations.popover, [media.reducedMotion]: "0s" },
      [media.reducedMotion]: "0s",
      [snapped]: "0s",
    },
    transitionProperty: "transform",
    transitionTimingFunction: easings.out,
  },
  viewport: {
    [navigationMenuVars.panelHeight]: "var(--available-height)",
    height: "var(--viewport-height)",
    maxWidth: "var(--available-width)",
    overflow: "hidden",
    paddingBlock: 0,
    paddingInline: 0,
    width: "var(--viewport-width)",
  },
  content: {
    insetInlineStart: 0,
    maxHeight: navigationMenuVars.panelHeight,
    opacity: { default: 1, [fromEnd]: 0, [fromStart]: 0 },
    overflowY: "auto",
    paddingBlock: space.xxs,
    paddingInline: space.xxs,
    position: "absolute",
    top: 0,
    transform: {
      default: "none",
      [fromEnd]: {
        default: `translateX(${motion.exitOffset})`,
        [rtl]: `translateX(calc(-1 * ${motion.exitOffset}))`,
        [media.reducedMotion]: "none",
      },
      [fromStart]: {
        default: `translateX(calc(-1 * ${motion.exitOffset}))`,
        [rtl]: `translateX(${motion.exitOffset})`,
        [media.reducedMotion]: "none",
      },
    },
    transitionDuration: { default: durations.popover, [instant]: "0s" },
    transitionProperty: {
      default: "opacity, transform",
      [media.reducedMotion]: "opacity",
    },
    transitionTimingFunction: easings.crossfade,
    width: "max-content",
  },
  nestedContent: {
    maxHeight: "var(--available-height)",
    overflowY: "auto",
    paddingBlock: space.xxs,
    paddingInline: space.xxs,
    width: "max-content",
  },
  link: {
    alignItems: { default: "stretch", ":is([data-has-icon])": "center" },
    backgroundColor: {
      default: "transparent",
      [media.hover]: { default: "transparent", ":hover": colors.fillSubtle },
      ":active": colors.fillSubtle,
    },
    borderStartStartRadius: radii.md,
    borderStartEndRadius: radii.md,
    borderEndStartRadius: radii.md,
    borderEndEndRadius: radii.md,
    color: colors.textPrimary,
    display: "flex",
    flexDirection: { default: "column", ":is([data-has-icon])": "row" },
    gap: { default: space.xxxs, ":is([data-has-icon])": space.row },
    minHeight: sizes.controlMd,
    justifyContent: { default: "center", ":is([data-has-icon])": "flex-start" },
    paddingBlock: space.xs,
    paddingInline: space.sm,
    textDecorationLine: "none",
    transitionDuration: durations.hover,
    transitionProperty: "background-color",
    transitionTimingFunction: "ease",
  },
  linkIcon: {
    color: colors.textMuted,
    display: "flex",
    flexShrink: 0,
  },
  // ui-sdk measures `--active-item-left` from the physical left, so the line anchors there too.
  indicator: {
    backgroundColor: colors.accentSolid,
    height: {
      default: strokes.indicator,
      [vertical]: "var(--active-item-height)",
    },
    left: 0,
    opacity: { default: 0, ":is([data-visible])": 1 },
    pointerEvents: "none",
    position: "absolute",
    top: {
      default: `calc(var(--active-item-top) + var(--active-item-height) - ${strokes.indicator})`,
      [vertical]: 0,
    },
    transform: {
      default: "translateX(var(--active-item-left))",
      [vertical]: {
        default: "translate(var(--active-item-left), var(--active-item-top))",
        [rtl]: `translate(calc(var(--active-item-left) + var(--active-item-width) - ${strokes.indicator}), var(--active-item-top))`,
      },
    },
    transitionDuration: {
      default: durations.hover,
      ":is([data-moving])": {
        default: `${durations.hover}, ${durations.move}, ${durations.move}, ${durations.move}`,
        [media.reducedMotion]: durations.hover,
      },
    },
    transitionProperty: {
      default: "opacity",
      ":is([data-moving])": {
        default: "opacity, transform, width, height",
        [media.reducedMotion]: "opacity",
      },
    },
    transitionTimingFunction: easings.inOut,
    width: {
      default: "var(--active-item-width)",
      [vertical]: strokes.indicator,
    },
  },
});

function skipsMotion(
  _value: string | null,
  {
    reason,
    source,
  }: { reason: NavigationMenuValueChangeReason; source: string }
) {
  return (
    source === "keyboard" || reason === "focus-out" || reason === "link-press"
  );
}

const moveFor = Number.parseFloat(durations.move);

const Motion = createContext({ moving: false, skip: false });

const InPanel = createContext(false);

const Nested = createContext(false);

function Viewport() {
  const { moving, skip } = use(Motion);

  return (
    <NavigationMenuViewportPrimitive
      data-moving={moving || undefined}
      data-skip-motion={skip || undefined}
      sideOffset={Number(offsets.popover)}
      {...stylex.props(
        [
          typeStyles.textSm,
          popupReset.base,
          popupReset.borderless,
          popupSurface.base,
          styles.viewport,
        ],
        popupMotion.popover,
        popupMotion.glide
      )}
    />
  );
}

/**
 * Renders the viewport, so every panel opens in one shared popup. A menu nested in a panel
 * renders none, so its panels open beside their triggers.
 */
function NavigationMenu<Value extends string = string>({
  children,
  onValueChange,
  sx,
  ...props
}: NavigationMenuProps<Value>) {
  const [skipped, handleValueChange] = useSkipMotion(
    onValueChange,
    skipsMotion
  );

  const [lastChange, setLastChange] = useState<Value | null>();

  // A later change from the app's `value` isn't the keyboard's, so it animates.
  const skip =
    skipped && (props.value === undefined || props.value === lastChange);

  const nested = use(InPanel);
  const [moving, setMoving] = useState(false);
  const open = useRef((props.value ?? props.defaultValue ?? null) !== null);
  const settle = useRef(0);
  const state = useMemo(() => ({ moving, skip }), [moving, skip]);

  useEffect(
    () => () => {
      clearTimeout(settle.current);
    },
    []
  );

  return (
    <InPanel value={false}>
      <Nested value={nested}>
        <Motion value={state}>
          <NavigationMenuPrimitive<Value>
            onValueChange={(next, details) => {
              handleValueChange(next, details);

              if (details.canceled) {
                return;
              }

              setLastChange(next);
              const switching = open.current && next !== null;
              open.current = next !== null;
              clearTimeout(settle.current);

              if (!switching) {
                setMoving(false);

                return;
              }

              // ui-sdk rewrites the viewport's inset right after this callback, so the transition has to be on first.
              flushSync(() => {
                setMoving(true);
              });
              settle.current = window.setTimeout(() => {
                setMoving(false);
              }, moveFor);
            }}
            {...withStyles(props, stylex.props(styles.root, sx))}
          >
            {children}
            {nested ? null : <Viewport />}
          </NavigationMenuPrimitive>
        </Motion>
      </Nested>
    </InPanel>
  );
}

function NavigationMenuList({
  sx,
  ...props
}: Styled<ComponentProps<typeof NavigationMenuListPrimitive>>) {
  return (
    <NavigationMenuListPrimitive
      {...withStyles(props, stylex.props(styles.list, sx))}
    />
  );
}

function NavigationMenuItem({
  sx,
  ...props
}: Styled<ComponentProps<typeof NavigationMenuItemPrimitive>>) {
  return (
    <NavigationMenuItemPrimitive {...withStyles(props, stylex.props(sx))} />
  );
}

function NavigationMenuTrigger({
  children,
  sx,
  ...props
}: Styled<
  WithChildren<ComponentProps<typeof NavigationMenuTriggerPrimitive>>
>) {
  return (
    <NavigationMenuTriggerPrimitive
      data-skip-motion={use(Motion).skip || undefined}
      {...withStyles(
        props,
        stylex.props(buttonStyles({ variant: "ghost" }), sx)
      )}
    >
      {children}
      <span
        aria-hidden
        data-icon="inline-end"
        {...stylex.props(styles.chevron)}
      >
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={sizes.icon}
          strokeWidth={Number(strokes.icon)}
        />
      </span>
    </NavigationMenuTriggerPrimitive>
  );
}

function NavigationMenuContent({
  sx,
  ...props
}: Styled<ComponentProps<typeof NavigationMenuContentPrimitive>>) {
  const nested = use(Nested);

  return (
    <InPanel value>
      <NavigationMenuContentPrimitive
        data-skip-motion={use(Motion).skip || undefined}
        sideOffset={nested ? Number(offsets.popover) : undefined}
        {...withStyles(
          props,
          nested
            ? stylex.props(
                [
                  typeStyles.textSm,
                  popupReset.base,
                  popupReset.borderless,
                  popupSurface.base,
                  styles.nestedContent,
                ],
                popupMotion.popover,
                sx
              )
            : stylex.props(styles.content, sx)
        )}
      />
    </InPanel>
  );
}

/** A row in a panel; at the top level, a ghost button like a trigger. */
function NavigationMenuLink({
  sx,
  ...props
}: Styled<ComponentProps<typeof NavigationMenuLinkPrimitive>>) {
  const inPanel = use(InPanel);

  return (
    <NavigationMenuLinkPrimitive
      {...withStyles(
        props,
        stylex.props(
          inPanel ? styles.link : buttonStyles({ variant: "ghost" }),
          sx
        )
      )}
    />
  );
}

function NavigationMenuLinkIcon({
  sx,
  ...props
}: Styled<ComponentProps<typeof NavigationMenuLinkIconPrimitive>>) {
  return (
    <NavigationMenuLinkIconPrimitive
      {...withStyles(props, stylex.props(styles.linkIcon, sx))}
    />
  );
}

/** An accent line under the open trigger, or the current link while closed. */
function NavigationMenuIndicator({
  sx,
  ...props
}: Styled<ComponentProps<typeof NavigationMenuIndicatorPrimitive>>) {
  return (
    <NavigationMenuIndicatorPrimitive
      data-moving={use(Motion).moving || undefined}
      {...withStyles(props, stylex.props(styles.indicator, sx))}
    />
  );
}

export { createNavigationMenuController } from "@ui-sdk/react/navigation-menu";

export type { NavigationMenuController } from "@ui-sdk/react/navigation-menu";

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuList,
  NavigationMenuTrigger,
};

export type { NavigationMenuProps };
