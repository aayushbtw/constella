/**
 * This oracle owns `withStyles`'s className-collision and inline-style-merging
 * promise shipped in `lib/constella` to every Constella consumer, checked on
 * the merged props object (or dev error / prod console log) that
 * `withStyles(props, own)` produces. It owns
 * `src/lib/constella/styles.ts#withStyles`.
 *
 * ```ts
 * withStyles({ className: "outer" }, { className: "inner" }) // → throws in dev; in prod logs once and returns className "inner"
 * withStyles({ className: "outer" }, { className: "" })      // → keeps className "outer" (empty own className does not overwrite)
 * withStyles({ style: { color: "red" } }, { style: { color: "blue", gap: 4 } }) // → style { color: "blue", gap: 4 }
 * ```
 *
 * `withStyles` guards against two parts styling the same element, treating an
 * empty string `""` as "no className" in its clash check, yet `own.className ??
 * props.className` lets `own.className === ""` silently erase an outer
 * `className`.
 *
 * Laws:
 * - ClassName clash and preservation: for every pair of outer `props` and `own`
 *   style props, when both have a non-empty `className`, `withStyles` throws an
 *   Error naming `[data-slot="..."]` (when present) in non-production, and in
 *   production logs that message once and returns `own.className`; when `own`
 *   has no non-empty `className` (`undefined` or `""`), `props.className` is
 *   preserved.
 *   Authority: `packages/ui/src/lib/constella/styles.ts:476` and
 *   `packages/ui/src/lib/constella/styles.test.ts:10-35`.
 * - Inline style and prop merging: for every `props` and `own` when no dev
 *   throw occurs, `withStyles` preserves all non-style props, keeps
 *   `props.style` when `own.style` is `undefined`, and shallow-merges
 *   `{ ...props.style, ...own.style }` with `own.style` last otherwise.
 *   Authority: `packages/ui/src/lib/constella/styles.ts:476`.
 *
 * The pure model computes expected dev throw, prod `className`, and merged
 * `style` directly from the inputs. Constructed histories cover dev clashes
 * with and without `data-slot`, production deduplicated logging, empty-string
 * `own.className`, missing `own.className`, and inline style overrides.
 *
 * Limits: production log deduplication uses a module-level `Set`, so each
 * production-clash history uses a fresh unique `data-slot` key to observe
 * first-call logging and second-call suppression cleanly.
 */

import { differs, oracleProperty, pass, violation } from "@tanstack/oracles";
import fc from "fast-check";

import { withStyles } from "./styles.ts";

type EnvMode = "development" | "production";
type ClassChoice = "absent" | "empty" | "value";
type StyleChoice = "absent" | "a" | "b" | "ab";

interface WithStylesHistory {
  readonly env: EnvMode;
  readonly outerClass: ClassChoice;
  readonly ownClass: ClassChoice;
  readonly hasSlot: boolean;
  readonly outerStyle: StyleChoice;
  readonly ownStyle: StyleChoice;
  readonly extraId: string;
}

const classChoiceArb = fc.constantFrom<ClassChoice>("absent", "empty", "value");
const styleChoiceArb = fc.constantFrom<StyleChoice>("absent", "a", "b", "ab");

const historyArb: fc.Arbitrary<WithStylesHistory> = fc.record({
  env: fc.constantFrom<EnvMode>("development", "production"),
  outerClass: classChoiceArb,
  ownClass: classChoiceArb,
  hasSlot: fc.boolean(),
  outerStyle: styleChoiceArb,
  ownStyle: styleChoiceArb,
  extraId: fc.constantFrom("x", "y", "z"),
});

function toStyle(
  choice: StyleChoice,
  source: "outer" | "own"
): Record<string, string> | undefined {
  switch (choice) {
    case "absent":
      return undefined;
    case "a":
      return { color: source === "outer" ? "red" : "blue" };
    case "b":
      return { gap: source === "outer" ? "4px" : "8px" };
    case "ab":
      return {
        color: source === "outer" ? "red" : "blue",
        gap: source === "outer" ? "4px" : "8px",
      };
  }
}

function toClass(choice: ClassChoice, label: string): string | undefined {
  if (choice === "absent") return undefined;
  if (choice === "empty") return "";
  return label;
}

interface ExpectedWithStyles {
  readonly threw: boolean;
  readonly errorContainsSlot: boolean;
  readonly className: string | undefined;
  readonly style: Record<string, string> | undefined;
  readonly id: string;
  readonly loggedOnceOnRepeat: boolean;
}

function modelWithStyles(h: WithStylesHistory): ExpectedWithStyles {
  const outer = toClass(h.outerClass, "outer-cls");
  const own = toClass(h.ownClass, "own-cls");
  const isClash = (outer ?? "") !== "" && (own ?? "") !== "";

  if (isClash && h.env !== "production") {
    return {
      threw: true,
      errorContainsSlot: h.hasSlot,
      className: undefined,
      style: undefined,
      id: h.extraId,
      loggedOnceOnRepeat: false,
    };
  }

  const className = own !== undefined && own !== "" ? own : outer;
  const outerS = toStyle(h.outerStyle, "outer");
  const ownS = toStyle(h.ownStyle, "own");
  const style = ownS === undefined ? outerS : { ...outerS, ...ownS };

  return {
    threw: false,
    errorContainsSlot: false,
    className,
    style,
    id: h.extraId,
    loggedOnceOnRepeat: isClash && h.env === "production",
  };
}

let slotCounter = 0;

oracleProperty({
  id: "with-styles-contract",
  owns: ["src/lib/constella/styles.ts#withStyles"],
  law: {
    statement:
      "For every outer props and own StyleProps, withStyles throws on non-empty className clash in development (naming data-slot when present), logs once and keeps own.className in production, preserves outer className when own.className is undefined or empty, and merges inline styles with own.style last.",
    authority:
      "packages/ui/src/lib/constella/styles.ts:476 and packages/ui/src/lib/constella/styles.test.ts:10-35.",
    limits:
      "Production log deduplication is checked with a fresh unique data-slot per run so the module-level Set starts unseen.",
  },
  histories: {
    arbitrary: historyArb,
    runs: 100,
    fixedSeeds: [42],
    states: [
      "dev-clash-with-slot",
      "dev-clash-without-slot",
      "prod-clash-logged-once",
      "empty-own-preserves-outer",
      "undefined-own-preserves-outer",
      "style-merge-own-wins",
    ],
    constructed: [
      {
        name: "dev-clash-with-data-slot",
        enters: ["dev-clash-with-slot"],
        build: (base): WithStylesHistory => ({
          ...base,
          env: "development",
          outerClass: "value",
          ownClass: "value",
          hasSlot: true,
        }),
      },
      {
        name: "dev-clash-without-data-slot",
        enters: ["dev-clash-without-slot"],
        build: (base): WithStylesHistory => ({
          ...base,
          env: "development",
          outerClass: "value",
          ownClass: "value",
          hasSlot: false,
        }),
      },
      {
        name: "prod-clash-dedup-log",
        enters: ["prod-clash-logged-once"],
        build: (base): WithStylesHistory => ({
          ...base,
          env: "production",
          outerClass: "value",
          ownClass: "value",
          hasSlot: true,
        }),
      },
      {
        name: "empty-own-class-keeps-outer",
        enters: ["empty-own-preserves-outer"],
        build: (base): WithStylesHistory => ({
          ...base,
          env: "development",
          outerClass: "value",
          ownClass: "empty",
        }),
      },
      {
        name: "undefined-own-class-keeps-outer",
        enters: ["undefined-own-preserves-outer"],
        build: (base): WithStylesHistory => ({
          ...base,
          env: "development",
          outerClass: "value",
          ownClass: "absent",
        }),
      },
      {
        name: "inline-style-merge-own-last",
        enters: ["style-merge-own-wins"],
        build: (base): WithStylesHistory => ({
          ...base,
          env: "development",
          outerClass: "absent",
          ownClass: "value",
          outerStyle: "ab",
          ownStyle: "a",
        }),
      },
    ],
  },
  model: (h) => modelWithStyles(h),
  reached: (h) => {
    const states: string[] = [];
    const isClash = h.outerClass === "value" && h.ownClass === "value";
    if (isClash && h.env === "development" && h.hasSlot)
      states.push("dev-clash-with-slot");
    if (isClash && h.env === "development" && !h.hasSlot)
      states.push("dev-clash-without-slot");
    if (isClash && h.env === "production" && h.hasSlot)
      states.push("prod-clash-logged-once");
    if (h.outerClass === "value" && h.ownClass === "empty")
      states.push("empty-own-preserves-outer");
    if (h.outerClass === "value" && h.ownClass === "absent")
      states.push("undefined-own-preserves-outer");
    if (!isClash && h.outerStyle !== "absent" && h.ownStyle !== "absent") {
      states.push("style-merge-own-wins");
    }
    return states;
  },
  driver: (h, observe) => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = h.env;
    const origError = console.error;
    const logs: string[] = [];
    console.error = (...args: unknown[]) => {
      logs.push(args.map(String).join(" "));
    };

    const slot = h.hasSlot ? `oracle-slot-${++slotCounter}` : undefined;
    const props = {
      id: h.extraId,
      ...(slot !== undefined ? { "data-slot": slot } : {}),
      ...(toClass(h.outerClass, "outer-cls") !== undefined
        ? { className: toClass(h.outerClass, "outer-cls") }
        : {}),
      ...(toStyle(h.outerStyle, "outer") !== undefined
        ? { style: toStyle(h.outerStyle, "outer") }
        : {}),
    };
    const own = {
      ...(toClass(h.ownClass, "own-cls") !== undefined
        ? { className: toClass(h.ownClass, "own-cls") }
        : {}),
      ...(toStyle(h.ownStyle, "own") !== undefined
        ? { style: toStyle(h.ownStyle, "own") }
        : {}),
    };

    try {
      const first = withStyles(props, own);
      // Call a second time in prod to check deduplicated logging.
      if (
        h.env === "production" &&
        h.outerClass === "value" &&
        h.ownClass === "value"
      ) {
        withStyles(props, own);
      }
      observe("result", {
        threw: false,
        errorContainsSlot: false,
        className: first.className,
        style: first.style,
        id: first.id,
        loggedOnceOnRepeat: h.hasSlot
          ? logs.length === 1 && logs[0]!.includes(`[data-slot="${slot}"]`)
          : h.env === "production" &&
            h.outerClass === "value" &&
            h.ownClass === "value" &&
            logs.length <= 1,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      observe("result", {
        threw: true,
        errorContainsSlot:
          slot !== undefined && msg.includes(`[data-slot="${slot}"]`),
        className: undefined,
        style: undefined,
        id: h.extraId,
        loggedOnceOnRepeat: false,
      });
    } finally {
      console.error = origError;
      if (prevEnv === undefined) {
        delete process.env.NODE_ENV;
      } else {
        process.env.NODE_ENV = prevEnv;
      }
    }
  },
  check: (_h, observations, expected) => {
    const actual = observations.find((o) => o.checkpoint === "result")
      ?.value as ExpectedWithStyles | undefined;
    if (!actual) {
      return violation(
        "result",
        "missing result observation",
        "withStyles contract"
      );
    }
    return (
      differs(
        "result",
        "withStyles contract",
        actual,
        expected,
        "withStyles result differs"
      ) ?? pass
    );
  },
  calibrations: [
    {
      name: "wrong-className-rejected",
      law: "withStyles contract",
      history: { constructed: "empty-own-class-keeps-outer" },
      corrupt: (trace) =>
        trace.map((o) =>
          o.checkpoint === "result"
            ? {
                ...o,
                value: {
                  ...(o.value as ExpectedWithStyles),
                  className: "wrong",
                },
              }
            : o
        ),
    },
  ],
});
