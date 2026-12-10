import {
  Add01Icon,
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  MinusSignIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { HugeiconsIconProps } from "@hugeicons/react";
import { Fragment, useEffect, useState } from "react";

import {
  Button,
  buttonVariants,
  CloseButton,
} from "@/components/primitives/button";
import type { ButtonSize, ButtonVariant } from "@/components/primitives/button";
import { Spinner } from "@/components/primitives/spinner";
import { sizes, strokes } from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

async function save() {
  const { promise, resolve } = Promise.withResolvers<undefined>();
  setTimeout(resolve, 1500);
  await promise;
}

const labels = {
  ghost: "Ghost",
  link: "Link",
  outline: "Outline",
  primary: "Primary",
  secondary: "Secondary",
} satisfies Record<ButtonVariant, string>;

// Each text size beside the icon size of the same height, and the glyph size that square takes.
const scale = [
  { glyph: sizes.iconXs, icon: "icon-xs", label: "Extra small", size: "xs" },
  { glyph: sizes.icon, icon: "icon-sm", label: "Small", size: "sm" },
  { glyph: sizes.icon, icon: "icon", label: "Default", size: "default" },
  { glyph: sizes.icon, icon: "icon-lg", label: "Large", size: "lg" },
] as const satisfies readonly {
  glyph: string;
  icon: ButtonSize;
  label: string;
  size: ButtonSize;
}[];

function Glyph({
  size = sizes.icon,
  ...props
}: Omit<HugeiconsIconProps, "strokeWidth">) {
  return (
    <HugeiconsIcon
      aria-hidden
      size={size}
      strokeWidth={Number(strokes.icon)}
      {...props}
    />
  );
}

function ButtonDemo() {
  return (
    <DemoRow>
      <Button>Button</Button>
    </DemoRow>
  );
}

function ButtonVariantsDemo() {
  return (
    <DemoRow>
      {buttonVariants.map((variant) => (
        <Button key={variant} variant={variant}>
          {labels[variant]}
        </Button>
      ))}
    </DemoRow>
  );
}

function ButtonColorDemo() {
  return (
    <DemoRow>
      {buttonVariants.map((variant) => (
        <Button key={variant} color="danger" variant={variant}>
          {labels[variant]}
        </Button>
      ))}
    </DemoRow>
  );
}

function ButtonSizesDemo() {
  return (
    <DemoRow>
      {scale.map(({ glyph, icon, label, size }) => (
        <Fragment key={size}>
          <Button size={size} variant="outline">
            {label}
          </Button>
          <Button aria-label="Open" size={icon} variant="outline">
            <Glyph icon={ArrowUpRight01Icon} size={glyph} />
          </Button>
        </Fragment>
      ))}
    </DemoRow>
  );
}

function ButtonIconDemo() {
  return (
    <DemoRow>
      <Button variant="outline">
        <Glyph data-icon="inline-start" icon={Add01Icon} />
        New project
      </Button>
      <Button variant="outline">
        Continue
        <Glyph data-icon="inline-end" icon={ArrowRight02Icon} data-rtl-flip />
      </Button>
    </DemoRow>
  );
}

function ButtonIconOnlyDemo() {
  return (
    <DemoRow>
      {scale.map(({ glyph, icon }) => (
        <Button aria-label="Search" key={icon} size={icon} variant="outline">
          <Glyph icon={Search01Icon} size={glyph} />
        </Button>
      ))}
    </DemoRow>
  );
}

function ButtonCornersDemo() {
  return (
    <DemoRow>
      <Button corners="rounded" variant="outline">
        Get started
      </Button>
      <Button aria-label="Add" corners="rounded" size="icon" variant="outline">
        <Glyph icon={Add01Icon} />
      </Button>
    </DemoRow>
  );
}

function ButtonDisabledDemo() {
  return (
    <DemoRow>
      <Button disabled variant="outline">
        Disabled
      </Button>
    </DemoRow>
  );
}

function ButtonBusyDemo() {
  return (
    <DemoRow>
      <Button onClick={save} pendingAnnouncement="Saving" variant="outline">
        {(state) => (
          <>
            {state.pending && <Spinner aria-hidden data-icon="inline-start" />}
            Save
          </>
        )}
      </Button>
      <GenerateButton />
    </DemoRow>
  );
}

function GenerateButton() {
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const done = generating
      ? setTimeout(() => {
          setGenerating(false);
        }, 4000)
      : undefined;

    return () => {
      clearTimeout(done);
    };
  }, [generating]);

  return (
    <Button
      aria-busy={generating}
      onClick={() => {
        setGenerating(!generating);
      }}
      variant="outline"
    >
      {generating && <Spinner data-icon="inline-start" />}
      {generating ? "Stop generating" : "Generate"}
    </Button>
  );
}

function ButtonCloseDemo() {
  return (
    <DemoRow>
      <CloseButton />
      <CloseButton aria-label="Minimize">
        <Glyph icon={MinusSignIcon} />
      </CloseButton>
    </DemoRow>
  );
}

function ButtonLinkDemo() {
  return (
    <DemoRow>
      <Button
        // oxlint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/control-has-associated-label -- the button renders its children into the link
        render={<a href="/docs/components/toast" />}
        variant="outline"
      >
        Read the toast docs
      </Button>
    </DemoRow>
  );
}

export {
  ButtonBusyDemo,
  ButtonCloseDemo,
  ButtonDisabledDemo,
  ButtonDemo,
  ButtonIconDemo,
  ButtonIconOnlyDemo,
  ButtonLinkDemo,
  ButtonCornersDemo,
  ButtonSizesDemo,
  ButtonColorDemo,
  ButtonVariantsDemo,
};
