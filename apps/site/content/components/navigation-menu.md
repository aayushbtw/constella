---
title: Navigation Menu
description: A site's main links, grouped into panels that open from a row of triggers.
---

<!-- ::demo name="navigation-menu" -->

```tsx
<NavigationMenu aria-label="Site">
  <NavigationMenuList>
    <NavigationMenuItem value="getting-started">
      <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
      <NavigationMenuContent>
        <ul>
          <li>
            <NavigationMenuLink href="/docs">
              <Text weight="medium">Introduction</Text>
              <Text color="secondary" truncate={2}>
                Components you copy into your app and own.
              </Text>
            </NavigationMenuLink>
          </li>
          …
        </ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem value="with-icon">
      <NavigationMenuTrigger>With Icon</NavigationMenuTrigger>
      <NavigationMenuContent>
        <ul>
          <li>
            <NavigationMenuLink href="#backlog">
              <NavigationMenuLinkIcon>
                <HugeiconsIcon icon={AlertCircleIcon} />
              </NavigationMenuLinkIcon>
              Backlog
            </NavigationMenuLink>
          </li>
          …
        </ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
```

## Installation

<!-- ::install name="navigation-menu" -->

## Usage

```tsx
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/primitives/navigation-menu";
```

```tsx
<NavigationMenu aria-label="Main">
  <NavigationMenuList>
    <NavigationMenuItem value="guides">
      <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink href="/docs">Introduction</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink href="/docs/components">
        Components
      </NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
```

**Name the menu with `aria-label`.** It's a `nav` landmark, and an agent finds it by that name.

## Composition

```
NavigationMenu
├── NavigationMenuList
│   ├── NavigationMenuItem
│   │   ├── NavigationMenuTrigger
│   │   └── NavigationMenuContent
│   │       ├── NavigationMenuLink
│   │       │   └── NavigationMenuLinkIcon
│   │       └── NavigationMenuLink
│   └── NavigationMenuItem
│       └── NavigationMenuLink
└── NavigationMenuIndicator
```

Each item holds a trigger and its panel, or a single link. A link in a panel is a row; a link at the top level looks like a trigger. Give each panel's list its own width; the panel takes that size.

## Router Link

Pass your router's link as `render`. Set `current` on the link for the page being read.

```tsx
import { Link } from "@tanstack/react-router";

<NavigationMenuItem>
  <NavigationMenuLink current render={<Link to="/docs" />}>
    Docs
  </NavigationMenuLink>
</NavigationMenuItem>;
```

## Navigation Menu Indicator

Put a `NavigationMenuIndicator` after the list to draw a line under the open trigger, or under the `current` link while every panel is closed.

<!-- ::demo name="navigation-menu-indicator" -->

```tsx
<NavigationMenu aria-label="Product">
  <NavigationMenuList>
    <NavigationMenuItem value="guides">
      <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
      <NavigationMenuContent>…</NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink current href="/docs/components">
        Components
      </NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
  <NavigationMenuIndicator />
</NavigationMenu>
```

## RTL

Set `dir="rtl"` on an ancestor. The items run right to left, and panels open from the trigger's right edge.

<!-- ::demo name="navigation-menu-rtl" -->

```tsx
<div dir="rtl" lang="ar">
  <NavigationMenu aria-label="الرئيسية">
    <NavigationMenuList>
      <NavigationMenuItem value="getting-started">
        <NavigationMenuTrigger>البدء</NavigationMenuTrigger>
        <NavigationMenuContent>…</NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
</div>
```

## API Reference

| Part | Adds |
| --- | --- |
| `NavigationMenu` | Renders the viewport, the one popup every panel opens in, 4px below the trigger |
| `NavigationMenuTrigger` | A ghost button with a chevron that turns while its panel is open |
| `NavigationMenuLink` | A row in a panel: a title over a description, or an icon beside its text. At the top level, a ghost button |
| `NavigationMenuIndicator` | An accent line under the open trigger or the `current` link |

Every part takes `sx`, applied last, and keeps ui-sdk's `data-slot` names. For the rest, see [UI SDK Navigation Menu](https://ui-sdk.dev/docs/react/components/navigation-menu).
