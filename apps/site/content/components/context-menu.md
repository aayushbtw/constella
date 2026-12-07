---
title: Context Menu
description: Displays a menu of actions at the pointer, opened by a right-click or a long press.
---

<!-- ::demo name="context-menu" -->

```tsx
<ContextMenu>
  <ContextMenuTrigger aria-label="Page actions">
    Right click here
  </ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuGroup>
      <ContextMenuItem shortcut="mod+[">Back</ContextMenuItem>
      <ContextMenuItem disabled shortcut="mod+]">
        Forward
      </ContextMenuItem>
      <ContextMenuItem shortcut="mod+r">Reload</ContextMenuItem>
    </ContextMenuGroup>
    <ContextMenuSeparator />
    <ContextMenuCheckboxItem defaultChecked value="bookmarks">
      Show Bookmarks
    </ContextMenuCheckboxItem>
    <ContextMenuSeparator />
    <ContextMenuRadioGroup defaultValue="alex">
      <ContextMenuLabel>People</ContextMenuLabel>
      <ContextMenuRadioItem value="alex">Alex Smith</ContextMenuRadioItem>
      <ContextMenuRadioItem value="sam">Sam Lee</ContextMenuRadioItem>
    </ContextMenuRadioGroup>
  </ContextMenuContent>
</ContextMenu>
```

## Installation

<!-- ::install name="context-menu" -->

## Usage

```tsx
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/primitives/context-menu";
```

```tsx
<ContextMenu>
  <ContextMenuTrigger aria-label="Page actions">
    Right click here
  </ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem>Profile</ContextMenuItem>
    <ContextMenuItem>Billing</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

## Composition

```
ContextMenu
├── ContextMenuTrigger
└── ContextMenuContent
    ├── ContextMenuGroup
    │   ├── ContextMenuLabel
    │   └── ContextMenuItem
    ├── ContextMenuSeparator
    ├── ContextMenuCheckboxItem
    ├── ContextMenuRadioGroup
    │   └── ContextMenuRadioItem
    └── ContextMenuSub
        ├── ContextMenuSubTrigger
        └── ContextMenuSubContent
```

`ContextMenuTrigger` is the area that opens the menu. Give it a size, something to show inside it and an `aria-label` that names it. The rows are the parts of [Dropdown Menu](/docs/components/dropdown-menu), so items, groups and submenus work the same way. Put item actions in `onSelect`.

## Submenu

Use `ContextMenuSub` to nest secondary actions. The submenu opens beside its trigger.

<!-- ::demo name="context-menu-submenu" -->

```tsx
<ContextMenuSub>
  <ContextMenuSubTrigger>More Tools</ContextMenuSubTrigger>
  <ContextMenuSubContent>
    <ContextMenuItem>Save Page...</ContextMenuItem>
    <ContextMenuItem>Developer Tools</ContextMenuItem>
  </ContextMenuSubContent>
</ContextMenuSub>
```

## Shortcut

Use the `shortcut` prop on an item to show its keys at the row's end. `mod` reads as Command on Apple platforms and Control elsewhere. Your app handles the keys.

<!-- ::demo name="context-menu-shortcuts" -->

```tsx
<ContextMenuItem shortcut="mod+[">Back</ContextMenuItem>
<ContextMenuItem shortcut="mod+shift+s">Save As...</ContextMenuItem>
```

## Group

Use `ContextMenuGroup` to group related items, with a `ContextMenuLabel` that names the group.

<!-- ::demo name="context-menu-groups" -->

```tsx
<ContextMenuGroup>
  <ContextMenuLabel>File</ContextMenuLabel>
  <ContextMenuItem shortcut="mod+n">New File</ContextMenuItem>
  <ContextMenuItem shortcut="mod+o">Open File</ContextMenuItem>
</ContextMenuGroup>
<ContextMenuSeparator />
<ContextMenuGroup>
  <ContextMenuLabel>Edit</ContextMenuLabel>
  <ContextMenuItem shortcut="mod+z">Undo</ContextMenuItem>
</ContextMenuGroup>
```

## With Icon

Put an icon before the label for quick scanning. Add `inset` to a row without one to line its text up.

<!-- ::demo name="context-menu-icons" -->

```tsx
<ContextMenuItem>
  <HugeiconsIcon icon={Copy01Icon} />
  Copy
</ContextMenuItem>
```

## Checkboxes

Use `ContextMenuCheckboxItem` for toggles. Give each a `value` unique in the menu.

<!-- ::demo name="context-menu-checkboxes" -->

```tsx
<ContextMenuCheckboxItem defaultChecked value="bookmarks-bar">
  Show Bookmarks Bar
</ContextMenuCheckboxItem>
<ContextMenuCheckboxItem value="full-urls">
  Show Full URLs
</ContextMenuCheckboxItem>
```

## Radio Group

Use `ContextMenuRadioGroup` for one choice out of several. Each radio item's `value` is unique in the menu.

<!-- ::demo name="context-menu-radio-group" -->

```tsx
<ContextMenuRadioGroup onValueChange={setTheme} value={theme}>
  <ContextMenuLabel>Theme</ContextMenuLabel>
  <ContextMenuRadioItem value="light">Light</ContextMenuRadioItem>
  <ContextMenuRadioItem value="dark">Dark</ContextMenuRadioItem>
</ContextMenuRadioGroup>
```

## Destructive

Use `destructive` for an action that can't be undone. It colors the row red and sets `data-destructive`.

<!-- ::demo name="context-menu-destructive" -->

```tsx
<ContextMenuItem destructive data-agent-confirm="Deletes this file">
  <HugeiconsIcon icon={Delete02Icon} />
  Delete
</ContextMenuItem>
```

## Side

Use the `side` prop on `ContextMenuContent` to open the menu on that side of the pointer. It defaults to `bottom`.

<!-- ::demo name="context-menu-sides" -->

```tsx
<ContextMenu>
  <ContextMenuTrigger aria-label="Page actions (top)">
    Right click (top)
  </ContextMenuTrigger>
  <ContextMenuContent side="top">
    <ContextMenuItem>Back</ContextMenuItem>
    <ContextMenuItem>Forward</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

## RTL

Set `dir="rtl"` on an ancestor. The rows mirror, and a submenu opens to the left.

<!-- ::demo name="context-menu-rtl" -->

```tsx
<div dir="rtl" lang="ar">
  <ContextMenu>
    <ContextMenuTrigger aria-label="إجراءات الصفحة">
      انقر بزر الماوس الأيمن هنا
    </ContextMenuTrigger>
    <ContextMenuContent>
      <ContextMenuItem shortcut="mod+[">رجوع</ContextMenuItem>
      <ContextMenuItem shortcut="mod+r">إعادة تحميل</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
</div>
```

## Keyboard

`ContextMenuTrigger` is a tab stop, so the keyboard can open the menu too. Inside the menu, the keys are the same as in [Dropdown Menu](/docs/components/dropdown-menu).

| Input | Does |
| --- | --- |
| Right-click | Opens the menu at the pointer, or moves it there if open |
| Long press | Opens the menu where you press |
| Shift+F10 or the context menu key | Opens the menu below the focused area, on its first item |

## API Reference

The parts other than `ContextMenuTrigger` and `ContextMenuContent` are the parts of [Dropdown Menu](/docs/components/dropdown-menu) under new names.

| Part | Adds |
| --- | --- |
| `ContextMenuTrigger` | `aria-label`, required, names the area; `role`, `"group"` by default; `tabIndex`, `0` by default |
| `ContextMenuContent` | `side` `"bottom"`, `align` `"start"` and `sideOffset` `0` by default; `size`: `"sm"`, `"default"` or `"lg"` rows; its least width doesn't follow the area's |
| `ContextMenuItem` | `destructive`, drawn red; `shortcut`, like `"mod+["`, shown at the row's end for the platform and set as `aria-keyshortcuts` |
| `ContextMenuItem`, `ContextMenuLabel`, `ContextMenuSubTrigger`, checkbox and radio items | `inset`, to line up with rows that have an icon |
| `ContextMenu`, `ContextMenuTrigger` | `controller`; `payload` on the trigger |
| `createContextMenuController` | A controller shared by `ContextMenu` and its triggers |

Every part takes `sx`. For the rest, see [UI SDK Menu](https://ui-sdk.dev/docs/react/components/menu).
