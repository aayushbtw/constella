import * as stylex from "@stylexjs/stylex";
import { createFileRoute, redirect, rootRouteId } from "@tanstack/react-router";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/primitives/empty";
import { layout } from "~/lib/tokens.stylex";

const styles = stylex.create({
  page: { paddingTop: layout.pageTop },
});

// Until blocks have an index page, it opens the first block.
export const Route = createFileRoute("/_site/blocks/")({
  beforeLoad: async ({ context, matches: [root] }) => {
    const [first] =
      (root?.routeId === rootRouteId ? root.loaderData?.blocks : undefined) ??
      (await context.blocks());

    if (first !== undefined) {
      throw redirect({
        params: { slug: first.slug },
        replace: true,
        to: "/blocks/$slug",
      });
    }
  },
  component: NoBlocks,
});

function NoBlocks() {
  return (
    <main {...stylex.props(styles.page)}>
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No blocks yet</EmptyTitle>
          <EmptyDescription>
            Blocks are whole sections built from the components. They’re coming
            soon.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </main>
  );
}
