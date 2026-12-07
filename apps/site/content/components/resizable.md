---
title: Resizable
description: Panels the reader resizes by dragging or with the keyboard.
---

<!-- ::demo name="resizable" -->

```tsx
<ResizablePanelGroup sx={styles.box}>
  <ResizablePanel defaultSize={50}>
    <div>One</div>
  </ResizablePanel>
  <ResizableHandle aria-label="Resize one" />
  <ResizablePanel defaultSize={50}>
    <ResizablePanelGroup orientation="vertical">
      <ResizablePanel defaultSize={25}>
        <div>Two</div>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize two" />
      <ResizablePanel defaultSize={75}>
        <div>Three</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  </ResizablePanel>
</ResizablePanelGroup>
```

## Installation

<!-- ::install name="resizable" -->

## Usage

```tsx
import {
  ResizableGrip,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/primitives/resizable";
```

```tsx
<ResizablePanelGroup>
  <ResizablePanel>One</ResizablePanel>
  <ResizableHandle aria-label="Resize one" />
  <ResizablePanel>Two</ResizablePanel>
</ResizablePanelGroup>
```

**Name every handle with `aria-label`.** Screen readers announce the handle by it, and an agent finds the group by it.

## Composition

```
ResizablePanelGroup
├── ResizablePanel
├── ResizableHandle
│   └── ResizableGrip
└── ResizablePanel
```

A group fills its container, so give the container a size. Each panel's size is a percentage of the group. A group can sit inside a panel, as in the preview.

## Vertical

Use `orientation="vertical"` to stack the panels, and give the group a height.

<!-- ::demo name="resizable-vertical" -->

```tsx
<ResizablePanelGroup orientation="vertical" sx={[styles.box, styles.tall]}>
  <ResizablePanel defaultSize={25}>
    <div>Header</div>
  </ResizablePanel>
  <ResizableHandle aria-label="Resize header" />
  <ResizablePanel defaultSize={75}>
    <div>Content</div>
  </ResizablePanel>
</ResizablePanelGroup>
```

## Resizable Grip

Put a `ResizableGrip` in the handle to draw a grip on its line.

<!-- ::demo name="resizable-handle" -->

```tsx
<ResizablePanelGroup sx={[styles.box, styles.tall]}>
  <ResizablePanel defaultSize={25}>
    <div>Sidebar</div>
  </ResizablePanel>
  <ResizableHandle aria-label="Resize sidebar">
    <ResizableGrip />
  </ResizableHandle>
  <ResizablePanel defaultSize={75}>
    <div>Content</div>
  </ResizablePanel>
</ResizablePanelGroup>
```

## Keyboard

Focus a handle to move it with the keys along the group's axis.

| Key               | Does                                                  |
| ----------------- | ----------------------------------------------------- |
| ← → or ↑ ↓        | Moves the handle by `step`, 1% by default             |
| Shift with arrows | Moves the handle by `largeStep`, 10% by default       |
| Home, End         | Moves the handle as far as the panels allow           |
| Enter             | Collapses or restores a `collapsible` panel beside it |

Set `step` and `largeStep` on `ResizablePanelGroup`.

## API Reference

`ResizablePanelGroup`, `ResizablePanel` and `ResizableHandle` take every prop of their part in [UI SDK Resizable](https://ui-sdk.dev/docs/react/components/resizable#api-reference), plus `sx`, applied last. `ResizablePanelGroup` is ui-sdk's `Resizable`. `ResizableGrip` takes every `div` prop, plus `sx`.

| Part              | Prop         | Values             | Default |
| ----------------- | ------------ | ------------------ | ------- |
| `ResizableHandle` | `aria-label` | `string`, required |         |
| `ResizableGrip`   | `sx`         | StyleX styles      |         |

A `collapsible` panel collapses to `collapsedSize` when dragged past half the way below its `minSize`, on Enter, or on a double-click on its handle.
