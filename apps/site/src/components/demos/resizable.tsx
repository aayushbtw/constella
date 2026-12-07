import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";

import {
  ResizableGrip,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/primitives/resizable";
import { Text } from "@/components/typography/text";
import { colors, radii, space, strokes } from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

const styles = stylex.create({
  box: {
    backgroundColor: colors.raised,
    borderBlockEndColor: colors.border,
    borderBlockStartColor: colors.border,
    borderInlineEndColor: colors.border,
    borderInlineStartColor: colors.border,
    borderBlockEndWidth: strokes.border,
    borderBlockStartWidth: strokes.border,
    borderInlineEndWidth: strokes.border,
    borderInlineStartWidth: strokes.border,
    borderBlockEndStyle: "solid",
    borderBlockStartStyle: "solid",
    borderInlineEndStyle: "solid",
    borderInlineStartStyle: "solid",
    borderStartStartRadius: radii.lg,
    borderStartEndRadius: radii.lg,
    borderEndStartRadius: radii.lg,
    borderEndEndRadius: radii.lg,
    color: colors.textPrimary,
  },
  row: {
    maxWidth: 448,
    width: "100%",
  },
  tall: {
    height: 200,
  },
  content: {
    alignItems: "center",
    display: "flex",
    height: "100%",
    justifyContent: "center",
    paddingBlock: space.lg,
    paddingInline: space.lg,
  },
});

function Pane({
  children,
  sx,
}: {
  children: ReactNode;
  sx?: stylex.StyleXStyles;
}) {
  return (
    <div {...stylex.props(styles.content, sx)}>
      <Text render={<span />} weight="medium">
        {children}
      </Text>
    </div>
  );
}

function ResizableDemo() {
  return (
    <DemoRow sx={styles.row}>
      <ResizablePanelGroup sx={styles.box}>
        <ResizablePanel defaultSize={50}>
          <Pane sx={styles.tall}>One</Pane>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize one" />
        <ResizablePanel defaultSize={50}>
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize={25}>
              <Pane>Two</Pane>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize two" />
            <ResizablePanel defaultSize={75}>
              <Pane>Three</Pane>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </DemoRow>
  );
}

function ResizableVerticalDemo() {
  return (
    <DemoRow sx={styles.row}>
      <ResizablePanelGroup
        orientation="vertical"
        sx={[styles.box, styles.tall]}
      >
        <ResizablePanel defaultSize={25}>
          <Pane>Header</Pane>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize header" />
        <ResizablePanel defaultSize={75}>
          <Pane>Content</Pane>
        </ResizablePanel>
      </ResizablePanelGroup>
    </DemoRow>
  );
}

function ResizableHandleDemo() {
  return (
    <DemoRow sx={styles.row}>
      <ResizablePanelGroup sx={[styles.box, styles.tall]}>
        <ResizablePanel defaultSize={25}>
          <Pane>Sidebar</Pane>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize sidebar">
          <ResizableGrip />
        </ResizableHandle>
        <ResizablePanel defaultSize={75}>
          <Pane>Content</Pane>
        </ResizablePanel>
      </ResizablePanelGroup>
    </DemoRow>
  );
}

export { ResizableDemo, ResizableHandleDemo, ResizableVerticalDemo };
