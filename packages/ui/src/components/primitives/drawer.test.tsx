import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import type { ComponentProps } from "react";
import { describe, expect, it, onTestFinished, vi } from "vite-plus/test";

import { Button } from "./button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  drawerSides,
} from "./drawer";
import { Field, FieldLabel } from "./field";
import { Input } from "./input";

const agent = createAgent();

function EditGoal(props: ComponentProps<typeof Drawer>) {
  return (
    <Drawer {...props}>
      <DrawerTrigger render={<Button variant="outline" />}>
        Edit goal
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHandle />
        <DrawerHeader>
          <DrawerTitle>Move goal</DrawerTitle>
          <DrawerDescription>Set your daily activity goal.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <Field>
            <FieldLabel>Calories</FieldLabel>
            <Input defaultValue="350" />
          </Field>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>
            Cancel
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

async function open() {
  const trigger = screen.getByRole("button", { name: "Edit goal" });
  fireEvent.click(trigger);
  const drawer = await screen.findByRole("dialog", { name: "Move goal" });

  return { drawer, trigger };
}

// jsdom lays nothing out and has no Web Animations, so snap points collapse to one without these.
function giveTheSheetASize() {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, 400, 700)
  );

  for (const key of ["clientHeight", "offsetHeight", "scrollHeight"] as const) {
    vi.spyOn(HTMLElement.prototype, key, "get").mockReturnValue(700);
  }

  for (const key of ["clientWidth", "offsetWidth"] as const) {
    vi.spyOn(HTMLElement.prototype, key, "get").mockReturnValue(400);
  }

  Object.defineProperty(Element.prototype, "animate", {
    configurable: true,
    value: () => ({
      addEventListener: () => {},
      cancel: () => {},
      commitStyles: () => {},
      finished: Promise.resolve(),
      pause: () => {},
      removeEventListener: () => {},
    }),
  });
  onTestFinished(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(Element.prototype, "animate");
  });
}

describe("drawer", () => {
  it("the trigger opens a drawer its title names and its description describes", async () => {
    render(<EditGoal />);
    const { drawer, trigger } = await open();

    expect(trigger.dataset.slot).toBe("drawer-trigger");
    expect(drawer.dataset.slot).toBe("drawer-content");
    expect(drawer.getAttribute("aria-describedby")).toBe(
      screen.getByText("Set your daily activity goal.").id
    );
  });

  it("it rises from the bottom by default", async () => {
    render(<EditGoal />);
    const { drawer } = await open();

    expect(drawer.dataset.side).toBe("bottom");
  });

  it.each(drawerSides)(
    '`side="%s"` on the root is the edge it comes from',
    async (side) => {
      render(<EditGoal side={side} />);
      const { drawer } = await open();

      expect(drawer.dataset.side).toBe(side);
    }
  );

  it("with snap points the handle is a Resize button that steps to the next one", async () => {
    giveTheSheetASize();
    const moves: string[] = [];
    render(
      <EditGoal
        onSnapPointChange={(point, { reason }) => {
          moves.push(`${point} ${reason}`);
        }}
        snapPoints={[0.5, 1]}
      />
    );
    const { drawer } = await open();

    expect(drawer.dataset.snapPoint).toBe("0.5");

    fireEvent.click(screen.getByRole("button", { name: "Resize" }));

    await waitFor(() => {
      expect(drawer.dataset.snapPoint).toBe("1");
    });

    expect(moves).toStrictEqual(["1 handle-press"]);
  });

  it("the handle's label can be renamed", async () => {
    render(
      <Drawer defaultOpen snapPoints={[0.5, 1]}>
        <DrawerContent>
          <DrawerHandle aria-label="Resize filters" />
          <DrawerTitle>Filters</DrawerTitle>
        </DrawerContent>
      </Drawer>
    );
    await screen.findByRole("dialog", { name: "Filters" });

    expect(
      screen.getByRole("button", { name: "Resize filters" }).dataset.slot
    ).toBe("drawer-handle");
  });

  it("with one snap point the handle is a decorative bar, not a button", async () => {
    render(<EditGoal />);
    const { drawer } = await open();

    expect(screen.queryByRole("button", { name: "Resize" })).toBeNull();

    const handle = drawer.querySelector("[data-slot='drawer-handle']");

    expect(handle?.tagName).toBe("DIV");
    expect(handle?.getAttribute("aria-hidden")).toBe("true");
  });

  it("a drag that starts in the body can move the drawer", async () => {
    render(<EditGoal />);
    await open();

    const body = screen
      .getByLabelText("Calories")
      .closest<HTMLElement>("[data-slot='drawer-body']");

    expect(body).not.toBeNull();
    expect(body?.dataset.drawerNoDrag).toBeUndefined();
  });

  it("Cancel closes it and returns focus to the trigger", async () => {
    render(<EditGoal />);
    const { trigger } = await open();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    expect(document.activeElement).toBe(trigger);
  });

  it("a modal drawer dims the page; one that leaves it usable renders no backdrop", async () => {
    const { unmount } = render(<EditGoal />);
    await open();

    expect(
      document.querySelector("[data-slot='drawer-backdrop']")
    ).not.toBeNull();

    unmount();

    render(<EditGoal modal={false} />);
    await open();

    expect(document.querySelector("[data-slot='drawer-backdrop']")).toBeNull();
  });

  it("a drawer opened from inside another marks the one beneath, and Escape closes only the top one", async () => {
    render(
      <Drawer>
        <DrawerTrigger>Account</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Account</DrawerTitle>
          <Drawer>
            <DrawerTrigger>Change password</DrawerTrigger>
            <DrawerContent>
              <DrawerTitle>Change password</DrawerTitle>
            </DrawerContent>
          </Drawer>
        </DrawerContent>
      </Drawer>
    );
    fireEvent.click(screen.getByRole("button", { name: "Account" }));
    const parent = await screen.findByRole("dialog", { name: "Account" });
    fireEvent.click(screen.getByRole("button", { name: "Change password" }));

    const child = await screen.findByRole("dialog", {
      name: "Change password",
    });

    await waitFor(() => {
      expect(parent.dataset.nestedOpen).toBe("");
    });

    expect(child.dataset.nested).toBe("");
    expect(parent.style.getPropertyValue("--drawer-stack")).not.toBe("");

    fireEvent.keyDown(child, { key: "Escape" });

    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Change password" })
      ).toBeNull();
    });

    expect(screen.getByRole("dialog", { name: "Account" })).toBe(parent);
  });

  it("an agent finds the drawer by its trigger, then names every control inside", async () => {
    render(<EditGoal snapPoints={[0.5, 1]} />);

    const closed = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.component !== "more");

    expect(closed.map((entry) => entry.label)).toContain("Edit goal");

    const opened = await agent.act({
      steps: [{ action: "setOpen", args: [true], ref: "Edit goal" }],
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

    const labels = entries.map((entry) => entry.label);

    for (const label of ["Move goal", "Calories", "Cancel"]) {
      expect(labels, `${label} is missing from the snapshot`).toContain(label);
    }

    const drawer = entries.find((entry) => entry.component === "drawer");

    expect(drawer?.buttons).toContain("Resize");
    expect(drawer?.actions).toContain("setSnapPoint");

    const pressed = await agent.act({
      steps: [{ action: "press", args: ["Cancel"], ref: "Move goal" }],
    });

    expect(pressed.ok, pressed.error?.message).toBe(true);

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });
});
