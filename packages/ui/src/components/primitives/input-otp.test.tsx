import { act, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it, onTestFinished, vi } from "vite-plus/test";

import { Field, FieldLabel } from "./field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "./input-otp";
import type { InputOTPProps, InputOTPSize } from "./input-otp";

const agent = createAgent();

function Code({
  disabled = false,
  invalid = false,
  onValueCommit,
  size,
}: {
  disabled?: boolean;
  invalid?: boolean;
  onValueCommit?: InputOTPProps["onValueCommit"];
  size?: InputOTPSize;
}) {
  return (
    <Field disabled={disabled} invalid={invalid}>
      <FieldLabel>Verification code</FieldLabel>
      <InputOTP maxLength={6} onValueCommit={onValueCommit} size={size}>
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
    </Field>
  );
}

const input = () =>
  screen.getByRole<HTMLInputElement>("textbox", { name: "Verification code" });

const root = () => input().closest<HTMLElement>("[data-slot='otp-input']");

const slots = () =>
  [...document.querySelectorAll("[data-slot='otp-input-slot']")].map(
    (slot) => slot.textContent
  );

const typeCode = (value: string) => {
  fireEvent.input(input(), { target: { value } });
};

// jsdom has no ClipboardEvent, and ui-sdk checks a paste is one.
class FakeClipboardEvent extends Event {
  readonly clipboardData: Pick<DataTransfer, "getData">;
  constructor(type: string, text: string) {
    super(type, { bubbles: true, cancelable: true });
    this.clipboardData = { getData: () => text };
  }
}

describe("input-otp", () => {
  it("typing fills the slots in order, skips non-digits, and Backspace removes the last", () => {
    render(<Code />);
    typeCode("4");
    typeCode("48");
    typeCode("48x");

    expect(slots()).toStrictEqual(["4", "8", "", "", "", ""]);

    fireEvent.input(input(), {
      inputType: "deleteContentBackward",
      target: { value: "4" },
    });

    expect(slots()).toStrictEqual(["4", "", "", "", "", ""]);
  });

  it("pasting a code with a dash fills every slot", () => {
    vi.stubGlobal("ClipboardEvent", FakeClipboardEvent);
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    render(<Code />);
    fireEvent(input(), new FakeClipboardEvent("paste", "123-456"));

    expect(slots()).toStrictEqual(["1", "2", "3", "4", "5", "6"]);
  });

  it("the root carries its size, and a Field invalidates and disables the input", () => {
    const { rerender } = render(<Code size="sm" />);

    expect(root()?.dataset.size).toBe("sm");
    expect(input().hasAttribute("aria-invalid")).toBe(false);

    rerender(<Code invalid />);

    expect(root()?.dataset.size).toBe("default");
    expect(input().getAttribute("aria-invalid")).toBe("true");

    rerender(<Code disabled />);

    expect(input().disabled).toBe(true);
    expect(root()?.dataset.disabled).toBe("");
  });

  it("an agent finds the code by its label, fills it, and never reads it back", async () => {
    render(<Code />);

    const entries = () =>
      agent
        .snapshot()
        .filter(
          (entry) => entry.offPage !== true && entry.component !== "more"
        );

    for (const entry of entries()) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toMatch(/\S/u);
    }

    expect(entries().map((entry) => entry.label)).toStrictEqual([
      "Verification code",
    ]);

    let result: Awaited<ReturnType<typeof agent.act>> | undefined;
    await act(async () => {
      result = await agent.act({
        steps: [
          { action: "setValue", args: ["482913"], ref: "Verification code" },
        ],
      });
    });

    expect(result?.ok, result?.error?.message).toBe(true);
    expect(slots()).toStrictEqual(["4", "8", "2", "9", "1", "3"]);
    expect(entries()[0]?.value).toBe("[redacted]");
    expect(JSON.stringify(agent.snapshot())).not.toContain("482913");
  });

  it("onValueCommit runs once, with the whole code", () => {
    const onValueCommit = vi.fn<NonNullable<InputOTPProps["onValueCommit"]>>();
    render(<Code onValueCommit={onValueCommit} />);

    for (const value of ["4", "48", "482", "4829", "48291"]) {
      typeCode(value);
    }

    expect(onValueCommit).not.toHaveBeenCalled();

    typeCode("482913");

    expect(onValueCommit).toHaveBeenCalledOnce();
    expect(onValueCommit.mock.calls[0]?.[0]).toBe("482913");
  });
});
