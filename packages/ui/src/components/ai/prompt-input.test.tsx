import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { separator } from "@ui-sdk/core/separator";
import { mount, setPlatform } from "@ui-sdk/core/testing";
import { createAgent } from "@ui-sdk/react/agent";
import { StrictMode, useState } from "react";
import type { ReactNode } from "react";
import { afterAll, describe, expect, it, vi } from "vite-plus/test";

import { InputGroupButton } from "@/components/primitives/input-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/primitives/tooltip";

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentGroup,
  AttachmentTitle,
} from "./attachment";
import {
  PromptInput,
  PromptInputCommand,
  PromptInputCommandContent,
  PromptInputCommandEmpty,
  PromptInputCommandItem,
  PromptInputCommandItemIcon,
  PromptInputCommandList,
  PromptInputCommandTextarea,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "./prompt-input";
import type { PromptInputCommandProps, PromptInputState } from "./prompt-input";

const agent = createAgent();

// Trigger Menu ignores untrusted events, so a throwaway primitive's view types, presses keys and clicks for real.
const driver = mount(separator, {}, "<root></root>");

async function type(text: string) {
  await act(async () => {
    await driver.type(text);
    await driver.settle();
  });
}

async function press(key: string) {
  await act(async () => {
    await driver.keys(key);
    await driver.settle();
  });
}

async function click(element: Element) {
  await act(async () => {
    await driver.click(element);
    await driver.settle();
  });
}

const commands = [
  { label: "Summarize", value: "summarize" },
  { label: "Weekly report", value: "weekly-report" },
  { label: "Draft an email", value: "draft-email" },
  { label: "Translate", value: "translate" },
];

const triggers: PromptInputCommandProps["triggers"] = [
  { boundary: "start", char: "/", insert: (item) => `/${item.value} ` },
];

function CommandComposer({
  empty = false,
  onSubmit,
}: {
  empty?: boolean;
  onSubmit?: (text: string) => void;
}) {
  const [text, setText] = useState("");

  return (
    <PromptInputCommand triggers={triggers}>
      <PromptInput
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit?.(text);
          setText("");
        }}
      >
        <PromptInputCommandTextarea
          aria-label="Message"
          onValueChange={setText}
          value={text}
        />
        <PromptInputFooter>
          <PromptInputSubmit disabled={text.trim() === ""} />
        </PromptInputFooter>
      </PromptInput>
      <PromptInputCommandContent>
        {empty && (
          <PromptInputCommandEmpty>No commands found.</PromptInputCommandEmpty>
        )}
        <PromptInputCommandList>
          {commands.map((command) => (
            <PromptInputCommandItem key={command.value} value={command.value}>
              <PromptInputCommandItemIcon>
                <svg>
                  <title>Icon</title>
                </svg>
              </PromptInputCommandItemIcon>
              {command.label}
            </PromptInputCommandItem>
          ))}
        </PromptInputCommandList>
      </PromptInputCommandContent>
    </PromptInputCommand>
  );
}

const box = () =>
  screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Message" });

function renderComposer(props: { empty?: boolean } = {}) {
  const onSubmit = vi.fn<(text: string) => void>();
  render(<CommandComposer {...props} onSubmit={onSubmit} />);
  box().focus();

  return onSubmit;
}

function accessibleOptions() {
  const names = new Map<Element, string>();

  return screen
    .queryAllByRole("option", {
      name: (name, option) => {
        names.set(option, name);

        return true;
      },
    })
    .map((option) => ({
      highlighted: Object.hasOwn(option.dataset, "highlighted"),
      name: names.get(option),
    }));
}

const options = () => accessibleOptions().map((option) => option.name);

const highlighted = () =>
  accessibleOptions().find((option) => option.highlighted)?.name;

const isOpen = () => screen.queryAllByRole("listbox").length > 0;

const send = () =>
  screen.getByRole<HTMLButtonElement>("button", { name: "Send" });

function Submit({
  disabled,
  onStop,
  onSubmit,
  state,
}: {
  disabled?: boolean;
  onStop?: () => void;
  onSubmit: () => void;
  state: PromptInputState;
}) {
  return (
    <PromptInput
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <PromptInputTextarea aria-label="Message" />
      <PromptInputFooter>
        <PromptInputSubmit disabled={disabled} onStop={onStop} state={state} />
      </PromptInputFooter>
    </PromptInput>
  );
}

const buttonRef = (label: string) =>
  agent
    .snapshot()
    .find(
      (entry) =>
        entry.offPage !== true &&
        entry.component === "button" &&
        entry.label === label
    )?.ref;

// ui-sdk retires an unmounted part's ref a microtask later, so each swap settles as it would on a page.
async function swapTo(rerender: (ui: ReactNode) => void, ui: ReactNode) {
  await act(async () => {
    rerender(ui);
    await Promise.resolve();
  });
}

const onPage = () =>
  agent
    .snapshot()
    .filter((entry) => entry.offPage !== true && entry.component !== "more");

function expectNamedExactly(expected: string[]) {
  for (const entry of onPage()) {
    expect(entry.label, `${entry.component} ${entry.ref} has no name`).toMatch(
      /\S/u
    );
  }

  expect(
    onPage()
      .map((entry) => `${entry.component} ${entry.label}`)
      .toSorted()
  ).toStrictEqual(expected.toSorted());
}

const noFiles: string[] = [];

function Composer({
  files: initialFiles = noFiles,
  onAttach,
  onSubmit,
}: {
  files?: string[];
  onAttach?: () => void;
  onSubmit?: (text: string) => void;
}) {
  const [files, setFiles] = useState(initialFiles);
  const [text, setText] = useState("");

  return (
    <PromptInput
      onSubmit={(event) => {
        event.preventDefault();

        if (text.trim() === "") {
          return;
        }

        onSubmit?.(text);
        setText("");
      }}
    >
      {files.length > 0 && (
        <PromptInputHeader>
          <AttachmentGroup>
            {files.map((file) => (
              <Attachment key={file} size="sm">
                <AttachmentContent>
                  <AttachmentTitle>{file}</AttachmentTitle>
                </AttachmentContent>
                <AttachmentActions>
                  <AttachmentAction
                    aria-label={`Remove ${file}`}
                    onClick={() => {
                      setFiles(files.filter((other) => other !== file));
                    }}
                  >
                    x
                  </AttachmentAction>
                </AttachmentActions>
              </Attachment>
            ))}
          </AttachmentGroup>
        </PromptInputHeader>
      )}
      <PromptInputTextarea
        aria-label="Message"
        onChange={(event) => {
          setText(event.target.value);
        }}
        value={text}
      />
      <PromptInputFooter>
        <PromptInputTools>
          <InputGroupButton
            aria-label="Attach"
            onClick={onAttach}
            size="icon-sm"
          >
            +
          </InputGroupButton>
        </PromptInputTools>
        <PromptInputSubmit disabled={text.trim() === ""} />
      </PromptInputFooter>
    </PromptInput>
  );
}

// The driver's keys don't edit text, so this deletes a character the way a browser's Backspace does.
async function backspace() {
  await act(async () => {
    const field = box();
    const end = field.selectionEnd;
    const init = { inputType: "deleteContentBackward", bubbles: true };

    if (
      field.dispatchEvent(
        new InputEvent("beforeinput", { ...init, cancelable: true })
      )
    ) {
      field.setRangeText("", Math.max(0, end - 1), end, "end");
      field.dispatchEvent(new InputEvent("input", init));
    }

    await driver.settle();
  });
}

async function sendPrompt(prompt: string) {
  await type(prompt);
  await press("Enter");
}

function ChatComposer({
  onSubmit,
  state,
}: {
  onSubmit: (text: string) => void;
  state: PromptInputState;
}) {
  const [text, setText] = useState("");

  return (
    <PromptInput
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(text);
        setText("");
      }}
    >
      <PromptInputTextarea
        aria-label="Message"
        onValueChange={setText}
        value={text}
      />
      <PromptInputFooter>
        <PromptInputSubmit disabled={text.trim() === ""} state={state} />
      </PromptInputFooter>
    </PromptInput>
  );
}

interface ValueChange {
  source: string;
  value: string;
}

function Draft({
  changes,
  reject = false,
}: {
  changes: ValueChange[];
  reject?: boolean;
}) {
  const [text, setText] = useState("Hello");

  return (
    <PromptInput>
      <PromptInputTextarea
        aria-label="Message"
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
    </PromptInput>
  );
}

describe("prompt-input", () => {
  afterAll(() => {
    driver.unmount();
  });

  it("Enter submits the form; Shift+Enter and Enter while an IME composes don't", () => {
    const onSubmit = vi.fn<() => void>();
    render(
      <PromptInput
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <PromptInputTextarea aria-label="Message" />
      </PromptInput>
    );

    fireEvent.keyDown(box(), { key: "Enter", shiftKey: true });
    fireEvent.keyDown(box(), { isComposing: true, key: "Enter" });

    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.keyDown(box(), { key: "Enter" });

    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it.each([
    ["apple", { metaKey: true }, false],
    ["apple", { ctrlKey: true }, true],
    ["other", { ctrlKey: true }, false],
    ["other", { altKey: true }, false],
    ["other", { metaKey: true }, true],
  ] as const)(
    "on %s, Enter with %o submits: %s",
    (platform, modifier, submits) => {
      setPlatform(platform);

      try {
        const onSubmit = vi.fn<() => void>();
        render(
          <PromptInput
            onSubmit={(event) => {
              event.preventDefault();
              onSubmit();
            }}
          >
            <PromptInputTextarea aria-label="Message" />
          </PromptInput>
        );

        fireEvent.keyDown(box(), { key: "Enter", ...modifier });

        expect(onSubmit).toHaveBeenCalledTimes(submits ? 1 : 0);
      } finally {
        setPlatform("other");
      }
    }
  );

  it("a caller's onKeyDown that prevents default keeps Enter from submitting", () => {
    const onSubmit = vi.fn<() => void>();
    render(
      <PromptInput
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <PromptInputTextarea
          aria-label="Message"
          onKeyDown={(event) => {
            event.preventDefault();
          }}
        />
      </PromptInput>
    );

    fireEvent.keyDown(box(), { key: "Enter" });

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("/ lists every command, named by its text and not its icon, with the first highlighted", async () => {
    renderComposer();
    await type("/");

    expect(options()).toStrictEqual([
      "Summarize",
      "Weekly report",
      "Draft an email",
      "Translate",
    ]);
    expect(highlighted()).toBe("Summarize");
  });

  it("filtering ignores a command's icon", async () => {
    renderComposer();
    await type("/icon");

    expect(isOpen()).toBe(false);
  });

  it("typing after / keeps the commands that contain it", async () => {
    renderComposer();
    await type("/tr");

    expect(options()).toStrictEqual(["Translate"]);
    expect(highlighted()).toBe("Translate");
  });

  it("Enter inserts the highlighted command into the draft instead of submitting", async () => {
    const onSubmit = renderComposer();
    await type("/tr");
    await press("Enter");

    expect(box().value).toBe("/translate ");
    expect(send().disabled).toBe(false);
    expect(isOpen()).toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("a click on a command inserts it and keeps focus in the textarea", async () => {
    renderComposer();
    await type("/");
    await click(screen.getByRole("option", { name: "Draft an email" }));

    expect(box().value).toBe("/draft-email ");
    expect(document.activeElement).toBe(box());
  });

  it("Tab picks the highlighted command", async () => {
    const onSubmit = renderComposer();
    await type("/su");
    await press("Tab");

    expect(box().value).toBe("/summarize ");
    expect(document.activeElement).toBe(box());
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("Escape closes the list and keeps the text, then Enter submits it", async () => {
    const onSubmit = renderComposer();
    await type("/tr");
    await press("Escape");

    expect(isOpen()).toBe(false);
    expect(box().value).toBe("/tr");

    await press("Enter");

    expect(onSubmit.mock.calls).toStrictEqual([["/tr"]]);
  });

  it("without an empty message, a query that matches nothing closes the list and Enter submits", async () => {
    const onSubmit = renderComposer();
    await type("/zz");

    expect(isOpen()).toBe(false);

    await press("Enter");

    expect(onSubmit.mock.calls).toStrictEqual([["/zz"]]);
  });

  it("with an empty message, a query that matches nothing shows it and Enter doesn't submit", async () => {
    const onSubmit = renderComposer({ empty: true });
    await type("/zz");

    expect(screen.getByText("No commands found.")).toBeInstanceOf(Element);

    await press("Enter");

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each([
    ["apple", "Meta+Enter"],
    ["apple", "Control+Enter"],
    ["other", "Control+Enter"],
    ["other", "Meta+Enter"],
  ] as const)(
    "on %s, %s with the list open neither picks nor submits",
    async (platform, keys) => {
      setPlatform(platform);

      try {
        const onSubmit = renderComposer();
        await type("/tr");
        await press(keys);

        expect(box().value).toBe("/tr");
        expect(onSubmit).not.toHaveBeenCalled();
      } finally {
        setPlatform("other");
      }
    }
  );

  it("on other, Meta+Enter once Esc closes the list submits the draft", async () => {
    const onSubmit = renderComposer();
    await type("/tr");
    await press("Escape");
    await press("Meta+Enter");

    expect(onSubmit.mock.calls).toStrictEqual([["/tr"]]);
    expect(box().value).toBe("");
  });

  it("the list opens as one popup, as wide as the composer", async () => {
    const popups = new Set<Element>();

    const observer = new MutationObserver((records) => {
      for (const node of records.flatMap((record) => [...record.addedNodes])) {
        if (node instanceof Element) {
          for (const popup of [node, ...node.querySelectorAll("*")]) {
            if (popup.matches("[data-slot='trigger-menu-content']")) {
              popups.add(popup);
            }
          }
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    render(
      <StrictMode>
        <CommandComposer />
      </StrictMode>
    );
    const composer = box().closest("[data-slot='input-group']");

    if (!(composer instanceof HTMLElement)) {
      throw new TypeError("The textarea isn't in the composer's input group.");
    }

    composer.getBoundingClientRect = () => new DOMRect(0, 300, 480, 100);
    box().focus();

    await type("/");
    observer.disconnect();

    expect(popups.size).toBe(1);

    const [popup] = popups;

    expect(popup?.isConnected).toBe(true);
    expect(
      popup instanceof HTMLElement &&
        popup.style.getPropertyValue("--anchor-width")
    ).toBe("480px");
  });

  it("a screen reader hears how many commands match", async () => {
    renderComposer();
    await type("/");

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain("4 suggestions");
    });
  });

  it("while streaming, the submit button is Stop: a press calls onStop and doesn't submit", async () => {
    const onStop = vi.fn<() => void>();
    const onSubmit = vi.fn<() => void>();
    render(<Submit onStop={onStop} onSubmit={onSubmit} state="streaming" />);

    await click(screen.getByRole("button", { name: "Stop" }));

    expect(onStop).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("while streaming, Stop takes the caller's render but keeps its own name and press", async () => {
    const onClick = vi.fn<() => void>();
    const onStop = vi.fn<() => void>();
    const onSubmit = vi.fn<() => void>();
    render(
      <Tooltip delay={0}>
        <PromptInput
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <PromptInputSubmit
            aria-label="Send message"
            onClick={onClick}
            onStop={onStop}
            render={<TooltipTrigger />}
            state="streaming"
          />
        </PromptInput>
        <TooltipContent>Stops the answer</TooltipContent>
      </Tooltip>
    );
    const stop = await screen.findByRole("button", { name: "Stop" });

    fireEvent.pointerEnter(stop, { pointerType: "mouse" });
    fireEvent.pointerMove(stop, { pointerType: "mouse" });
    const tooltip = await screen.findByRole("tooltip");

    expect(tooltip.textContent).toBe("Stops the answer");

    await click(stop);

    expect(onStop).toHaveBeenCalledOnce();
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("Send and Stop are separate refs, and Send keeps its ref across a stream", async () => {
    const { rerender } = render(
      <Submit onStop={() => {}} onSubmit={() => {}} state="ready" />
    );

    const sendBefore = buttonRef("Send");

    await swapTo(
      rerender,
      <Submit onStop={() => {}} onSubmit={() => {}} state="streaming" />
    );
    const stop = buttonRef("Stop");

    await swapTo(
      rerender,
      <Submit onStop={() => {}} onSubmit={() => {}} state="ready" />
    );
    const sendAfter = buttonRef("Send");

    expect(sendBefore).toMatch(/\S/u);
    expect(stop).toMatch(/\S/u);
    expect(stop).not.toBe(sendBefore);
    expect(sendAfter).toBe(sendBefore);
  });

  it("an agent pressing Send's ref while streaming doesn't stop the stream", async () => {
    const onStop = vi.fn<() => void>();
    const onSubmit = vi.fn<() => void>();

    const { rerender } = render(
      <Submit onStop={onStop} onSubmit={onSubmit} state="ready" />
    );

    const sendRef = buttonRef("Send");

    expect(sendRef).toMatch(/\S/u);

    rerender(<Submit onStop={onStop} onSubmit={onSubmit} state="streaming" />);
    await agent.act({ steps: [{ action: "press", ref: sendRef ?? "" }] });

    expect(onStop).not.toHaveBeenCalled();
  });

  it("while streaming, an agent sees Stop and no leftover Send", async () => {
    const { rerender } = render(<Submit onSubmit={() => {}} state="ready" />);
    agent.snapshot();

    await swapTo(rerender, <Submit onSubmit={() => {}} state="streaming" />);

    expect(
      agent
        .snapshot()
        .map(
          (entry) =>
            `${entry.component} ${entry.label}${entry.offPage === true ? " (off page)" : ""}`
        )
        .toSorted()
    ).toStrictEqual(["button Stop", "textarea Message"]);
  });

  it("focus on Send moves to Stop when the stream starts", async () => {
    const { rerender } = render(<Submit onSubmit={() => {}} state="ready" />);
    send().focus();

    await swapTo(rerender, <Submit onSubmit={() => {}} state="streaming" />);

    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Stop" })
    );
  });

  it("focus on Stop moves to the textarea when Send comes back disabled", async () => {
    const { rerender } = render(
      <Submit disabled onSubmit={() => {}} state="streaming" />
    );

    screen.getByRole<HTMLButtonElement>("button", { name: "Stop" }).focus();

    await swapTo(
      rerender,
      <Submit disabled onSubmit={() => {}} state="ready" />
    );

    expect(send().disabled).toBe(true);
    expect(document.activeElement).toBe(box());
  });

  it("focus in the textarea stays there as Send and Stop swap", async () => {
    const { rerender } = render(<Submit onSubmit={() => {}} state="ready" />);
    box().focus();

    await swapTo(rerender, <Submit onSubmit={() => {}} state="streaming" />);

    expect(document.activeElement).toBe(box());

    await swapTo(rerender, <Submit onSubmit={() => {}} state="ready" />);

    expect(document.activeElement).toBe(box());
  });

  it("a custom stopLabel names Stop", () => {
    render(
      <PromptInput>
        <PromptInputSubmit state="streaming" stopLabel="Stop answering" />
      </PromptInput>
    );

    expect(
      screen.getByRole("button", { name: "Stop answering" })
    ).toBeInstanceOf(Element);
  });

  it("once submitted, the submit button is busy", () => {
    render(<Submit onSubmit={() => {}} state="submitted" />);

    expect(send().getAttribute("aria-busy")).toBe("true");
  });

  it.each([
    ["ready", "Send"],
    ["submitted", "Send"],
    ["streaming", "Stop"],
  ] as const)("while %s, %s writes the state as data-state", (state, name) => {
    render(<Submit onSubmit={() => {}} state={state} />);

    expect(screen.getByRole("button", { name }).dataset.state).toBe(state);
  });

  it("a disabled submit button doesn't submit", async () => {
    const onSubmit = vi.fn<() => void>();
    render(<Submit disabled onSubmit={onSubmit} state="ready" />);

    await click(send());

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("an agent finds the message field, its command menu and Send by name", () => {
    render(<CommandComposer />);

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
      entries.map((entry) => `${entry.component} ${entry.label}`).toSorted()
    ).toStrictEqual([
      "button Send",
      "textarea Message",
      "trigger-menu Message",
    ]);
  });

  it("an agent writes a message, attaches and sends it", async () => {
    const onAttach = vi.fn<() => void>();
    const onSubmit = vi.fn<(text: string) => void>();
    render(<Composer onAttach={onAttach} onSubmit={onSubmit} />);
    expectNamedExactly(["button Attach", "button Send", "textarea Message"]);

    const result = await agent.act({
      steps: [
        { action: "setValue", args: ["Summarize Q3"], ref: "Message" },
        { action: "press", ref: "Attach" },
        { action: "press", ref: "Send" },
      ],
    });

    expect(result.ok, result.error?.message).toBe(true);
    expect(onAttach).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls).toStrictEqual([["Summarize Q3"]]);
    expect(box().value).toBe("");
  });

  it("an agent finds each attachment's Remove by name and removes one", async () => {
    render(<Composer files={["q3-report.xlsx", "brand-guidelines.pdf"]} />);
    expectNamedExactly([
      "button Attach",
      "button Remove brand-guidelines.pdf",
      "button Remove q3-report.xlsx",
      "button Send",
      "textarea Message",
    ]);

    const result = await agent.act({
      steps: [{ action: "press", ref: "Remove q3-report.xlsx" }],
    });

    expect(result.ok, result.error?.message).toBe(true);
    expect(screen.queryByText("q3-report.xlsx")).toBeNull();
    expect(screen.getByText("brand-guidelines.pdf")).toBeInstanceOf(Element);
  });

  it("an agent's setValue on Message lands on the textarea, not the command menu that shares its name", async () => {
    const onSubmit = vi.fn<(text: string) => void>();
    render(<CommandComposer onSubmit={onSubmit} />);

    const result = await agent.act({
      steps: [
        { action: "setValue", args: ["Translate this"], ref: "Message" },
        { action: "press", ref: "Send" },
      ],
    });

    expect(result.ok, result.error?.message).toBe(true);
    expect(onSubmit.mock.calls).toStrictEqual([["Translate this"]]);
  });

  it("ArrowUp brings back earlier prompts, newest first, and ArrowDown returns to the draft", async () => {
    const onSubmit = vi.fn<(text: string) => void>();
    render(<Composer onSubmit={onSubmit} />);
    box().focus();
    await sendPrompt("Summarize Q3");
    await sendPrompt("Draft an email");

    expect(onSubmit.mock.calls).toStrictEqual([
      ["Summarize Q3"],
      ["Draft an email"],
    ]);

    await type("Half a thought");
    await press("ArrowUp");

    expect(box().value).toBe("Draft an email");

    await press("ArrowUp");

    expect(box().value).toBe("Summarize Q3");

    await press("ArrowDown");

    expect(box().value).toBe("Draft an email");

    await press("ArrowDown");

    expect(box().value).toBe("Half a thought");
  });

  it("a recalled prompt sends like a typed one", async () => {
    const onSubmit = vi.fn<(text: string) => void>();
    render(<Composer onSubmit={onSubmit} />);
    box().focus();
    await sendPrompt("Summarize Q3");

    await press("ArrowUp");

    expect(send().disabled).toBe(false);

    await press("Enter");

    expect(onSubmit.mock.calls).toStrictEqual([
      ["Summarize Q3"],
      ["Summarize Q3"],
    ]);
  });

  it("resending the newest prompt records it once and starts the history again from it", async () => {
    const onSubmit = vi.fn<(text: string) => void>();
    render(<Composer onSubmit={onSubmit} />);
    box().focus();
    await sendPrompt("Summarize Q3");
    await sendPrompt("Draft an email");
    await press("ArrowUp");

    expect(box().value).toBe("Draft an email");

    await press("Enter");

    expect(onSubmit.mock.calls).toStrictEqual([
      ["Summarize Q3"],
      ["Draft an email"],
      ["Draft an email"],
    ]);

    await press("ArrowUp");

    expect(box().value).toBe("Draft an email");

    await press("ArrowUp");

    expect(box().value).toBe("Summarize Q3");

    await press("ArrowUp");

    expect(box().value).toBe("Summarize Q3");

    await press("ArrowDown");

    expect(box().value).toBe("Draft an email");

    await press("ArrowDown");

    expect(box().value).toBe("");

    await press("ArrowDown");

    expect(box().value).toBe("");
  });

  it.each(["submitted", "streaming"] as const)(
    "while %s, Enter neither sends nor records, so a prompt deleted afterwards stays out of the history",
    async (state) => {
      const onSubmit = vi.fn<(text: string) => void>();

      const { rerender } = render(
        <ChatComposer onSubmit={onSubmit} state="ready" />
      );

      box().focus();
      await sendPrompt("Summarize Q3");

      rerender(<ChatComposer onSubmit={onSubmit} state={state} />);
      await sendPrompt("R");

      expect(box().value).toBe("R");

      await backspace();

      expect(box().value).toBe("");

      rerender(<ChatComposer onSubmit={onSubmit} state="ready" />);

      expect(onSubmit.mock.calls).toStrictEqual([["Summarize Q3"]]);

      await press("ArrowUp");

      expect(box().value).toBe("Summarize Q3");

      await press("ArrowUp");

      expect(box().value).toBe("Summarize Q3");
    }
  );

  it("an uncontrolled prompt cleared with the form's reset joins the history", async () => {
    render(
      <PromptInput
        onSubmit={(event) => {
          event.preventDefault();
          event.currentTarget.reset();
        }}
      >
        <PromptInputTextarea aria-label="Message" />
      </PromptInput>
    );
    box().focus();
    await sendPrompt("Summarize Q3");

    expect(box().value).toBe("");

    await press("ArrowUp");

    expect(box().value).toBe("Summarize Q3");
  });

  it("ArrowUp on a later line of a multi-line draft moves the caret, not the history", async () => {
    render(<Composer />);
    box().focus();
    await sendPrompt("Summarize Q3");

    await type("First line\nsecond line");
    await press("ArrowUp");

    expect(box().value).toBe("First line\nsecond line");

    box().setSelectionRange(5, 5);
    await press("ArrowUp");

    expect(box().value).toBe("Summarize Q3");
  });

  it("while the command list is open, ArrowUp moves its highlight and leaves the draft", async () => {
    renderComposer();
    await sendPrompt("Summarize Q3");

    await type("/");

    expect(highlighted()).toBe("Summarize");

    await press("ArrowUp");

    expect(box().value).toBe("/");
    expect(highlighted()).toBe("Translate");

    await press("Escape");
    await press("ArrowUp");

    expect(box().value).toBe("Summarize Q3");
  });

  it("each prompt input keeps its own history", async () => {
    render(
      <>
        <Composer />
        <Composer />
      </>
    );

    const [first, second] = screen.getAllByRole<HTMLTextAreaElement>(
      "textbox",
      {
        name: "Message",
      }
    );

    first?.focus();
    await sendPrompt("Summarize Q3");

    second?.focus();
    await press("ArrowUp");

    expect(second?.value).toBe("");
  });

  it("an agent's setValue reaches a controlled textarea's onValueChange as the agent's", async () => {
    const changes: ValueChange[] = [];
    render(<Draft changes={changes} />);

    const result = await agent.act({
      steps: [{ action: "setValue", args: ["Summarize Q3"], ref: "Message" }],
    });

    expect(result.ok, result.error?.message).toBe(true);
    expect(changes).toStrictEqual([{ source: "agent", value: "Summarize Q3" }]);
    expect(box().value).toBe("Summarize Q3");
  });

  it("a controlled textarea whose onValueChange cancels the agent's setValue keeps its text and tells the agent", async () => {
    const changes: ValueChange[] = [];
    render(<Draft changes={changes} reject />);

    const result = await agent.act({
      steps: [{ action: "setValue", args: ["Summarize Q3"], ref: "Message" }],
    });

    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("didn't take");
    expect(changes).toStrictEqual([{ source: "agent", value: "Summarize Q3" }]);
    expect(box().value).toBe("Hello");
  });

  // ui-sdk 0.1.0-beta.13's trigger-menu `insert` puts the raw text in place of the query, skipping the trigger's own `insert`; expect "/translate " once it doesn't.
  it("an agent's insert through the command menu skips the trigger's insert", async () => {
    render(<CommandComposer />);
    box().focus();

    const result = await agent.act({
      steps: [
        { action: "setValue", args: ["/"], ref: "Message" },
        { action: "insert", args: ["translate"], ref: "Message" },
      ],
    });

    expect(result.ok, result.error?.message).toBe(true);
    expect(box().value).toBe("/translate");
  });
});
