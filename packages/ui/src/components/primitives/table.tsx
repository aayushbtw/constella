"use client";

import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

import { ScrollArea } from "@/components/primitives/scroll-area";
import { scrollFade } from "@/lib/constella/scroll-fade";
import type { Styled } from "@/lib/constella/styles";
import { typeStyles, withStyles } from "@/lib/constella/styles";
import { tableVars } from "@/lib/constella/table.stylex";
import {
  colors,
  durations,
  fontWeights,
  media,
  sizes,
  space,
  strokes,
} from "@/lib/constella/tokens.stylex";

const tableSizes = ["sm", "default"] as const;

type TableSize = (typeof tableSizes)[number];

type TableProps = Styled<ComponentProps<"table">> & {
  interactive?: boolean;
  size?: TableSize;
};

const marked = ":is([data-state='selected'], [aria-current='true'])";
const open = "[aria-current='true']";
const checked = "[data-state='selected']";
const idle = ":not([data-state='selected'], [aria-current='true'])";

// As in the sidebar: an inset shadow, not a second fill, so hover stacks on a marked row's fill and still fades.
const lit = `inset 0 0 0 100vmax ${colors.fillSubtle}`;
const unlit = "inset 0 0 0 100vmax transparent";
const lastRow = ":is(tbody > :last-child > *, tfoot > :last-child > *)";

// A cell holding a checkbox hugs it, so the column stays as narrow as the box.
const checkbox = ":has([data-slot='checkbox'])";

// Child combinators, not descendant: a table nested in a cell keeps its own size and mode.
const small = ":is([data-size='sm'] > * > * > *)";

// Reference tables a reader only reads: rows keep their marked fills but don't answer the pointer.
const live = ":not([data-interactive='false'] > * > *)";

const styles = stylex.create({
  container: {
    width: "100%",
  },
  // Separate, so the cells draw the dividers: collapsed, Chrome hides them under a selected row's fill in a cell that clips.
  table: {
    borderCollapse: "separate",
    borderSpacing: 0,
    captionSide: "bottom",
    color: colors.textPrimary,
    fontVariantNumeric: "tabular-nums",
    width: "100%",
  },
  footer: {
    backgroundColor: colors.fillSubtle,
    fontWeight: fontWeights.medium,
  },
  // Rows are divided by the faint edge; the last row of a body or footer needs none.
  divider: {
    borderBlockEndColor: colors.borderSubtle,
    borderBlockEndStyle: "solid",
    borderBlockEndWidth: { default: strokes.border, [lastRow]: 0 },
  },
  row: {
    backgroundColor: {
      default: "transparent",
      [media.hover]: {
        default: "transparent",
        [`:hover${idle}${live}`]: colors.fillSubtle,
        [checked]: colors.fill,
        [open]: colors.fillStrong,
      },
      [`:has([aria-expanded='true'])${idle}${live}`]: colors.fillSubtle,
      [`:active${idle}${live}`]: colors.fillSubtle,
      [checked]: colors.fill,
      // One row at a time, so it can stand a step above the checked ones.
      [open]: colors.fillStrong,
    },
    boxShadow: {
      default: null,
      [`${marked}${live}`]: {
        default: unlit,
        [media.hover]: { default: unlit, ":hover": lit },
        ":has([aria-expanded='true'])": lit,
      },
    },
    // A row selected from the keyboard fills at once.
    transitionDuration: { default: durations.hover, ":focus-visible": "0s" },
    transitionProperty: "background-color, box-shadow",
    transitionTimingFunction: "ease",
  },
  head: {
    color: colors.textSecondary,
    fontWeight: fontWeights.regular,
    // Dense rows for data a reader scans, like logs and usage.
    height: {
      default: `calc(${sizes.controlLg} + ${space.xxs})`,
      [small]: sizes.controlMd,
    },
    paddingBlock: 0,
    paddingInlineEnd: {
      default: space.sm,
      [checkbox]: 0,
      ":last-child": tableVars.inset,
    },
    paddingInlineStart: { default: space.sm, ":first-child": tableVars.inset },
    textAlign: "start",
    verticalAlign: "middle",
    whiteSpace: "nowrap",
  },
  cell: {
    // The footer's top edge; a row group can't draw a border in the separate model.
    borderBlockStartColor: colors.borderSubtle,
    borderBlockStartStyle: "solid",
    borderBlockStartWidth: {
      default: 0,
      ":is(tfoot > :first-child > *)": strokes.border,
    },
    paddingBlock: { default: space.xs, [small]: space.xxs },
    paddingInlineEnd: {
      default: space.sm,
      [checkbox]: 0,
      ":last-child": tableVars.inset,
    },
    paddingInlineStart: { default: space.sm, ":first-child": tableVars.inset },
    verticalAlign: "middle",
    whiteSpace: "nowrap",
  },
  caption: {
    color: colors.textMuted,
    marginBlockStart: space.md,
  },
});

function Table({
  interactive = true,
  size = "default",
  sx,
  ...props
}: TableProps) {
  return (
    <ScrollArea
      scrollbar="horizontal"
      sx={styles.container}
      viewportSx={scrollFade.x}
    >
      <table
        data-interactive={interactive}
        data-size={size}
        data-slot="table"
        {...withStyles(
          props,
          stylex.props([typeStyles.textMd, styles.table], sx)
        )}
      />
    </ScrollArea>
  );
}

function TableHeader({ sx, ...props }: Styled<ComponentProps<"thead">>) {
  return (
    <thead data-slot="table-header" {...withStyles(props, stylex.props(sx))} />
  );
}

function TableBody({ sx, ...props }: Styled<ComponentProps<"tbody">>) {
  return (
    <tbody data-slot="table-body" {...withStyles(props, stylex.props(sx))} />
  );
}

function TableFooter({ sx, ...props }: Styled<ComponentProps<"tfoot">>) {
  return (
    <tfoot
      data-slot="table-footer"
      {...withStyles(props, stylex.props(styles.footer, sx))}
    />
  );
}

function TableRow({ sx, ...props }: Styled<ComponentProps<"tr">>) {
  return (
    <tr
      data-slot="table-row"
      {...withStyles(props, stylex.props(styles.row, sx))}
    />
  );
}

function TableHead({ sx, ...props }: Styled<ComponentProps<"th">>) {
  return (
    <th
      data-slot="table-head"
      {...withStyles(props, stylex.props(styles.divider, styles.head, sx))}
    />
  );
}

function TableCell({ sx, ...props }: Styled<ComponentProps<"td">>) {
  return (
    <td
      data-slot="table-cell"
      {...withStyles(props, stylex.props(styles.divider, styles.cell, sx))}
    />
  );
}

function TableCaption({ sx, ...props }: Styled<ComponentProps<"caption">>) {
  return (
    <caption
      data-slot="table-caption"
      {...withStyles(
        props,
        stylex.props([typeStyles.textSm, styles.caption], sx)
      )}
    />
  );
}

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  tableSizes,
};

export type { TableProps, TableSize };
