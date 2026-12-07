---
title: Carousel
description: Slides that page by swipe, buttons or keys, one view at a time.
---

<!-- ::demo name="carousel" -->

```tsx
<Carousel aria-label="Featured slides" sx={styles.arrowRoomInline}>
  <CarouselContent>
    {slides.map((slide) => (
      <CarouselItem key={slide}>
        <Card sx={styles.square}>
          <CardContent sx={styles.centered}>
            <Heading render={<span />} size={3}>
              {slide}
            </Heading>
          </CardContent>
        </Card>
      </CarouselItem>
    ))}
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
```

## Installation

<!-- ::install name="carousel" -->

## Usage

```tsx
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/primitives/carousel";
```

```tsx
<Carousel aria-label="Featured">
  <CarouselContent>
    <CarouselItem>…</CarouselItem>
    <CarouselItem>…</CarouselItem>
    <CarouselItem>…</CarouselItem>
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
```

**Name every carousel with `aria-label`.** Screen readers announce the carousel by it, and an agent finds it by it.

## Composition

```
Carousel
├── CarouselContent
│   └── CarouselItem
├── CarouselPrevious
├── CarouselNext
└── CarouselPlayToggle
```

`CarouselPrevious` and `CarouselNext` sit outside the slides, so leave room for them at the carousel's sides.

## Size

Set `flexBasis` on `CarouselItem` to fit more than one slide in a view. A third shows three.

<!-- ::demo name="carousel-size" -->

```tsx
<Carousel align="start" aria-label="Product picks">
  <CarouselContent>
    {slides.map((slide) => (
      <CarouselItem key={slide} sx={styles.third}>
        …
      </CarouselItem>
    ))}
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
```

```tsx
const styles = stylex.create({
  third: { flexBasis: { default: "50%", [media.sm]: "33.333%" } },
});
```

## Spacing

Set `paddingInlineEnd` on each `CarouselItem` to change the gap between slides, and the same value as a negative `marginInlineEnd` on `CarouselContent`. The gap sits at each slide's end, so set both, or the last slide stops short of the viewport's edge.

<!-- ::demo name="carousel-spacing" -->

```tsx
<Carousel align="start" aria-label="Recent uploads">
  <CarouselContent sx={styles.content}>
    {slides.map((slide) => (
      <CarouselItem key={slide} sx={styles.item}>
        …
      </CarouselItem>
    ))}
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
```

```tsx
const styles = stylex.create({
  content: { marginInlineEnd: `calc(-1 * ${space.xxs})` },
  item: { paddingInlineEnd: space.xxs },
});
```

The default gap is `space.md`. In a vertical carousel, the gap is `paddingBlockEnd` and `marginBlockEnd`.

## Orientation

Use `orientation="vertical"` to page up and down, and give `CarouselContent` a height. `CarouselPrevious` moves above the slides and `CarouselNext` below them.

<!-- ::demo name="carousel-orientation" -->

```tsx
<Carousel align="start" aria-label="Upcoming events" orientation="vertical">
  <CarouselContent sx={styles.column}>
    {slides.map((slide) => (
      <CarouselItem key={slide} sx={styles.half}>
        …
      </CarouselItem>
    ))}
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
```

```tsx
const styles = stylex.create({
  column: { height: `calc(${space.xxs} * 50)` },
  half: { flexBasis: "50%" },
});
```

## Controller

Use `createCarouselController` to read or change the page from outside the carousel. Pass it to `Carousel` as `controller`, and read its page with `useSyncExternalStore`. `getPageCount()` is `null` until the carousel measures its slides.

<!-- ::demo name="carousel-controller" -->

```tsx
const [carousel] = useState(createCarouselController);
const page = useSyncExternalStore(
  carousel.subscribe,
  () => carousel.getPage() ?? 1,
  () => 1
);
const count = useSyncExternalStore(
  carousel.subscribe,
  () => carousel.getPageCount() ?? slides.length,
  () => slides.length
);

<Carousel aria-label="Photo gallery" controller={carousel}>
  …
</Carousel>
<Text color="muted" size="sm">
  Slide {page} of {count}
</Text>
```

The controller also has `setPage`, `next`, `previous`, `play` and `pause`.

## Autoplay

Use `defaultPlaying` to rotate the slides, every `interval` milliseconds. Add a `CarouselPlayToggle` so the reader can stop it. Rotation pauses while the pointer is over the carousel, and stops when keyboard focus moves in. It doesn't start when the reader prefers reduced motion.

<!-- ::demo name="carousel-autoplay" -->

```tsx
const [carousel] = useState(createCarouselController);

<Carousel
  aria-label="Announcements"
  controller={carousel}
  defaultPlaying
  interval={2000}
>
  …
</Carousel>
<CarouselPlayToggle controller={carousel} />
```

A `CarouselPlayToggle` inside `Carousel` needs no `controller`.

## RTL

Set `dir="rtl"` on an ancestor. The slides run right to left, and `CarouselPrevious` moves to the right. Name the buttons in the page's language with `aria-label`.

<!-- ::demo name="carousel-rtl" -->

```tsx
<div dir="rtl" lang="ar">
  <Carousel aria-label="الشرائح المميزة">
    <CarouselContent>…</CarouselContent>
    <CarouselPrevious aria-label="الشريحة السابقة" />
    <CarouselNext aria-label="الشريحة التالية" />
  </Carousel>
</div>
```

## Keyboard

Focus the slides' viewport to page it with the arrow keys.

| Key | Does |
| --- | --- |
| ← → | Pages back and forward. Mirrored in RTL |
| ↑ ↓ | Pages back and forward when `orientation="vertical"` |
| Home, End | Goes to the first or last page |
| Enter, Space | Presses the focused `CarouselPrevious`, `CarouselNext` or `CarouselPlayToggle` |

## API Reference

Each part takes every prop of its part in [UI SDK Carousel](https://ui-sdk.dev/docs/react/components/carousel#api-reference), plus `sx`, applied last. `CarouselContent` renders ui-sdk's viewport around the row of slides, and its `sx` goes to the row.

| Part | Prop | Values | Default |
| --- | --- | --- | --- |
| `Carousel` | `aria-label` | `string`, required |  |
| `CarouselPrevious`, `CarouselNext`, `CarouselPlayToggle` | `size` | A [Button](/docs/components/button) size | `icon-sm` |
| `CarouselPrevious`, `CarouselNext`, `CarouselPlayToggle` | `variant` | A [Button](/docs/components/button) variant | `outline` |

`createCarouselController` is ui-sdk's, re-exported.
