import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it, vi } from "vite-plus/test";

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "./menubar";

const agent = createAgent();

function App({
  onPrint,
  orientation,
}: {
  onPrint?: () => void;
  orientation?: "horizontal" | "vertical";
}) {
  return (
    <Menubar aria-label="Application" orientation={orientation}>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem shortcut="mod+t">New Tab</MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>Share</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>Email link</MenubarItem>
              <MenubarItem>Messages</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem onSelect={onPrint} shortcut="mod+p">
            Print...
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem shortcut="mod+z">Undo</MenubarItem>
          <MenubarItem disabled>Redo</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem value="bookmarks">
            Always Show Bookmarks Bar
          </MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarRadioGroup defaultValue="system">
            <MenubarLabel>Theme</MenubarLabel>
            <MenubarRadioItem value="light">Light</MenubarRadioItem>
            <MenubarRadioItem value="system">System</MenubarRadioItem>
          </MenubarRadioGroup>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

const trigger = (name: string) => screen.getByRole("menuitem", { name });

const open = (name: string) =>
  Object.hasOwn(trigger(name).dataset, "open") &&
  trigger(name).getAttribute("aria-expanded") === "true";

function press(name: string, pointerType: "mouse" | "touch") {
  fireEvent.pointerDown(trigger(name), { button: 0, pointerType });
  fireEvent.pointerUp(trigger(name), { button: 0, pointerType });
  // Browsers fire click as a PointerEvent, and jsdom as a MouseEvent.
  fireEvent(
    trigger(name),
    new PointerEvent("click", {
      bubbles: true,
      cancelable: true,
      pointerType,
    })
  );
}

describe("menubar", () => {
  it("the bar is a named menubar, one tab stop, and each trigger opens a menu", () => {
    render(<App />);

    const bar = screen.getByRole("menubar", { name: "Application" });

    expect(bar.dataset).toMatchObject({
      orientation: "horizontal",
      slot: "menubar",
    });

    const triggers = ["File", "Edit", "View"].map(trigger);

    expect(triggers.map((item) => item.tabIndex)).toStrictEqual([0, -1, -1]);

    for (const item of triggers) {
      expect(item.dataset).toMatchObject({ slot: "menu-trigger" });
      expect(item.getAttribute("aria-haspopup")).toBe("menu");
    }
  });

  it("arrow keys move across the triggers and wrap", () => {
    render(<App />);
    trigger("File").focus();

    fireEvent.keyDown(trigger("File"), { key: "ArrowRight" });

    expect(document.activeElement).toBe(trigger("Edit"));

    fireEvent.keyDown(trigger("Edit"), { key: "ArrowRight" });
    fireEvent.keyDown(trigger("View"), { key: "ArrowRight" });

    expect(document.activeElement).toBe(trigger("File"));

    fireEvent.keyDown(trigger("File"), { key: "ArrowLeft" });

    expect(document.activeElement).toBe(trigger("View"));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("Enter and ArrowDown open a menu at its first item", async () => {
    render(<App />);
    trigger("File").focus();

    // jsdom skips the click a browser fires for Enter on a button.
    fireEvent.keyDown(trigger("File"), { key: "Enter" });
    fireEvent.click(trigger("File"), { detail: 0 });
    await screen.findByRole("menu");
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger("New Tab"));
    });

    fireEvent.keyDown(trigger("New Tab"), { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });

    expect(document.activeElement).toBe(trigger("File"));

    fireEvent.keyDown(trigger("File"), { key: "ArrowDown" });
    await screen.findByRole("menu");
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger("New Tab"));
    });
  });

  it("ArrowRight in an open menu opens the next one, and the bar shows it open", async () => {
    render(<App />);
    trigger("File").focus();
    fireEvent.keyDown(trigger("File"), { key: "ArrowDown" });
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger("New Tab"));
    });

    fireEvent.keyDown(trigger("New Tab"), { key: "ArrowRight" });

    await waitFor(() => {
      expect(document.activeElement).toBe(trigger("Undo"));
    });

    expect(open("Edit")).toBe(true);
    expect(open("File")).toBe(false);
    expect(Object.hasOwn(screen.getByRole("menubar").dataset, "open")).toBe(
      true
    );
  });

  it("ArrowRight on a submenu trigger enters the submenu instead of moving on", async () => {
    render(<App />);
    trigger("File").focus();
    fireEvent.keyDown(trigger("File"), { key: "ArrowDown" });
    await screen.findByRole("menu");

    trigger("Share").focus();
    fireEvent.keyDown(trigger("Share"), { key: "ArrowRight" });

    await screen.findByRole("menu", { name: "Share" });

    expect(open("File")).toBe(true);
  });

  it("pointing at another trigger while a menu is open switches to it, and not while closed", async () => {
    render(<App />);

    fireEvent.pointerMove(trigger("Edit"), { pointerType: "mouse" });
    fireEvent.pointerEnter(trigger("Edit"), { pointerType: "mouse" });

    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.click(trigger("File"));
    const file = await screen.findByRole("menu");

    expect(open("File")).toBe(true);
    expect(Object.hasOwn(file.dataset, "skipMotion")).toBe(false);

    fireEvent.pointerEnter(trigger("Edit"), { pointerType: "mouse" });
    fireEvent.pointerMove(trigger("Edit"), { pointerType: "mouse" });

    await waitFor(() => {
      expect(open("Edit")).toBe(true);
    });

    expect(open("File")).toBe(false);

    const menus = screen.getAllByRole("menu");

    expect(menus).toHaveLength(1);
    expect(menus[0]?.dataset).toMatchObject({ skipMotion: "true" });
  });

  it.each(["mouse", "touch"] as const)(
    "a %s press on another trigger while a menu is open switches without motion, and a first press after closing animates",
    async (pointerType) => {
      render(<App />);

      press("File", pointerType);
      const file = await screen.findByRole("menu");

      expect(Object.hasOwn(file.dataset, "skipMotion")).toBe(false);

      press("Edit", pointerType);
      await waitFor(() => {
        expect(open("Edit")).toBe(true);
      });

      expect(screen.getByRole("menu").dataset).toMatchObject({
        skipMotion: "true",
      });

      fireEvent.keyDown(document.activeElement ?? document.body, {
        key: "Escape",
      });
      await waitFor(() => {
        expect(screen.queryByRole("menu")).toBeNull();
      });
      press("View", pointerType);
      const view = await screen.findByRole("menu");

      expect(Object.hasOwn(view.dataset, "skipMotion")).toBe(false);
    }
  );

  it("a horizontal bar opens its menus below, a vertical one beside", async () => {
    const { unmount } = render(<App />);
    fireEvent.click(trigger("File"));
    const below = await screen.findByRole("menu");

    expect(below.dataset).toMatchObject({ side: "bottom" });

    unmount();

    render(<App orientation="vertical" />);
    fireEvent.click(trigger("File"));
    const beside = await screen.findByRole("menu");

    expect(beside.dataset).toMatchObject({ side: "right" });
  });

  it("picking an item runs onSelect, closes the menu and focuses its trigger", async () => {
    const onPrint = vi.fn<() => void>();
    render(<App onPrint={onPrint} />);
    fireEvent.click(trigger("File"));
    await screen.findByRole("menu");

    fireEvent.click(trigger("Print..."));

    expect(onPrint).toHaveBeenCalledOnce();

    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });

    expect(document.activeElement).toBe(trigger("File"));
  });

  it("checkbox and radio items toggle and keep the menu open", async () => {
    render(<App />);
    fireEvent.click(trigger("View"));
    const menu = await screen.findByRole("menu");

    const bookmarks = screen.getByRole("menuitemcheckbox", {
      name: "Always Show Bookmarks Bar",
    });

    const light = screen.getByRole("menuitemradio", { name: "Light" });

    fireEvent.click(bookmarks);
    fireEvent.click(light);

    expect(bookmarks.getAttribute("aria-checked")).toBe("true");
    expect(light.getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("menu")).toBe(menu);
  });

  it("a vertical bar moves with Up and Down and stacks its triggers", () => {
    render(<App orientation="vertical" />);
    const bar = screen.getByRole("menubar");

    expect(bar.dataset).toMatchObject({ orientation: "vertical" });

    trigger("File").focus();

    fireEvent.keyDown(trigger("File"), { key: "ArrowDown" });

    expect(document.activeElement).toBe(trigger("Edit"));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("an agent sees the bar and every menu by name, opens one and presses an item", async () => {
    const onPrint = vi.fn<() => void>();
    render(<App onPrint={onPrint} />);

    const entries = () =>
      agent
        .snapshot()
        .filter(
          (entry) => entry.offPage !== true && entry.component !== "more"
        );

    expect(entries()).toStrictEqual(
      expect.arrayContaining([
        expect.objectContaining({ component: "menubar", label: "Application" }),
        expect.objectContaining({
          component: "menu",
          label: "File",
          open: false,
        }),
        expect.objectContaining({
          component: "menu",
          label: "Edit",
          open: false,
        }),
        expect.objectContaining({
          component: "menu",
          label: "View",
          open: false,
        }),
      ])
    );

    const opened = await agent.act({
      steps: [{ action: "setOpen", args: [true], ref: "File" }],
    });

    expect(opened.ok, opened.error?.message).toBe(true);

    for (const entry of entries()) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toMatch(/\S/u);
    }

    const labels = JSON.stringify(entries());

    for (const label of ["New Tab", "Share", "Print..."]) {
      expect(labels, `${label} is missing from the snapshot`).toContain(label);
    }

    const pressed = await agent.act({
      steps: [{ action: "press", args: ["Print..."], ref: "File" }],
    });

    expect(pressed.ok, pressed.error?.message).toBe(true);
    expect(onPrint).toHaveBeenCalledOnce();

    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
  });
});
