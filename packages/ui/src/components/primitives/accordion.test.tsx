import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { useState } from "react";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vite-plus/test";

import { pressKeys } from "../../../test/keys";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion";

const agent = createAgent();

const questions = [
  {
    answer: "Standard, express or overnight.",
    label: "Shipping",
    value: "shipping",
  },
  { answer: "Within 30 days.", label: "Returns", value: "returns" },
  { answer: "Email, chat or phone.", label: "Support", value: "support" },
];

function Faq(props: ComponentProps<typeof Accordion>) {
  return (
    <Accordion aria-label="Questions" {...props}>
      {questions.map((question) => (
        <AccordionItem key={question.value} value={question.value}>
          <AccordionTrigger>{question.label}</AccordionTrigger>
          <AccordionContent>{question.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

const trigger = (name: string) => screen.getByRole("button", { name });

const hasInstant = (element: Element | null) =>
  element instanceof HTMLElement &&
  Object.hasOwn(element.dataset, "accordionInstant");

const panelOf = (content: HTMLElement) =>
  content.closest("[data-slot='accordion-panel']");

describe("accordion", () => {
  it("a press opens one item and closes the other, with no instant flag", async () => {
    render(<Faq defaultValue={["shipping"]} />);

    expect(screen.getByText("Standard, express or overnight.")).toBeInstanceOf(
      Element
    );

    fireEvent.click(trigger("Returns"));

    const answer = await screen.findByText("Within 30 days.");
    await waitFor(() => {
      expect(screen.queryByText("Standard, express or overnight.")).toBeNull();
    });

    expect(trigger("Returns").getAttribute("aria-expanded")).toBe("true");
    expect(trigger("Shipping").getAttribute("aria-expanded")).toBe("false");
    expect(hasInstant(trigger("Returns"))).toBe(false);
    expect(hasInstant(panelOf(answer))).toBe(false);
  });

  it("multiple keeps every opened item open", async () => {
    render(<Faq multiple />);

    fireEvent.click(trigger("Shipping"));
    fireEvent.click(trigger("Returns"));

    await expect(screen.findByText("Within 30 days.")).resolves.toBeInstanceOf(
      Element
    );
    expect(screen.getByText("Standard, express or overnight.")).toBeInstanceOf(
      Element
    );
  });

  it("Enter and Space toggle an item at once", async () => {
    render(<Faq />);
    trigger("Shipping").focus();

    await pressKeys("Enter");

    const answer = await screen.findByText("Standard, express or overnight.");

    expect(trigger("Shipping").getAttribute("aria-expanded")).toBe("true");
    expect(hasInstant(trigger("Shipping"))).toBe(true);
    expect(hasInstant(panelOf(answer))).toBe(true);

    await pressKeys("Space");

    await waitFor(() => {
      expect(screen.queryByText("Standard, express or overnight.")).toBeNull();
    });

    expect(trigger("Shipping").getAttribute("aria-expanded")).toBe("false");
    expect(hasInstant(trigger("Shipping"))).toBe(true);
  });

  it("a controlled value follows onValueChange, and a cancel keeps it", async () => {
    const changes: string[][] = [];

    function Controlled() {
      const [value, setValue] = useState<string[]>([]);

      return (
        <Faq
          onValueChange={(next, details) => {
            changes.push(next);

            if (next.includes("support")) {
              details.cancel();

              return;
            }

            setValue(next);
          }}
          value={value}
        />
      );
    }

    render(<Controlled />);

    fireEvent.click(trigger("Returns"));

    await expect(screen.findByText("Within 30 days.")).resolves.toBeInstanceOf(
      Element
    );

    fireEvent.click(trigger("Support"));

    expect(changes).toStrictEqual([["returns"], ["support"]]);
    expect(trigger("Support").getAttribute("aria-expanded")).toBe("false");
    expect(trigger("Returns").getAttribute("aria-expanded")).toBe("true");
    expect(screen.queryByText("Email, chat or phone.")).toBeNull();
  });

  it("a disabled item stays closed on press", () => {
    render(
      <Accordion>
        <AccordionItem disabled value="premium">
          <AccordionTrigger>Premium</AccordionTrigger>
          <AccordionContent>Upgrade to read this.</AccordionContent>
        </AccordionItem>
      </Accordion>
    );

    fireEvent.click(trigger("Premium"));

    expect(trigger("Premium").getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("Upgrade to read this.")).toBeNull();
  });

  it("each trigger sits in an h3", () => {
    render(<Faq />);

    for (const question of questions) {
      expect(trigger(question.label).parentElement?.tagName).toBe("H3");
    }
  });

  it("an agent finds the accordion by its items and opens one", async () => {
    render(<Faq />);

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

    expect(entries.map((entry) => entry.component)).toStrictEqual([
      "accordion",
    ]);
    expect(entries[0]?.items?.map((item) => item.label)).toStrictEqual([
      "Shipping",
      "Returns",
      "Support",
    ]);

    const result = await agent.act({
      steps: [{ action: "open", args: ["returns"], ref: "Questions" }],
    });

    expect(result.ok, result.error?.message).toBe(true);
    await expect(screen.findByText("Within 30 days.")).resolves.toBeInstanceOf(
      Element
    );
  });
});
