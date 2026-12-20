import { act, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { durations } from "@/lib/constella/tokens.stylex";

import {
  createHoverCardController,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "./hover-card";
import type { HoverCardController } from "./hover-card";

const agent = createAgent();

function Profile() {
  return (
    <HoverCard>
      <HoverCardTrigger href="https://acme.com">@acme</HoverCardTrigger>
      <HoverCardContent>Tools for teams that ship.</HoverCardContent>
    </HoverCard>
  );
}

interface Person {
  bio: string;
  name: string;
}

const people: Person[] = [
  { bio: "Building shadcn/ui.", name: "shadcn" },
  { bio: "Design engineer.", name: "emil" },
];

function Mentions({ controller }: { controller: HoverCardController<Person> }) {
  return (
    <>
      {people.map((person) => (
        <HoverCardTrigger
          controller={controller}
          href={`https://github.com/${person.name}`}
          key={person.name}
          payload={person}
        >
          {person.name}
        </HoverCardTrigger>
      ))}
      <HoverCard controller={controller}>
        <HoverCardContent<Person>>
          {({ payload }) => <a href={`#${payload?.name}`}>{payload?.bio}</a>}
        </HoverCardContent>
      </HoverCard>
    </>
  );
}

const content = () =>
  document.querySelector<HTMLElement>("[data-slot='hover-card-content']");

function tabTo(element: HTMLElement) {
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Tab" });
  act(() => {
    element.focus();
  });
}

async function wait(time: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(time);
  });
}

describe("hover-card", () => {
  afterEach(() => {
    if (vi.isFakeTimers()) {
      vi.runOnlyPendingTimers();
    }

    vi.useRealTimers();
  });

  it("it opens and closes on the token delays", async () => {
    vi.useFakeTimers();
    render(<Profile />);
    const trigger = screen.getByRole("link", { name: "@acme" });

    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    await wait(Number.parseFloat(durations.hoverCardDelay) - 1);

    expect(content()).toBeNull();

    await wait(1);

    expect(screen.getByText("Tools for teams that ship.")).toBeInstanceOf(
      Element
    );
    expect(Object.hasOwn(trigger.dataset, "open")).toBe(true);

    fireEvent.pointerLeave(trigger, {
      clientX: 500,
      clientY: 500,
      pointerType: "mouse",
    });
    await wait(Number.parseFloat(durations.hoverCardCloseDelay) - 1);

    expect(Object.hasOwn(trigger.dataset, "open")).toBe(true);

    await wait(1);

    expect(Object.hasOwn(trigger.dataset, "open")).toBe(false);
  });

  it("a shared card shows the payload of the trigger that opened it", async () => {
    vi.useFakeTimers();
    const controller = createHoverCardController<Person>();
    render(<Mentions controller={controller} />);

    fireEvent.pointerEnter(screen.getByRole("link", { name: "emil" }), {
      pointerType: "mouse",
    });
    await wait(Number.parseFloat(durations.hoverCardDelay));

    expect(screen.getByText("Design engineer.")).toBeInstanceOf(Element);
    expect(controller.getPayload()).toBe(people[1]);
  });

  it("the open card glides to a new trigger for one move, and doesn't on its first open", async () => {
    vi.useFakeTimers();
    const controller = createHoverCardController<Person>();
    render(<Mentions controller={controller} />);

    act(() => {
      void controller.open({ payload: people[0] });
    });

    expect(Object.hasOwn(content()?.dataset ?? {}, "moving")).toBe(false);

    fireEvent.pointerEnter(screen.getByRole("link", { name: "emil" }), {
      pointerType: "mouse",
    });

    expect(screen.getByText("Design engineer.")).toBeInstanceOf(Element);
    expect(Object.hasOwn(content()?.dataset ?? {}, "moving")).toBe(true);

    await wait(Number.parseFloat(durations.move) - 1);

    expect(Object.hasOwn(content()?.dataset ?? {}, "moving")).toBe(true);

    await wait(1);

    expect(Object.hasOwn(content()?.dataset ?? {}, "moving")).toBe(false);
  });

  it("focus leaving the open card for the next trigger moves the card at once", async () => {
    vi.useFakeTimers();
    const controller = createHoverCardController<Person>();
    render(<Mentions controller={controller} />);
    const emil = screen.getByRole("link", { name: "emil" });

    tabTo(screen.getByRole("link", { name: "shadcn" }));
    await wait(Number.parseFloat(durations.hoverCardDelay) - 1);

    expect(content()).toBeNull();

    await wait(1);
    tabTo(screen.getByRole("link", { name: "Building shadcn/ui." }));
    tabTo(emil);
    await wait(0);

    expect(screen.getByText("Design engineer.")).toBeInstanceOf(Element);
    expect(Object.hasOwn(emil.dataset, "open")).toBe(true);
  });

  it("focus moving straight to another trigger moves the open card at once", async () => {
    vi.useFakeTimers();
    const controller = createHoverCardController<Person>();
    render(<Mentions controller={controller} />);
    const shadcn = screen.getByRole("link", { name: "shadcn" });
    const emil = screen.getByRole("link", { name: "emil" });

    tabTo(emil);
    await wait(Number.parseFloat(durations.hoverCardDelay));
    fireEvent.keyDown(emil, { key: "Tab", shiftKey: true });
    fireEvent.focusOut(emil, { relatedTarget: shadcn });
    act(() => {
      shadcn.focus();
    });

    expect(screen.getByText("Building shadcn/ui.")).toBeInstanceOf(Element);
    expect(Object.hasOwn(shadcn.dataset, "open")).toBe(true);
    expect(Object.hasOwn(emil.dataset, "open")).toBe(false);
    expect(Object.hasOwn(content()?.dataset ?? {}, "endingStyle")).toBe(false);
  });

  it("focus leaving for good leaves the next open on the full delay", async () => {
    vi.useFakeTimers();
    const controller = createHoverCardController<Person>();
    render(<Mentions controller={controller} />);
    const shadcn = screen.getByRole("link", { name: "shadcn" });
    const emil = screen.getByRole("link", { name: "emil" });

    tabTo(shadcn);
    await wait(Number.parseFloat(durations.hoverCardDelay));

    expect(Object.hasOwn(shadcn.dataset, "open")).toBe(true);

    act(() => {
      shadcn.blur();
    });

    expect(Object.hasOwn(shadcn.dataset, "open")).toBe(false);

    await wait(Number.parseFloat(durations.hoverCardCloseDelay));

    fireEvent.pointerEnter(emil, { pointerType: "mouse" });
    await wait(Number.parseFloat(durations.hoverCardDelay) - 1);

    expect(Object.hasOwn(emil.dataset, "open")).toBe(false);

    await wait(1);

    expect(Object.hasOwn(emil.dataset, "open")).toBe(true);
  });

  it("closing mid-move drops the glide", () => {
    vi.useFakeTimers();
    const controller = createHoverCardController<Person>();
    render(<Mentions controller={controller} />);
    act(() => {
      void controller.open({ payload: people[0] });
    });
    act(() => {
      void controller.open({ payload: people[1] });
    });

    expect(Object.hasOwn(content()?.dataset ?? {}, "moving")).toBe(true);

    act(() => {
      controller.close();
    });

    expect(Object.hasOwn(content()?.dataset ?? {}, "moving")).toBe(false);
  });

  it("the server markup keeps the trigger a link", () => {
    const html = renderToString(<Profile />);

    expect(html).toMatch(/<a[^>]*href="https:\/\/acme.com"/u);
    expect(html).toContain("@acme");
  });

  it("a trigger's payload is checked against its controller", () => {
    const controller = createHoverCardController<Person>();
    render(
      <>
        {/* @ts-expect-error a string isn't a Person */}
        <HoverCardTrigger controller={controller} href="/" payload="shadcn">
          shadcn
        </HoverCardTrigger>
        <HoverCardTrigger href="/" payload="anything">
          anything
        </HoverCardTrigger>
      </>
    );

    expect(screen.getAllByRole("link")).toHaveLength(2);
  });

  it("an agent finds the card by its trigger and opens it", async () => {
    render(<Profile />);

    const closed = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.component !== "more");

    for (const entry of closed) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toMatch(/\S/u);
    }

    expect(closed.map((entry) => entry.label)).toContain("@acme");

    const opened = await agent.act({
      steps: [{ action: "setOpen", args: [true], ref: "@acme" }],
    });

    expect(opened.ok, opened.error?.message).toBe(true);
    expect(screen.getByText("Tools for teams that ship.")).toBeInstanceOf(
      Element
    );
  });

  it("an agent's open reaches onOpenChange as the agent's, and a cancel keeps the card closed", async () => {
    const seen: [boolean, string][] = [];
    render(
      <HoverCard
        onOpenChange={(next, details) => {
          seen.push([next, details.source]);
          details.cancel();
        }}
      >
        <HoverCardTrigger href="https://acme.com">@acme</HoverCardTrigger>
        <HoverCardContent>Tools for teams that ship.</HoverCardContent>
      </HoverCard>
    );

    const result = await agent.act({
      steps: [{ action: "setOpen", args: [true], ref: "@acme" }],
    });

    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("didn't take");
    expect(seen).toStrictEqual([[true, "agent"]]);
    expect(
      Object.hasOwn(screen.getByRole("link", { name: "@acme" }).dataset, "open")
    ).toBe(false);
    expect(content()).toBeNull();
  });
});
