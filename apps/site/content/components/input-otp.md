---
title: Input OTP
description: A one-time code input with a slot per character, paste and autofill.
---

<!-- ::demo name="input-otp" -->

```tsx
<InputOTP aria-label="Verification code" defaultValue="123456" maxLength={6}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>
```

## Installation

<!-- ::install name="input-otp" -->

## Usage

```tsx
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/primitives/input-otp";
```

```tsx
<InputOTP aria-label="Verification code" maxLength={6}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>
```

## Composition

```
InputOTP
├── InputOTPGroup
│   ├── InputOTPSlot
│   └── InputOTPSlot
├── InputOTPSeparator
└── InputOTPGroup
    ├── InputOTPSlot
    └── InputOTPSlot
```

## Size

Use the `size` prop to match the slots to the controls beside them.

| Size      | Slot | Text |
| --------- | ---- | ---- |
| `sm`      | 28px | 12px |
| `default` | 32px | 13px |
| `lg`      | 36px | 13px |

<!-- ::demo name="input-otp-size" -->

```tsx
<InputOTP aria-label="Small" maxLength={4} size="sm">
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
    <InputOTPSlot index={3} />
  </InputOTPGroup>
</InputOTP>
<InputOTP aria-label="Default" maxLength={4}>…</InputOTP>
<InputOTP aria-label="Large" maxLength={4} size="lg">…</InputOTP>
```

## Pattern

Use the `pattern` prop to choose which characters the input accepts: `"digits"`, `"letters"` or `"alphanumeric"`. The default is `"digits"`. A regular expression such as `/[0-9A-F]/i` works too.

<!-- ::demo name="input-otp-pattern" -->

```tsx
<Field>
  <FieldLabel>Digits Only</FieldLabel>
  <InputOTP maxLength={6} pattern="digits">
    <InputOTPGroup>
      <InputOTPSlot index={0} />
      <InputOTPSlot index={1} />
      <InputOTPSlot index={2} />
      <InputOTPSlot index={3} />
      <InputOTPSlot index={4} />
      <InputOTPSlot index={5} />
    </InputOTPGroup>
  </InputOTP>
</Field>
```

## Separator

Put an `InputOTPSeparator` between groups to split the code. It shows a minus icon, and its children replace the icon.

<!-- ::demo name="input-otp-separator" -->

```tsx
<InputOTP aria-label="Verification code" maxLength={6}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={2} />
    <InputOTPSlot index={3} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>
```

## Four Digits

Set `maxLength` to the code's length and render that many slots, like 4 for a PIN.

<!-- ::demo name="input-otp-four-digits" -->

```tsx
<InputOTP aria-label="PIN" maxLength={4} pattern="digits">
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
    <InputOTPSlot index={3} />
  </InputOTPGroup>
</InputOTP>
```

## Alphanumeric

Use `pattern="alphanumeric"` to accept both letters and digits.

<!-- ::demo name="input-otp-alphanumeric" -->

```tsx
<InputOTP aria-label="Recovery code" maxLength={6} pattern="alphanumeric">
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>
```

## Form

Put the input in a `Field` inside a [Card](/docs/components/card) for a sign-in check. `required` blocks an empty or partial code on submit.

<!-- ::demo name="input-otp-form" -->

```tsx
<form>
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
        <div>
          <FieldLabel>Verification code</FieldLabel>
          <Button size="xs" type="button" variant="outline">
            <HugeiconsIcon data-icon="inline-start" icon={RefreshIcon} />
            Resend Code
          </Button>
        </div>
        <InputOTP maxLength={6} required size="lg">
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
        <FieldDescription>
          <Link href="#">I no longer have access to this email address.</Link>
        </FieldDescription>
      </Field>
    </CardContent>
    <CardFooter>
      <Button type="submit" variant="primary">
        Verify
      </Button>
      <Text color="muted" size="sm">
        Having trouble signing in? <Link href="#">Contact support</Link>
      </Text>
    </CardFooter>
  </Card>
</form>
```

## Controlled

Use `value` and `onValueChange` to control the code.

<!-- ::demo name="input-otp-controlled" -->

```tsx
const [value, setValue] = useState("");

<InputOTP
  aria-label="One-time password"
  maxLength={6}
  onValueChange={setValue}
  value={value}
>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>
<Text size="sm">
  {value === "" ? "Enter your one-time password." : `You entered: ${value}`}
</Text>;
```

## Disabled

Use the `disabled` prop to disable the input.

<!-- ::demo name="input-otp-disabled" -->

```tsx
<InputOTP aria-label="Verification code" disabled maxLength={6} value="123456">
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>
```

## Invalid

Use the `invalid` prop on `Field` to mark the input. On a bare input, add `aria-invalid`.

<!-- ::demo name="input-otp-invalid" -->

```tsx
<Field invalid>
  <FieldLabel>Verification code</FieldLabel>
  <InputOTP defaultValue="000000" maxLength={6}>
    <InputOTPGroup>
      <InputOTPSlot index={0} />
      <InputOTPSlot index={1} />
    </InputOTPGroup>
    <InputOTPSeparator />
    <InputOTPGroup>
      <InputOTPSlot index={2} />
      <InputOTPSlot index={3} />
    </InputOTPGroup>
    <InputOTPSeparator />
    <InputOTPGroup>
      <InputOTPSlot index={4} />
      <InputOTPSlot index={5} />
    </InputOTPGroup>
  </InputOTP>
  <FieldError match>That code has expired. Request a new one.</FieldError>
</Field>
```

## API Reference

`InputOTP` takes every prop of [UI SDK OTP Input](https://ui-sdk.dev/docs/react/components/otp-input), plus:

| Prop   | Type                        | Default     |
| ------ | --------------------------- | ----------- |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` |
| `sx`   | `Sx`, applied last          |             |

`InputOTPSeparator` shows a minus icon when it has no children. Every part takes `sx`, applied last, and keeps ui-sdk's `data-slot` names (`otp-input`, `otp-input-group`, `otp-input-slot`, `otp-input-separator`).
