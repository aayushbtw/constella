import monoLatin from "@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2?url";
import interLatin from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import { gray, grayDark } from "@radix-ui/colors";
import * as stylex from "@stylexjs/stylex";
import { createThemeCss } from "@tanstack/highlight/theme";
import { githubDarkTheme } from "@tanstack/highlight/themes/github-dark";
import { githubLightTheme } from "@tanstack/highlight/themes/github-light";
import {
  createRootRoute,
  DefaultGlobalNotFound,
  HeadContent,
  ScriptOnce,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect } from "react";

import { typeStyles } from "@/lib/constella/styles";
import { colors } from "@/lib/constella/tokens.stylex";
import { SiteChrome } from "~/components/site-chrome";
import { config } from "~/lib/config";
import { seo, siteMeta } from "~/lib/seo";
import { themeScript } from "~/lib/theme";
import { getBlocks } from "~/server/blocks";
import { getComponents } from "~/server/components";
import { getDocs } from "~/server/docs";

import appCss from "~/styles/styles.css?url";

const highlightCss = createThemeCss({
  dark: githubDarkTheme,
  darkSelector: ".dark",
  light: githubLightTheme,
});

export const Route = createRootRoute({
  // One read per server request, shared with /blocks's redirect; on the client it lives for the tab, fine for build-time content.
  context: () => {
    let blocks: ReturnType<typeof getBlocks> | undefined;

    return { blocks: async () => await (blocks ??= getBlocks()) };
  },
  loader: async ({ context }) => {
    const [docs, components, blocks] = await Promise.all([
      getDocs(),
      getComponents(),
      context.blocks(),
    ]);

    return { blocks, components, docs };
  },
  staleTime: Number.POSITIVE_INFINITY,
  head: () => ({
    styles: [{ children: highlightCss }],
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      ...siteMeta,
      ...seo({}),
    ],
    links: [
      // Without it, the font is found only after the CSS is parsed.
      {
        rel: "preload",
        href: interLatin,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        href: monoLatin,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      { rel: "stylesheet", href: appCss },
      {
        rel: "apple-touch-icon",
        sizes: "180x180",
        href: "/apple-touch-icon.png",
      },
      { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  // notFoundMode is "root", so every miss renders here, outside _site's layout.
  notFoundComponent: () => (
    <SiteChrome>
      <DefaultGlobalNotFound />
    </SiteChrome>
  ),
  shellComponent: RootDocument,
});

const styles = stylex.create({
  body: {
    backgroundColor: colors.background,
    color: colors.textPrimary,
    fontFeatureSettings: '"cv01", "ss03"',
  },
});

function RootDocument({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const pageUrl = `${config.siteUrl}${pathname}`;

  return (
    // The theme script sets the class before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        <ScriptOnce>{themeScript}</ScriptOnce>
        <link href={pageUrl} rel="canonical" />
        <meta content={pageUrl} property="og:url" />
        {/* Here, not in head(): the router keeps one meta per name. */}
        <meta
          content={gray.gray1}
          media="(prefers-color-scheme: light)"
          name="theme-color"
        />
        <meta
          content={grayDark.gray1}
          media="(prefers-color-scheme: dark)"
          name="theme-color"
        />
        <HeadContent />
        <DevStyleX />
      </head>
      <body {...stylex.props([typeStyles.textBase, styles.body])}>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

// Outside the component: React Compiler can't lower `import()`.
function loadStyleXRuntime() {
  if (import.meta.env.DEV) {
    void import("virtual:stylex:runtime");
  }
}

// Builds append StyleX to appCss. Dev serves it separately.
function DevStyleX() {
  useEffect(loadStyleXRuntime, []);

  return import.meta.env.DEV ? (
    <link href="/virtual:stylex.css" rel="stylesheet" />
  ) : null;
}
