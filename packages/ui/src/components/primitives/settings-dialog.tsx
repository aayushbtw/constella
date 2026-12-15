"use client";

import * as stylex from "@stylexjs/stylex";
import type { ComponentProps, ReactNode } from "react";

import {
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/primitives/dialog";
import type { DialogPopupProps } from "@/components/primitives/dialog";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarProvider,
} from "@/components/primitives/sidebar";
import type { Sx } from "@/lib/constella/styles";
import { typeStyles, withStyles } from "@/lib/constella/styles";
import { media, sizes, space } from "@/lib/constella/tokens.stylex";

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

const styles = stylex.create({
  // Narrow, the nav stacks above the page.
  popup: {
    flexDirection: { default: "column", [media.sm]: "row" },
    gap: 0,
    height: sizes.settingsDialogHeight,
    overflowX: "hidden",
    overflowY: "hidden",
    paddingBlockEnd: 0,
    paddingBlockStart: 0,
    paddingInlineEnd: 0,
    paddingInlineStart: 0,
    width: `min(100%, ${sizes.settingsDialog})`,
  },
  // The provider fills the window beside an app; here it only holds the nav.
  provider: {
    flexShrink: 0,
    minHeight: 0,
    width: "auto",
  },
  // Stacked, the nav runs under the close button, so its rows end before it.
  nav: {
    height: { default: "auto", [media.sm]: "100%" },
    paddingInlineEnd: {
      default: `calc(${sizes.controlSm} + ${space.xs})`,
      [media.sm]: 0,
    },
    width: { default: "100%", [media.sm]: sizes.sidebar },
  },
  // Inside the scroller, so the first row's focus ring isn't clipped.
  navContent: {
    paddingBlockStart: space.md,
  },
  // Stacked, the header scrolls too, since pinning it can leave the rows no height.
  page: {
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
    minHeight: 0,
    minWidth: 0,
    overflowY: { default: "auto", [media.sm]: "visible" },
    scrollPaddingBlock: space.xxs,
  },
  // Beside the nav, only the body scrolls, so no row passes under the close button.
  // Its top and scroll padding keep a focused row's ring unclipped, at rest and scrolled to.
  body: {
    flexGrow: 1,
    overflowY: { default: "visible", [media.sm]: "auto" },
    paddingBlockEnd: space.lg,
    paddingBlockStart: space.xxs,
    paddingInlineEnd: space.lg,
    paddingInlineStart: space.lg,
    scrollPaddingBlock: space.xxs,
  },
  // Not merged into the scroller, where a tall Card would shrink to fit and clip its rows.
  bodyContent: {
    display: "flex",
    flexDirection: "column",
    gap: space.md,
    minHeight: "100%",
  },
  // Beside the nav, the close button drops to the page's padding, onto its title line.
  close: {
    insetBlockStart: { default: space.xs, [media.sm]: space.lg },
    insetInlineEnd: { default: space.xs, [media.sm]: space.lg },
  },
  // Ends its controls clear of the close button on the same line.
  header: {
    paddingBlockEnd: `calc(${space.md} - ${space.xxs})`,
    paddingBlockStart: space.lg,
    paddingInlineEnd: {
      default: `calc(${sizes.controlSm} + ${space.xs} * 2)`,
      [media.sm]: `calc(${sizes.controlSm} + ${space.lg} * 2)`,
    },
    paddingInlineStart: space.lg,
  },
  titleLine: {
    alignItems: "center",
    display: "flex",
    gap: space.sm,
    minHeight: sizes.controlSm,
  },
  title: {
    flexGrow: 1,
    minWidth: 0,
  },
  description: {
    textWrap: "balance",
  },
});

const SettingsDialog = Dialog;

const SettingsDialogTrigger = DialogTrigger;

/** The popup, laid out as a nav beside a page, with a close button in its corner. */
function SettingsDialogContent({
  children,
  sx,
  ...props
}: Omit<DialogPopupProps, "children" | "size"> & {
  children?: ReactNode;
}) {
  return (
    <DialogContent {...props} sx={[styles.popup, sx]}>
      {children}
      <DialogCloseButton sx={styles.close} />
    </DialogContent>
  );
}

/** Holds a `SidebarMenuItem` per page, under an optional group `title`. */
function SettingsDialogNav({
  children,
  label,
  sx,
  title,
  ...props
}: Styled<Omit<ComponentProps<"div">, "ref" | "title">> & {
  label: string;
  title?: ReactNode;
}) {
  return (
    <SidebarProvider sx={styles.provider}>
      <Sidebar collapsible="none" {...props} sx={[styles.nav, sx]}>
        <SidebarContent sx={styles.navContent}>
          <SidebarGroup>
            {title === undefined ? null : (
              <SidebarGroupLabel>{title}</SidebarGroupLabel>
            )}
            <nav aria-label={label}>
              <SidebarMenu>{children}</SidebarMenu>
            </nav>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );
}

function SettingsDialogPage({
  action,
  children,
  description,
  leading,
  sx,
  title,
  ...props
}: Styled<Omit<ComponentProps<"div">, "title">> & {
  action?: ReactNode;
  description?: ReactNode;
  leading?: ReactNode;
  title: ReactNode;
}) {
  return (
    <div
      data-slot="settings-dialog-page"
      {...withStyles(props, stylex.props(styles.page, sx))}
    >
      <DialogHeader sx={styles.header}>
        <div {...stylex.props(styles.titleLine)}>
          {leading}
          <DialogTitle sx={[typeStyles.textLg, styles.title]}>
            {title}
          </DialogTitle>
          {action}
        </div>
        {description === undefined ? null : (
          <DialogDescription sx={styles.description}>
            {description}
          </DialogDescription>
        )}
      </DialogHeader>
      <div {...stylex.props(styles.body)}>
        <div {...stylex.props(styles.bodyContent)}>{children}</div>
      </div>
    </div>
  );
}

export {
  SettingsDialog,
  SettingsDialogContent,
  SettingsDialogNav,
  SettingsDialogPage,
  SettingsDialogTrigger,
};
