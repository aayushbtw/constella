import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Badge } from "@/components/primitives/badge";
import { Button } from "@/components/primitives/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/primitives/item";
import {
  createSidePanelController,
  Panel,
  PanelBody,
  PanelHeader,
  PanelTitle,
  SidePanel,
  SidePanelBody,
  SidePanelContent,
  SidePanelFooter,
  SidePanelHeader,
  SidePanelSlot,
  SidePanelTitle,
  SidePanelTrigger,
} from "@/components/primitives/side-panel";
import { typeStyles } from "@/lib/constella/styles";
import {
  colors,
  media,
  radii,
  sizes,
  space,
  strokes,
} from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

const open = ":is([data-open])";

const styles = stylex.create({
  stage: { width: "100%" },
  frame: {
    backgroundColor: colors.background,
    borderBlockEndColor: colors.border,
    borderBlockStartColor: colors.border,
    borderInlineEndColor: colors.border,
    borderInlineStartColor: colors.border,
    borderBlockEndStyle: "solid",
    borderBlockStartStyle: "solid",
    borderInlineEndStyle: "solid",
    borderInlineStartStyle: "solid",
    borderBlockEndWidth: strokes.border,
    borderBlockStartWidth: strokes.border,
    borderInlineEndWidth: strokes.border,
    borderInlineStartWidth: strokes.border,
    borderStartStartRadius: radii.md,
    borderStartEndRadius: radii.md,
    borderEndStartRadius: radii.md,
    borderEndEndRadius: radii.md,
    display: "flex",
    height: 360,
    overflow: "hidden",
    width: "100%",
  },
  page: {
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
    minWidth: 0,
  },
  topbar: {
    alignItems: "center",
    borderBlockEndColor: colors.borderSubtle,
    borderBlockEndStyle: "solid",
    borderBlockEndWidth: strokes.border,
    display: "flex",
    flexShrink: 0,
    height: sizes.header,
    paddingInlineStart: space.md,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
    gap: space.xxs,
    overflowY: "auto",
    paddingBlockEnd: space.xs,
    paddingBlockStart: space.xs,
    paddingInlineEnd: space.xs,
    paddingInlineStart: space.xs,
  },
  row: {
    backgroundColor: {
      default: "transparent",
      [open]: colors.fill,
      [media.hover]: {
        default: "transparent",
        [open]: colors.fill,
        ":hover:not([data-open])": colors.fillSubtle,
      },
      ":active:not([data-open])": colors.fillSubtle,
    },
    cursor: "pointer",
  },
  // The frame is its own height, not the window's, so the slot fills it rather than sticking.
  slot: { alignSelf: "stretch", height: "auto", position: "static" },
  facts: {
    display: "grid",
    gap: space.xs,
    gridTemplateColumns: "auto 1fr",
    marginBlockEnd: 0,
    marginBlockStart: 0,
  },
  panel: {
    marginBlockEnd: space.row,
    marginBlockStart: space.row,
    marginInlineEnd: space.row,
    width: sizes.sidePanel,
  },
  term: { color: colors.textSecondary },
  value: { marginInlineStart: 0 },
});

interface ActivityEvent {
  action: string;
  actor: string;
  status: string;
  time: string;
}

const events: ActivityEvent[] = [
  {
    actor: "ana@acme.com",
    action: "Signed in",
    status: "Success",
    time: "09:41",
  },
  {
    actor: "ben@acme.com",
    action: "Changed model",
    status: "Success",
    time: "09:38",
  },
  {
    actor: "cy@acme.com",
    action: "Exported chat",
    status: "Denied",
    time: "09:12",
  },
  {
    actor: "dee@acme.com",
    action: "Invited member",
    status: "Success",
    time: "08:55",
  },
];

const files = [
  { name: "Q3 report.pdf", size: "2.4 MB" },
  { name: "Pricing.xlsx", size: "860 KB" },
  { name: "Brand guide.pdf", size: "5.1 MB" },
  { name: "Notes.md", size: "12 KB" },
];

function SidePanelDemo() {
  // oxlint-disable-next-line react/hook-use-state -- created once and never set, as ui-sdk's controller docs do
  const [panel] = useState(() => createSidePanelController<ActivityEvent>());

  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.frame)}>
        <div {...stylex.props(styles.page)}>
          <header {...stylex.props([typeStyles.textSm, styles.topbar])}>
            Activity
          </header>
          <div {...stylex.props(styles.list)}>
            {events.map((event) => (
              <Item
                key={event.time}
                render={<SidePanelTrigger controller={panel} payload={event} />}
                size="sm"
                sx={styles.row}
              >
                <ItemContent>
                  <ItemTitle>{event.action}</ItemTitle>
                  <ItemDescription>{event.actor}</ItemDescription>
                </ItemContent>
                <ItemActions>{event.time}</ItemActions>
              </Item>
            ))}
          </div>
        </div>
        <SidePanel controller={panel}>
          <SidePanelSlot sx={styles.slot}>
            <SidePanelContent<ActivityEvent>
              aria-label="Event details"
              keepMounted
            >
              {({ payload: event }) => (
                <>
                  <SidePanelHeader>
                    <SidePanelTitle>{event?.action}</SidePanelTitle>
                  </SidePanelHeader>
                  <SidePanelBody>
                    <dl {...stylex.props(styles.facts)}>
                      <dt {...stylex.props(styles.term)}>User</dt>
                      <dd {...stylex.props(styles.value)}>{event?.actor}</dd>
                      <dt {...stylex.props(styles.term)}>Time</dt>
                      <dd {...stylex.props(styles.value)}>{event?.time}</dd>
                      <dt {...stylex.props(styles.term)}>Status</dt>
                      <dd {...stylex.props(styles.value)}>
                        <Badge
                          color={
                            event?.status === "Denied" ? "danger" : "success"
                          }
                          variant="secondary"
                        >
                          {event?.status}
                        </Badge>
                      </dd>
                    </dl>
                  </SidePanelBody>
                  <SidePanelFooter>
                    <Button variant="outline">Copy event ID</Button>
                  </SidePanelFooter>
                </>
              )}
            </SidePanelContent>
          </SidePanelSlot>
        </SidePanel>
      </div>
    </DemoRow>
  );
}

function SidePanelPanelDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <div {...stylex.props(styles.frame)}>
        <div {...stylex.props(styles.page)}>
          <header {...stylex.props([typeStyles.textSm, styles.topbar])}>
            Acme launch
          </header>
        </div>
        <Panel sx={styles.panel}>
          <PanelHeader>
            <PanelTitle>Files</PanelTitle>
          </PanelHeader>
          <PanelBody>
            {files.map((file) => (
              <Item key={file.name} size="sm">
                <ItemContent>
                  <ItemTitle>{file.name}</ItemTitle>
                  <ItemDescription>{file.size}</ItemDescription>
                </ItemContent>
              </Item>
            ))}
          </PanelBody>
        </Panel>
      </div>
    </DemoRow>
  );
}

export { SidePanelDemo, SidePanelPanelDemo };
