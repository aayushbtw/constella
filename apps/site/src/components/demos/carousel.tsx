import * as stylex from "@stylexjs/stylex";
import { useState, useSyncExternalStore } from "react";

import { Card, CardContent } from "@/components/primitives/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  createCarouselController,
} from "@/components/primitives/carousel";
import { Heading } from "@/components/typography/heading";
import type { HeadingSize } from "@/components/typography/heading";
import { Text } from "@/components/typography/text";
import { media, sizes, space } from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

const slides = [1, 2, 3, 4, 5];

const styles = stylex.create({
  stage: {
    flexDirection: "column",
    gap: space.sm,
    width: "100%",
  },
  arrowRoomBlock: {
    paddingBlock: sizes.controlSm,
  },
  arrowRoomInline: {
    maxWidth: `calc(${space.xxs} * 80)`,
    width: `calc(100% - 2 * ${sizes.controlSm})`,
  },
  wide: {
    maxWidth: `calc(${space.xxs} * 96)`,
  },
  square: {
    aspectRatio: 1,
  },
  third: {
    flexBasis: { default: "50%", [media.sm]: "33.333%" },
  },
  tightContent: {
    marginInlineEnd: `calc(-1 * ${space.xxs})`,
  },
  tightItem: {
    paddingInlineEnd: space.xxs,
  },
  column: {
    height: `calc(${space.xxs} * 50)`,
  },
  half: {
    flexBasis: "50%",
  },
  fill: {
    height: "100%",
  },
  centered: {
    alignItems: "center",
    display: "flex",
    flexGrow: 1,
    justifyContent: "center",
  },
});

function Slide({
  children,
  size = 3,
}: {
  children: number | string;
  size?: HeadingSize;
}) {
  return (
    <Card sx={styles.square}>
      <CardContent sx={styles.centered}>
        <Heading render={<span />} size={size}>
          {children}
        </Heading>
      </CardContent>
    </Card>
  );
}

function CarouselDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <Carousel aria-label="Featured slides" sx={styles.arrowRoomInline}>
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide}>
              <Slide>{slide}</Slide>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </DemoRow>
  );
}

function CarouselSizeDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <Carousel
        align="start"
        aria-label="Product picks"
        sx={[styles.arrowRoomInline, styles.wide]}
      >
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide} sx={styles.third}>
              <Slide size={4}>{slide}</Slide>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </DemoRow>
  );
}

function CarouselSpacingDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <Carousel
        align="start"
        aria-label="Recent uploads"
        sx={[styles.arrowRoomInline, styles.wide]}
      >
        <CarouselContent sx={styles.tightContent}>
          {slides.map((slide) => (
            <CarouselItem key={slide} sx={[styles.third, styles.tightItem]}>
              <Slide size={5}>{slide}</Slide>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </DemoRow>
  );
}

function CarouselOrientationDemo() {
  return (
    <DemoRow sx={[styles.stage, styles.arrowRoomBlock]}>
      <Carousel
        align="start"
        aria-label="Upcoming events"
        orientation="vertical"
        sx={styles.arrowRoomInline}
      >
        <CarouselContent sx={styles.column}>
          {slides.map((slide) => (
            <CarouselItem key={slide} sx={styles.half}>
              <Card sx={styles.fill}>
                <CardContent sx={styles.centered}>
                  <Heading render={<span />} size={4}>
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
    </DemoRow>
  );
}

function CarouselControllerDemo() {
  // oxlint-disable-next-line react/hook-use-state -- created once and never set, as ui-sdk's controller docs do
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

  return (
    <DemoRow sx={styles.stage}>
      <Carousel
        aria-label="Photo gallery"
        controller={carousel}
        sx={styles.arrowRoomInline}
      >
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide}>
              <Slide>{slide}</Slide>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <Text color="muted" size="sm">
        Slide {page} of {count}
      </Text>
    </DemoRow>
  );
}

function CarouselAutoplayDemo() {
  // oxlint-disable-next-line react/hook-use-state -- created once and never set, as ui-sdk's controller docs do
  const [carousel] = useState(createCarouselController);

  return (
    <DemoRow sx={styles.stage}>
      <Carousel
        aria-label="Announcements"
        controller={carousel}
        defaultPlaying
        interval={2000}
        sx={styles.arrowRoomInline}
      >
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide}>
              <Slide>{slide}</Slide>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <CarouselPlayToggle controller={carousel} />
    </DemoRow>
  );
}

const arabicSlides = ["١", "٢", "٣", "٤", "٥"];

function CarouselRtlDemo() {
  return (
    <DemoRow dir="rtl" lang="ar" sx={styles.stage}>
      <Carousel aria-label="الشرائح المميزة" sx={styles.arrowRoomInline}>
        <CarouselContent>
          {arabicSlides.map((slide) => (
            <CarouselItem key={slide}>
              <Slide>{slide}</Slide>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious aria-label="الشريحة السابقة" />
        <CarouselNext aria-label="الشريحة التالية" />
      </Carousel>
    </DemoRow>
  );
}

export {
  CarouselAutoplayDemo,
  CarouselControllerDemo,
  CarouselDemo,
  CarouselOrientationDemo,
  CarouselRtlDemo,
  CarouselSizeDemo,
  CarouselSpacingDemo,
};
