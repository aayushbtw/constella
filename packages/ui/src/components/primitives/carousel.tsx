"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  PauseIcon,
  PlayIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as stylex from "@stylexjs/stylex";
import {
  Carousel as CarouselPrimitive,
  CarouselContent as CarouselContentPrimitive,
  CarouselItem as CarouselItemPrimitive,
  CarouselNext as CarouselNextPrimitive,
  CarouselPlayToggle as CarouselPlayTogglePrimitive,
  CarouselPrevious as CarouselPreviousPrimitive,
  CarouselViewport,
} from "@ui-sdk/react/carousel";
import type { ComponentProps } from "react";

import { buttonStyles } from "@/components/primitives/button";
import type { ButtonSize, ButtonVariant } from "@/components/primitives/button";
import type { Sx } from "@/lib/constella/styles";
import {
  controlIconSize,
  visuallyHidden,
  withStyles,
} from "@/lib/constella/styles";
import { radii, sizes, space, strokes } from "@/lib/constella/tokens.stylex";

type Styled<T> = Omit<T, "className" | "style"> & {
  sx?: Sx;
};

type CarouselProps = Styled<ComponentProps<typeof CarouselPrimitive>> & {
  "aria-label": string;
};
type CarouselContentProps = Styled<
  ComponentProps<typeof CarouselContentPrimitive>
>;
type CarouselItemProps = Styled<ComponentProps<typeof CarouselItemPrimitive>>;
type CarouselStepProps = Styled<
  ComponentProps<typeof CarouselPreviousPrimitive>
> & {
  size?: ButtonSize;
  variant?: ButtonVariant;
};
type CarouselPlayToggleProps = Styled<
  ComponentProps<typeof CarouselPlayTogglePrimitive>
> & {
  size?: ButtonSize;
  variant?: ButtonVariant;
};

const vertical = ":is([data-orientation='vertical'])";
const inVertical = ":is([data-slot='carousel'][data-orientation='vertical'] *)";
const outside = `calc(-1 * (${sizes.controlSm} + ${space.md}))`;
const gutter = `calc(-1 * ${space.md})`;

const styles = stylex.create({
  root: {
    position: "relative",
  },
  viewport: {
    borderStartStartRadius: radii.lg,
    borderStartEndRadius: radii.lg,
    borderEndStartRadius: radii.lg,
    borderEndEndRadius: radii.lg,
    scrollbarWidth: "none",
  },
  // The gap sits at each slide's end: native snapping can't reach the negative offset a start gap needs.
  content: {
    marginBlockEnd: { default: null, [vertical]: gutter },
    marginInlineEnd: { default: gutter, [vertical]: null },
  },
  item: {
    flexBasis: "100%",
    flexGrow: 0,
    flexShrink: 0,
    minWidth: 0,
    paddingBlockEnd: { default: null, [vertical]: space.md },
    paddingInlineEnd: { default: space.md, [vertical]: null },
  },
  step: {
    marginBlockEnd: { default: "auto", [inVertical]: null },
    marginBlockStart: { default: "auto", [inVertical]: null },
    marginInlineEnd: { default: null, [inVertical]: "auto" },
    marginInlineStart: { default: null, [inVertical]: "auto" },
    position: "absolute",
  },
  previous: {
    insetBlockEnd: { default: 0, [inVertical]: null },
    insetBlockStart: { default: 0, [inVertical]: outside },
    insetInlineEnd: { default: null, [inVertical]: 0 },
    insetInlineStart: { default: outside, [inVertical]: 0 },
  },
  next: {
    insetBlockEnd: { default: 0, [inVertical]: outside },
    insetBlockStart: { default: 0, [inVertical]: null },
    insetInlineEnd: { default: outside, [inVertical]: 0 },
    insetInlineStart: { default: null, [inVertical]: 0 },
  },
  // Beats base.css's RTL flip, so a vertical carousel's arrows point up and down either way.
  icon: {
    rotate: { default: null, [inVertical]: "90deg" },
    transform: { default: null, [inVertical]: "none" },
  },
});

const isIconSize = (size: ButtonSize) => size.startsWith("icon");

function Carousel({ sx, ...props }: CarouselProps) {
  return (
    <CarouselPrimitive {...withStyles(props, stylex.props(styles.root, sx))} />
  );
}

function CarouselContent({ sx, ...props }: CarouselContentProps) {
  return (
    <CarouselViewport {...stylex.props(styles.viewport)}>
      <CarouselContentPrimitive
        {...withStyles(props, stylex.props(styles.content, sx))}
      />
    </CarouselViewport>
  );
}

function CarouselItem({ sx, ...props }: CarouselItemProps) {
  return (
    <CarouselItemPrimitive
      {...withStyles(props, stylex.props(styles.item, sx))}
    />
  );
}

function StepIcon({
  icon,
  size,
}: {
  icon: typeof ArrowLeft01Icon;
  size: ButtonSize;
}) {
  return (
    <HugeiconsIcon
      aria-hidden
      data-rtl-flip
      icon={icon}
      size={controlIconSize[size]}
      strokeWidth={Number(strokes.icon)}
      {...stylex.props(styles.icon)}
    />
  );
}

function ControlText({
  children,
  size,
}: {
  children: string;
  size: ButtonSize;
}) {
  return (
    <span {...stylex.props(isIconSize(size) && visuallyHidden.base)}>
      {children}
    </span>
  );
}

function CarouselPrevious({
  children,
  size = "icon-sm",
  sx,
  variant = "outline",
  ...props
}: CarouselStepProps) {
  return (
    <CarouselPreviousPrimitive
      data-size={size}
      data-variant={variant}
      {...withStyles(
        props,
        stylex.props(
          buttonStyles({ size, variant }),
          styles.step,
          styles.previous,
          sx
        )
      )}
    >
      {children ?? (
        <>
          <StepIcon icon={ArrowLeft01Icon} size={size} />
          <ControlText size={size}>Previous slide</ControlText>
        </>
      )}
    </CarouselPreviousPrimitive>
  );
}

function CarouselNext({
  children,
  size = "icon-sm",
  sx,
  variant = "outline",
  ...props
}: CarouselStepProps) {
  return (
    <CarouselNextPrimitive
      data-size={size}
      data-variant={variant}
      {...withStyles(
        props,
        stylex.props(
          buttonStyles({ size, variant }),
          styles.step,
          styles.next,
          sx
        )
      )}
    >
      {children ?? (
        <>
          <ControlText size={size}>Next slide</ControlText>
          <StepIcon icon={ArrowRight01Icon} size={size} />
        </>
      )}
    </CarouselNextPrimitive>
  );
}

function CarouselPlayToggle({
  children,
  size = "icon-sm",
  sx,
  variant = "outline",
  ...props
}: CarouselPlayToggleProps) {
  return (
    <CarouselPlayTogglePrimitive
      data-size={size}
      data-variant={variant}
      {...withStyles(props, stylex.props(buttonStyles({ size, variant }), sx))}
    >
      {children ??
        (({ playing }) => (
          <>
            <HugeiconsIcon
              aria-hidden
              icon={playing ? PauseIcon : PlayIcon}
              size={controlIconSize[size]}
              strokeWidth={Number(strokes.icon)}
            />
            <ControlText size={size}>
              {playing ? "Pause slides" : "Play slides"}
            </ControlText>
          </>
        ))}
    </CarouselPlayTogglePrimitive>
  );
}

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
};
export { createCarouselController } from "@ui-sdk/react/carousel";
export type {
  CarouselContentProps,
  CarouselItemProps,
  CarouselPlayToggleProps,
  CarouselProps,
  CarouselStepProps,
};
