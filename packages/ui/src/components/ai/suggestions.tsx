"use client";

import * as stylex from "@stylexjs/stylex";
import type { ButtonActionDetails } from "@ui-sdk/react/button";
import type { ComponentProps } from "react";

import { Button } from "@/components/primitives/button";
import type { ButtonProps } from "@/components/primitives/button";
import { ScrollArea } from "@/components/primitives/scroll-area";
import { relayWheel } from "@/lib/constella/relay-wheel";
import { scrollFade } from "@/lib/constella/scroll-fade";
import type { Sx } from "@/lib/constella/styles";
import { withStyles } from "@/lib/constella/styles";
import { space } from "@/lib/constella/tokens.stylex";

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

const styles = stylex.create({
  list: {
    display: "flex",
    gap: space.xs,
    // Room for the focus ring, which the viewport would clip.
    paddingBlockStart: space.xxs,
    paddingBlockEnd: space.xxs,
    paddingInlineStart: space.xxs,
    paddingInlineEnd: space.xxs,
    width: "max-content",
  },
});

/** A row that scrolls sideways with no scrollbar; its edges fade while there's more. */
function Suggestions({ sx, ...props }: Styled<ComponentProps<"div">>) {
  return (
    <ScrollArea viewportRef={relayWheel} viewportSx={scrollFade.x}>
      <div
        data-slot="suggestions"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a fieldset brings its own border and padding into a flex row
        role="group"
        {...withStyles(props, stylex.props(styles.list, sx))}
      />
    </ScrollArea>
  );
}

type SuggestionProps = Omit<ComponentProps<typeof Button>, "onClick"> & {
  onClick?: (
    suggestion: string,
    details: ButtonActionDetails
  ) => ReturnType<NonNullable<ButtonProps["onClick"]>>;
  suggestion: string;
};

/** Shows `suggestion` unless given children, and passes it to `onClick`. */
function Suggestion({
  children,
  onClick,
  size = "sm",
  suggestion,
  variant = "outline",
  ...props
}: SuggestionProps) {
  return (
    <Button
      onClick={(_event, details) => onClick?.(suggestion, details)}
      size={size}
      variant={variant}
      {...props}
    >
      {children ?? suggestion}
    </Button>
  );
}

export { Suggestion, Suggestions };

export type { SuggestionProps };
