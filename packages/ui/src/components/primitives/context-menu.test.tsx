import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it, vi } from "vite-plus/test";

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu";
import type { ContextMenuSize } from "./context-menu";

const agent = createAgent();

function Page({
  disabled,
  onReload,
  role,
  size,
  tabIndex,
}: {
  disabled?: boolean;
  onReload?: () => void;
  role?: string;
  size?: ContextMenuSize;
  tabIndex?: number;
}) {
  return (
    <ContextMenu>
      <ContextMenuTrigger
        aria-label="Page actions"
        disabled={disabled}
        role={role}
        tabIndex={tabIndex}
      >
        Right-click here
      </ContextMenuTrigger>
      <ContextMenuContent size={size}>
        <ContextMenuGroup>
          <ContextMenuItem shortcut="mod+[">Back</ContextMenuItem>
          <ContextMenuItem disabled>Forward</ContextMenuItem>
          <ContextMenuItem onSelect={onReload} shortcut="mod+r">
            Reload
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>More Tools</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>Save Page</ContextMenuItem>
              <ContextMenuItem>Developer Tools</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem value="bookmarks">
          Show Bookmarks
        </ContextMenuCheckboxItem>
        <ContextMenuRadioGroup defaultValue="light">
          <ContextMenuLabel>Theme</ContextMenuLabel>
          <ContextMenuRadioItem value="light">Light</ContextMenuRadioItem>
          <ContextMenuRadioItem value="dark">Dark</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}

const area = () => screen.getByText("Right-click here");

async function rightClick() {
  fireEvent.contextMenu(area(), { button: 2, clientX: 120, clientY: 80 });

  return await screen.findByRole("menu");
}

describe("context-menu", () => {
  it("a right-click opens the menu at the pointer and blocks the native menu", async () => {
    render(<Page />);

    const allowed = fireEvent.contextMenu(area(), {
      button: 2,
      clientX: 120,
      clientY: 80,
    });

    const menu = await screen.findByRole("menu");

    expect(allowed).toBe(false);
    expect(menu.dataset).toMatchObject({
      size: "default",
      slot: "menu-content",
    });
    expect(Object.hasOwn(area().dataset, "open")).toBe(true);
    expect(menu.style).toMatchObject({ left: "120px", top: "80px" });
  });

  it("a keyboard contextmenu on the focused area opens the menu and focuses the first item", async () => {
    render(<Page />);
    area().focus();

    fireEvent.contextMenu(area(), { button: 0 });
    await screen.findByRole("menu");

    await waitFor(() => {
      expect(document.activeElement).toBe(
        screen.getByRole("menuitem", { name: "Back" })
      );
    });
  });

  it("the area is a tab stop by default, and a passed tabIndex wins", () => {
    const { rerender } = render(<Page />);

    expect(area().tabIndex).toBe(0);

    rerender(<Page tabIndex={-1} />);

    expect(area().tabIndex).toBe(-1);
  });

  it("the area is a group named by its label, and a passed role wins", () => {
    const { rerender } = render(<Page />);

    expect(screen.getByRole("group", { name: "Page actions" })).toBe(area());

    rerender(<Page role="application" />);

    expect(screen.getByRole("application", { name: "Page actions" })).toBe(
      area()
    );
  });

  it("a disabled area leaves the native menu", () => {
    render(<Page disabled />);

    const allowed = fireEvent.contextMenu(area(), {
      button: 2,
      clientX: 120,
      clientY: 80,
    });

    expect(allowed).toBe(true);
    expect(Object.hasOwn(area().dataset, "disabled")).toBe(true);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("checkbox and radio items toggle and keep the menu open", async () => {
    render(<Page />);
    const menu = await rightClick();

    const bookmarks = screen.getByRole("menuitemcheckbox", {
      name: "Show Bookmarks",
    });

    const dark = screen.getByRole("menuitemradio", { name: "Dark" });

    fireEvent.click(bookmarks);

    expect(bookmarks.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(dark);

    expect(dark.getAttribute("aria-checked")).toBe("true");
    expect(
      screen
        .getByRole("menuitemradio", { name: "Light" })
        .getAttribute("aria-checked")
    ).toBe("false");

    expect(screen.getByRole("menu")).toBe(menu);
  });

  it("ArrowRight opens a submenu at the parent's size", async () => {
    render(<Page size="sm" />);
    const menu = await rightClick();

    expect(menu.dataset).toMatchObject({ size: "sm" });

    const subTrigger = screen.getByRole("menuitem", { name: "More Tools" });

    subTrigger.focus();
    fireEvent.keyDown(subTrigger, { key: "ArrowRight" });

    const submenu = await screen.findByRole("menu", { name: "More Tools" });

    expect(submenu.dataset).toMatchObject({ size: "sm", slot: "menu-content" });
    expect(Object.hasOwn(subTrigger.dataset, "open")).toBe(true);
  });

  it("picking an item runs onSelect and closes the menu", async () => {
    const onReload = vi.fn<() => void>();
    render(<Page onReload={onReload} />);
    await rightClick();

    fireEvent.click(screen.getByRole("menuitem", { name: "Reload" }));

    expect(onReload).toHaveBeenCalledOnce();

    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });

    expect(Object.hasOwn(area().dataset, "closed")).toBe(true);
  });

  it("an agent finds the menu by the area's name, names every control, and presses an item", async () => {
    const onReload = vi.fn<() => void>();
    render(<Page onReload={onReload} />);

    const closed = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.component !== "more");

    expect(closed).toMatchObject([
      { component: "menu", label: "Page actions", open: false },
    ]);

    const opened = await agent.act({
      steps: [{ action: "setOpen", args: [true], ref: "Page actions" }],
    });

    expect(opened.ok, opened.error?.message).toBe(true);

    const entries = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.component !== "more");

    for (const entry of entries) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toMatch(/\S/u);
    }

    const labels = JSON.stringify(entries);

    for (const label of ["Back", "Reload", "Show Bookmarks", "More Tools"]) {
      expect(labels, `${label} is missing from the snapshot`).toContain(label);
    }

    const pressed = await agent.act({
      steps: [{ action: "press", args: ["Reload"], ref: "Page actions" }],
    });

    expect(pressed.ok, pressed.error?.message).toBe(true);
    expect(onReload).toHaveBeenCalledOnce();

    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
  });
});
