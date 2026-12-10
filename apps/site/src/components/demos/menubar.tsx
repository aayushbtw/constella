import {
  Delete02Icon,
  File01Icon,
  FloppyDiskIcon,
  Folder01Icon,
  HelpCircleIcon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { HugeiconsIconProps } from "@hugeicons/react";
import { useState } from "react";

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/primitives/menubar";
import { sizes, strokes } from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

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

function MenubarDemo() {
  return (
    <DemoRow>
      <Menubar aria-label="Browser">
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem shortcut="mod+t">New Tab</MenubarItem>
            <MenubarItem shortcut="mod+n">New Window</MenubarItem>
            <MenubarItem disabled>New Incognito Window</MenubarItem>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>Share</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Email link</MenubarItem>
                <MenubarItem>Messages</MenubarItem>
                <MenubarItem>Notes</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem shortcut="mod+p">Print...</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem shortcut="mod+z">Undo</MenubarItem>
            <MenubarItem shortcut="mod+shift+z">Redo</MenubarItem>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>Find</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Search the web</MenubarItem>
                <MenubarSeparator />
                <MenubarItem>Find...</MenubarItem>
                <MenubarItem>Find Next</MenubarItem>
                <MenubarItem>Find Previous</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>Cut</MenubarItem>
            <MenubarItem>Copy</MenubarItem>
            <MenubarItem>Paste</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem value="bookmarks-bar">
              Always Show Bookmarks Bar
            </MenubarCheckboxItem>
            <MenubarCheckboxItem defaultChecked value="full-urls">
              Always Show Full URLs
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarItem shortcut="mod+r">Reload</MenubarItem>
            <MenubarItem disabled shortcut="mod+shift+r">
              Force Reload
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>Toggle Fullscreen</MenubarItem>
            <MenubarSeparator />
            <MenubarItem>Hide Sidebar</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Profiles</MenubarTrigger>
          <MenubarContent>
            <MenubarRadioGroup defaultValue="sam">
              <MenubarRadioItem value="alex">Alex Smith</MenubarRadioItem>
              <MenubarRadioItem value="sam">Sam Lee</MenubarRadioItem>
              <MenubarRadioItem value="jordan">Jordan Kim</MenubarRadioItem>
            </MenubarRadioGroup>
            <MenubarSeparator />
            <MenubarItem>Edit...</MenubarItem>
            <MenubarSeparator />
            <MenubarItem>Add Profile...</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </DemoRow>
  );
}

function MenubarCheckboxDemo() {
  return (
    <DemoRow>
      <Menubar aria-label="Editor">
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem value="bookmarks-bar">
              Always Show Bookmarks Bar
            </MenubarCheckboxItem>
            <MenubarCheckboxItem defaultChecked value="full-urls">
              Always Show Full URLs
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarItem shortcut="mod+r">Reload</MenubarItem>
            <MenubarItem disabled shortcut="mod+shift+r">
              Force Reload
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Format</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem defaultChecked value="strikethrough">
              Strikethrough
            </MenubarCheckboxItem>
            <MenubarCheckboxItem value="code">Code</MenubarCheckboxItem>
            <MenubarCheckboxItem value="superscript">
              Superscript
            </MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </DemoRow>
  );
}

function MenubarRadioDemo() {
  const [person, setPerson] = useState("sam");
  const [theme, setTheme] = useState("system");

  return (
    <DemoRow>
      <Menubar aria-label="Account">
        <MenubarMenu>
          <MenubarTrigger>Profiles</MenubarTrigger>
          <MenubarContent>
            <MenubarRadioGroup onValueChange={setPerson} value={person}>
              <MenubarRadioItem value="alex">Alex Smith</MenubarRadioItem>
              <MenubarRadioItem value="sam">Sam Lee</MenubarRadioItem>
              <MenubarRadioItem value="jordan">Jordan Kim</MenubarRadioItem>
            </MenubarRadioGroup>
            <MenubarSeparator />
            <MenubarItem>Edit...</MenubarItem>
            <MenubarItem>Add Profile...</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Theme</MenubarTrigger>
          <MenubarContent>
            <MenubarRadioGroup onValueChange={setTheme} value={theme}>
              <MenubarRadioItem value="light">Light</MenubarRadioItem>
              <MenubarRadioItem value="dark">Dark</MenubarRadioItem>
              <MenubarRadioItem value="system">System</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </DemoRow>
  );
}

function MenubarSubmenuDemo() {
  return (
    <DemoRow>
      <Menubar aria-label="Editor">
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarSub>
              <MenubarSubTrigger>Share</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Email link</MenubarItem>
                <MenubarItem>Messages</MenubarItem>
                <MenubarItem>Notes</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem shortcut="mod+p">Print...</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem shortcut="mod+z">Undo</MenubarItem>
            <MenubarItem shortcut="mod+shift+z">Redo</MenubarItem>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>Find</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Find...</MenubarItem>
                <MenubarItem>Find Next</MenubarItem>
                <MenubarItem>Find Previous</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>Cut</MenubarItem>
            <MenubarItem>Copy</MenubarItem>
            <MenubarItem>Paste</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </DemoRow>
  );
}

function MenubarIconsDemo() {
  return (
    <DemoRow>
      <Menubar aria-label="Editor">
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem shortcut="mod+n">
              <Glyph icon={File01Icon} />
              New File
            </MenubarItem>
            <MenubarItem>
              <Glyph icon={Folder01Icon} />
              Open Folder
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem shortcut="mod+s">
              <Glyph icon={FloppyDiskIcon} />
              Save
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>More</MenubarTrigger>
          <MenubarContent>
            <MenubarGroup>
              <MenubarItem>
                <Glyph icon={Settings01Icon} />
                Settings
              </MenubarItem>
              <MenubarItem>
                <Glyph icon={HelpCircleIcon} />
                Help
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem destructive data-agent-confirm="Deletes this file">
                <Glyph icon={Delete02Icon} />
                Delete
              </MenubarItem>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </DemoRow>
  );
}

function MenubarRtlDemo() {
  const [person, setPerson] = useState("sam");

  return (
    <DemoRow dir="rtl" lang="ar">
      <Menubar aria-label="المتصفح">
        <MenubarMenu>
          <MenubarTrigger>ملف</MenubarTrigger>
          <MenubarContent>
            <MenubarGroup>
              <MenubarItem shortcut="mod+t">علامة تبويب جديدة</MenubarItem>
              <MenubarItem shortcut="mod+n">نافذة جديدة</MenubarItem>
              <MenubarItem disabled>نافذة التصفح المتخفي الجديدة</MenubarItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>مشاركة</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>رابط البريد الإلكتروني</MenubarItem>
                <MenubarItem>الرسائل</MenubarItem>
                <MenubarItem>الملاحظات</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem shortcut="mod+p">طباعة...</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>تعديل</MenubarTrigger>
          <MenubarContent>
            <MenubarItem shortcut="mod+z">تراجع</MenubarItem>
            <MenubarItem shortcut="mod+shift+z">إعادة</MenubarItem>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>بحث</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>البحث على الويب</MenubarItem>
                <MenubarSeparator />
                <MenubarItem>بحث...</MenubarItem>
                <MenubarItem>البحث التالي</MenubarItem>
                <MenubarItem>البحث السابق</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>قص</MenubarItem>
            <MenubarItem>نسخ</MenubarItem>
            <MenubarItem>لصق</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>عرض</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem value="bookmarks-bar">
              شريط الإشارات المرجعية
            </MenubarCheckboxItem>
            <MenubarCheckboxItem defaultChecked value="full-urls">
              عناوين URL الكاملة
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarItem shortcut="mod+r">إعادة تحميل</MenubarItem>
            <MenubarItem disabled shortcut="mod+shift+r">
              إعادة تحميل قسري
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>تبديل وضع ملء الشاشة</MenubarItem>
            <MenubarSeparator />
            <MenubarItem>إخفاء الشريط الجانبي</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>الملفات الشخصية</MenubarTrigger>
          <MenubarContent>
            <MenubarRadioGroup onValueChange={setPerson} value={person}>
              <MenubarRadioItem value="alex">Alex Smith</MenubarRadioItem>
              <MenubarRadioItem value="sam">Sam Lee</MenubarRadioItem>
              <MenubarRadioItem value="jordan">Jordan Kim</MenubarRadioItem>
            </MenubarRadioGroup>
            <MenubarSeparator />
            <MenubarItem>تعديل...</MenubarItem>
            <MenubarSeparator />
            <MenubarItem>إضافة ملف شخصي...</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </DemoRow>
  );
}

export {
  MenubarCheckboxDemo,
  MenubarDemo,
  MenubarIconsDemo,
  MenubarRadioDemo,
  MenubarRtlDemo,
  MenubarSubmenuDemo,
};
