---
title: Accordion
description: A stack of headings that each open a section of content.
---

<!-- ::demo name="accordion" -->

```tsx
<Accordion aria-label="Orders" defaultValue={["shipping"]}>
  <AccordionItem value="shipping">
    <AccordionTrigger>What are your shipping options?</AccordionTrigger>
    <AccordionContent>
      We offer standard (5-7 days), express (2-3 days), and overnight shipping.
      Free shipping on international orders.
    </AccordionContent>
  </AccordionItem>
  <AccordionItem value="returns">
    <AccordionTrigger>What is your return policy?</AccordionTrigger>
    <AccordionContent>…</AccordionContent>
  </AccordionItem>
  <AccordionItem value="support">
    <AccordionTrigger>How can I contact customer support?</AccordionTrigger>
    <AccordionContent>…</AccordionContent>
  </AccordionItem>
</Accordion>
```

## Installation

<!-- ::install name="accordion" -->

## Usage

```tsx
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/primitives/accordion";
```

```tsx
<Accordion>
  <AccordionItem value="license">
    <AccordionTrigger>Can I use this in my project?</AccordionTrigger>
    <AccordionContent>
      Yes. Free to use for personal and commercial projects.
    </AccordionContent>
  </AccordionItem>
</Accordion>
```

## Composition

```
Accordion
└── AccordionItem
    ├── AccordionTrigger
    └── AccordionContent
```

## Multiple

Add `multiple` to let several items stay open at once.

<!-- ::demo name="accordion-multiple" -->

```tsx
<Accordion defaultValue={["notifications"]} multiple>
  <AccordionItem value="notifications">…</AccordionItem>
  <AccordionItem value="privacy">…</AccordionItem>
  <AccordionItem value="billing">…</AccordionItem>
</Accordion>
```

## Borders

Use `sx` to draw a border around the accordion and pad its items.

<!-- ::demo name="accordion-borders" -->

```tsx
const styles = stylex.create({
  bordered: {
    borderBlockColor: colors.border,
    borderBlockStyle: "solid",
    borderBlockWidth: strokes.border,
    borderInlineColor: colors.border,
    borderInlineStyle: "solid",
    borderInlineWidth: strokes.border,
    borderStartStartRadius: radii.lg,
    borderStartEndRadius: radii.lg,
    borderEndStartRadius: radii.lg,
    borderEndEndRadius: radii.lg,
  },
  inset: { paddingInline: space.md },
});

<Accordion defaultValue={["billing"]} sx={styles.bordered}>
  <AccordionItem sx={styles.inset} value="billing">
    …
  </AccordionItem>
</Accordion>;
```

## RTL

Set `dir="rtl"` on an ancestor. The chevron moves to the left and the text aligns to the right.

<!-- ::demo name="accordion-rtl" -->

```tsx
<div dir="rtl" lang="ar">
  <Accordion defaultValue={["item-1"]}>
    <AccordionItem value="item-1">
      <AccordionTrigger>كيف يمكنني إعادة تعيين كلمة المرور؟</AccordionTrigger>
      <AccordionContent>…</AccordionContent>
    </AccordionItem>
  </Accordion>
</div>
```

## Disabled

Add `disabled` to an `AccordionItem` so its trigger does nothing, or to `Accordion` to disable every item. The trigger stays in the Tab order.

<!-- ::demo name="accordion-disabled" -->

```tsx
<AccordionItem disabled value="premium">
  <AccordionTrigger>Premium feature information</AccordionTrigger>
  <AccordionContent>…</AccordionContent>
</AccordionItem>
```

## Card

Put the accordion in a [Card](/docs/components/card)'s `CardContent`.

<!-- ::demo name="accordion-card" -->

```tsx
<Card>
  <CardHeader>
    <CardTitle>Subscription & Billing</CardTitle>
    <CardDescription>
      Common questions about your account, plans, payments and cancellations.
    </CardDescription>
  </CardHeader>
  <CardContent>
    <Accordion defaultValue={["plans"]}>…</Accordion>
  </CardContent>
</Card>
```

## API Reference

| Part | Adds |
| --- | --- |
| `AccordionTrigger` | Renders `AccordionHeader` (an `h3`) around the trigger, and a chevron that turns as the item opens |
| `AccordionContent` | Grows to its height and fades in as it opens, and shuts a little faster; `sx` styles the content inside the panel |

Every part takes `sx`. `AccordionTrigger` takes no `render`; for another heading level, build from ui-sdk's `AccordionHeader` and `AccordionTrigger`. For the rest, see [UI SDK Accordion](https://ui-sdk.dev/docs/react/components/accordion).
