import ultraciteFmt from "ultracite/oxfmt";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import react from "ultracite/oxlint/react";
import tanstack from "ultracite/oxlint/tanstack";
import vitest from "ultracite/oxlint/vitest";
import { defineConfig } from "vite-plus";

export default defineConfig({
  defaultPackage: "./apps/site",
  fmt: {
    ...ultraciteFmt,
    ignorePatterns: [
      ...(ultraciteFmt.ignorePatterns ?? []),
      "**/routeTree.gen.ts",
      "**/.oracle-gaps-*",
      ".agents/skills/**",
      ".claude/skills/**",
    ],
  },
  lint: {
    extends: [core, react, tanstack, vitest, antiSlop],
    // Oracle files follow @tanstack/oracles' style, which ultracite's presets reject. AGENTS.md "Oracle tests" has why.
    ignorePatterns: [...(core.ignorePatterns ?? []), "**/*.oracle.ts"],
    jsPlugins: [
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
      { name: "constella", specifier: "@constella/lint" },
    ],
    rules: {
      "constella/box-edge": "error",
      "constella/hover-media": "error",
      "constella/no-focus-style": "error",
      "constella/no-raw-colors": "error",
      "constella/no-shorthand": "error",
      "constella/no-shorthand-mix": "error",
      "constella/sx-last": "error",
      "constella/type-scale": "error",
      // Hoisting lets a route's `component:` sit above the component it names, and a component read `Route` declared below it.
      "func-style": ["error", "declaration", { allowArrowFunctions: true }],
      "jsx-a11y/label-has-associated-control": [
        "error",
        {
          controlComponents: [
            "Checkbox",
            "Input",
            "RadioGroupItem",
            "Switch",
            "Textarea",
          ],
          depth: 3,
        },
      ],
      "no-use-before-define": ["error", { functions: false, variables: false }],
      "react/function-component-definition": [
        "error",
        { namedComponents: "function-declaration" },
      ],
      // `throw redirect(...)` and `throw notFound()` are how TanStack Router exits a loader.
      "typescript/only-throw-error": [
        "error",
        {
          allow: [
            {
              from: "package",
              name: "Redirect",
              package: "@tanstack/router-core",
            },
            {
              from: "package",
              name: "NotFoundError",
              package: "@tanstack/router-core",
            },
          ],
        },
      ],
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    overrides: [
      // Parts read CSS values (`48px`, `300ms`), which `Number` makes NaN and `parseFloat` reads.
      {
        files: ["packages/ui/src/components/**"],
        rules: { "unicorn/prefer-number-coercion": "off" },
      },
      // Fixtures that must hold raw values, to prove `sx` rejects them.
      {
        files: ["packages/ui/type-tests/**"],
        rules: {
          "constella/hover-media": "off",
          "constella/no-raw-colors": "off",
          "constella/no-shorthand-mix": "off",
          "constella/type-scale": "off",
        },
      },
      // jsdom stubs are no-ops by design.
      {
        files: ["packages/ui/test/setup.ts"],
        rules: { "class-methods-use-this": "off", "no-empty-function": "off" },
      },
      {
        files: ["**/*.{test,spec}.{ts,tsx}"],
        plugins: ["vitest"],
        rules: {
          // toBeTruthy/toBeFalsy accept any truthy/falsy value; assert the boolean.
          "vitest/prefer-to-be-truthy": "off",
          "vitest/prefer-to-be-falsy": "off",
          "vitest/prefer-strict-boolean-matchers": "error",
          // Vitest's expect(value, message).
          "vitest/valid-expect": ["error", { maxArgs: 2 }],
          // One behaviour may need many assertions (table-driven, end-state).
          "vitest/max-expects": "off",
          // ui-sdk's checkPattern and our expect* helpers throw on failure.
          "vitest/expect-expect": [
            "error",
            { assertFunctionNames: ["expect", "expect*", "checkPattern"] },
          ],
          "vitest/consistent-test-it": [
            "error",
            { fn: "it", withinDescribe: "it" },
          ],
        },
      },
      {
        // oxc#30960: this rule crashes oxlint 1.97 on `declare module`. Drop once vite-plus ships the fix.
        files: ["apps/site/src/lib/agent.ts", "packages/ui/test/setup.ts"],
        rules: { "anti-slop/require-readable-spacing": "off" },
      },
    ],
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    projects: [
      "packages/ui",
      "packages/ui/vitest.css.config.ts",
      "apps/site/vitest.config.ts",
    ],
  },
});
