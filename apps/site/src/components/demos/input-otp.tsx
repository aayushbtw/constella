import { RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Button } from "@/components/primitives/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/primitives/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/primitives/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/primitives/input-otp";
import { Link } from "@/components/typography/link";
import { Text } from "@/components/typography/text";
import { sizes, space, strokes } from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

const styles = stylex.create({
  stack: {
    alignItems: "center",
    display: "flex",
    flexDirection: "column",
    gap: space.sm,
  },
  fit: { width: "fit-content" },
  form: { maxWidth: "100%", width: 448 },
  labelRow: {
    alignItems: "center",
    display: "flex",
    justifyContent: "space-between",
  },
  full: { width: "100%" },
  footer: { alignItems: "stretch", flexDirection: "column" },
});

function Slots({ from = 0, to }: { from?: number; to: number }) {
  return Array.from({ length: to - from }, (_, offset) => (
    <InputOTPSlot index={from + offset} key={from + offset} />
  ));
}

function InputOTPDemo() {
  return (
    <DemoRow>
      <InputOTP
        aria-label="Verification code"
        defaultValue="123456"
        maxLength={6}
      >
        <InputOTPGroup>
          <Slots to={6} />
        </InputOTPGroup>
      </InputOTP>
    </DemoRow>
  );
}

function InputOTPSizeDemo() {
  return (
    <DemoRow sx={styles.stack}>
      <InputOTP aria-label="Small" maxLength={4} size="sm">
        <InputOTPGroup>
          <Slots to={4} />
        </InputOTPGroup>
      </InputOTP>
      <InputOTP aria-label="Default" maxLength={4}>
        <InputOTPGroup>
          <Slots to={4} />
        </InputOTPGroup>
      </InputOTP>
      <InputOTP aria-label="Large" maxLength={4} size="lg">
        <InputOTPGroup>
          <Slots to={4} />
        </InputOTPGroup>
      </InputOTP>
    </DemoRow>
  );
}

function InputOTPPatternDemo() {
  return (
    <DemoRow>
      <Field sx={styles.fit}>
        <FieldLabel>Digits Only</FieldLabel>
        <InputOTP maxLength={6} pattern="digits">
          <InputOTPGroup>
            <Slots to={6} />
          </InputOTPGroup>
        </InputOTP>
      </Field>
    </DemoRow>
  );
}

function InputOTPSeparatorDemo() {
  return (
    <DemoRow>
      <InputOTP aria-label="Verification code" maxLength={6}>
        <InputOTPGroup>
          <Slots to={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <Slots from={2} to={4} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <Slots from={4} to={6} />
        </InputOTPGroup>
      </InputOTP>
    </DemoRow>
  );
}

function InputOTPFourDigitsDemo() {
  return (
    <DemoRow>
      <InputOTP aria-label="PIN" maxLength={4} pattern="digits">
        <InputOTPGroup>
          <Slots to={4} />
        </InputOTPGroup>
      </InputOTP>
    </DemoRow>
  );
}

function InputOTPAlphanumericDemo() {
  return (
    <DemoRow>
      <InputOTP aria-label="Recovery code" maxLength={6} pattern="alphanumeric">
        <InputOTPGroup>
          <Slots to={3} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <Slots from={3} to={6} />
        </InputOTPGroup>
      </InputOTP>
    </DemoRow>
  );
}

function InputOTPFormDemo() {
  return (
    <DemoRow sx={styles.full}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
        }}
        {...stylex.props(styles.form)}
      >
        <Card>
          <CardHeader>
            <CardTitle>Verify your login</CardTitle>
            <CardDescription>
              Enter the verification code we sent to your email address:{" "}
              <Text render={<span />} weight="medium">
                alex@acme.com
              </Text>
              .
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Field>
              <div {...stylex.props(styles.labelRow)}>
                <FieldLabel>Verification code</FieldLabel>
                <Button size="xs" type="button" variant="outline">
                  <HugeiconsIcon
                    aria-hidden
                    data-icon="inline-start"
                    icon={RefreshIcon}
                    size={sizes.iconXs}
                    strokeWidth={Number(strokes.icon)}
                  />
                  Resend Code
                </Button>
              </div>
              <InputOTP maxLength={6} required size="lg">
                <InputOTPGroup>
                  <Slots to={3} />
                </InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup>
                  <Slots from={3} to={6} />
                </InputOTPGroup>
              </InputOTP>
              <FieldDescription>
                <Link href="#">
                  I no longer have access to this email address.
                </Link>
              </FieldDescription>
            </Field>
          </CardContent>
          <CardFooter sx={styles.footer}>
            <Button sx={styles.full} type="submit" variant="primary">
              Verify
            </Button>
            <Text color="muted" size="sm">
              Having trouble signing in? <Link href="#">Contact support</Link>
            </Text>
          </CardFooter>
        </Card>
      </form>
    </DemoRow>
  );
}

function InputOTPControlledDemo() {
  const [value, setValue] = useState("");

  return (
    <DemoRow sx={styles.stack}>
      <InputOTP
        aria-label="One-time password"
        maxLength={6}
        onValueChange={setValue}
        value={value}
      >
        <InputOTPGroup>
          <Slots to={6} />
        </InputOTPGroup>
      </InputOTP>
      <Text size="sm">
        {value === ""
          ? "Enter your one-time password."
          : `You entered: ${value}`}
      </Text>
    </DemoRow>
  );
}

function InputOTPDisabledDemo() {
  return (
    <DemoRow>
      <InputOTP
        aria-label="Verification code"
        disabled
        maxLength={6}
        value="123456"
      >
        <InputOTPGroup>
          <Slots to={3} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <Slots from={3} to={6} />
        </InputOTPGroup>
      </InputOTP>
    </DemoRow>
  );
}

function InputOTPInvalidDemo() {
  return (
    <DemoRow>
      <Field invalid sx={styles.fit}>
        <FieldLabel>Verification code</FieldLabel>
        <InputOTP defaultValue="000000" maxLength={6}>
          <InputOTPGroup>
            <Slots to={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <Slots from={2} to={4} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <Slots from={4} to={6} />
          </InputOTPGroup>
        </InputOTP>
        <FieldError match>That code has expired. Request a new one.</FieldError>
      </Field>
    </DemoRow>
  );
}

export {
  InputOTPAlphanumericDemo,
  InputOTPControlledDemo,
  InputOTPDemo,
  InputOTPDisabledDemo,
  InputOTPFormDemo,
  InputOTPFourDigitsDemo,
  InputOTPInvalidDemo,
  InputOTPPatternDemo,
  InputOTPSeparatorDemo,
  InputOTPSizeDemo,
};
