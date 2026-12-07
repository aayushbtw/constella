/**
 * This oracle owns `negotiate`'s HTTP content-negotiation and origin-routing
 * promise for the Constella docs site, checked on the upstream calls and
 * response that `negotiate(request, { app, assets })` produces. It owns
 * `src/lib/negotiation.ts#negotiate`.
 *
 * ```ts
 * negotiate(GET("/docs", { Accept: "text/markdown" }), origins)          // → app("/docs/index.md"), Vary: Accept
 * negotiate(GET("/nope/", { Accept: "text/markdown" }), origins)         // → Markdown 404, Vary: Accept, when app answers its 406 JSON or any non-Markdown 2xx/4xx
 * negotiate(GET("//evil.com/docs", { Accept: "text/markdown" }), origins) // → app at the request's origin, path "//evil.com/docs/index.md"
 * negotiate(GET("/docs", { Accept: "*\/*" }), origins)                  // → assets("/docs") then app("/docs"), Vary: Accept
 * negotiate(GET("/r/button.json", { Accept: "text/markdown" }), origins) // → assets then app, no added Vary unless 404
 * negotiate(POST("/docs", { Accept: "text/markdown" }), origins)         // → app("/docs") directly, unchanged
 * ```
 *
 * `negotiate` sits in front of every site request. It looks simple until a
 * client sends `Accept: text/markdown; q = 0.2, text/html; q=0.5`, an upstream
 * `/index.md` route returns `500` or `301` or uppercase `TEXT/MARKDOWN`, the
 * router refuses the Markdown-only `Accept` of an unknown path with a `406`
 * JSON error, a response already carries `Vary: Accept`, or the path starts
 * with `//`, which URL resolution reads as a new host. Each of those silently
 * serves the wrong representation, turns an outage or redirect into a `404`,
 * hands an agent the router's JSON instead of the Markdown 404, duplicates
 * `Vary` tokens, or answers with another page's Markdown.
 *
 * Four moving parts govern every request: page-versus-asset classification (a
 * pathname whose last segment has no dot is a page), `Accept` quality
 * resolution (explicit `text/markdown` weight compared against `text/html`,
 * falling back to `text/*`, then wildcard `*\/\*`, then `0`), origin routing (`app`
 * `/index.md` for Markdown page requests; `assets` then `app` on `404` for
 * everything else; direct `app` pass-through for non-`GET`/`HEAD`), and `Vary`
 * header merging (adding `Accept` only when neither `Accept` nor `*` is already
 * listed).
 *
 * Laws:
 * - Markdown preference on page requests: for every `GET` or `HEAD` request to
 *   a page URL whose `Accept` header asks for `text/markdown` with a positive
 *   quality at least as high as HTML, `negotiate` fetches `<pathname without
 *   trailing slash>/index.md` from `app` at the request's own origin, even
 *   when the pathname repeats slashes. A `text/markdown` answer
 *   (case-insensitively) passes through whatever its status, and so does any
 *   `3xx` or `5xx` answer, each with `Vary: Accept`. A non-Markdown `2xx` or
 *   `4xx` answer (the router's HTML `404`, an HTML page, or its `406` JSON for
 *   an `Accept` without `text/html`) means no Markdown route matched, and the
 *   client gets the `404` Markdown not-found response with `Vary: Accept`.
 *   Authority: `apps/site/content/docs/agents.md:35`, `src/lib/negotiation.ts:25,59`,
 *   and decision by Aayush (GitHub aayushbtw), 2026-12-07: preserve upstream
 *   `3xx`/`5xx`, honor spaces around `q=`, and match `text/markdown`
 *   case-insensitively. The request's own origin follows from serving Markdown
 *   "at the page URL" (`agents.md:35`). The Markdown 404 for a non-Markdown
 *   answer is the original rule from `7cc7dade`, narrowed by the `3xx`/`5xx`
 *   decision above. Both ratified by Aayush (GitHub aayushbtw), 2026-12-07.
 * - Assets-first fallback and `Vary: Accept`: for every `GET` or `HEAD` request
 *   that targets a non-page URL or does not prefer Markdown, `negotiate` calls
 *   `assets` first, falls back to `app` if and only if `assets` returns `404`,
 *   replaces a `404` with a Markdown not-found response when the client prefers
 *   Markdown, and ensures `Vary` contains `Accept` without duplicating `Accept`
 *   or appending to `*` on pages and Markdown 404s, while leaving non-404 asset
 *   responses without an added `Vary`.
 *   Authority: `src/lib/negotiation.ts:67-74`, `cloudflare.config.ts:6`, and
 *   decision by Aayush (GitHub aayushbtw), 2026-12-07: do not duplicate `Vary: Accept`.
 * - Non-`GET`/`HEAD` pass-through: for every request whose method is neither
 *   `GET` nor `HEAD`, `negotiate` forwards directly to `app` without consulting
 *   `assets`, rewriting the URL, or modifying response headers.
 *   Authority: `src/lib/negotiation.ts:47-49`.
 * - `Accept` case and order independence: for every `Accept` header with
 *   distinct media ranges, changing media-type letter case or reordering ranges
 *   produces the same routing and representation choice.
 *   Authority: RFC 9110 §12.5.1 and `src/lib/negotiation.ts:17,25`.
 * - No throw on valid HTTP requests: for every valid HTTP `Request` (including
 *   arbitrary `Accept` headers and `204`/`304` responses), `negotiate` resolves
 *   to a `Response` without throwing.
 *   Authority: `src/server.ts:11-13`.
 *
 * The pure model computes expected origin calls (fetcher, URL origin and
 * pathname), status, content type, and `Vary` tokens directly from the
 * resolved plan. Constructed histories force every boundary (spaces around
 * `q=`, uppercase `TEXT/MARKDOWN`, upstream `500`, `301` and `304` on
 * `/index.md`, a Markdown `404`, each non-Markdown `2xx` and `4xx` the app
 * gives there (`200`, `204`, `403`, `404`, `405`, the router's `406` JSON,
 * `410`), existing `Vary: Accept` and `Vary: *`, root `/`, a leading `//`, a
 * repeated inner slash, asset fallback, and non-`GET`/`HEAD` pass-through).
 *
 * Limits: duplicate media types in `Accept` are deduplicated in the grammar;
 * `HEAD` 404 body stripping, query-string preservation on `/index.md` rewrites,
 * and malformed `q=` values are not yet decided and left out of the routing laws.
 */

import { differs, oracleProperty, pass, violation } from "@tanstack/oracles";
import fc from "fast-check";

import { negotiate } from "~/lib/negotiation";

type HttpMethod = "GET" | "HEAD" | "POST" | "PUT" | "DELETE";
type MediaType =
  | "text/markdown"
  | "text/html"
  | "text/*"
  | "*/*"
  | "application/json";
type Extension = "" | ".json" | ".md" | ".css";
type AssetStatus = 200 | 404 | 304;
type AppMarkdownOutcome =
  | "md-lower"
  | "md-upper"
  | "md-404"
  | "html-200"
  | "empty-204"
  | "forbidden-403"
  | "not-found-404"
  | "method-405"
  | "router-406-json"
  | "gone-410"
  | "redirect-301"
  | "not-modified-304"
  | "server-error-500";
type AppPageStatus = 200 | 404 | 204 | 304 | 500;
type VaryPreset =
  | ""
  | "Accept"
  | "accept"
  | "Accept-Encoding"
  | "Accept-Encoding, Accept"
  | "*";

interface AcceptRangeSpec {
  readonly type: MediaType;
  /** Weight in tenths (0..10), or null when omitted (defaults to 1). */
  readonly qTenths: number | null;
  readonly spaceAroundEq: boolean;
  readonly extraParam: boolean;
  readonly upperCase: boolean;
}

interface NegotiationHistory {
  readonly method: HttpMethod;
  readonly leadingSlashes: 1 | 2 | 3;
  readonly innerSlashes: 1 | 2;
  readonly segments: ReadonlyArray<string>;
  readonly trailingSlash: boolean;
  readonly extension: Extension;
  readonly acceptPresent: boolean;
  readonly acceptRanges: ReadonlyArray<AcceptRangeSpec>;
  readonly assetStatus: AssetStatus;
  readonly assetVary: VaryPreset;
  readonly appMarkdownOutcome: AppMarkdownOutcome;
  readonly appPageStatus: AppPageStatus;
  readonly appVary: VaryPreset;
}

interface ResolvedPlan {
  readonly method: HttpMethod;
  readonly pathname: string;
  readonly isPage: boolean;
  readonly acceptHeader: string | null;
  readonly distinctRanges: ReadonlyArray<AcceptRangeSpec>;
  readonly assetStatus: AssetStatus;
  readonly assetVary: VaryPreset;
  readonly appMarkdownOutcome: AppMarkdownOutcome;
  readonly appPageStatus: AppPageStatus;
  readonly appVary: VaryPreset;
}

interface UpstreamCall {
  readonly origin: "app" | "assets";
  readonly urlOrigin: string;
  readonly pathname: string;
}

interface ExpectedOutcome {
  readonly calls: ReadonlyArray<UpstreamCall>;
  readonly status: number;
  readonly contentTypePrefix: string | null;
  readonly location: string | null;
  readonly varyTokens: ReadonlyArray<string>;
  readonly isMarkdownNotFound: boolean;
}

interface ObservedOutcome {
  readonly calls: ReadonlyArray<UpstreamCall>;
  readonly status: number;
  readonly contentTypePrefix: string | null;
  readonly location: string | null;
  readonly varyTokens: ReadonlyArray<string>;
  readonly isMarkdownNotFound: boolean;
  readonly threw: string | null;
}

const ORIGIN = "https://constella.aayush.cv";

interface MarkdownAnswer {
  readonly status: number;
  /** Whether the answer came from a Markdown route, whatever its status. */
  readonly markdown: boolean;
  readonly contentType: string | null;
  readonly body: string | null;
  readonly location: string | null;
}

/**
 * What `app` answers for `<page>/index.md`. `router-406-json` is the TanStack
 * Start handler's own answer when no server route matches and `Accept` names
 * neither `text/html` nor `*\/*` (`createStartHandler.js`, `Response.json`).
 */
const MARKDOWN_ANSWERS: Readonly<Record<AppMarkdownOutcome, MarkdownAnswer>> = {
  "md-lower": {
    status: 200,
    markdown: true,
    contentType: "text/markdown; charset=utf-8",
    body: "# Doc\n",
    location: null,
  },
  "md-upper": {
    status: 200,
    markdown: true,
    contentType: "TEXT/MARKDOWN; charset=utf-8",
    body: "# Doc\n",
    location: null,
  },
  "md-404": {
    status: 404,
    markdown: true,
    contentType: "text/markdown; charset=utf-8",
    body: "# Missing\n",
    location: null,
  },
  "html-200": {
    status: 200,
    markdown: false,
    contentType: "text/html; charset=utf-8",
    body: "<html>fallback</html>",
    location: null,
  },
  "empty-204": {
    status: 204,
    markdown: false,
    contentType: null,
    body: null,
    location: null,
  },
  "forbidden-403": {
    status: 403,
    markdown: false,
    contentType: "text/plain",
    body: "forbidden",
    location: null,
  },
  "not-found-404": {
    status: 404,
    markdown: false,
    contentType: "text/html; charset=utf-8",
    body: "<html>404</html>",
    location: null,
  },
  "method-405": {
    status: 405,
    markdown: false,
    contentType: "text/plain",
    body: "method not allowed",
    location: null,
  },
  "router-406-json": {
    status: 406,
    markdown: false,
    contentType: "application/json",
    body: JSON.stringify({ error: "Only HTML requests are supported here" }),
    location: null,
  },
  "gone-410": {
    status: 410,
    markdown: false,
    contentType: "text/html; charset=utf-8",
    body: "<html>gone</html>",
    location: null,
  },
  "redirect-301": {
    status: 301,
    markdown: false,
    contentType: null,
    body: null,
    location: "/docs/moved",
  },
  "not-modified-304": {
    status: 304,
    markdown: false,
    contentType: null,
    body: null,
    location: null,
  },
  "server-error-500": {
    status: 500,
    markdown: false,
    contentType: "text/plain",
    body: "boom",
    location: null,
  },
};

const segmentArb = fc.constantFrom(
  "docs",
  "components",
  "button",
  "blocks",
  "guide",
  "r",
  "missing"
);

const acceptRangeArb: fc.Arbitrary<AcceptRangeSpec> = fc.record({
  type: fc.constantFrom<MediaType>(
    "text/markdown",
    "text/html",
    "text/*",
    "*/*",
    "application/json"
  ),
  qTenths: fc.option(fc.integer({ min: 0, max: 10 }), { nil: null }),
  spaceAroundEq: fc.boolean(),
  extraParam: fc.boolean(),
  upperCase: fc.boolean(),
});

const varyPresetArb = fc.constantFrom<VaryPreset>(
  "",
  "Accept",
  "accept",
  "Accept-Encoding",
  "Accept-Encoding, Accept",
  "*"
);

const historyArb: fc.Arbitrary<NegotiationHistory> = fc.record({
  method: fc.constantFrom<HttpMethod>("GET", "HEAD", "POST", "PUT", "DELETE"),
  leadingSlashes: fc.constantFrom<1 | 2 | 3>(1, 2, 3),
  innerSlashes: fc.constantFrom<1 | 2>(1, 2),
  segments: fc.array(segmentArb, { minLength: 0, maxLength: 3 }),
  trailingSlash: fc.boolean(),
  extension: fc.constantFrom<Extension>("", ".json", ".md", ".css"),
  acceptPresent: fc.boolean(),
  acceptRanges: fc.array(acceptRangeArb, { minLength: 0, maxLength: 4 }),
  assetStatus: fc.constantFrom<AssetStatus>(200, 404, 304),
  assetVary: varyPresetArb,
  appMarkdownOutcome: fc.constantFrom<AppMarkdownOutcome>(
    "md-lower",
    "md-upper",
    "md-404",
    "html-200",
    "empty-204",
    "forbidden-403",
    "not-found-404",
    "method-405",
    "router-406-json",
    "gone-410",
    "redirect-301",
    "not-modified-304",
    "server-error-500"
  ),
  appPageStatus: fc.constantFrom<AppPageStatus>(200, 404, 204, 304, 500),
  appVary: varyPresetArb,
});

function formatRange(range: AcceptRangeSpec): string {
  const media = range.upperCase ? range.type.toUpperCase() : range.type;
  const parts = [media];
  if (range.extraParam) {
    parts.push("charset=utf-8");
  }
  if (range.qTenths !== null) {
    const qValue = String(range.qTenths / 10);
    parts.push(range.spaceAroundEq ? `q = ${qValue}` : `q=${qValue}`);
  }
  return parts.join("; ");
}

/** Deduplicates media types (keeping first) so generated headers stay inside the distinct-type domain. */
function deduplicateRanges(
  ranges: ReadonlyArray<AcceptRangeSpec>
): ReadonlyArray<AcceptRangeSpec> {
  const seen = new Set<MediaType>();
  const out: AcceptRangeSpec[] = [];
  for (const r of ranges) {
    if (!seen.has(r.type)) {
      seen.add(r.type);
      out.push(r);
    }
  }
  return out;
}

function resolvePlan(history: NegotiationHistory): ResolvedPlan {
  const lead = "/".repeat(history.leadingSlashes);
  let pathname: string;
  if (history.segments.length === 0) {
    pathname =
      history.extension === "" ? lead : `${lead}index${history.extension}`;
  } else {
    const base = `${lead}${history.segments.join("/".repeat(history.innerSlashes))}`;
    if (history.extension !== "") {
      pathname = `${base}${history.extension}`;
    } else {
      pathname = history.trailingSlash ? `${base}/` : base;
    }
  }

  const isPage = history.extension === "";
  const distinctRanges = deduplicateRanges(history.acceptRanges);
  const acceptHeader = history.acceptPresent
    ? distinctRanges.map(formatRange).join(", ")
    : null;

  return {
    method: history.method,
    pathname,
    isPage,
    acceptHeader,
    distinctRanges,
    assetStatus: history.assetStatus,
    assetVary: history.assetVary,
    appMarkdownOutcome: history.appMarkdownOutcome,
    appPageStatus: history.appPageStatus,
    appVary: history.appVary,
  };
}

/** Pure model rule for Accept preference: explicit text/markdown quality > 0 and >= HTML quality. */
function modelPrefersMarkdown(plan: ResolvedPlan): boolean {
  if (plan.acceptHeader === null) return false;
  const qOf = (type: MediaType): number | undefined => {
    const found = plan.distinctRanges.find((r) => r.type === type);
    if (!found) return undefined;
    return found.qTenths === null ? 1 : found.qTenths / 10;
  };
  const md = qOf("text/markdown") ?? 0;
  const html = qOf("text/html") ?? qOf("text/*") ?? qOf("*/*") ?? 0;
  return md > 0 && md >= html;
}

/** Pure model rule for Vary tokens: lowercase unique tokens; adding Accept is a no-op if Accept or * is already present. */
function parseVaryTokens(raw: string | null): ReadonlyArray<string> {
  if (!raw || raw.trim() === "") return [];
  return raw
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 0);
}

function modelAddVaryAccept(existing: VaryPreset): ReadonlyArray<string> {
  const tokens = parseVaryTokens(existing);
  if (tokens.includes("*") || tokens.includes("accept")) {
    return tokens;
  }
  return [...tokens, "accept"];
}

/** Pure model predicting origin calls, status, content type, redirect location, and Vary tokens from the plan alone. */
function modelNegotiate(plan: ResolvedPlan): ExpectedOutcome {
  if (plan.method !== "GET" && plan.method !== "HEAD") {
    const hasBody = plan.appPageStatus !== 204 && plan.appPageStatus !== 304;
    return {
      calls: [{ origin: "app", urlOrigin: ORIGIN, pathname: plan.pathname }],
      status: plan.appPageStatus,
      contentTypePrefix: hasBody ? "text/html" : null,
      location: null,
      varyTokens: parseVaryTokens(plan.appVary),
      isMarkdownNotFound: false,
    };
  }

  const wantsMarkdown = modelPrefersMarkdown(plan);

  if (plan.isPage && wantsMarkdown) {
    // Same origin as the request, even when the pathname starts with `//`.
    const mdPath = `${plan.pathname.replace(/\/$/u, "")}/index.md`;
    const calls = [
      { origin: "app" as const, urlOrigin: ORIGIN, pathname: mdPath },
    ];

    // A non-Markdown 2xx or 4xx means no Markdown route matched. Markdown answers, 3xx and 5xx pass through.
    const answer = MARKDOWN_ANSWERS[plan.appMarkdownOutcome];
    const noMarkdownRoute =
      !answer.markdown &&
      (answer.status < 300 || (answer.status >= 400 && answer.status < 500));

    if (noMarkdownRoute) {
      return {
        calls,
        status: 404,
        contentTypePrefix: "text/markdown",
        location: null,
        varyTokens: ["accept"],
        isMarkdownNotFound: true,
      };
    }
    return {
      calls,
      status: answer.status,
      contentTypePrefix:
        answer.contentType?.split(";")[0]?.trim().toLowerCase() ?? null,
      location: answer.location,
      varyTokens: modelAddVaryAccept(plan.appVary),
      isMarkdownNotFound: false,
    };
  }

  // Non-page or does not prefer Markdown: assets first, fallback to app on 404.
  if (plan.assetStatus !== 404) {
    const hasBody = plan.assetStatus !== 304;
    return {
      calls: [{ origin: "assets", urlOrigin: ORIGIN, pathname: plan.pathname }],
      status: plan.assetStatus,
      contentTypePrefix: hasBody ? "application/octet-stream" : null,
      location: null,
      varyTokens: plan.isPage
        ? modelAddVaryAccept(plan.assetVary)
        : parseVaryTokens(plan.assetVary),
      isMarkdownNotFound: false,
    };
  }

  const calls = [
    { origin: "assets" as const, urlOrigin: ORIGIN, pathname: plan.pathname },
    { origin: "app" as const, urlOrigin: ORIGIN, pathname: plan.pathname },
  ];

  if (wantsMarkdown && plan.appPageStatus === 404) {
    return {
      calls,
      status: 404,
      contentTypePrefix: "text/markdown",
      location: null,
      varyTokens: ["accept"],
      isMarkdownNotFound: true,
    };
  }

  const hasBody = plan.appPageStatus !== 204 && plan.appPageStatus !== 304;
  return {
    calls,
    status: plan.appPageStatus,
    contentTypePrefix: hasBody ? "text/html" : null,
    location: null,
    varyTokens: plan.isPage
      ? modelAddVaryAccept(plan.appVary)
      : parseVaryTokens(plan.appVary),
    isMarkdownNotFound: false,
  };
}

function makeFakeOrigins(plan: ResolvedPlan) {
  const calls: UpstreamCall[] = [];

  const assets = {
    fetch(req: Request): Response {
      const url = new URL(req.url);
      calls.push({
        origin: "assets",
        urlOrigin: url.origin,
        pathname: url.pathname,
      });
      const headers = new Headers();
      if (plan.assetVary !== "") headers.set("Vary", plan.assetVary);
      if (plan.assetStatus === 304) {
        return new Response(null, { status: 304, headers });
      }
      if (plan.assetStatus === 404) {
        return new Response("asset not found", { status: 404, headers });
      }
      headers.set("Content-Type", "application/octet-stream");
      return new Response("asset-body", { status: 200, headers });
    },
  };

  const app = {
    fetch(req: Request): Response {
      const { origin: urlOrigin, pathname } = new URL(req.url);
      calls.push({ origin: "app", urlOrigin, pathname });
      const headers = new Headers();
      if (plan.appVary !== "") headers.set("Vary", plan.appVary);

      if (plan.isPage && pathname.endsWith("/index.md")) {
        const answer = MARKDOWN_ANSWERS[plan.appMarkdownOutcome];
        if (answer.contentType !== null) {
          headers.set("Content-Type", answer.contentType);
        }
        if (answer.location !== null) headers.set("Location", answer.location);
        return new Response(answer.body, { status: answer.status, headers });
      }

      if (plan.appPageStatus === 204 || plan.appPageStatus === 304) {
        return new Response(null, { status: plan.appPageStatus, headers });
      }
      headers.set("Content-Type", "text/html; charset=utf-8");
      return new Response("<html>page</html>", {
        status: plan.appPageStatus,
        headers,
      });
    },
  };

  return { app, assets, calls };
}

async function runNegotiateOnce(
  plan: ResolvedPlan,
  acceptOverride?: string | null
): Promise<ObservedOutcome> {
  const { app, assets, calls } = makeFakeOrigins(plan);
  const headers = new Headers();
  const accept =
    acceptOverride === undefined ? plan.acceptHeader : acceptOverride;
  if (accept !== null) headers.set("Accept", accept);
  const req = new Request(`${ORIGIN}${plan.pathname}`, {
    method: plan.method,
    headers,
  });

  try {
    const res = await negotiate(req, { app, assets });
    const rawCt = res.headers.get("Content-Type");
    const contentTypePrefix =
      rawCt === null
        ? null
        : (rawCt.split(";")[0]?.trim().toLowerCase() ?? null);
    const body =
      res.status === 204 || res.status === 304 || res.status === 301
        ? ""
        : await res.text();
    return {
      calls,
      status: res.status,
      contentTypePrefix,
      location: res.headers.get("Location"),
      varyTokens: parseVaryTokens(res.headers.get("Vary")),
      isMarkdownNotFound: body.startsWith("# Page not found"),
      threw: null,
    };
  } catch (err) {
    return {
      calls,
      status: -1,
      contentTypePrefix: null,
      location: null,
      varyTokens: [],
      isMarkdownNotFound: false,
      threw: err instanceof Error ? err.message : String(err),
    };
  }
}

/** A GET for `/docs` that prefers Markdown, whose `/docs/index.md` request gets `outcome`. */
function markdownPageGets(
  base: NegotiationHistory,
  outcome: AppMarkdownOutcome
): NegotiationHistory {
  return {
    ...base,
    method: "GET",
    leadingSlashes: 1,
    segments: ["docs"],
    trailingSlash: false,
    extension: "",
    acceptPresent: true,
    acceptRanges: [
      {
        type: "text/markdown",
        qTenths: null,
        spaceAroundEq: false,
        extraParam: false,
        upperCase: false,
      },
    ],
    appMarkdownOutcome: outcome,
  };
}

// Law 1: Markdown preference on page requests.
oracleProperty({
  id: "negotiate-markdown-preference",
  owns: ["src/lib/negotiation.ts#negotiate"],
  law: {
    statement:
      "For every GET or HEAD request to a page URL whose Accept header asks for text/markdown with a positive quality at least as high as HTML, negotiate fetches <pathname without trailing slash>/index.md from app at the request's own origin, even when the pathname repeats slashes; a text/markdown answer (case-insensitively) passes through whatever its status, and so does any 3xx or 5xx answer, each with Vary: Accept; a non-Markdown 2xx or 4xx answer (the router's HTML 404, an HTML page, or its 406 JSON) means no Markdown route matched, and the client gets the 404 Markdown not-found response with Vary: Accept.",
    authority:
      "apps/site/content/docs/agents.md:35, src/lib/negotiation.ts:25,59; Decision by Aayush (GitHub aayushbtw), 2026-12-07: preserve upstream 5xx/3xx on /index.md, honor spaces around q=, and match text/markdown case-insensitively. Same origin: agents.md:35 serves Markdown at the page URL. Markdown 404 for a non-Markdown 2xx or 4xx answer: the original rule from 7cc7dade, narrowed by the 3xx/5xx decision. Both ratified by Aayush (GitHub aayushbtw), 2026-12-07.",
    limits:
      "Duplicate media types in Accept are deduplicated; HEAD 404 body stripping, query-string preservation on /index.md, and malformed q= values are outside this law. A future 401, 403 or 429 from app auth or rate limiting on a Markdown request would become the Markdown 404; revisit this law before adding one.",
  },
  histories: {
    arbitrary: historyArb,
    runs: 100,
    fixedSeeds: [42],
    states: [
      "md-served",
      "md-uppercase-ct",
      "md-upstream-500",
      "md-upstream-301",
      "md-q-spaces-rejected",
      "md-not-found-fallback",
      "md-unmatched-2xx",
      "md-unmatched-4xx",
      "md-router-406",
      "md-markdown-404-kept",
      "md-upstream-304",
      "md-root-page",
      "md-leading-double-slash",
      "md-inner-double-slash",
      "md-tie-with-html",
      "text-wildcard-beats-md",
      "any-wildcard-beats-md",
    ],
    measured: ["html-served"],
    constructed: [
      {
        name: "md-leading-double-slash",
        enters: ["md-served", "md-leading-double-slash"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          leadingSlashes: 2,
          segments: ["docs", "button"],
          trailingSlash: true,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          appMarkdownOutcome: "md-lower",
        }),
      },
      {
        name: "md-inner-double-slash",
        enters: ["md-served", "md-inner-double-slash"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          leadingSlashes: 1,
          innerSlashes: 2,
          segments: ["docs", "button"],
          trailingSlash: true,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          appMarkdownOutcome: "md-lower",
        }),
      },
      {
        name: "md-page-served",
        enters: ["md-served"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: 10,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          appMarkdownOutcome: "md-lower",
        }),
      },
      {
        name: "md-uppercase-content-type",
        enters: ["md-uppercase-ct"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          appMarkdownOutcome: "md-upper",
        }),
      },
      {
        name: "md-upstream-500-preserved",
        enters: ["md-upstream-500"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          appMarkdownOutcome: "server-error-500",
        }),
      },
      {
        name: "md-upstream-301-preserved",
        enters: ["md-upstream-301"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          appMarkdownOutcome: "redirect-301",
        }),
      },
      {
        name: "md-q-spaces-html-wins",
        enters: ["md-q-spaces-rejected"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: 2,
              spaceAroundEq: true,
              extraParam: false,
              upperCase: false,
            },
            {
              type: "text/html",
              qTenths: 5,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          assetStatus: 404,
          appPageStatus: 200,
        }),
      },
      {
        name: "md-router-406-json",
        enters: ["md-not-found-fallback", "md-unmatched-4xx", "md-router-406"],
        build: (base) => markdownPageGets(base, "router-406-json"),
      },
      {
        name: "md-unmatched-403",
        enters: ["md-not-found-fallback", "md-unmatched-4xx"],
        build: (base) => markdownPageGets(base, "forbidden-403"),
      },
      {
        name: "md-unmatched-html-404",
        enters: ["md-not-found-fallback", "md-unmatched-4xx"],
        build: (base) => markdownPageGets(base, "not-found-404"),
      },
      {
        name: "md-unmatched-405",
        enters: ["md-not-found-fallback", "md-unmatched-4xx"],
        build: (base) => markdownPageGets(base, "method-405"),
      },
      {
        name: "md-unmatched-410",
        enters: ["md-not-found-fallback", "md-unmatched-4xx"],
        build: (base) => markdownPageGets(base, "gone-410"),
      },
      {
        name: "md-unmatched-204",
        enters: ["md-not-found-fallback", "md-unmatched-2xx"],
        build: (base) => markdownPageGets(base, "empty-204"),
      },
      {
        name: "md-markdown-404-kept",
        enters: ["md-markdown-404-kept"],
        build: (base) => ({
          ...markdownPageGets(base, "md-404"),
          appVary: "Accept-Encoding",
        }),
      },
      {
        name: "md-upstream-304-preserved",
        enters: ["md-upstream-304"],
        build: (base) => markdownPageGets(base, "not-modified-304"),
      },
      {
        name: "md-unmatched-route-404",
        enters: ["md-not-found-fallback", "md-unmatched-2xx"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          appMarkdownOutcome: "html-200",
        }),
      },
      {
        name: "md-root-path",
        enters: ["md-root-page"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          leadingSlashes: 1,
          segments: [],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          appMarkdownOutcome: "md-lower",
        }),
      },
      {
        name: "md-ties-html-wins",
        enters: ["md-tie-with-html"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: 5,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
            {
              type: "text/html",
              qTenths: 5,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          appMarkdownOutcome: "md-lower",
        }),
      },
      {
        name: "text-wildcard-beats-md",
        enters: ["text-wildcard-beats-md"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: 5,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
            {
              type: "text/*",
              qTenths: 8,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          assetStatus: 404,
          appPageStatus: 200,
        }),
      },
      {
        name: "any-wildcard-beats-md",
        enters: ["any-wildcard-beats-md"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: 5,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
            {
              type: "*/*",
              qTenths: 8,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          assetStatus: 404,
          appPageStatus: 200,
        }),
      },
    ],
  },
  resolve: resolvePlan,
  model: (plan) => modelNegotiate(plan),
  reached: (plan) => {
    const states: string[] = [];
    if (plan.method !== "GET" && plan.method !== "HEAD") return states;
    const prefersMd = modelPrefersMarkdown(plan);
    const qOf = (t: MediaType) => {
      const f = plan.distinctRanges.find((r) => r.type === t);
      return f ? (f.qTenths === null ? 1 : f.qTenths / 10) : undefined;
    };
    const mdQ = qOf("text/markdown") ?? 0;
    const htmlQ = qOf("text/html") ?? qOf("text/*") ?? qOf("*/*") ?? 0;
    if (plan.isPage && prefersMd) {
      if (plan.appMarkdownOutcome === "md-lower") states.push("md-served");
      if (plan.appMarkdownOutcome === "md-upper")
        states.push("md-uppercase-ct");
      if (plan.appMarkdownOutcome === "server-error-500")
        states.push("md-upstream-500");
      if (plan.appMarkdownOutcome === "redirect-301")
        states.push("md-upstream-301");
      if (plan.appMarkdownOutcome === "not-modified-304")
        states.push("md-upstream-304");
      if (plan.appMarkdownOutcome === "md-404")
        states.push("md-markdown-404-kept");
      if (plan.appMarkdownOutcome === "router-406-json")
        states.push("md-router-406");
      const answer = MARKDOWN_ANSWERS[plan.appMarkdownOutcome];
      if (!answer.markdown && answer.status >= 200 && answer.status < 300) {
        states.push("md-not-found-fallback", "md-unmatched-2xx");
      }
      if (!answer.markdown && answer.status >= 400 && answer.status < 500) {
        states.push("md-not-found-fallback", "md-unmatched-4xx");
      }
      if (plan.pathname === "/") states.push("md-root-page");
      if (plan.pathname.startsWith("//")) {
        states.push("md-leading-double-slash");
      }
      if (/[^/]\/\/+[^/]/u.test(plan.pathname)) {
        states.push("md-inner-double-slash");
      }
      if (mdQ > 0 && mdQ === htmlQ) states.push("md-tie-with-html");
    } else if (plan.isPage && !prefersMd) {
      if (
        plan.distinctRanges.some(
          (r) =>
            r.type === "text/markdown" && r.spaceAroundEq && r.qTenths !== null
        )
      ) {
        states.push("md-q-spaces-rejected");
      } else if (
        qOf("text/html") === undefined &&
        qOf("text/*") !== undefined &&
        mdQ > 0 &&
        mdQ < qOf("text/*")!
      ) {
        states.push("text-wildcard-beats-md");
      } else if (
        qOf("text/html") === undefined &&
        qOf("text/*") === undefined &&
        qOf("*/*") !== undefined &&
        mdQ > 0 &&
        mdQ < qOf("*/*")!
      ) {
        states.push("any-wildcard-beats-md");
      } else {
        states.push("html-served");
      }
    }
    return states;
  },
  driver: async (plan, observe) => {
    const result = await runNegotiateOnce(plan);
    observe("outcome", result);
  },
  check: (_plan, observations, expected) => {
    const actual = observations.find((o) => o.checkpoint === "outcome")
      ?.value as ObservedOutcome | undefined;
    if (!actual) {
      return violation(
        "outcome",
        "missing outcome observation",
        "markdown preference"
      );
    }
    if (actual.threw !== null) {
      return violation(
        "outcome",
        `negotiate threw: ${actual.threw}`,
        "markdown preference"
      );
    }
    return (
      differs(
        "outcome",
        "markdown preference",
        actual.calls,
        expected.calls,
        "origin calls differ"
      ) ??
      differs(
        "outcome",
        "markdown preference",
        actual.status,
        expected.status,
        "status differs"
      ) ??
      differs(
        "outcome",
        "markdown preference",
        actual.contentTypePrefix,
        expected.contentTypePrefix,
        "content-type differs"
      ) ??
      differs(
        "outcome",
        "markdown preference",
        actual.location,
        expected.location,
        "location differs"
      ) ??
      differs(
        "outcome",
        "markdown preference",
        actual.isMarkdownNotFound,
        expected.isMarkdownNotFound,
        "markdown not-found body differs"
      ) ??
      differs(
        "outcome",
        "markdown preference",
        actual.varyTokens,
        expected.varyTokens,
        "Vary header differs"
      ) ??
      pass
    );
  },
  calibrations: [
    {
      name: "wrong-status-rejected",
      law: "markdown preference",
      history: { constructed: "md-page-served" },
      corrupt: (trace) =>
        trace.map((o) =>
          o.checkpoint === "outcome"
            ? { ...o, value: { ...(o.value as ObservedOutcome), status: 404 } }
            : o
        ),
    },
    {
      name: "router-406-passthrough-rejected",
      law: "markdown preference",
      history: { constructed: "md-router-406-json" },
      corrupt: (trace) =>
        trace.map((o) =>
          o.checkpoint === "outcome"
            ? {
                ...o,
                value: {
                  ...(o.value as ObservedOutcome),
                  status: 406,
                  contentTypePrefix: "application/json",
                  isMarkdownNotFound: false,
                },
              }
            : o
        ),
    },
    {
      name: "wrong-origin-rejected",
      law: "markdown preference",
      history: { constructed: "md-leading-double-slash" },
      corrupt: (trace) =>
        trace.map((o) => {
          if (o.checkpoint !== "outcome") return o;
          const outcome = o.value as ObservedOutcome;
          return {
            ...o,
            value: {
              ...outcome,
              calls: outcome.calls.map((call) => ({
                ...call,
                urlOrigin: "https://docs",
              })),
            },
          };
        }),
    },
  ],
});

// Law 2: Assets-first fallback and Vary: Accept deduplication.
oracleProperty({
  id: "negotiate-assets-and-vary",
  owns: ["src/lib/negotiation.ts#negotiate"],
  law: {
    statement:
      "For every GET or HEAD request targeting a non-page URL or not preferring Markdown, negotiate queries assets first, falls back to app if and only if assets returns 404, replaces a 404 with a Markdown not-found response when Markdown is preferred, and ensures Vary includes Accept without duplicating Accept or appending to * on pages and Markdown 404s, leaving non-404 assets without an added Vary.",
    authority:
      "src/lib/negotiation.ts:67-74, apps/site/cloudflare.config.ts:6; Decision by Aayush (GitHub aayushbtw), 2026-12-07: do not duplicate Vary: Accept or append to Vary: *.",
    limits: "Duplicate media types in Accept are deduplicated in the grammar.",
  },
  histories: {
    arbitrary: historyArb,
    runs: 100,
    fixedSeeds: [43],
    states: [
      "asset-hit",
      "asset-miss-app-fallback",
      "asset-404-md-not-found",
      "vary-already-accept",
      "vary-wildcard-preserved",
    ],
    constructed: [
      {
        name: "asset-hit-no-vary",
        enters: ["asset-hit"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["r", "button"],
          trailingSlash: false,
          extension: ".json",
          assetStatus: 200,
          assetVary: "",
        }),
      },
      {
        name: "asset-miss-falls-back-to-app",
        enters: ["asset-miss-app-fallback"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/html",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          assetStatus: 404,
          appPageStatus: 200,
          appVary: "Accept-Encoding",
        }),
      },
      {
        name: "asset-404-with-md-accept",
        enters: ["asset-404-md-not-found"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["missing"],
          trailingSlash: false,
          extension: ".json",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          assetStatus: 404,
          appPageStatus: 404,
        }),
      },
      {
        name: "existing-vary-accept-not-duplicated",
        enters: ["vary-already-accept"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/html",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          assetStatus: 404,
          appPageStatus: 200,
          appVary: "Accept",
        }),
      },
      {
        name: "existing-vary-wildcard-not-extended",
        enters: ["vary-wildcard-preserved"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/html",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          assetStatus: 404,
          appPageStatus: 200,
          appVary: "*",
        }),
      },
    ],
  },
  resolve: resolvePlan,
  model: (plan) => modelNegotiate(plan),
  reached: (plan) => {
    const states: string[] = [];
    if (plan.method !== "GET" && plan.method !== "HEAD") return states;
    const prefersMd = modelPrefersMarkdown(plan);
    if (plan.isPage && prefersMd) return states;

    if (!plan.isPage && plan.assetStatus !== 404) states.push("asset-hit");
    if (
      plan.assetStatus === 404 &&
      (!prefersMd || plan.appPageStatus !== 404)
    ) {
      states.push("asset-miss-app-fallback");
    }
    if (
      !plan.isPage &&
      plan.assetStatus === 404 &&
      prefersMd &&
      plan.appPageStatus === 404
    ) {
      states.push("asset-404-md-not-found");
    }
    if (
      plan.isPage &&
      plan.assetStatus === 404 &&
      parseVaryTokens(plan.appVary).includes("accept")
    ) {
      states.push("vary-already-accept");
    }
    if (
      plan.isPage &&
      plan.assetStatus === 404 &&
      parseVaryTokens(plan.appVary).includes("*")
    ) {
      states.push("vary-wildcard-preserved");
    }
    return states;
  },
  driver: async (plan, observe) => {
    const result = await runNegotiateOnce(plan);
    observe("outcome", result);
  },
  check: (_plan, observations, expected) => {
    const actual = observations.find((o) => o.checkpoint === "outcome")
      ?.value as ObservedOutcome | undefined;
    if (!actual) {
      return violation(
        "outcome",
        "missing outcome observation",
        "assets and vary"
      );
    }
    if (actual.threw !== null) {
      return violation(
        "outcome",
        `negotiate threw: ${actual.threw}`,
        "assets and vary"
      );
    }
    return (
      differs(
        "outcome",
        "assets and vary",
        actual.calls,
        expected.calls,
        "origin calls differ"
      ) ??
      differs(
        "outcome",
        "assets and vary",
        actual.status,
        expected.status,
        "status differs"
      ) ??
      differs(
        "outcome",
        "assets and vary",
        actual.varyTokens,
        expected.varyTokens,
        "Vary header differs"
      ) ??
      differs(
        "outcome",
        "assets and vary",
        actual.isMarkdownNotFound,
        expected.isMarkdownNotFound,
        "markdown not-found body differs"
      ) ??
      pass
    );
  },
  calibrations: [
    {
      name: "duplicate-vary-rejected",
      law: "assets and vary",
      history: { constructed: "existing-vary-accept-not-duplicated" },
      corrupt: (trace) =>
        trace.map((o) =>
          o.checkpoint === "outcome"
            ? {
                ...o,
                value: {
                  ...(o.value as ObservedOutcome),
                  varyTokens: ["accept", "accept"],
                },
              }
            : o
        ),
    },
  ],
});

// Law 3: Non-GET/HEAD pass-through.
oracleProperty({
  id: "negotiate-non-read-passthrough",
  owns: ["src/lib/negotiation.ts#negotiate"],
  law: {
    statement:
      "For every request whose HTTP method is neither GET nor HEAD, negotiate forwards directly to app without calling assets, rewriting the URL, or adding Vary headers.",
    authority: "src/lib/negotiation.ts:47-49.",
    limits: "Covers POST, PUT, and DELETE methods.",
  },
  histories: {
    arbitrary: historyArb,
    runs: 50,
    fixedSeeds: [44],
    states: ["post-passthrough", "delete-passthrough"],
    constructed: [
      {
        name: "post-with-md-accept",
        enters: ["post-passthrough"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "POST",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          appVary: "",
        }),
      },
      {
        name: "delete-with-md-accept",
        enters: ["delete-passthrough"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "DELETE",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: null,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          appVary: "",
        }),
      },
    ],
  },
  resolve: resolvePlan,
  model: (plan) => modelNegotiate(plan),
  reached: (plan) => {
    const states: string[] = [];
    if (plan.method === "POST") states.push("post-passthrough");
    if (plan.method === "DELETE") states.push("delete-passthrough");
    return states;
  },
  driver: async (plan, observe) => {
    const result = await runNegotiateOnce(plan);
    observe("outcome", result);
  },
  check: (plan, observations, expected) => {
    if (plan.method === "GET" || plan.method === "HEAD") return pass;
    const actual = observations.find((o) => o.checkpoint === "outcome")
      ?.value as ObservedOutcome | undefined;
    if (!actual) {
      return violation(
        "outcome",
        "missing outcome observation",
        "non-read pass-through"
      );
    }
    return (
      differs(
        "outcome",
        "non-read pass-through",
        actual.calls,
        expected.calls,
        "origin calls differ"
      ) ??
      differs(
        "outcome",
        "non-read pass-through",
        actual.varyTokens,
        expected.varyTokens,
        "Vary header modified"
      ) ??
      differs(
        "outcome",
        "non-read pass-through",
        actual.status,
        expected.status,
        "status differs"
      ) ??
      pass
    );
  },
  calibrations: [
    {
      name: "added-vary-on-post-rejected",
      law: "non-read pass-through",
      history: { constructed: "post-with-md-accept" },
      corrupt: (trace) =>
        trace.map((o) =>
          o.checkpoint === "outcome"
            ? {
                ...o,
                value: {
                  ...(o.value as ObservedOutcome),
                  varyTokens: ["accept"],
                },
              }
            : o
        ),
    },
  ],
});

// Law 4: Accept header case and order independence.
oracleProperty({
  id: "negotiate-accept-symmetry",
  owns: ["src/lib/negotiation.ts#negotiate"],
  law: {
    statement:
      "For every Accept header with distinct media ranges, reversing the range order and flipping media-type letter case produces the exact same origin calls, status, content type, and Vary tokens.",
    authority: "RFC 9110 §12.5.1 and src/lib/negotiation.ts:17,25.",
    limits: "Applies to Accept headers whose media types are distinct.",
  },
  histories: {
    arbitrary: historyArb,
    runs: 100,
    fixedSeeds: [45],
    states: ["multi-range-permuted"],
    constructed: [
      {
        name: "two-ranges-reordered",
        enters: ["multi-range-permuted"],
        build: (base): NegotiationHistory => ({
          ...base,
          method: "GET",
          segments: ["docs"],
          trailingSlash: false,
          extension: "",
          acceptPresent: true,
          acceptRanges: [
            {
              type: "text/markdown",
              qTenths: 8,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
            {
              type: "text/html",
              qTenths: 5,
              spaceAroundEq: false,
              extraParam: false,
              upperCase: false,
            },
          ],
          appMarkdownOutcome: "md-lower",
        }),
      },
    ],
  },
  resolve: resolvePlan,
  model: () => null,
  reached: (plan) =>
    plan.acceptHeader !== null && plan.distinctRanges.length >= 2
      ? ["multi-range-permuted"]
      : [],
  driver: async (plan, observe) => {
    const first = await runNegotiateOnce(plan);
    const permutedAccept =
      plan.acceptHeader !== null
        ? [...plan.distinctRanges]
            .reverse()
            .map((r) => formatRange({ ...r, upperCase: !r.upperCase }))
            .join(", ")
        : null;
    const second = await runNegotiateOnce(plan, permutedAccept);
    observe("pair", { first, second });
  },
  check: (_plan, observations) => {
    const pair = observations.find((o) => o.checkpoint === "pair")?.value as
      | { first: ObservedOutcome; second: ObservedOutcome }
      | undefined;
    if (!pair) {
      return violation("pair", "missing pair observation", "accept symmetry");
    }
    return (
      differs(
        "pair",
        "accept symmetry",
        pair.second,
        pair.first,
        "reordered or recased Accept header changed the outcome"
      ) ?? pass
    );
  },
  calibrations: [
    {
      name: "asymmetric-pair-rejected",
      law: "accept symmetry",
      history: { constructed: "two-ranges-reordered" },
      corrupt: (trace) =>
        trace.map((o) => {
          if (o.checkpoint !== "pair") return o;
          const pair = o.value as {
            first: ObservedOutcome;
            second: ObservedOutcome;
          };
          return {
            ...o,
            value: {
              ...pair,
              second: {
                ...pair.second,
                status: pair.second.status === 200 ? 404 : 200,
              },
            },
          };
        }),
    },
  ],
});

// Law 5: No throw on valid HTTP requests (including arbitrary Accept strings and null-body statuses).
interface RawAcceptHistory {
  readonly method: HttpMethod;
  readonly accept: string | null;
  readonly status: 200 | 204 | 304 | 404;
}

const rawAcceptArb: fc.Arbitrary<RawAcceptHistory> = fc.record({
  method: fc.constantFrom<HttpMethod>("GET", "HEAD", "POST"),
  accept: fc.option(fc.string({ unit: "binary-ascii", maxLength: 60 }), {
    nil: null,
  }),
  status: fc.constantFrom<200 | 204 | 304 | 404>(200, 204, 304, 404),
});

oracleProperty({
  id: "negotiate-no-throw",
  owns: ["src/lib/negotiation.ts#negotiate"],
  law: {
    statement:
      "For every valid HTTP Request with arbitrary ASCII Accept header values and valid upstream statuses (including 204 and 304), negotiate resolves to a Response without throwing.",
    authority:
      "src/server.ts:11-13 (top-level Cloudflare Worker fetch handler).",
    limits:
      "Accept header strings are constrained to printable/ASCII characters accepted by the Fetch Headers constructor.",
  },
  histories: {
    arbitrary: rawAcceptArb,
    runs: 100,
    fixedSeeds: [46],
    states: ["null-body-status", "malformed-accept"],
    constructed: [
      {
        name: "null-body-204",
        enters: ["null-body-status"],
        build: (base): RawAcceptHistory => ({
          ...base,
          method: "GET",
          accept: "text/html",
          status: 204,
        }),
      },
      {
        name: "malformed-q-accept",
        enters: ["malformed-accept"],
        build: (base): RawAcceptHistory => ({
          ...base,
          method: "GET",
          accept: "text/markdown;q=abc, ;;;, text/html;q=",
          status: 200,
        }),
      },
    ],
  },
  model: () => ({ threw: false }),
  reached: (h) => {
    const states: string[] = [];
    if (h.status === 204 || h.status === 304) states.push("null-body-status");
    if (h.accept !== null && h.accept.includes(";"))
      states.push("malformed-accept");
    return states;
  },
  driver: async (h, observe) => {
    const headers = new Headers();
    if (h.accept !== null) {
      try {
        headers.set("Accept", h.accept);
      } catch {
        // Fetch Headers rejects CR/LF or NUL; skip invalid header characters.
      }
    }
    const req = new Request(`${ORIGIN}/docs`, { method: h.method, headers });
    const app = {
      fetch: () =>
        h.status === 204 || h.status === 304
          ? new Response(null, { status: h.status })
          : new Response("ok", { status: h.status }),
    };
    const assets = { fetch: () => new Response("no", { status: 404 }) };
    try {
      const res = await negotiate(req, { app, assets });
      observe("settled", { threw: false, status: res.status });
    } catch (err) {
      observe("settled", {
        threw: true,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  },
  check: (_h, observations) => {
    const obs = observations.find((o) => o.checkpoint === "settled")?.value as
      | { threw: boolean; error?: string }
      | undefined;
    if (!obs)
      return violation("settled", "missing settled observation", "no throw");
    if (obs.threw) {
      return violation(
        "settled",
        `negotiate threw: ${obs.error ?? "unknown"}`,
        "no throw"
      );
    }
    return pass;
  },
  calibrations: [
    {
      name: "thrown-error-rejected",
      law: "no throw",
      history: { constructed: "null-body-204" },
      corrupt: (trace) =>
        trace.map((o) =>
          o.checkpoint === "settled"
            ? { ...o, value: { threw: true, error: "simulated crash" } }
            : o
        ),
    },
  ],
});
