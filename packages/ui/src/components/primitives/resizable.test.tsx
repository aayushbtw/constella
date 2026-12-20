import { act, render, screen } from "@testing-library/react";
import { settle } from "@ui-sdk/core/testing";
import { createAgent } from "@ui-sdk/react/agent";
import type { ReactElement } from "react";
import { describe, expect, it } from "vite-plus/test";

import { pressKeys } from "../../../test/keys";
import {
  ResizableGrip,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "./resizable";

const agent = createAgent();

// The group writes each handle's aria-valuenow once it attaches, a moment after the render.
async function renderSettled(ui: ReactElement) {
  const view = render(ui);
  await act(settle);

  return view;
}

function valueOf(name: string) {
  return screen.getByRole("separator", { name }).getAttribute("aria-valuenow");
}

async function press(name: string, ...keys: string[]) {
  act(() => {
    screen.getByRole("separator", { name }).focus();
  });
  await pressKeys(...keys);
}

function Files({ orientation }: { orientation?: "horizontal" | "vertical" }) {
  return (
    <ResizablePanelGroup orientation={orientation}>
      <ResizablePanel defaultSize={30}>Files</ResizablePanel>
      <ResizableHandle aria-label="Resize files" />
      <ResizablePanel>Editor</ResizablePanel>
    </ResizablePanelGroup>
  );
}

function Workspace() {
  return (
    <ResizablePanelGroup>
      <ResizablePanel defaultSize={25}>Sidebar</ResizablePanel>
      <ResizableHandle aria-label="Resize sidebar" />
      <ResizablePanel>
        <ResizablePanelGroup orientation="vertical">
          <ResizablePanel>Editor</ResizablePanel>
          <ResizableHandle aria-label="Resize editor" />
          <ResizablePanel>Terminal</ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}

describe("resizable", () => {
  it("arrow keys move the handle by a step, and Shift by a large step", async () => {
    await renderSettled(<Files />);

    expect(valueOf("Resize files")).toBe("30");

    await press("Resize files", "ArrowRight");

    expect(valueOf("Resize files")).toBe("31");

    await press("Resize files", "Shift+ArrowRight");

    expect(valueOf("Resize files")).toBe("41");

    await press("Resize files", "ArrowLeft");

    expect(valueOf("Resize files")).toBe("40");
  });

  it("a vertical group's handle runs across it and moves with ArrowDown", async () => {
    await renderSettled(<Files orientation="vertical" />);
    const handle = screen.getByRole("separator", { name: "Resize files" });

    expect(handle.getAttribute("aria-orientation")).toBe("horizontal");

    await press("Resize files", "ArrowDown");

    expect(valueOf("Resize files")).toBe("31");
  });

  it("ResizableGrip draws a grip inside the handle, and a bare handle holds nothing", () => {
    const { rerender } = render(
      <ResizablePanelGroup>
        <ResizablePanel />
        <ResizableHandle aria-label="Resize channels">
          <ResizableGrip />
        </ResizableHandle>
        <ResizablePanel />
      </ResizablePanelGroup>
    );

    expect(
      screen.getByRole("separator", { name: "Resize channels" }).children
    ).toHaveLength(1);

    rerender(
      <ResizablePanelGroup>
        <ResizablePanel />
        <ResizableHandle aria-label="Resize channels" />
        <ResizablePanel />
      </ResizablePanelGroup>
    );

    expect(
      screen.getByRole("separator", { name: "Resize channels" }).children
    ).toHaveLength(0);
  });

  it("ArrowLeft grows the first panel right to left", async () => {
    await renderSettled(
      <div dir="rtl">
        <Files />
      </div>
    );
    await press("Resize files", "ArrowLeft");

    expect(valueOf("Resize files")).toBe("31");
  });

  it("an agent finds each group by its handle's name and sets its layout", async () => {
    await renderSettled(<Workspace />);

    expect(valueOf("Resize sidebar")).toBe("25");

    const entries = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.component !== "more");

    for (const entry of entries) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toMatch(/\S/u);
    }

    expect(
      entries.map(({ component, label }) => ({ component, label }))
    ).toStrictEqual([
      { component: "resizable", label: "Resize sidebar" },
      { component: "resizable", label: "Resize editor" },
    ]);

    for (const entry of entries) {
      expect(entry.actions).toContain("setLayout");
    }

    let result: Awaited<ReturnType<typeof agent.act>> | undefined;
    await act(async () => {
      result = await agent.act({
        steps: [
          { action: "setLayout", args: [[50, 50]], ref: "Resize sidebar" },
        ],
      });
    });

    expect(result?.ok, result?.error?.message).toBe(true);
    expect(valueOf("Resize sidebar")).toBe("50");
  });
});
