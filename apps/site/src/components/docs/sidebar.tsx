import * as stylex from "@stylexjs/stylex";
import { Link, useMatchRoute } from "@tanstack/react-router";

import { Badge } from "@/components/primitives/badge";
import { ScrollArea } from "@/components/primitives/scroll-area";
import { Text } from "@/components/typography/text";
import { scrollFade } from "@/lib/constella/scroll-fade";
import { typeStyles } from "@/lib/constella/styles";
import {
  colors,
  durations,
  easings,
  fontWeights,
  media,
  presses,
  radii,
  sizes,
  space,
} from "@/lib/constella/tokens.stylex";
import { layout, media as siteMedia } from "~/lib/tokens.stylex";

const styles = stylex.create({
  sidebar: {
    alignSelf: "start",
    display: { default: "none", [siteMedia.sidebar]: "block" },
    insetBlockStart: layout.pageTop,
    // Room for the rows' fill, which reaches past the text; the scroll box clips it.
    marginInlineEnd: `calc(-1 * ${space.xs})`,
    marginInlineStart: `calc(-1 * ${space.xs})`,
    height: `calc(100dvh - ${layout.pageTop})`,
    // Here, not on the scroll area, whose root sets position inline.
    position: "sticky",
  },
  scroller: {
    height: "100%",
  },
  viewport: {
    overscrollBehaviorY: "contain",
  },
  content: {
    paddingBlockEnd: layout.pageBottom,
    paddingInline: space.xs,
  },
  group: {
    marginBlockEnd: { default: space.lg, ":last-child": 0 },
  },
  label: {
    paddingBlockEnd: space.xs,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: space.xxxs,
    listStyle: "none",
  },
  link: {
    alignItems: "center",
    backgroundColor: {
      default: "transparent",
      [media.hover]: { default: "transparent", ":hover": colors.fillSubtle },
      ":active": colors.fillSubtle,
    },
    borderStartStartRadius: radii.sm,
    borderStartEndRadius: radii.sm,
    borderEndStartRadius: radii.sm,
    borderEndEndRadius: radii.sm,
    // Every row reads at full strength; the fill alone marks hover and the current page.
    color: colors.textPrimary,
    display: "flex",
    height: sizes.controlMd,
    // The label's text lines up with the heading above, not the row's fill.
    marginInlineStart: `calc(-1 * ${space.xs})`,
    paddingInline: space.xs,
    transform: { default: null, ":active": presses.row },
    transitionDuration: `${durations.hover}, ${durations.press}`,
    transitionProperty: "background-color, transform",
    transitionTimingFunction: `ease, ${easings.out}`,
  },
  badge: {
    marginInlineStart: "auto",
  },
  active: {
    backgroundColor: colors.fill,
    fontWeight: fontWeights.medium,
  },
});

interface SidebarGroup {
  items: { draft?: boolean; slug: string; title: string }[];
  label: string;
  to: "/blocks/$slug" | "/docs/$slug" | "/docs/components/$slug";
}

function Sidebar({ groups, name }: { groups: SidebarGroup[]; name: string }) {
  const matchRoute = useMatchRoute();

  return (
    <nav aria-label={name} {...stylex.props(styles.sidebar)}>
      <ScrollArea
        scrollbar="none"
        sx={styles.scroller}
        viewportSx={[scrollFade.y, styles.viewport]}
      >
        <div {...stylex.props(styles.content)}>
          {groups
            .filter(({ items }) => items.length > 0)
            .map(({ items, label, to }) => (
              <section key={label} {...stylex.props(styles.group)}>
                <Text
                  color="muted"
                  render={<h2>{label}</h2>}
                  size="sm"
                  sx={styles.label}
                />
                <ul {...stylex.props(styles.list)}>
                  {items.map(({ draft = false, slug, title }) => (
                    <li key={slug}>
                      <Link
                        params={{ slug }}
                        to={to}
                        {...stylex.props(
                          [typeStyles.textSm, styles.link],
                          Boolean(
                            matchRoute({ fuzzy: true, params: { slug }, to })
                          ) && styles.active
                        )}
                      >
                        {title}
                        {draft && (
                          <Badge size="sm" sx={styles.badge} variant="outline">
                            Draft
                          </Badge>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      </ScrollArea>
    </nav>
  );
}

export { Sidebar };

export type { SidebarGroup };
