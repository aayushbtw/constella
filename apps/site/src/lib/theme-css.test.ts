import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vite-plus/test";

import { defaultTheme, generateThemeFile, themes } from "./theme-css.ts";

const installed = readFileSync(
  path.join(
    import.meta.dirname,
    "../../../../packages/ui/src/lib/constella/theme.stylex.ts"
  ),
  "utf-8"
);

const vars = (file: string) =>
  [
    ...file.matchAll(
      /"(?<name>--[\w-]+)":\s*(?<quote>["'])(?<value>.*?)\k<quote>/gu
    ),
  ].map(({ groups }) => [groups?.name, groups?.value]);

describe(generateThemeFile, () => {
  it("writes the installed theme.stylex.ts for the default choices", () => {
    const generated = generateThemeFile({
      accent: themes[defaultTheme].accent,
      depth: "raised",
      radius: "medium",
      scaling: "default",
      theme: defaultTheme,
    });

    expect(vars(generated)).toStrictEqual(vars(installed));
  });
});
