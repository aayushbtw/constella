import { describe, expect, it } from "vite-plus/test";

import { resolvePin, workspaceSchema } from "./pins.ts";

const workspace = workspaceSchema.parse({
  catalog: { "@ui-sdk/react": "0.1.0-beta.13" },
  catalogs: { react19: { react: "19.3.0" } },
});

describe("pins", () => {
  it("a plain range comes from package.json", () => {
    expect(resolvePin(workspace, "zod", "^4.6.7")).toStrictEqual({
      range: "^4.6.7",
      source: "package.json",
    });
  });

  it.each(["catalog:", "catalog:default"])(
    "%s reads the default catalog and names it",
    (range) => {
      expect(resolvePin(workspace, "@ui-sdk/react", range)).toStrictEqual({
        range: "0.1.0-beta.13",
        source: "the default catalog in pnpm-workspace.yaml",
      });
    }
  );

  it("a named catalog pin reads catalogs.<name> and names it", () => {
    expect(resolvePin(workspace, "react", "catalog:react19")).toStrictEqual({
      range: "19.3.0",
      source: 'catalog "react19" in pnpm-workspace.yaml',
    });
  });

  it("a catalog that doesn't exist is a readable error, not a throw", () => {
    expect(resolvePin(workspace, "react", "catalog:react18")).toStrictEqual({
      error:
        'package.json has react@catalog:react18, but pnpm-workspace.yaml has no catalog "react18"',
    });
  });

  it("a catalog that doesn't pin the package is a readable error", () => {
    expect(resolvePin(workspace, "react-dom", "catalog:react19")).toStrictEqual(
      {
        error:
          'package.json has react-dom@catalog:react19, which catalog "react19" in pnpm-workspace.yaml doesn\'t pin',
      }
    );
    expect(resolvePin(workspace, "react", "catalog:")).toStrictEqual({
      error:
        "package.json has react@catalog:, which the default catalog in pnpm-workspace.yaml doesn't pin",
    });
  });
});
