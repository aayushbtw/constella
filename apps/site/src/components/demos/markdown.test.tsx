import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { MarkdownStreamingDemo } from "./markdown";

const advance = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

const streamAgain = () =>
  screen.getByRole<HTMLButtonElement>("button", { name: "Stream again" });

describe(MarkdownStreamingDemo, () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    // jsdom runs requestAnimationFrame on setInterval, which would count as the demo's timer.
    vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) =>
      setTimeout(frame, 16)
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("streaming stops ticking at the end of the answer, and Stream again restarts it", () => {
    render(<MarkdownStreamingDemo />);

    expect(streamAgain().disabled).toBe(true);
    expect(vi.getTimerCount()).toBe(1);

    advance(10_000);

    expect(streamAgain().disabled).toBe(false);
    expect(screen.getByText(/Accounts that signed in/u)).toBeInstanceOf(
      Element
    );
    expect(vi.getTimerCount()).toBe(0);

    fireEvent.click(streamAgain());

    expect(streamAgain().disabled).toBe(true);
    expect(screen.queryByText(/Accounts that signed in/u)).toBeNull();
    expect(vi.getTimerCount()).toBe(1);

    advance(10_000);

    expect(screen.getByText(/Accounts that signed in/u)).toBeInstanceOf(
      Element
    );
    expect(vi.getTimerCount()).toBe(0);
  });

  it("unmounting mid-stream clears the timer", () => {
    const { unmount } = render(<MarkdownStreamingDemo />);
    advance(90);
    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
