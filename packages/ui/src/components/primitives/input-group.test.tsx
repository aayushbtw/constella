import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { useState } from "react";
import { describe, expect, it, onTestFinished, vi } from "vite-plus/test";

import { Field, FieldDescription, FieldLabel } from "./field";
import { Input } from "./input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupCopyButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
  InputGroupToggle,
} from "./input-group";

const agent = createAgent();

function Profile() {
  return (
    <>
      <Field name="website">
        <FieldLabel>Website</FieldLabel>
        <InputGroup size="sm">
          <InputGroupInput placeholder="example.com" />
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>Shown on your profile.</FieldDescription>
      </Field>
      <Field disabled>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" />
      </Field>
      <Field invalid>
        <FieldLabel>Bio</FieldLabel>
        <InputGroup>
          <InputGroupTextarea />
          <InputGroupAddon align="block-end">
            <InputGroupText>0 / 280</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Input aria-label="Search" size="lg" />
    </>
  );
}

interface ValueChange {
  source: string;
  value: string;
}

function Website({
  changes,
  reject = false,
}: {
  changes: ValueChange[];
  reject?: boolean;
}) {
  const [text, setText] = useState("old.dev");

  return (
    <InputGroup>
      <InputGroupInput
        aria-label="Website"
        onValueChange={(value, details) => {
          changes.push({ source: details.source, value });

          if (reject) {
            details.cancel();

            return;
          }

          setText(value);
        }}
        value={text}
      />
    </InputGroup>
  );
}

const website = () =>
  screen.getByRole<HTMLInputElement>("textbox", { name: "Website" });

function Favorite() {
  const [favorite, setFavorite] = useState(false);

  return (
    <InputGroup>
      <InputGroupInput aria-label="Website" />
      <InputGroupAddon align="inline-end">
        <InputGroupToggle
          aria-label="Favorite"
          onPressedChange={setFavorite}
          pressed={favorite}
        />
      </InputGroupAddon>
    </InputGroup>
  );
}

describe("input-group", () => {
  it("the control sits where the group's child selectors look for it", () => {
    render(<Profile />);
    const input = website();

    expect(input.dataset).toMatchObject({ slot: "input" });
    expect(input.parentElement?.dataset).toMatchObject({
      slot: "input-group-input",
    });
    expect(
      input.closest<HTMLElement>("[data-slot='input-group']")?.dataset.size
    ).toBe("sm");

    const bio = screen.getByRole("textbox", { name: "Bio" });

    expect(bio.dataset).toMatchObject({ slot: "textarea" });
    expect(bio.parentElement?.dataset).toMatchObject({ slot: "input-group" });

    const search = screen.getByRole("textbox", { name: "Search" });

    expect(
      search.closest<HTMLElement>("[data-slot='input-group']")?.dataset.size
    ).toBe("lg");
    expect(
      search.closest("[data-slot='input-group']")?.getAttribute("role")
    ).toBe("none");
  });

  it("a Field names, describes, disables and invalidates the group's control", () => {
    render(<Profile />);
    const input = website();

    expect(input.getAttribute("name")).toBe("website");
    expect(input.getAttribute("aria-describedby")).toBe(
      screen.getByText("Shown on your profile.").id
    );
    expect(
      screen
        .getByRole("textbox", { name: "Email" })
        .matches(":disabled[data-disabled]")
    ).toBe(true);
    expect(
      screen
        .getByRole("textbox", { name: "Bio" })
        .matches("[aria-invalid='true'][data-invalid]")
    ).toBe(true);
  });

  it("pressing an addon's text focuses the control", () => {
    render(<Profile />);
    fireEvent.click(screen.getByText("https://"));

    expect(document.activeElement).toBe(
      screen.getByRole("textbox", { name: "Website" })
    );

    fireEvent.click(screen.getByText("0 / 280"));

    expect(document.activeElement).toBe(
      screen.getByRole("textbox", { name: "Bio" })
    );
  });

  it("an agent finds every input by its label and fills it", async () => {
    render(<Profile />);

    const entries = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.component !== "more");

    for (const entry of entries) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toMatch(/\S/u);
    }

    expect(entries.map((entry) => entry.label)).toStrictEqual([
      "Website",
      "Email",
      "Bio",
      "Search",
    ]);

    const result = await agent.act({
      steps: [
        { action: "setValue", args: ["constella.dev"], ref: "Website" },
        { action: "setValue", args: ["Builds things."], ref: "Bio" },
      ],
    });

    expect(result.ok, result.error?.message).toBe(true);
    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Website" }).value
    ).toBe("constella.dev");
    expect(
      screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Bio" }).value
    ).toBe("Builds things.");
  });

  it("an agent's setValue reaches a controlled input's onValueChange as the agent's", async () => {
    const changes: ValueChange[] = [];
    render(<Website changes={changes} />);

    const result = await agent.act({
      steps: [{ action: "setValue", args: ["constella.dev"], ref: "Website" }],
    });

    expect(result.ok, result.error?.message).toBe(true);
    expect(changes).toStrictEqual([
      { source: "agent", value: "constella.dev" },
    ]);
    expect(website().value).toBe("constella.dev");
  });

  it("a controlled input whose onValueChange cancels the agent's setValue keeps its value and tells the agent", async () => {
    const changes: ValueChange[] = [];
    render(<Website changes={changes} reject />);

    const result = await agent.act({
      steps: [{ action: "setValue", args: ["constella.dev"], ref: "Website" }],
    });

    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("didn't take");
    expect(changes).toStrictEqual([
      { source: "agent", value: "constella.dev" },
    ]);
    expect(website().value).toBe("old.dev");
  });

  it("a toggle flips once per press and takes the addon's button inset", () => {
    render(<Favorite />);
    const favorite = screen.getByRole("button", { name: "Favorite" });

    expect(favorite.getAttribute("type")).toBe("button");
    expect(favorite.dataset).toMatchObject({
      inputGroupButton: "",
      size: "icon-xs",
      slot: "toggle",
    });
    expect(favorite.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(favorite);

    expect(favorite.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(favorite);

    expect(favorite.getAttribute("aria-pressed")).toBe("false");
  });

  it("a copy button takes the addon's button inset, keeps its name and announces the copy", async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(async () => {});
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    onTestFinished(() => {
      Reflect.deleteProperty(navigator, "clipboard");
    });
    render(
      <InputGroup>
        <InputGroupInput aria-label="Profile link" readOnly />
        <InputGroupAddon align="inline-end">
          <InputGroupCopyButton value="https://x.com/acme" />
        </InputGroupAddon>
      </InputGroup>
    );
    const copy = screen.getByRole("button", { name: "Copy" });

    expect(copy.dataset).toMatchObject({
      inputGroupButton: "",
      size: "icon-xs",
      slot: "copy-button",
    });

    fireEvent.click(copy);

    await vi.waitFor(() => {
      expect(
        screen.getAllByRole("status").map((region) => region.textContent)
      ).toContain("Copied");
    });

    expect(writeText).toHaveBeenCalledWith("https://x.com/acme");
    expect(screen.getByRole("button", { name: "Copy" })).toBe(copy);
  });

  it("an agent sees a toggle as one toggle entry", () => {
    render(<Favorite />);

    const entries = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.label === "Favorite");

    expect(entries.map((entry) => entry.component)).toStrictEqual(["toggle"]);
  });
});
