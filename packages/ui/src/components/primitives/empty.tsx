import * as stylex from "@stylexjs/stylex";
import { mergeProps, renderElement } from "@ui-sdk/react/primitive";
import type { PartProps } from "@ui-sdk/react/primitive";
import type { ComponentProps } from "react";

import type { Sx } from "@/lib/constella/styles";
import { typeStyles, withStyles } from "@/lib/constella/styles";
import {
  colors,
  fontWeights,
  radii,
  sizes,
  space,
} from "@/lib/constella/tokens.stylex";

const emptyMediaVariants = ["default", "icon"] as const;

type EmptyMediaVariant = (typeof emptyMediaVariants)[number];

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

const styles = stylex.create({
  empty: {
    alignItems: "center",
    borderStartStartRadius: radii.lg,
    borderStartEndRadius: radii.lg,
    borderEndStartRadius: radii.lg,
    borderEndEndRadius: radii.lg,
    color: colors.textPrimary,
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: space.md,
    justifyContent: "center",
    minWidth: 0,
    paddingBlockEnd: space.lg,
    paddingBlockStart: space.lg,
    paddingInlineEnd: space.lg,
    paddingInlineStart: space.lg,
    textAlign: "center",
    textWrap: "balance",
    width: "100%",
  },
  header: {
    alignItems: "center",
    display: "flex",
    flexDirection: "column",
    gap: space.xs,
    maxWidth: sizes.measure,
  },
  media: {
    alignItems: "center",
    display: "flex",
    flexShrink: 0,
    justifyContent: "center",
    marginBlockEnd: space.xs,
  },
  icon: {
    backgroundColor: colors.fill,
    borderStartStartRadius: radii.sm,
    borderStartEndRadius: radii.sm,
    borderEndStartRadius: radii.sm,
    borderEndEndRadius: radii.sm,
    color: colors.textPrimary,
    height: sizes.controlMd,
    width: sizes.controlMd,
  },
  title: {
    fontWeight: fontWeights.medium,
  },
  description: {
    color: colors.textSecondary,
    textWrap: "pretty",
  },
  content: {
    alignItems: "center",
    display: "flex",
    flexDirection: "column",
    gap: space.popup,
    maxWidth: sizes.measure,
    minWidth: 0,
    width: "100%",
  },
});

const mediaStyles = {
  default: null,
  icon: styles.icon,
} satisfies Record<EmptyMediaVariant, stylex.StyleXStyles | null>;

function Empty({ sx, ...props }: Styled<ComponentProps<"div">>) {
  return (
    <div
      data-slot="empty"
      {...withStyles(props, stylex.props(styles.empty, sx))}
    />
  );
}

function EmptyHeader({ sx, ...props }: Styled<ComponentProps<"div">>) {
  return (
    <div
      data-slot="empty-header"
      {...withStyles(props, stylex.props(styles.header, sx))}
    />
  );
}

function EmptyMedia({
  sx,
  variant = "default",
  ...props
}: Styled<ComponentProps<"div">> & { variant?: EmptyMediaVariant }) {
  return (
    <div
      data-slot="empty-media"
      data-variant={variant}
      {...withStyles(
        props,
        stylex.props(styles.media, mediaStyles[variant], sx)
      )}
    />
  );
}

function EmptyTitle({ render, sx, ...props }: Styled<PartProps<"div">>) {
  return renderElement(
    "div",
    mergeProps(
      { "data-slot": "empty-title" },
      withStyles(props, stylex.props([typeStyles.textSm, styles.title], sx))
    ),
    render
  );
}

function EmptyDescription({ sx, ...props }: Styled<ComponentProps<"div">>) {
  return (
    <div
      data-slot="empty-description"
      {...withStyles(
        props,
        stylex.props([typeStyles.textSm, styles.description], sx)
      )}
    />
  );
}

function EmptyContent({ sx, ...props }: Styled<ComponentProps<"div">>) {
  return (
    <div
      data-slot="empty-content"
      {...withStyles(
        props,
        stylex.props([typeStyles.textSm, styles.content], sx)
      )}
    />
  );
}

export {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  emptyMediaVariants,
  EmptyTitle,
};

export type { EmptyMediaVariant };
