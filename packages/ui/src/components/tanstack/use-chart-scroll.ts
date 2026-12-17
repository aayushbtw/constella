"use client";

import * as stylex from "@stylexjs/stylex";
import type {
  ChartPoint,
  ChartRenderContext,
  ChartValue,
} from "@tanstack/charts";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type {
  FocusEvent,
  MouseEvent,
  PointerEvent,
  RefObject,
  UIEvent,
} from "react";

import { scrollFade } from "@/lib/constella/scroll-fade";
import { scrollFadeVars } from "@/lib/constella/scroll-fade.stylex";
import { media, space } from "@/lib/constella/tokens.stylex";

const chartScroll = stylex.create({
  root: {
    position: "relative",
  },
  scroller: {
    overflowX: "auto",
    scrollPaddingInline: space.xl,
    scrollbarWidth: "none",
  },
  scrollable: {
    cursor: {
      default: null,
      [media.hover]: { default: "grab", ":is([data-panning])": "grabbing" },
    },
    overscrollBehaviorX: "contain",
    userSelect: "none",
  },
  leftInset: (width: number) => ({
    [scrollFadeVars.leftInset]: `${width}px`,
  }),
  plot: (width: number) => ({
    minWidth: width,
  }),
  // At the left in every locale, as the plot doesn't flip.
  axis: {
    height: "100%",
    left: 0,
    overflow: "visible",
    position: "absolute",
    top: 0,
  },
  axisHidden: {
    visibility: "hidden",
  },
});

const isRtl = (el: HTMLElement) => getComputedStyle(el).direction === "rtl";
const scrollRange = (el: HTMLElement) => el.scrollWidth - el.clientWidth;

// The plot reads left to right in every locale, so its position counts from its left end.
const fromLeft = (el: HTMLElement) =>
  isRtl(el) ? scrollRange(el) + el.scrollLeft : el.scrollLeft;

/** Scrolls to a distance from the left end. */
const scrollFromLeft = (el: HTMLElement, left: number) => {
  el.scrollLeft += left - fromLeft(el);
};

// The cleanup for an effect that tracks nothing.
const keepAll = () => null;

// How far a mouse moves before its press is a drag, not a click.
const panSlop = 4;

/** Scrolls a chart wider than its container: pins its y labels, pans by mouse and keeps the keyboard's point in view. */
function useChartScroll<
  TDatum,
  TXValue extends ChartValue,
  TYValue extends ChartValue,
>({
  enabled,
  focused,
  opensAtEnd,
  plotTakesKeys,
  rendered,
}: {
  enabled: boolean;
  focused: RefObject<ChartPoint<TDatum, TXValue, TYValue> | null>;
  opensAtEnd: boolean;
  /** Whether Tab reaches the plot. If not, the scroller takes Tab and the arrows scroll it. */
  plotTakesKeys: boolean;
  rendered: RefObject<ChartRenderContext<TDatum, TXValue, TYValue> | null>;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const axis = useRef<SVGSVGElement>(null);
  const atEnd = useRef(true);
  // Whether the keyboard moved last: only its point is scrolled to.
  const keyed = useRef(false);
  // Where the mouse was last, as WebKit reports a move when the plot scrolls under a still one.
  const mouse = useRef<{ x: number; y: number }>(null);
  // Where the scroller was last measured, so a scroll to elsewhere is the reader's.
  const measured = useRef({ left: 0, range: 0 });
  const pan = useRef<{ left: number; moved: boolean; x: number }>(null);

  const [more, setMore] = useState({ left: false, right: false, rtl: false });
  const [gutter, setGutter] = useState(0);
  const [panning, setPanning] = useState(false);
  const scrollable = enabled && (more.left || more.right);

  const measure = useCallback((el: HTMLElement) => {
    // Under 1px is the browser's rounding.
    const left = fromLeft(el) >= 1;
    const right = scrollRange(el) - fromLeft(el) >= 1;
    const rtl = isRtl(el);
    atEnd.current = !right;
    measured.current = { left: el.scrollLeft, range: scrollRange(el) };

    setMore((was) =>
      was.left === left && was.right === right && was.rtl === rtl
        ? was
        : { left, right, rtl }
    );
  }, []);

  const clearFocus = useCallback(() => {
    if (focused.current !== null) {
      rendered.current?.interaction.setControlledFocus(null);
    }
  }, [focused, rendered]);

  /** Scrolls the keyboard's point into view. */
  const reveal = useCallback(() => {
    const el = scroller.current;

    if (el === null || rendered.current === null || !keyed.current) {
      return;
    }

    const { chart, points, scales } = rendered.current.scene;
    const point = points.find(({ key }) => key === focused.current?.key);

    if (point === undefined) {
      return;
    }

    const half = (scales.x?.bandwidth ?? 0) / 2;

    // Clear of the fade, which is as deep.
    const pad = Number.parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const least = point.x + half + pad - el.clientWidth;
    const most = point.x - half - pad - chart.x;

    scrollFromLeft(
      el,
      Math.max(0, Math.min(Math.max(fromLeft(el), least), most))
    );
    measure(el);
  }, [focused, measure, rendered]);

  const pinAxis = useCallback(
    ({ scene, svg }: ChartRenderContext<TDatum, TXValue, TYValue>) => {
      if (axis.current === null) {
        return;
      }

      // A right-hand axis's labels scroll away with the plot.
      const labels = [
        ...svg.querySelectorAll("[data-ts-key^='y-tick-label']"),
      ].filter((label) => Number(label.getAttribute("x")) <= scene.chart.x);

      setGutter(labels.length > 0 ? scene.chart.x : 0);

      // Only on a change, so a label keeps its fade through a tween's frames.
      if (
        axis.current.innerHTML !==
        labels.map((label) => label.outerHTML).join("")
      ) {
        axis.current.replaceChildren(
          ...labels.map((label) => label.cloneNode(true))
        );
      }
    },
    []
  );

  const settle = (context: ChartRenderContext<TDatum, TXValue, TYValue>) => {
    pinAxis(context);
    reveal();
  };

  const follow = () => {
    // Focus repaints the labels without a render.
    if (rendered.current !== null) {
      pinAxis(rendered.current);
    }

    reveal();
  };

  useLayoutEffect(() => {
    const el = scroller.current;

    if (!enabled || el === null) {
      return keepAll;
    }

    // The chart rendered before the axis's ref was set.
    if (rendered.current !== null) {
      pinAxis(rendered.current);
    }

    scrollFromLeft(el, opensAtEnd ? scrollRange(el) : 0);
    measure(el);

    const sizes = new ResizeObserver(() => {
      if (opensAtEnd && atEnd.current) {
        scrollFromLeft(el, scrollRange(el));
      }

      measure(el);
      reveal();

      // The tooltip would keep its place while its point moves away.
      if (scrollRange(el) > 0 && !keyed.current) {
        clearFocus();
      }
    });

    for (const target of [el, ...el.children]) {
      sizes.observe(target);
    }

    return () => {
      sizes.disconnect();
    };
  }, [clearFocus, enabled, measure, opensAtEnd, pinAxis, rendered, reveal]);

  const moreAtStart = more.rtl ? more.right : more.left;
  const moreAtEnd = more.rtl ? more.left : more.right;

  return {
    axis: {
      ref: axis,
      width: gutter,
      ...stylex.props(chartScroll.axis, !more.left && chartScroll.axisHidden),
    },
    follow,
    /** The pinned copy of one of the chart's own labels. */
    pinned: (label: SVGElement) =>
      [...(axis.current?.querySelectorAll("text") ?? [])].find(
        (copy) => copy.dataset.tsKey === label.dataset.tsKey
      ),
    /** For the chart's box. */
    root: {
      onFocusCapture: (event: FocusEvent) => {
        keyed.current ||= event.target.matches(":focus-visible");
      },
      onPointerDownCapture: () => {
        keyed.current = false;
      },
      onPointerLeave: () => {
        mouse.current = null;
      },
      onPointerMoveCapture: (event: PointerEvent) => {
        const { clientX: x, clientY: y } = event;

        if (enabled && mouse.current?.x === x && mouse.current.y === y) {
          event.stopPropagation();

          return;
        }

        mouse.current = { x, y };
        keyed.current = false;
      },
    },
    /** For the element that scrolls. */
    scroller: {
      "data-panning": panning ? "" : undefined,
      // TanStack would take the click that ends a pan as a pick.
      onClickCapture: (event: MouseEvent) => {
        if (pan.current?.moved === true) {
          event.stopPropagation();
        }

        pan.current = null;
      },
      onPointerCancel: () => {
        pan.current = null;
        setPanning(false);
      },
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        // A pinned tooltip sits in the scroller too, and its text selects.
        const onPlot =
          event.target instanceof Node &&
          rendered.current?.svg.contains(event.target) === true;

        pan.current =
          scrollable &&
          onPlot &&
          event.pointerType === "mouse" &&
          event.button === 0
            ? {
                left: event.currentTarget.scrollLeft,
                moved: false,
                x: event.clientX,
              }
            : null;
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        if (pan.current === null) {
          return;
        }

        // Released outside, before the drag held the pointer.
        if (event.buttons !== 1) {
          pan.current = null;

          return;
        }

        const by = event.clientX - pan.current.x;

        if (!pan.current.moved && Math.abs(by) > panSlop) {
          pan.current.moved = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          setPanning(true);
        }

        if (pan.current.moved) {
          event.currentTarget.scrollLeft = pan.current.left - by;
        }
      },
      onPointerUp: () => {
        setPanning(false);
      },
      onScroll: (event: UIEvent<HTMLElement>) => {
        const el = event.currentTarget;
        const { left, range } = measured.current;

        // A resize can clamp the position, and its event can come before the observer.
        if (el.scrollLeft !== left && scrollRange(el) === range) {
          clearFocus();
        }

        measure(el);
      },
      ref: scroller,
      tabIndex: scrollable && !plotTakesKeys ? 0 : -1,
      ...stylex.props(
        chartScroll.scroller,
        scrollable && [chartScroll.scrollable, scrollFade.x],
        scrollable && !moreAtStart && scrollFade.atStart,
        scrollable && !moreAtEnd && scrollFade.atEnd,
        more.left && chartScroll.leftInset(gutter)
      ),
    },
    settle,
    trackKeys: () => {
      keyed.current = true;
    },
  };
}

export { chartScroll, useChartScroll };
