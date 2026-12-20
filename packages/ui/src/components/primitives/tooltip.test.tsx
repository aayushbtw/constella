import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { durations } from "@/lib/constella/tokens.stylex";

import { Button } from "./button";
import { ButtonGroup } from "./button-group";
import { Dialog, DialogContent, DialogTitle } from "./dialog";
import { Kbd } from "./kbd";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Sheet, SheetContent, SheetTitle } from "./sheet";
import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "./sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

const agent = createAgent();

function hover(element: HTMLElement) {
  fireEvent.pointerEnter(element, { pointerType: "mouse" });
  fireEvent.pointerMove(element, { pointerType: "mouse" });
}

function Save() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button size="icon" variant="outline" />}>
        <svg aria-hidden />
      </TooltipTrigger>
      <TooltipContent>Save changes</TooltipContent>
    </Tooltip>
  );
}

function CopyLink() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button />}>Copy link</TooltipTrigger>
      <TooltipContent>Anyone with the link can view</TooltipContent>
    </Tooltip>
  );
}

async function focusOpen() {
  const trigger = await screen.findByRole("button", { name: "Copy link" });
  // A ui-sdk dialog focuses the trigger as it opens, which doesn't open the tooltip.
  act(() => {
    trigger.blur();
    trigger.focus();
  });

  return { content: await screen.findByRole("tooltip"), trigger };
}

function Nav() {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton aria-describedby="home-hint" tooltip="Home">
                Home
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              {/* oxlint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/control-has-associated-label -- the row renders its children into the link */}
              <SidebarMenuButton render={<a href="#docs" />} tooltip="Docs">
                Docs
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarTrigger />
    </SidebarProvider>
  );
}

describe("tooltip", () => {
  beforeEach(() => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      addEventListener: () => {},
      matches: query.includes("min-width"),
      media: query,
      removeEventListener: () => {},
    }));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("an icon trigger is named by its tooltip, which waits hidden until opened", async () => {
    render(<Save />);

    // ui-sdk guesses whether the tooltip names or describes its trigger a tick after mounting.
    await expect(
      screen.findByRole("button", { name: "Save changes" })
    ).resolves.toBeInstanceOf(Element);

    const content = screen.getByRole("tooltip", { hidden: true });

    expect(content.hidden).toBe(true);
  });

  it("hover opens it after the 300ms delay", async () => {
    vi.useFakeTimers();
    render(<Save />);
    const trigger = screen.getByRole("button");
    const delay = Number.parseFloat(durations.tooltipDelay);

    hover(trigger);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(delay - 50);
    });

    expect(screen.queryByRole("tooltip")).toBeNull();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });

    expect(screen.getByRole("tooltip").textContent).toBe("Save changes");
  });

  // ui-sdk reads a change's source only from trusted events, so the keyboard path is checked in a browser.
  it("focus leaving closes it with no exit motion, after a hover opened it with one", async () => {
    render(
      <>
        <Tooltip delay={0}>
          <TooltipTrigger render={<Button />}>Share</TooltipTrigger>
          <TooltipContent>Anyone with the link can view</TooltipContent>
        </Tooltip>
        <Button>Elsewhere</Button>
      </>
    );
    const trigger = screen.getByRole("button", { name: "Share" });
    hover(trigger);
    const content = await screen.findByRole("tooltip");

    expect(Object.hasOwn(content.dataset, "skipMotion")).toBe(false);

    fireEvent.keyDown(trigger, { key: "Escape" });
    await waitFor(() => {
      expect(content.hidden).toBe(true);
    });

    trigger.focus();
    await screen.findByRole("tooltip");
    screen.getByRole("button", { name: "Elsewhere" }).focus();

    await waitFor(() => {
      expect(content.hidden).toBe(true);
    });

    expect(Object.hasOwn(content.dataset, "skipMotion")).toBe(true);
  });

  it("a disabled Button that stays focusable opens its tooltip on focus and ignores presses", async () => {
    const onClick = vi.fn<() => void>();
    render(
      <Tooltip delay={0}>
        <TooltipTrigger
          render={<Button disabled focusableWhenDisabled onClick={onClick} />}
        >
          Publish
        </TooltipTrigger>
        <TooltipContent>Add a title to publish</TooltipContent>
      </Tooltip>
    );
    const trigger = screen.getByRole("button", { name: "Publish" });

    expect(trigger.getAttribute("aria-disabled")).toBe("true");
    expect(trigger.hasAttribute("disabled")).toBe(false);

    act(() => {
      trigger.focus();
    });
    const content = await screen.findByRole("tooltip");

    expect(content.textContent).toBe("Add a title to publish");

    fireEvent.click(trigger);

    expect(onClick).not.toHaveBeenCalled();
  });

  it("in a sheet, the first Escape closes the tooltip and the second the sheet", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Sheet defaultOpen onOpenChange={onOpenChange}>
        <SheetContent>
          <SheetTitle>Share</SheetTitle>
          <CopyLink />
        </SheetContent>
      </Sheet>
    );
    const { content, trigger } = await focusOpen();

    fireEvent.keyDown(trigger, { key: "Escape" });
    await waitFor(() => {
      expect(content.hidden).toBe(true);
    });

    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.keyDown(trigger, { key: "Escape" });

    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });

  it("in a dialog, the first Escape closes the tooltip and the second the dialog", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Dialog defaultOpen onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>Share</DialogTitle>
          <CopyLink />
        </DialogContent>
      </Dialog>
    );
    const { content, trigger } = await focusOpen();

    fireEvent.keyDown(trigger, { key: "Escape" });
    await waitFor(() => {
      expect(content.hidden).toBe(true);
    });

    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.keyDown(trigger, { key: "Escape" });

    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });

  it("in a popover, the first Escape closes the tooltip and the second the popover", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Popover defaultOpen onOpenChange={onOpenChange}>
        <PopoverTrigger render={<Button />}>Share</PopoverTrigger>
        <PopoverContent>
          <CopyLink />
        </PopoverContent>
      </Popover>
    );
    const { content, trigger } = await focusOpen();

    fireEvent.keyDown(trigger, { key: "Escape" });
    await waitFor(() => {
      expect(content.hidden).toBe(true);
    });

    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.keyDown(trigger, { key: "Escape" });

    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });

  // StyleX CSS never reaches jsdom, so this checks the hidden content the corner join skips.
  it("a closed tooltip in a group stays hidden, so the last button keeps its end corners", () => {
    render(
      <ButtonGroup>
        <Button>Archive</Button>
        <Tooltip>
          <TooltipTrigger render={<Button />}>Report</TooltipTrigger>
          <TooltipContent>Flag as spam</TooltipContent>
        </Tooltip>
      </ButtonGroup>
    );
    const content = screen.getByRole("tooltip", { hidden: true });

    expect(content.hidden).toBe(true);

    const shown = screen
      .getByRole("group")
      .querySelectorAll(":scope > [data-slot]:not([hidden])");

    expect([...shown].map((part) => part.textContent)).toStrictEqual([
      "Archive",
      "Report",
    ]);
  });

  it("sidebar rows and the trigger keep their own slots under a tooltip, and each reads its name once", async () => {
    render(<Nav />);

    const home = await screen.findByRole("button", { name: "Home" });

    expect(home.dataset.slot).toBe("sidebar-menu-button");
    expect(home.getAttribute("aria-describedby")).toBe("home-hint");

    const homeTip = screen
      .getAllByRole("tooltip", { hidden: true })
      .find((tip) => tip.textContent === "Home");

    expect(homeTip?.id).toMatch(/\S/u);
    expect(home.getAttribute("aria-labelledby")).toBe(homeTip?.id);

    const docs = screen.getByRole("link", { name: "Docs" });

    expect(docs.dataset.slot).toBe("sidebar-menu-button");
    expect(docs.hasAttribute("type")).toBe(false);
    expect(docs.getAttribute("aria-describedby")).toBeNull();

    const trigger = await screen.findByRole("button", {
      description: "",
      name: "Toggle sidebar",
    });

    expect(trigger.dataset.slot).toBe("sidebar-trigger");
    expect(trigger.getAttribute("aria-describedby")).toBeNull();
  });

  it("a sidebar trigger with a shortcut is described by its tooltip", async () => {
    render(
      <SidebarProvider>
        <SidebarTrigger kbd="⌘B" />
      </SidebarProvider>
    );

    await expect(
      screen.findByRole("button", {
        description: "Toggle sidebar⌘B",
        name: "Toggle sidebar",
      })
    ).resolves.toBeInstanceOf(Element);
  });

  it("a row whose tooltip carries a hidden shortcut is named by its label alone", async () => {
    render(
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip={
                    <>
                      New chat<Kbd aria-hidden>⌘O</Kbd>
                    </>
                  }
                >
                  New chat
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    );

    const row = await screen.findByRole("button", { name: "New chat" });

    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(row.getAttribute("aria-labelledby")).toMatch(/\S/u);

    const labels = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.component !== "more")
      .map((entry) => entry.label);

    expect(labels).toContain("New chat");
  });

  it("an agent finds every control and tooltip by name", async () => {
    render(
      <>
        <Save />
        <Nav />
      </>
    );
    await screen.findByRole("button", { name: "Save changes" });

    const entries = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.component !== "more");

    for (const entry of entries) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toMatch(/\S/u);
    }

    const labels = entries.map((entry) => entry.label);

    for (const label of ["Save changes", "Home", "Docs", "Toggle sidebar"]) {
      expect(labels, `${label} is missing from the snapshot`).toContain(label);
    }
  });
});
