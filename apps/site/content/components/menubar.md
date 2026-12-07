---
title: Menubar
description: A row of menus, as in a desktop app, with one tab stop and arrow keys between them.
---

<!-- ::demo name="menubar" -->

```tsx
<Menubar aria-label="Browser">
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem shortcut="mod+t">New Tab</MenubarItem>
      <MenubarItem shortcut="mod+n">New Window</MenubarItem>
      <MenubarItem disabled>New Incognito Window</MenubarItem>
      <MenubarSeparator />
      <MenubarItem shortcut="mod+p">Print...</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>View</MenubarTrigger>
    <MenubarContent>
      <MenubarCheckboxItem defaultChecked value="full-urls">
        Always Show Full URLs
      </MenubarCheckboxItem>
      <MenubarSeparator />
      <MenubarItem shortcut="mod+r">Reload</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>
```

## Installation

<!-- ::install name="menubar" -->

## Usage

```tsx
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/primitives/menubar";
```

```tsx
<Menubar aria-label="Application">
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem shortcut="mod+t">New Tab</MenubarItem>
      <MenubarItem>Print...</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>
```

## Composition

```
Menubar
└── MenubarMenu
    ├── MenubarTrigger
    └── MenubarContent
        ├── MenubarGroup
        │   ├── MenubarLabel
        │   └── MenubarItem
        ├── MenubarSeparator
        ├── MenubarCheckboxItem
        ├── MenubarRadioGroup
        │   └── MenubarRadioItem
        └── MenubarSub
            ├── MenubarSubTrigger
            └── MenubarSubContent
```

`Menubar` holds the menus and needs an `aria-label` that names it. Each `MenubarMenu` joins the bar on its own. The rows are the parts of [Dropdown Menu](/docs/components/dropdown-menu), so items, groups and submenus work the same way. Put item actions in `onSelect`.

## Submenu

Use `MenubarSub` to nest secondary actions. ArrowRight on its trigger opens it; on any other item, ArrowRight moves to the next menu.

<!-- ::demo name="menubar-submenu" -->

```tsx
<MenubarSub>
  <MenubarSubTrigger>Share</MenubarSubTrigger>
  <MenubarSubContent>
    <MenubarItem>Email link</MenubarItem>
    <MenubarItem>Messages</MenubarItem>
  </MenubarSubContent>
</MenubarSub>
```

## Checkboxes

Use `MenubarCheckboxItem` for toggles. Give each a `value` unique in the menu.

<!-- ::demo name="menubar-checkbox" -->

```tsx
<MenubarCheckboxItem defaultChecked value="strikethrough">
  Strikethrough
</MenubarCheckboxItem>
<MenubarCheckboxItem value="code">Code</MenubarCheckboxItem>
```

## Radio Group

Use `MenubarRadioGroup` for one choice out of several. Each radio item's `value` is unique in the menu.

<!-- ::demo name="menubar-radio" -->

```tsx
<MenubarRadioGroup onValueChange={setTheme} value={theme}>
  <MenubarRadioItem value="light">Light</MenubarRadioItem>
  <MenubarRadioItem value="dark">Dark</MenubarRadioItem>
  <MenubarRadioItem value="system">System</MenubarRadioItem>
</MenubarRadioGroup>
```

## With Icon

Put an icon before the label for quick scanning. Use `destructive` for an action that can't be undone.

<!-- ::demo name="menubar-icons" -->

```tsx
<MenubarItem shortcut="mod+s">
  <HugeiconsIcon icon={FloppyDiskIcon} />
  Save
</MenubarItem>
<MenubarItem destructive data-agent-confirm="Deletes this file">
  <HugeiconsIcon icon={Delete02Icon} />
  Delete
</MenubarItem>
```

## RTL

Set `dir="rtl"` on an ancestor. The bar runs right to left, the arrow keys follow it, and a submenu opens to the left.

<!-- ::demo name="menubar-rtl" -->

```tsx
<div dir="rtl" lang="ar">
  <Menubar aria-label="المتصفح">
    <MenubarMenu>
      <MenubarTrigger>ملف</MenubarTrigger>
      <MenubarContent>
        <MenubarItem shortcut="mod+t">علامة تبويب جديدة</MenubarItem>
        <MenubarItem shortcut="mod+p">طباعة...</MenubarItem>
      </MenubarContent>
    </MenubarMenu>
  </Menubar>
</div>
```

## Keyboard

The bar is one tab stop. Inside a menu, the keys are the same as in [Dropdown Menu](/docs/components/dropdown-menu).

| Key | On a trigger | In an open menu |
| --- | --- | --- |
| ArrowLeft, ArrowRight | The previous or next trigger | The previous or next menu, or into and out of a submenu |
| ArrowDown, Enter, Space | Opens the menu on its first item | ArrowDown: the next item; Enter, Space: picks it |
| ArrowUp | Opens the menu on its last item | The previous item |
| Home, End | The first or last trigger | The first or last item |
| Escape | — | Closes the menu and focuses its trigger |
| Tab | Leaves the bar | Closes the menu and leaves the bar |

While a menu is open, pointing at another trigger opens its menu instead.

## API Reference

The parts other than `Menubar` and `MenubarTrigger` are the parts of [Dropdown Menu](/docs/components/dropdown-menu) under new names.

| Part | Adds |
| --- | --- |
| `Menubar` | `aria-label`, required, names the bar |
| `MenubarTrigger` | Drawn as a ghost `xs` [Button](/docs/components/button); no `render` |
| `MenubarContent` | `size`: `"sm"`, `"default"` or `"lg"` rows |
| `MenubarItem` | `destructive`, drawn red; `shortcut`, like `"mod+t"`, shown at the row's end for the platform and set as `aria-keyshortcuts` |
| `MenubarItem`, `MenubarLabel`, `MenubarSubTrigger`, checkbox and radio items | `inset`, to line up with rows that have an icon |
| `createMenubarController` | A controller for `Menubar`'s `controller` prop: `focus()` and `close()` |

Every part takes `sx`. For the rest, see [UI SDK Menubar](https://ui-sdk.dev/docs/react/components/menubar).
