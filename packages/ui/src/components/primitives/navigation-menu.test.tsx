import { act, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { pressKeys } from "../../../test/keys";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./navigation-menu";

const agent = createAgent();

function Site() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="#introduction">
              Introduction
            </NavigationMenuLink>
            <NavigationMenuLink href="#installation">
              Installation
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="status">
          <NavigationMenuTrigger>Status</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="#done">
              <NavigationMenuLinkIcon>
                <svg />
              </NavigationMenuLinkIcon>
              Done
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink current href="#docs">
            Docs
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
      <NavigationMenuIndicator />
    </NavigationMenu>
  );
}

const trigger = (name: string) => screen.getByRole("button", { name });

const viewport = () =>
  document.querySelector<HTMLElement>("[data-slot='navigation-menu-viewport']");

const panelLinks = () =>
  [
    ...document.querySelectorAll(
      "[data-slot='navigation-menu-viewport'] [data-slot='navigation-menu-link']"
    ),
  ].map((link) => link.textContent);

function hover(element: HTMLElement) {
  fireEvent.pointerEnter(element, { pointerType: "mouse" });
  fireEvent.pointerMove(element, { pointerType: "mouse" });
}

// jsdom lays every box out at 0,0, so the pointer has to end up somewhere else.
const away = { clientX: 500, clientY: 500, pointerType: "mouse" };

function leave(element: HTMLElement) {
  fireEvent.pointerLeave(element, away);
  fireEvent.pointerMove(document.body, away);
}

async function wait(time: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(time);
  });
}

describe("navigation-menu", () => {
  afterEach(() => {
    if (vi.isFakeTimers()) {
      vi.runOnlyPendingTimers();
    }

    vi.useRealTimers();
  });

  it("the menu renders its own viewport, and a top-level link is the current page", () => {
    render(<Site />);

    expect(viewport()?.hidden).toBe(true);
    expect(
      screen.getByRole("link", { name: "Docs" }).getAttribute("aria-current")
    ).toBe("page");
    expect(trigger("Guides").getAttribute("aria-expanded")).toBe("false");
  });

  it("resting the pointer on a trigger opens its panel, and leaving closes it", async () => {
    vi.useFakeTimers();
    render(<Site />);
    hover(trigger("Guides"));
    await wait(100);

    expect(trigger("Guides").getAttribute("aria-expanded")).toBe("true");
    expect(panelLinks()).toStrictEqual(["Introduction", "Installation"]);
    expect(viewport()?.dataset.skipMotion).toBeUndefined();

    leave(trigger("Guides"));
    await wait(100);

    expect(trigger("Guides").getAttribute("aria-expanded")).toBe("false");
  });

  it("moving the pointer to another trigger switches panels and glides the viewport", async () => {
    vi.useFakeTimers();
    render(<Site />);
    hover(trigger("Guides"));
    await wait(100);

    expect(viewport()?.dataset.moving).toBeUndefined();

    hover(trigger("Status"));
    await wait(10);

    expect(trigger("Status").getAttribute("aria-expanded")).toBe("true");
    expect(viewport()?.dataset.moving).toBe("true");
    expect(
      document.querySelector<HTMLElement>(
        "[data-slot='navigation-menu-indicator']"
      )?.dataset.moving
    ).toBe("true");
    expect(panelLinks()).toContain("Done");

    await wait(300);

    expect(viewport()?.dataset.moving).toBeUndefined();
  });

  it("Enter opens a panel at once, arrows move through it, and Escape returns to the trigger", async () => {
    render(<Site />);
    act(() => {
      trigger("Guides").focus();
    });
    await pressKeys("Enter");

    expect(trigger("Guides").getAttribute("aria-expanded")).toBe("true");
    expect(viewport()?.dataset.skipMotion).toBe("true");
    expect(trigger("Guides").dataset.skipMotion).toBe("true");

    await pressKeys("ArrowDown");

    expect(document.activeElement?.textContent).toBe("Introduction");

    await pressKeys("ArrowDown");

    expect(document.activeElement?.textContent).toBe("Installation");

    await pressKeys("Escape");

    expect(trigger("Guides").getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger("Guides"));
  });

  it("a close by Escape or by focus leaving keeps the trigger's chevron instant, and a pointer close animates it", async () => {
    render(
      <>
        <Site />
        <button type="button">Outside</button>
      </>
    );
    act(() => {
      trigger("Guides").focus();
    });
    await pressKeys("Enter");
    await pressKeys("Escape");

    expect(trigger("Guides").getAttribute("aria-expanded")).toBe("false");
    expect(trigger("Guides").dataset.skipMotion).toBe("true");

    await pressKeys("Enter");
    act(() => {
      screen.getByRole("button", { name: "Outside" }).focus();
    });

    expect(trigger("Guides").getAttribute("aria-expanded")).toBe("false");
    expect(trigger("Guides").dataset.skipMotion).toBe("true");

    vi.useFakeTimers();
    hover(trigger("Guides"));
    await wait(100);
    leave(trigger("Guides"));
    await wait(100);

    expect(trigger("Guides").getAttribute("aria-expanded")).toBe("false");
    expect(trigger("Guides").dataset.skipMotion).toBeUndefined();
  });

  it("Right and Left move between the top-level items", async () => {
    render(<Site />);
    act(() => {
      trigger("Guides").focus();
    });
    await pressKeys("ArrowRight");

    expect(document.activeElement).toBe(trigger("Status"));

    await pressKeys("ArrowRight");

    expect(document.activeElement).toBe(
      screen.getByRole("link", { name: "Docs" })
    );

    await pressKeys("ArrowLeft");

    expect(document.activeElement).toBe(trigger("Status"));
  });

  it("a click on a panel link closes the menu", () => {
    render(<Site />);
    fireEvent.click(trigger("Status"));
    const done = screen.getByRole("link", { name: "Done" });

    expect(done.dataset.hasIcon).toBe("");

    fireEvent.click(done);

    expect(trigger("Status").getAttribute("aria-expanded")).toBe("false");
  });

  it("a menu nested in a panel renders no viewport, and its top-level links stay buttons", () => {
    render(
      <NavigationMenu aria-label="Main">
        <NavigationMenuList>
          <NavigationMenuItem value="components">
            <NavigationMenuTrigger>Components</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenu orientation="vertical">
                <NavigationMenuList>
                  <NavigationMenuItem value="overlays">
                    <NavigationMenuTrigger>Overlays</NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <NavigationMenuLink href="#dialog">
                        Dialog
                      </NavigationMenuLink>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <NavigationMenuLink href="#forms">Forms</NavigationMenuLink>
                  </NavigationMenuItem>
                </NavigationMenuList>
              </NavigationMenu>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#docs">Docs</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    );
    fireEvent.click(trigger("Components"));
    fireEvent.click(trigger("Overlays"));

    expect(
      document.querySelectorAll("[data-slot='navigation-menu-viewport']")
    ).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Forms" }).className).toBe(
      screen.getByRole("link", { name: "Docs" }).className
    );

    const dialog = screen.getByRole("link", { name: "Dialog" });

    expect(dialog.className).not.toBe(
      screen.getByRole("link", { name: "Docs" }).className
    );

    const panel = dialog.closest<HTMLElement>(
      "[data-slot='navigation-menu-content']"
    );

    expect(panel?.hidden).toBe(false);
    expect(panel?.parentElement?.dataset.slot).toBe("navigation-menu-item");
  });

  it("an agent finds the menu by its label, and every item by its trigger's name", async () => {
    render(<Site />);

    const entries = () =>
      agent
        .snapshot()
        .filter(
          (entry) =>
            entry.offPage !== true &&
            entry.component !== "more" &&
            entry.component !== "closed"
        );

    for (const entry of entries()) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toMatch(/\S/u);
    }

    const [menu] = entries();

    expect(menu?.component).toBe("navigation-menu");
    expect(menu?.label).toBe("Main");
    expect(menu?.items?.map((item) => item.label)).toStrictEqual([
      "Guides",
      "Status",
    ]);

    let result: Awaited<ReturnType<typeof agent.act>> | undefined;
    await act(async () => {
      result = await agent.act({
        steps: [{ action: "setValue", args: ["status"], ref: "Main" }],
      });
    });

    expect(result?.ok, result?.error?.message).toBe(true);
    expect(trigger("Status").getAttribute("aria-expanded")).toBe("true");
  });
});
