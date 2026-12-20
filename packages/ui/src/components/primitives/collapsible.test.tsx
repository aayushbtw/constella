import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { useState } from "react";
import { describe, expect, it } from "vite-plus/test";

import { pressKeys } from "../../../test/keys";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./collapsible";

const agent = createAgent();

function Order() {
  return (
    <Collapsible>
      <CollapsibleTrigger>Order #4189</CollapsibleTrigger>
      <CollapsibleContent>Shipped to Lisbon</CollapsibleContent>
    </Collapsible>
  );
}

describe("collapsible", () => {
  it("a press opens and closes the content, with no instant flag", async () => {
    render(<Order />);
    const trigger = screen.getByRole("button", { name: "Order #4189" });

    expect(screen.queryByText("Shipped to Lisbon")).toBeNull();

    fireEvent.click(trigger);

    const content = await screen.findByText("Shipped to Lisbon");

    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(Object.hasOwn(trigger.dataset, "collapsibleInstant")).toBe(false);
    expect(Object.hasOwn(content.dataset, "collapsibleInstant")).toBe(false);

    fireEvent.click(trigger);

    await waitFor(() => {
      expect(screen.queryByText("Shipped to Lisbon")).toBeNull();
    });

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("a keyboard press toggles the content at once", async () => {
    render(<Order />);
    const trigger = screen.getByRole("button", { name: "Order #4189" });
    trigger.focus();

    await pressKeys("Enter");

    const content = await screen.findByText("Shipped to Lisbon");

    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(Object.hasOwn(trigger.dataset, "collapsibleInstant")).toBe(true);
    expect(Object.hasOwn(content.dataset, "collapsibleInstant")).toBe(true);

    await pressKeys("Space");

    await waitFor(() => {
      expect(screen.queryByText("Shipped to Lisbon")).toBeNull();
    });

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(Object.hasOwn(trigger.dataset, "collapsibleInstant")).toBe(true);
  });

  it("a controlled open follows onOpenChange", async () => {
    const changes: boolean[] = [];

    function Controlled() {
      const [open, setOpen] = useState(false);

      return (
        <Collapsible
          onOpenChange={(next) => {
            changes.push(next);
            setOpen(next);
          }}
          open={open}
        >
          <CollapsibleTrigger>Order #4189</CollapsibleTrigger>
          <CollapsibleContent>Shipped to Lisbon</CollapsibleContent>
        </Collapsible>
      );
    }

    render(<Controlled />);

    fireEvent.click(screen.getByRole("button", { name: "Order #4189" }));

    await expect(
      screen.findByText("Shipped to Lisbon")
    ).resolves.toBeInstanceOf(Element);
    expect(changes).toStrictEqual([true]);
  });

  it("an agent finds each collapsible by its trigger and opens it", async () => {
    render(
      <>
        <Order />
        <Collapsible>
          <CollapsibleTrigger>Gift options</CollapsibleTrigger>
          <CollapsibleContent>Add a message</CollapsibleContent>
        </Collapsible>
      </>
    );

    const entries = agent
      .snapshot()
      .filter(
        (entry) =>
          entry.offPage !== true &&
          entry.component !== "more" &&
          entry.component !== "closed"
      );

    for (const entry of entries) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toMatch(/\S/u);
    }

    expect(entries.map((entry) => entry.label)).toStrictEqual([
      "Order #4189",
      "Gift options",
    ]);

    const result = await agent.act({
      steps: [{ action: "setOpen", args: [true], ref: "Order #4189" }],
    });

    expect(result.ok, result.error?.message).toBe(true);
    await expect(
      screen.findByText("Shipped to Lisbon")
    ).resolves.toBeInstanceOf(Element);
  });

  it("an agent's open reaches onOpenChange as the agent's, and a cancel keeps it closed", async () => {
    const seen: [boolean, string][] = [];
    render(
      <Collapsible
        onOpenChange={(next, details) => {
          seen.push([next, details.source]);
          details.cancel();
        }}
      >
        <CollapsibleTrigger>Order #4189</CollapsibleTrigger>
        <CollapsibleContent>Shipped to Lisbon</CollapsibleContent>
      </Collapsible>
    );

    const result = await agent.act({
      steps: [{ action: "setOpen", args: [true], ref: "Order #4189" }],
    });

    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("didn't take");
    expect(seen).toStrictEqual([[true, "agent"]]);
    expect(
      screen
        .getByRole("button", { name: "Order #4189" })
        .getAttribute("aria-expanded")
    ).toBe("false");
    expect(screen.queryByText("Shipped to Lisbon")).toBeNull();
  });
});
