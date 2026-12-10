import {
  ClipboardPasteIcon,
  Copy01Icon,
  Delete02Icon,
  PencilEdit01Icon,
  Scissor01Icon,
  Share08Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { HugeiconsIconProps } from "@hugeicons/react";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/primitives/context-menu";
import type { ContextMenuContentProps } from "@/components/primitives/context-menu";
import { Text } from "@/components/typography/text";
import {
  colors,
  media,
  radii,
  sizes,
  space,
  strokes,
} from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

const styles = stylex.create({
  row: {
    maxWidth: 320,
    width: "100%",
  },
  grid: {
    display: "grid",
    gap: space.md,
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    maxWidth: 384,
    width: "100%",
  },
  area: {
    alignItems: "center",
    aspectRatio: "16 / 9",
    borderBlockEndColor: colors.border,
    borderBlockStartColor: colors.border,
    borderInlineEndColor: colors.border,
    borderInlineStartColor: colors.border,
    borderBlockEndWidth: strokes.border,
    borderBlockStartWidth: strokes.border,
    borderInlineEndWidth: strokes.border,
    borderInlineStartWidth: strokes.border,
    borderBlockEndStyle: "dashed",
    borderBlockStartStyle: "dashed",
    borderInlineEndStyle: "dashed",
    borderInlineStartStyle: "dashed",
    borderStartStartRadius: radii.lg,
    borderStartEndRadius: radii.lg,
    borderEndStartRadius: radii.lg,
    borderEndEndRadius: radii.lg,
    display: "flex",
    justifyContent: "center",
    paddingBlock: space.sm,
    paddingInline: space.sm,
    textAlign: "center",
    width: "100%",
  },
  fine: {
    display: { default: "inline", [media.coarse]: "none" },
  },
  coarse: {
    display: { default: "none", [media.coarse]: "inline" },
  },
});

function Glyph(props: Omit<HugeiconsIconProps, "size" | "strokeWidth">) {
  return (
    <HugeiconsIcon
      aria-hidden
      size={sizes.icon}
      strokeWidth={Number(strokes.icon)}
      {...props}
    />
  );
}

function Area({
  coarse = "Long press here",
  fine = "Right click here",
  label = "Page actions",
}: {
  coarse?: string;
  fine?: string;
  label?: string;
}) {
  return (
    <ContextMenuTrigger aria-label={label} sx={styles.area}>
      <Text color="secondary" render={<span />} size="sm">
        <span {...stylex.props(styles.fine)}>{fine}</span>
        <span {...stylex.props(styles.coarse)}>{coarse}</span>
      </Text>
    </ContextMenuTrigger>
  );
}

function ContextMenuDemo() {
  return (
    <DemoRow sx={styles.row}>
      <ContextMenu>
        <Area />
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuItem shortcut="mod+[">Back</ContextMenuItem>
            <ContextMenuItem disabled shortcut="mod+]">
              Forward
            </ContextMenuItem>
            <ContextMenuItem shortcut="mod+r">Reload</ContextMenuItem>
            <ContextMenuSub>
              <ContextMenuSubTrigger>More Tools</ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuGroup>
                  <ContextMenuItem>Save Page...</ContextMenuItem>
                  <ContextMenuItem>Create Shortcut...</ContextMenuItem>
                  <ContextMenuItem>Name Window...</ContextMenuItem>
                </ContextMenuGroup>
                <ContextMenuSeparator />
                <ContextMenuItem>Developer Tools</ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem
                  destructive
                  data-agent-confirm="Deletes this page"
                >
                  Delete
                </ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem defaultChecked value="bookmarks">
            Show Bookmarks
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem value="full-urls">
            Show Full URLs
          </ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuRadioGroup defaultValue="alex">
            <ContextMenuLabel>People</ContextMenuLabel>
            <ContextMenuRadioItem value="alex">Alex Smith</ContextMenuRadioItem>
            <ContextMenuRadioItem value="sam">Sam Lee</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuContent>
      </ContextMenu>
    </DemoRow>
  );
}

function ContextMenuSubmenuDemo() {
  return (
    <DemoRow sx={styles.row}>
      <ContextMenu>
        <Area />
        <ContextMenuContent>
          <ContextMenuItem shortcut="mod+c">Copy</ContextMenuItem>
          <ContextMenuItem shortcut="mod+x">Cut</ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>More Tools</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuGroup>
                <ContextMenuItem>Save Page...</ContextMenuItem>
                <ContextMenuItem>Create Shortcut...</ContextMenuItem>
                <ContextMenuItem>Name Window...</ContextMenuItem>
              </ContextMenuGroup>
              <ContextMenuSeparator />
              <ContextMenuItem>Developer Tools</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem
                destructive
                data-agent-confirm="Deletes this page"
              >
                Delete
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    </DemoRow>
  );
}

function ContextMenuShortcutsDemo() {
  return (
    <DemoRow sx={styles.row}>
      <ContextMenu>
        <Area />
        <ContextMenuContent>
          <ContextMenuItem shortcut="mod+[">Back</ContextMenuItem>
          <ContextMenuItem disabled shortcut="mod+]">
            Forward
          </ContextMenuItem>
          <ContextMenuItem shortcut="mod+r">Reload</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem shortcut="mod+s">Save</ContextMenuItem>
          <ContextMenuItem shortcut="mod+shift+s">Save As...</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </DemoRow>
  );
}

function ContextMenuGroupsDemo() {
  return (
    <DemoRow sx={styles.row}>
      <ContextMenu>
        <Area />
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuLabel>File</ContextMenuLabel>
            <ContextMenuItem shortcut="mod+n">New File</ContextMenuItem>
            <ContextMenuItem shortcut="mod+o">Open File</ContextMenuItem>
            <ContextMenuItem shortcut="mod+s">Save</ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuLabel>Edit</ContextMenuLabel>
            <ContextMenuItem shortcut="mod+z">Undo</ContextMenuItem>
            <ContextMenuItem shortcut="mod+shift+z">Redo</ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuItem shortcut="mod+x">Cut</ContextMenuItem>
            <ContextMenuItem shortcut="mod+c">Copy</ContextMenuItem>
            <ContextMenuItem shortcut="mod+v">Paste</ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuItem
            destructive
            data-agent-confirm="Deletes this file"
            shortcut="backspace"
          >
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </DemoRow>
  );
}

function ContextMenuIconsDemo() {
  return (
    <DemoRow sx={styles.row}>
      <ContextMenu>
        <Area />
        <ContextMenuContent>
          <ContextMenuItem>
            <Glyph icon={Copy01Icon} />
            Copy
          </ContextMenuItem>
          <ContextMenuItem>
            <Glyph icon={Scissor01Icon} />
            Cut
          </ContextMenuItem>
          <ContextMenuItem>
            <Glyph icon={ClipboardPasteIcon} />
            Paste
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem destructive data-agent-confirm="Deletes this file">
            <Glyph icon={Delete02Icon} />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </DemoRow>
  );
}

function ContextMenuCheckboxesDemo() {
  return (
    <DemoRow sx={styles.row}>
      <ContextMenu>
        <Area />
        <ContextMenuContent>
          <ContextMenuCheckboxItem defaultChecked value="bookmarks-bar">
            Show Bookmarks Bar
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem value="full-urls">
            Show Full URLs
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem defaultChecked value="developer-tools">
            Show Developer Tools
          </ContextMenuCheckboxItem>
        </ContextMenuContent>
      </ContextMenu>
    </DemoRow>
  );
}

function ContextMenuRadioGroupDemo() {
  const [person, setPerson] = useState("alex");
  const [theme, setTheme] = useState("light");

  return (
    <DemoRow sx={styles.row}>
      <ContextMenu>
        <Area />
        <ContextMenuContent>
          <ContextMenuRadioGroup onValueChange={setPerson} value={person}>
            <ContextMenuLabel>People</ContextMenuLabel>
            <ContextMenuRadioItem value="alex">Alex Smith</ContextMenuRadioItem>
            <ContextMenuRadioItem value="sam">Sam Lee</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
          <ContextMenuSeparator />
          <ContextMenuRadioGroup onValueChange={setTheme} value={theme}>
            <ContextMenuLabel>Theme</ContextMenuLabel>
            <ContextMenuRadioItem value="light">Light</ContextMenuRadioItem>
            <ContextMenuRadioItem value="dark">Dark</ContextMenuRadioItem>
            <ContextMenuRadioItem value="system">System</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuContent>
      </ContextMenu>
    </DemoRow>
  );
}

function ContextMenuDestructiveDemo() {
  return (
    <DemoRow sx={styles.row}>
      <ContextMenu>
        <Area />
        <ContextMenuContent>
          <ContextMenuItem>
            <Glyph icon={PencilEdit01Icon} />
            Edit
          </ContextMenuItem>
          <ContextMenuItem>
            <Glyph icon={Share08Icon} />
            Share
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem destructive data-agent-confirm="Deletes this file">
            <Glyph icon={Delete02Icon} />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </DemoRow>
  );
}

const sides = [
  "top",
  "right",
  "bottom",
  "left",
] satisfies ContextMenuContentProps["side"][];

function ContextMenuSidesDemo() {
  return (
    <DemoRow sx={styles.grid}>
      {sides.map((side) => (
        <ContextMenu key={side}>
          <Area
            coarse={`Long press (${side})`}
            fine={`Right click (${side})`}
            label={`Page actions (${side})`}
          />
          <ContextMenuContent side={side}>
            <ContextMenuItem>Back</ContextMenuItem>
            <ContextMenuItem>Forward</ContextMenuItem>
            <ContextMenuItem>Reload</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      ))}
    </DemoRow>
  );
}

function ContextMenuRtlDemo() {
  return (
    <DemoRow dir="rtl" lang="ar" sx={styles.row}>
      <ContextMenu>
        <Area
          coarse="اضغط مطولاً هنا"
          fine="انقر بزر الماوس الأيمن هنا"
          label="إجراءات الصفحة"
        />
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuItem shortcut="mod+[">رجوع</ContextMenuItem>
            <ContextMenuItem disabled shortcut="mod+]">
              تقدم
            </ContextMenuItem>
            <ContextMenuItem shortcut="mod+r">إعادة تحميل</ContextMenuItem>
            <ContextMenuSub>
              <ContextMenuSubTrigger>المزيد من الأدوات</ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuGroup>
                  <ContextMenuItem>حفظ الصفحة...</ContextMenuItem>
                  <ContextMenuItem>إنشاء اختصار...</ContextMenuItem>
                  <ContextMenuItem>تسمية النافذة...</ContextMenuItem>
                </ContextMenuGroup>
                <ContextMenuSeparator />
                <ContextMenuItem>أدوات المطور</ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem
                  destructive
                  data-agent-confirm="يحذف هذه الصفحة"
                >
                  حذف
                </ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem defaultChecked value="bookmarks">
            إظهار الإشارات المرجعية
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem value="full-urls">
            إظهار عناوين URL الكاملة
          </ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuRadioGroup defaultValue="alex">
            <ContextMenuLabel>الأشخاص</ContextMenuLabel>
            <ContextMenuRadioItem value="alex">Alex Smith</ContextMenuRadioItem>
            <ContextMenuRadioItem value="sam">Sam Lee</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuContent>
      </ContextMenu>
    </DemoRow>
  );
}

export {
  ContextMenuCheckboxesDemo,
  ContextMenuDemo,
  ContextMenuDestructiveDemo,
  ContextMenuGroupsDemo,
  ContextMenuIconsDemo,
  ContextMenuRadioGroupDemo,
  ContextMenuRtlDemo,
  ContextMenuShortcutsDemo,
  ContextMenuSidesDemo,
  ContextMenuSubmenuDemo,
};
