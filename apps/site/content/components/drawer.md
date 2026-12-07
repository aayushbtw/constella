---
title: Drawer
description: A sheet that rises from the bottom of the screen and drags from anywhere.
---

<!-- ::demo name="drawer" -->

```tsx
<Drawer onOpenChange={setOpen} open={open}>
  <DrawerTrigger render={<Button variant="outline" />}>
    Open drawer
  </DrawerTrigger>
  <DrawerContent>
    <DrawerHandle />
    <DrawerHeader>
      <DrawerTitle>Pick a delivery time</DrawerTitle>
      <DrawerDescription>
        We&apos;ll prepare your order as soon as possible.
      </DrawerDescription>
    </DrawerHeader>
    <DrawerBody>
      <RadioGroup
        aria-label="Delivery time"
        value={time}
        onValueChange={setTime}
      >
        …
      </RadioGroup>
    </DrawerBody>
    <DrawerFooter>
      <Button onClick={confirm} variant="primary">
        Confirm delivery time
      </Button>
      <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>
```

## Installation

<!-- ::install name="drawer" -->

## Usage

```tsx
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/primitives/drawer";
```

```tsx
<Drawer>
  <DrawerTrigger>Open</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Are you absolutely sure?</DrawerTitle>
      <DrawerDescription>This action cannot be undone.</DrawerDescription>
    </DrawerHeader>
    <DrawerFooter>
      <DrawerClose>Cancel</DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>
```

## Composition

```
Drawer
├── DrawerTrigger
└── DrawerContent
    ├── DrawerHandle
    ├── DrawerHeader
    │   ├── DrawerTitle
    │   └── DrawerDescription
    ├── DrawerBody
    └── DrawerFooter
        └── DrawerClose
```

## Side

Use the `side` prop on `Drawer` to choose the edge it comes from. A drag toward that edge closes it.

<!-- ::demo name="drawer-side" -->

| Side | Size |
| --- | --- |
| `bottom` | Its content's height, up to the screen's less 48px. Up to 512px wide, centered |
| `top` | Its content's height, up to the screen's less 48px. Up to 512px wide, centered |
| `right` | 75% wide, up to 384px |
| `left` | 75% wide, up to 384px |

```tsx
<Drawer side="left">…</Drawer>
```

## Handle

Add `DrawerHandle` as the first child of `DrawerContent` to show a grab bar. With no snap points or one, the handle is a decorative bar. With two or more, it is a button that moves the drawer to the next snap point.

<!-- ::demo name="drawer-handle" -->

```tsx
<DrawerContent>
  <DrawerHandle />
  <DrawerHeader>…</DrawerHeader>
</DrawerContent>
```

## Snap Points

Use the `snapPoints` prop on `Drawer` to set the heights the drawer rests at. It opens at the first one. A drag, a press on the handle, or the arrow keys on the handle move it to another.

<!-- ::demo name="drawer-snap-points" -->

| Value              | Size                                 |
| ------------------ | ------------------------------------ |
| `0.5`              | Half the screen                      |
| `1`                | The screen, less 48px                |
| `320` or `"320px"` | Pixels. Numbers above 1 are pixels   |
| `"20rem"`          | Rems                                 |
| `"content"`        | The drawer's own height, the default |

```tsx
<Drawer snapPoints={["31rem", 1]}>
  <DrawerTrigger>Open</DrawerTrigger>
  <DrawerContent>
    <DrawerHandle />
    <DrawerHeader>…</DrawerHeader>
  </DrawerContent>
</Drawer>
```

## Nested

Put a `Drawer` inside another drawer's content to stack them. The drawer beneath steps back. Escape closes the top drawer first, and closing a parent closes the drawers above it.

<!-- ::demo name="drawer-nested" -->

```tsx
<Drawer>
  <DrawerTrigger>Open drawer</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>…</DrawerHeader>
    <DrawerFooter>
      <Drawer>
        <DrawerTrigger>Open nested drawer</DrawerTrigger>
        <DrawerContent>…</DrawerContent>
      </Drawer>
      <DrawerClose>Close</DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>
```

## Non-modal

Set `modal={false}` to keep the page usable while the drawer is open. A non-modal drawer has no backdrop and stays open on a press outside it. Add `closeOnOutsidePress` to close it there.

<!-- ::demo name="drawer-non-modal" -->

| `modal`        | Page behind                   | Focus                 |
| -------------- | ----------------------------- | --------------------- |
| `true`         | Dimmed and inert, the default | Trapped in the drawer |
| `"trap-focus"` | Usable, no backdrop           | Trapped in the drawer |
| `false`        | Usable, no backdrop           | Free to leave         |

```tsx
<Drawer modal={false} side="right">
  …
</Drawer>
```

## Responsive

Render a [Dialog](/docs/components/dialog) on a wide screen and a `Drawer` on a narrow one. Read the breakpoint with `matchMedia`, and keep the `open` state above both, so a resize keeps the popup open.

<!-- ::demo name="drawer-responsive" -->

**Field edits reset at the breakpoint.** The switch replaces one popup with the other, so lift the field values too if they must survive a resize.

```tsx
const [open, setOpen] = useState(false);
const isDesktop = useIsDesktop();

if (isDesktop) {
  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger>Edit profile</DialogTrigger>
      <DialogContent>…</DialogContent>
    </Dialog>
  );
}

return (
  <Drawer onOpenChange={setOpen} open={open}>
    <DrawerTrigger>Edit profile</DrawerTrigger>
    <DrawerContent>…</DrawerContent>
  </Drawer>
);
```

## Drawer or Sheet

Use a [Sheet](/docs/components/sheet) for a panel flush to a side of the screen. It has a close button, and a drag on its body selects text. Use a `Drawer` for a sheet that rises from the bottom. It drags from anywhere, its body included, and takes a handle, snap points and nested drawers.

## API Reference

| Part | Adds |
| --- | --- |
| `Drawer` | `side`: `"bottom"` (the default), `"top"`, `"right"` or `"left"`, or `"start"` and `"end"`, which follow the text direction |
| `DrawerContent` | Renders the sheet, and the backdrop when `modal` is `true` |
| `DrawerHandle` | A grab bar. A button named Resize with two or more snap points, else hidden from assistive technology |
| `DrawerBody` | Scrolls content too long for the drawer. A drag on it still moves the drawer |

Every part takes `sx`. When a trigger or close renders a `Button`, put `sx` on the `Button`, the part that draws. For the rest, see [UI SDK Drawer](https://ui-sdk.dev/docs/react/components/drawer).
