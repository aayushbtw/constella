import { act, render, screen } from "@testing-library/react";
import { settle } from "@ui-sdk/core/testing";
import { createAgent } from "@ui-sdk/react/agent";
import type { ReactElement } from "react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { pressKeys } from "../../../test/keys";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
} from "./carousel";

const agent = createAgent();
const width = 300;
const slides = [1, 2, 3, 4, 5];

const slotOf = (element: Element) =>
  element instanceof HTMLElement ? element.dataset.slot : undefined;

const indexOf = (element: Element) =>
  [...(element.parentElement?.children ?? [])].indexOf(element);

async function renderSettled(ui: ReactElement) {
  const view = render(ui);
  await act(settle);

  return view;
}

function Featured({ defaultPage }: { defaultPage?: number }) {
  return (
    <Carousel aria-label="Featured" defaultPage={defaultPage}>
      <CarouselContent>
        {slides.map((slide) => (
          <CarouselItem key={slide}>Slide {slide}</CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselPlayToggle />
    </Carousel>
  );
}

function activeSlide() {
  return screen
    .getAllByRole("group", { hidden: true })
    .filter((slide) => Object.hasOwn(slide.dataset, "active"))
    .map((slide) => slide.getAttribute("aria-label"));
}

async function press(name: string) {
  act(() => {
    screen.getByRole("button", { name }).click();
  });
  await act(settle);
}

async function pageWithKeys(...keys: string[]) {
  act(() => {
    document
      .querySelector<HTMLElement>("[data-slot='carousel-viewport']")
      ?.focus();
  });
  await pressKeys(...keys);
  await act(settle);
}

describe("carousel", () => {
  // jsdom has no layout, so each slide is one viewport wide, side by side in the text's direction.
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(
      function clientWidth(this: HTMLElement) {
        return slotOf(this) === "carousel-viewport" ? width : 0;
      }
    );
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(
      function scrollWidth(this: HTMLElement) {
        return slotOf(this) === "carousel-viewport"
          ? width * this.querySelectorAll("[data-slot='carousel-item']").length
          : 0;
      }
    );
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(
      function offsetLeft(this: HTMLElement) {
        if (slotOf(this) !== "carousel-item") {
          return 0;
        }

        const flow = this.closest("[dir='rtl']") ? -1 : 1;

        return flow * indexOf(this) * width;
      }
    );
    const computed = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation(
      (element, pseudo) => {
        const style = computed(element, pseudo);

        if (slotOf(element) === "carousel-item") {
          Object.defineProperty(style, "width", { value: `${width}px` });
        }

        return style;
      }
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("slides are groups named by position inside the carousel's region", async () => {
    await renderSettled(<Featured />);
    const region = screen.getByRole("region", { name: "Featured" });

    expect(
      screen
        .getAllByRole("group", { hidden: true })
        .map((slide) => slide.getAttribute("aria-label"))
    ).toStrictEqual(["1 of 5", "2 of 5", "3 of 5", "4 of 5", "5 of 5"]);

    for (const slide of screen.getAllByRole("group", { hidden: true })) {
      expect(region.contains(slide)).toBe(true);
    }

    expect(activeSlide()).toStrictEqual(["1 of 5"]);
  });

  it("Next shows the next slide and Previous goes back, disabled but focusable on the first", async () => {
    await renderSettled(<Featured />);
    const previous = screen.getByRole("button", { name: "Previous slide" });
    const next = screen.getByRole("button", { name: "Next slide" });

    expect(previous.getAttribute("aria-disabled")).toBe("true");
    expect(previous.tabIndex).toBe(0);

    await press("Next slide");

    expect(activeSlide()).toStrictEqual(["2 of 5"]);
    expect(previous.getAttribute("aria-disabled")).not.toBe("true");

    await press("Previous slide");

    expect(activeSlide()).toStrictEqual(["1 of 5"]);
    expect(next.getAttribute("aria-disabled")).not.toBe("true");
  });

  it("Next is disabled on the last slide and stays focusable", async () => {
    await renderSettled(<Featured defaultPage={4} />);
    await press("Next slide");
    const next = screen.getByRole("button", { name: "Next slide" });

    expect(activeSlide()).toStrictEqual(["5 of 5"]);
    expect(next.getAttribute("aria-disabled")).toBe("true");
    expect(next.tabIndex).toBe(0);
  });

  it("ArrowRight and ArrowLeft in the viewport page through the slides", async () => {
    await renderSettled(<Featured />);
    await pageWithKeys("ArrowRight");

    expect(activeSlide()).toStrictEqual(["2 of 5"]);

    await pageWithKeys("ArrowLeft");

    expect(activeSlide()).toStrictEqual(["1 of 5"]);
  });

  it("right to left, ArrowLeft shows the next slide", async () => {
    await renderSettled(
      <div dir="rtl">
        <Featured />
      </div>
    );
    await pageWithKeys("ArrowLeft");

    expect(activeSlide()).toStrictEqual(["2 of 5"]);

    await pageWithKeys("ArrowRight");

    expect(activeSlide()).toStrictEqual(["1 of 5"]);
  });

  it("the play toggle's name says what pressing it does", async () => {
    await renderSettled(<Featured />);
    await press("Play slides");

    expect(screen.getByRole("button", { name: "Pause slides" })).toBeInstanceOf(
      Element
    );
  });

  it("an agent finds the carousel by its name and sets its page", async () => {
    await renderSettled(<Featured />);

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
    ).toStrictEqual([{ component: "carousel", label: "Featured" }]);

    let result: Awaited<ReturnType<typeof agent.act>> | undefined;
    await act(async () => {
      result = await agent.act({
        steps: [{ action: "setPage", args: [3], ref: "Featured" }],
      });
    });
    await act(settle);

    expect(result?.ok, result?.error?.message).toBe(true);
    expect(activeSlide()).toStrictEqual(["3 of 5"]);
  });
});
