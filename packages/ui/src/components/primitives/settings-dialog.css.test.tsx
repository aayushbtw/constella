import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import {
  SettingsDialog,
  SettingsDialogContent,
  SettingsDialogPage,
} from "./settings-dialog";

function scrollerOf(element: HTMLElement) {
  for (
    let parent = element.parentElement;
    parent !== null;
    parent = parent.parentElement
  ) {
    if (getComputedStyle(parent).overflowY === "auto") {
      return parent;
    }
  }

  return null;
}

describe("settings-dialog.css", () => {
  // jsdom's window is always 1024px wide, so this sees only the wide layout.
  it("beside the nav, only the page's content scrolls, so nothing passes under its header or the close button", () => {
    render(
      <SettingsDialog defaultOpen>
        <SettingsDialogContent>
          <SettingsDialogPage
            action={<button type="button">Invite</button>}
            description="Who can join."
            title="Members"
          >
            <p>Rows</p>
          </SettingsDialogPage>
        </SettingsDialogContent>
      </SettingsDialog>
    );

    expect(scrollerOf(screen.getByText("Rows"))).not.toBeNull();

    for (const pinned of [
      screen.getByRole("heading", { name: "Members" }),
      screen.getByText("Who can join."),
      screen.getByRole("button", { name: "Invite" }),
      screen.getByRole("button", { name: "Close" }),
    ]) {
      expect(scrollerOf(pinned), pinned.textContent).toBeNull();
    }
  });
});
