import * as stylex from "@stylexjs/stylex";
import { render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { createRef } from "react";
import { describe, expect, it, onTestFinished, vi } from "vite-plus/test";

import { CodeBlock, CodeBlockContent } from "@/components/ai/code-block";

import { Button } from "./button";
import { ScrollArea, ScrollBar } from "./scroll-area";

const agent = createAgent();

const hidden = stylex.create({ native: { scrollbarWidth: "none" } });
const hiddenClass = stylex.props(hidden.native).className ?? "";

function orientations(container: HTMLElement) {
  return [
    ...container.querySelectorAll<HTMLElement>(
      "[data-slot='scroll-area-scrollbar']"
    ),
  ].map((bar) => bar.dataset.orientation);
}

function SuggestionRow() {
  return (
    <ScrollArea scrollbar="horizontal">
      <Button>Summarize</Button>
      <Button>Translate</Button>
      <Button>Explain code</Button>
    </ScrollArea>
  );
}

function onPage() {
  return agent
    .snapshot()
    .filter((entry) => entry.offPage !== true && entry.component !== "more");
}

describe("scroll-area", () => {
  it("viewportRef and viewportSx reach the element that scrolls, around the children", () => {
    const viewport = createRef<HTMLDivElement>();
    render(
      <ScrollArea viewportRef={viewport} viewportSx={hidden.native}>
        <p>Release notes</p>
      </ScrollArea>
    );

    expect(viewport.current?.dataset.slot).toBe("scroll-area-viewport");
    expect(viewport.current?.classList.contains(hiddenClass)).toBe(true);
    expect(screen.getByText("Release notes").parentElement).toBe(
      viewport.current
    );
  });

  it("the scrollbar prop picks one axis, or none with the native bars hidden", () => {
    const vertical = render(<ScrollArea>Tags</ScrollArea>);

    expect(orientations(vertical.container)).toStrictEqual(["vertical"]);
    expect(
      vertical.container
        .querySelector("[data-slot='scroll-area-viewport']")
        ?.classList.contains(hiddenClass)
    ).toBe(false);

    vertical.unmount();

    const horizontal = render(
      <ScrollArea scrollbar="horizontal">Gallery</ScrollArea>
    );

    expect(orientations(horizontal.container)).toStrictEqual(["horizontal"]);

    horizontal.unmount();

    const none = render(<ScrollArea scrollbar="none">Sidebar</ScrollArea>);

    expect(orientations(none.container)).toStrictEqual([]);
    expect(
      none.container
        .querySelector("[data-slot='scroll-area-viewport']")
        ?.classList.contains(hiddenClass)
    ).toBe(true);
  });

  it("a ScrollBar child adds the other axis", () => {
    const { container } = render(
      <ScrollArea>
        <table />
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    );

    expect(new Set(orientations(container))).toStrictEqual(
      new Set(["horizontal", "vertical"])
    );
  });

  it("a code block's pre is the viewport, its ref reaches it, and its root sits right in the block", () => {
    const pre = createRef<HTMLPreElement>();

    const { container } = render(
      <CodeBlock>
        <CodeBlockContent ref={pre}>pnpm add ai</CodeBlockContent>
      </CodeBlock>
    );

    const block = container.querySelector("[data-slot='code-block']");
    const root = pre.current?.closest("[data-slot='scroll-area']");

    expect(pre.current?.dataset.slot).toBe("scroll-area-viewport");
    expect(root?.parentElement).toBe(block);
    expect(root?.getAttribute("dir")).toBe("ltr");
    expect(orientations(container)).toStrictEqual(["horizontal"]);
  });

  it("a viewport with sub-pixel overflow is not a tab stop", async () => {
    onTestFinished(() => {
      vi.restoreAllMocks();
    });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(300);
    const pre = createRef<HTMLPreElement>();
    render(
      <CodeBlock>
        <CodeBlockContent ref={pre}>pnpm add ai</CodeBlockContent>
      </CodeBlock>
    );

    expect(pre.current?.tagName).toBe("PRE");

    await waitFor(() => {
      expect(pre.current?.getAttribute("tabindex")).toBe("-1");
    });
  });

  it("an agent finds every control in a scroll area by name, and nothing it could act on besides", () => {
    render(<SuggestionRow />);
    const entries = onPage();

    expect(
      entries
        .filter((entry) => entry.component === "button")
        .map((entry) => entry.label)
    ).toStrictEqual(["Summarize", "Translate", "Explain code"]);
    expect(
      entries
        .filter((entry) => entry.component !== "button")
        .map(({ actions, component }) => ({ actions, component }))
    ).toStrictEqual([{ actions: [], component: "scroll-area" }]);
  });

  // ui-sdk 0.1.0-beta.13 lists every scroll area as a `scroll-area` entry with no actions, unnamed unless its root has an `aria-label`.
  it("the only unnamed snapshot entry is the scroll area", () => {
    render(<SuggestionRow />);

    expect(
      onPage()
        .filter((entry) => entry.label === undefined)
        .map(({ actions, component }) => ({ actions, component }))
    ).toStrictEqual([{ actions: [], component: "scroll-area" }]);
  });
});
