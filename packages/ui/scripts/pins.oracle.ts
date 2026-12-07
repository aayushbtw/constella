/**
 * This oracle owns `resolvePin`'s catalog-resolution promise for Constella's
 * registry check script, checked on the `{ range, source } | { error }` value
 * that `resolvePin(workspace, name, range)` returns. It owns
 * `scripts/pins.ts#resolvePin`.
 *
 * ```ts
 * resolvePin(ws, "zod", "^4.6.7")            // → { range: "^4.6.7", source: "package.json" }
 * resolvePin(ws, "@ui-sdk/react", "catalog:") // → { range: "0.1.0-beta.24", source: "the default catalog in pnpm-workspace.yaml" }
 * resolvePin(ws, "react", "catalog:react19") // → { range: "19.3.0", source: 'catalog "react19" in pnpm-workspace.yaml' }
 * resolvePin(ws, "toString", "catalog:")     // → { error: "...doesn't pin" } (own properties only)
 * ```
 *
 * Plain object indexing (`pins[name]`, `workspace.catalogs[catalog]`) walks
 * `Object.prototype`, so a package or catalog named `toString`, `constructor`,
 * or `valueOf` resolves to a built-in function instead of reporting a missing
 * catalog or unpinned package.
 *
 * Three rules govern every call: non-`catalog:` ranges pass through unchanged
 * with source `"package.json"`; `catalog:` and `catalog:default` look up own
 * keys in `workspace.catalog` falling back to `workspace.catalogs.default`;
 * named catalogs `catalog:<name>` look up own catalog `<name>` in
 * `workspace.catalogs` and then own package keys inside it, returning a
 * readable `{ error }` when either the catalog or the package is absent.
 *
 * Laws:
 * - Plain ranges pass through: for every package name and every range that does
 *   not start with `"catalog:"`, `resolvePin` returns `{ range, source: "package.json" }`.
 *   Authority: `packages/ui/scripts/pins.test.ts:10-15`.
 * - Catalog resolution uses own properties only: for every workspace, package
 *   name (including `Object.prototype` keys), and `catalog:` range, `resolvePin`
 *   resolves `catalog:` and `catalog:default` from own keys of `catalog` over
 *   `catalogs.default`, resolves named catalogs from own keys of `catalogs`,
 *   and returns a readable `{ error }` string when the catalog or package is
 *   missing (never returning an inherited prototype value).
 *   Authority: `packages/ui/scripts/pins.test.ts:17-50` and `scripts/pins.ts:16-40`.
 *
 * The pure model uses `Object.hasOwn` against the workspace maps to compute the
 * exact expected `{ range, source }` or `{ error }`. Constructed histories hit
 * plain ranges, default catalog precedence, named catalogs, missing catalogs,
 * unpinned packages, and `Object.prototype` package/catalog names.
 *
 * Limits: `workspace` is assumed to satisfy `Workspace` (valid string-to-string
 * version records).
 */

import { differs, oracleProperty, pass, violation } from "@tanstack/oracles";
import fc from "fast-check";

import { resolvePin } from "./pins.ts";
import type { Pin, Workspace } from "./pins.ts";

interface PinHistory {
  readonly defaultCatalog: ReadonlyArray<readonly [string, string]>;
  readonly defaultInCatalogs: ReadonlyArray<readonly [string, string]>;
  readonly namedCatalogName: string;
  readonly namedCatalogEntries: ReadonlyArray<readonly [string, string]>;
  readonly pkgName: string;
  readonly rangeKind:
    | "plain"
    | "catalog-empty"
    | "catalog-default"
    | "catalog-named";
  readonly plainRange: string;
  readonly lookupCatalog: string;
}

const pkgNameArb = fc.constantFrom(
  "react",
  "zod",
  "@ui-sdk/react",
  "toString",
  "constructor",
  "valueOf"
);

const catalogNameArb = fc.constantFrom(
  "react19",
  "react18",
  "toString",
  "constructor",
  "valueOf"
);

const versionArb = fc.constantFrom(
  "^4.6.7",
  "19.3.0",
  "18.2.0",
  "0.1.0-beta.24"
);

const entryArb = fc.tuple(
  fc.constantFrom("react", "zod", "@ui-sdk/react"),
  versionArb
);

const historyArb: fc.Arbitrary<PinHistory> = fc.record({
  defaultCatalog: fc.array(entryArb, { minLength: 0, maxLength: 3 }),
  defaultInCatalogs: fc.array(entryArb, { minLength: 0, maxLength: 3 }),
  namedCatalogName: fc.constantFrom("react19", "next"),
  namedCatalogEntries: fc.array(entryArb, { minLength: 0, maxLength: 3 }),
  pkgName: pkgNameArb,
  rangeKind: fc.constantFrom<
    "plain" | "catalog-empty" | "catalog-default" | "catalog-named"
  >("plain", "catalog-empty", "catalog-default", "catalog-named"),
  plainRange: versionArb,
  lookupCatalog: catalogNameArb,
});

interface ResolvedPinPlan {
  readonly workspace: Workspace;
  readonly name: string;
  readonly range: string;
  readonly rangeKind: PinHistory["rangeKind"];
  readonly lookupCatalog: string;
}

function toRecord(
  entries: ReadonlyArray<readonly [string, string]>
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of entries) out[k] = v;
  return out;
}

function resolvePlan(h: PinHistory): ResolvedPinPlan {
  const catalogs: Record<string, Record<string, string>> = {
    [h.namedCatalogName]: toRecord(h.namedCatalogEntries),
  };
  if (h.defaultInCatalogs.length > 0) {
    catalogs.default = toRecord(h.defaultInCatalogs);
  }
  const workspace: Workspace = {
    packages: [],
    catalog: toRecord(h.defaultCatalog),
    catalogs,
  };
  let range: string;
  switch (h.rangeKind) {
    case "plain":
      range = h.plainRange;
      break;
    case "catalog-empty":
      range = "catalog:";
      break;
    case "catalog-default":
      range = "catalog:default";
      break;
    case "catalog-named":
      range = `catalog:${h.lookupCatalog}`;
      break;
  }
  return {
    workspace,
    name: h.pkgName,
    range,
    rangeKind: h.rangeKind,
    lookupCatalog: h.lookupCatalog,
  };
}

function modelResolvePin(plan: ResolvedPinPlan): Pin {
  const { workspace, name, range } = plan;
  if (!range.startsWith("catalog:")) {
    return { range, source: "package.json" };
  }
  const suffix = range.slice("catalog:".length);
  const catalog = suffix === "" ? "default" : suffix;
  const isDefault = catalog === "default";
  const source = isDefault
    ? "the default catalog in pnpm-workspace.yaml"
    : `catalog "${catalog}" in pnpm-workspace.yaml`;

  let pins: Record<string, string> | undefined;
  if (isDefault) {
    const base = Object.hasOwn(workspace.catalogs, "default")
      ? workspace.catalogs.default
      : undefined;
    pins = { ...base, ...workspace.catalog };
  } else if (Object.hasOwn(workspace.catalogs, catalog)) {
    pins = workspace.catalogs[catalog];
  }

  if (pins === undefined) {
    return {
      error: `package.json has ${name}@${range}, but pnpm-workspace.yaml has no catalog "${catalog}"`,
    };
  }
  if (!Object.hasOwn(pins, name)) {
    return {
      error: `package.json has ${name}@${range}, which ${source} doesn't pin`,
    };
  }
  return { range: pins[name]!, source };
}

oracleProperty({
  id: "resolve-pin-contract",
  owns: ["scripts/pins.ts#resolvePin"],
  law: {
    statement:
      "For every workspace, package name (including Object.prototype keys), and range, resolvePin passes non-catalog ranges through with source 'package.json', resolves catalog:/catalog:default from own keys of catalog over catalogs.default, resolves named catalogs from own keys of catalogs, and returns a readable error when the catalog or package is missing.",
    authority: "packages/ui/scripts/pins.test.ts:10-50, scripts/pins.ts:16-40.",
    limits: "Assumes workspace matches the Workspace schema.",
  },
  histories: {
    arbitrary: historyArb,
    runs: 100,
    fixedSeeds: [42],
    states: [
      "plain-range",
      "default-catalog-hit",
      "default-catalog-precedence",
      "named-catalog-hit",
      "missing-catalog",
      "unpinned-package",
      "proto-package-name",
      "proto-catalog-name",
    ],
    constructed: [
      {
        name: "plain-semver-range",
        enters: ["plain-range"],
        build: (base): PinHistory => ({
          ...base,
          rangeKind: "plain",
          pkgName: "zod",
          plainRange: "^4.6.7",
        }),
      },
      {
        name: "default-catalog-empty-suffix",
        enters: ["default-catalog-hit"],
        build: (base): PinHistory => ({
          ...base,
          defaultCatalog: [["@ui-sdk/react", "0.1.0-beta.24"]],
          rangeKind: "catalog-empty",
          pkgName: "@ui-sdk/react",
        }),
      },
      {
        name: "default-catalog-overrides-catalogs-default",
        enters: ["default-catalog-precedence"],
        build: (base): PinHistory => ({
          ...base,
          defaultCatalog: [["react", "19.3.0"]],
          defaultInCatalogs: [["react", "18.2.0"]],
          rangeKind: "catalog-default",
          pkgName: "react",
        }),
      },
      {
        name: "named-catalog-hit",
        enters: ["named-catalog-hit"],
        build: (base): PinHistory => ({
          ...base,
          namedCatalogName: "react19",
          namedCatalogEntries: [["react", "19.3.0"]],
          rangeKind: "catalog-named",
          lookupCatalog: "react19",
          pkgName: "react",
        }),
      },
      {
        name: "missing-named-catalog",
        enters: ["missing-catalog"],
        build: (base): PinHistory => ({
          ...base,
          namedCatalogName: "react19",
          rangeKind: "catalog-named",
          lookupCatalog: "react18",
          pkgName: "react",
        }),
      },
      {
        name: "unpinned-package-in-named-catalog",
        enters: ["unpinned-package"],
        build: (base): PinHistory => ({
          ...base,
          namedCatalogName: "react19",
          namedCatalogEntries: [["react", "19.3.0"]],
          rangeKind: "catalog-named",
          lookupCatalog: "react19",
          pkgName: "zod",
        }),
      },
      {
        name: "prototype-package-name-unpinned",
        enters: ["proto-package-name"],
        build: (base): PinHistory => ({
          ...base,
          defaultCatalog: [["react", "19.3.0"]],
          rangeKind: "catalog-empty",
          pkgName: "toString",
        }),
      },
      {
        name: "prototype-catalog-name-missing",
        enters: ["proto-catalog-name"],
        build: (base): PinHistory => ({
          ...base,
          namedCatalogName: "react19",
          rangeKind: "catalog-named",
          lookupCatalog: "toString",
          pkgName: "react",
        }),
      },
    ],
  },
  resolve: resolvePlan,
  model: (plan) => modelResolvePin(plan),
  reached: (plan) => {
    const states: string[] = [];
    const expected = modelResolvePin(plan);
    if (plan.rangeKind === "plain") states.push("plain-range");
    if (
      (plan.rangeKind === "catalog-empty" ||
        plan.rangeKind === "catalog-default") &&
      "range" in expected
    ) {
      states.push("default-catalog-hit");
      if (
        Object.hasOwn(plan.workspace.catalog, plan.name) &&
        Object.hasOwn(plan.workspace.catalogs, "default") &&
        Object.hasOwn(plan.workspace.catalogs.default!, plan.name)
      ) {
        states.push("default-catalog-precedence");
      }
    }
    if (plan.rangeKind === "catalog-named" && "range" in expected) {
      states.push("named-catalog-hit");
    }
    if ("error" in expected && expected.error.includes("has no catalog")) {
      states.push("missing-catalog");
    }
    if ("error" in expected && expected.error.includes("doesn't pin")) {
      states.push("unpinned-package");
    }
    if (
      plan.rangeKind !== "plain" &&
      (plan.name === "toString" ||
        plan.name === "constructor" ||
        plan.name === "valueOf")
    ) {
      states.push("proto-package-name");
    }
    if (
      plan.rangeKind === "catalog-named" &&
      (plan.lookupCatalog === "toString" ||
        plan.lookupCatalog === "constructor" ||
        plan.lookupCatalog === "valueOf")
    ) {
      states.push("proto-catalog-name");
    }
    return states;
  },
  driver: (plan, observe) => {
    try {
      const res: unknown = resolvePin(plan.workspace, plan.name, plan.range);
      if (res === null || typeof res !== "object") {
        observe("pin", { invalidReturn: String(res) });
        return;
      }
      if (
        "range" in res &&
        typeof (res as { range: unknown }).range !== "string"
      ) {
        observe("pin", {
          range: `[non-string: ${typeof (res as { range: unknown }).range}]`,
          source: (res as { source?: unknown }).source,
        });
      } else {
        observe("pin", res);
      }
    } catch (err) {
      observe("pin", {
        threw: err instanceof Error ? err.message : String(err),
      });
    }
  },
  check: (_plan, observations, expected) => {
    const actual = observations.find((o) => o.checkpoint === "pin")?.value;
    if (actual === undefined) {
      return violation("pin", "missing pin observation", "resolvePin contract");
    }
    return (
      differs(
        "pin",
        "resolvePin contract",
        actual,
        expected,
        "resolved pin differs"
      ) ?? pass
    );
  },
  calibrations: [
    {
      name: "wrong-source-rejected",
      law: "resolvePin contract",
      history: { constructed: "plain-semver-range" },
      corrupt: (trace) =>
        trace.map((o) =>
          o.checkpoint === "pin"
            ? { ...o, value: { range: "^4.6.7", source: "wrong" } }
            : o
        ),
    },
  ],
});
