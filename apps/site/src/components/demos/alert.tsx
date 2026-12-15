import {
  Alert02Icon,
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { HugeiconsIconProps } from "@hugeicons/react";
import * as stylex from "@stylexjs/stylex";

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/primitives/alert";
import type { AlertColor } from "@/components/primitives/alert";
import { Button } from "@/components/primitives/button";
import { sizes, space, strokes } from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

const styles = stylex.create({
  stage: { width: "100%" },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: space.md,
    maxWidth: "100%",
    width: 448,
  },
});

function Glyph(props: Omit<HugeiconsIconProps, "size" | "strokeWidth">) {
  return (
    <HugeiconsIcon
      aria-hidden
      size={sizes.icon}
      strokeWidth={Number(strokes.icon)}
      {...props}
    />
  );
}

function AlertDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.column)}>
        <Alert>
          <Glyph icon={CheckmarkCircle02Icon} />
          <AlertTitle>Payment successful</AlertTitle>
          <AlertDescription>
            Your payment of $29.99 has been processed. A receipt has been sent
            to your email address.
          </AlertDescription>
        </Alert>
        <Alert>
          <Glyph icon={InformationCircleIcon} />
          <AlertTitle>New feature available</AlertTitle>
          <AlertDescription>
            We&apos;ve added dark mode support. You can enable it in your
            account settings.
          </AlertDescription>
        </Alert>
      </div>
    </DemoRow>
  );
}

const colors = [
  {
    description: "Your changes have been saved.",
    icon: CheckmarkCircle02Icon,
    color: "success",
    title: "Saved",
  },
  {
    description: "Maintenance is scheduled for Sunday at 2am.",
    icon: InformationCircleIcon,
    color: "info",
    title: "Heads up",
  },
  {
    description: "You've used 90% of your monthly quota.",
    icon: Alert02Icon,
    color: "warning",
    title: "Almost out",
  },
  {
    description: "We couldn't charge your card. Update it to keep access.",
    icon: AlertCircleIcon,
    color: "danger",
    title: "Payment failed",
  },
] satisfies {
  description: string;
  icon: HugeiconsIconProps["icon"];
  color: AlertColor;
  title: string;
}[];

function AlertColorDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.column)}>
        {colors.map((item) => (
          <Alert color={item.color} key={item.color}>
            <Glyph icon={item.icon} />
            <AlertTitle>{item.title}</AlertTitle>
            <AlertDescription>{item.description}</AlertDescription>
          </Alert>
        ))}
      </div>
    </DemoRow>
  );
}

function AlertActionDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.column)}>
        <Alert>
          <Glyph icon={InformationCircleIcon} />
          <AlertTitle>Dark mode is now available</AlertTitle>
          <AlertDescription>
            Enable it under your profile settings to get started.
          </AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline">
              Enable
            </Button>
          </AlertAction>
        </Alert>
        <Alert color="danger">
          <Glyph icon={AlertCircleIcon} />
          <AlertDescription>The export didn&apos;t finish.</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline">
              Retry
            </Button>
          </AlertAction>
        </Alert>
      </div>
    </DemoRow>
  );
}

function AlertTitleDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.column)}>
        <Alert color="success">
          <Glyph icon={CheckmarkCircle02Icon} />
          <AlertTitle>Your changes are live.</AlertTitle>
        </Alert>
        <Alert>
          <Glyph icon={InformationCircleIcon} />
          <AlertDescription>
            Exports run overnight. You&apos;ll get an email with a download link
            when yours is ready, usually before 9am in your time zone.
          </AlertDescription>
        </Alert>
        <Alert color="warning">
          <AlertTitle>No icon</AlertTitle>
          <AlertDescription>
            Without an icon, the text takes the full width.
          </AlertDescription>
        </Alert>
      </div>
    </DemoRow>
  );
}

export { AlertActionDemo, AlertDemo, AlertColorDemo, AlertTitleDemo };
