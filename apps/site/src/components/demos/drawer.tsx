import * as stylex from "@stylexjs/stylex";
import { useState, useSyncExternalStore } from "react";
import type { ComponentProps } from "react";

import { Badge } from "@/components/primitives/badge";
import { Button } from "@/components/primitives/button";
import {
  Dialog,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/primitives/dialog";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  drawerSides,
} from "@/components/primitives/drawer";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/primitives/field";
import { Input } from "@/components/primitives/input";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/primitives/radio-group";
import { toast } from "@/components/primitives/toast";
import { colors, media, radii } from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

const styles = stylex.create({
  capitalize: { textTransform: "capitalize" },
  placeholder: {
    aspectRatio: "16 / 9",
    backgroundColor: colors.fillSubtle,
    borderEndEndRadius: radii.md,
    borderEndStartRadius: radii.md,
    borderStartEndRadius: radii.md,
    borderStartStartRadius: radii.md,
    width: "100%",
  },
});

const deliveryTimes = [
  {
    badge: "Fastest",
    description: "25–35 min · Driver assigned now",
    label: "Standard delivery",
    value: "asap",
  },
  {
    description: "Prep starts at 4:45 PM",
    label: "5:00 PM – 5:15 PM",
    value: "5-00",
  },
  {
    description: "Good if you're heading home",
    label: "5:30 PM – 5:45 PM",
    value: "5-30",
  },
  {
    description: "Most popular · High demand",
    label: "6:00 PM – 6:15 PM",
    value: "6-00",
  },
  {
    description: "Last slot before kitchen closes",
    label: "6:30 PM – 6:45 PM",
    value: "6-30",
  },
];

function DrawerDemo() {
  const [open, setOpen] = useState(false);
  const [deliveryTime, setDeliveryTime] = useState("asap");

  function confirm() {
    const selected = deliveryTimes.find((time) => time.value === deliveryTime);
    setOpen(false);
    toast({ description: selected?.label, title: "Delivery time confirmed" });
  }

  return (
    <DemoRow>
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
              onValueChange={(value) => {
                if (value !== null) {
                  setDeliveryTime(value);
                }
              }}
              value={deliveryTime}
            >
              {deliveryTimes.map((time) => (
                <Field key={time.value}>
                  <FieldLabel>
                    <FieldContent>
                      <FieldTitle>
                        {time.label}
                        {time.badge === undefined ? null : (
                          <Badge>{time.badge}</Badge>
                        )}
                      </FieldTitle>
                      <FieldDescription>{time.description}</FieldDescription>
                    </FieldContent>
                    <RadioGroupItem value={time.value} />
                  </FieldLabel>
                </Field>
              ))}
            </RadioGroup>
          </DrawerBody>
          <DrawerFooter>
            <Button onClick={confirm} variant="primary">
              Confirm delivery time
            </Button>
            <DrawerClose render={<Button variant="outline" />}>
              Cancel
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </DemoRow>
  );
}

function DrawerSideDemo() {
  return (
    <DemoRow>
      {drawerSides.map((side) => (
        <Drawer key={side} side={side}>
          <DrawerTrigger
            render={<Button sx={styles.capitalize} variant="outline" />}
          >
            {side}
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Move goal</DrawerTitle>
              <DrawerDescription>
                Set your daily activity goal.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose render={<Button variant="outline" />}>
                Close
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </DemoRow>
  );
}

function DrawerHandleDemo() {
  return (
    <DemoRow>
      <Drawer>
        <DrawerTrigger render={<Button variant="outline" />}>
          Open drawer
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHandle />
          <DrawerHeader>
            <DrawerTitle>Drawer</DrawerTitle>
            <DrawerDescription>Drawer with a handle.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <div {...stylex.props(styles.placeholder)} />
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" />}>
              Close
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </DemoRow>
  );
}

const snapPoints: ComponentProps<typeof Drawer>["snapPoints"] = ["31rem", 1];

function DrawerSnapPointsDemo() {
  return (
    <DemoRow>
      <Drawer snapPoints={snapPoints}>
        <DrawerTrigger render={<Button variant="outline" />}>
          Open snap drawer
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHandle />
          <DrawerHeader>
            <DrawerTitle>Snap points</DrawerTitle>
            <DrawerDescription>
              Drag the drawer, or press its handle, to move between a compact
              peek and a near full-height view.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <div {...stylex.props(styles.placeholder)} />
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" />}>
              Close
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </DemoRow>
  );
}

const nestedDrawers = [
  {
    description: "Open another drawer from the same edge.",
    open: "Open drawer",
    title: "Drawer",
  },
  {
    description: "The parent drawer stays mounted behind this one.",
    open: "Open nested drawer",
    title: "Nested drawer",
  },
  {
    description: "Two drawers are stacked behind this one.",
    open: "Open third drawer",
    title: "Third drawer",
  },
  {
    description: "This is the frontmost drawer in the stack.",
    open: "Open fourth drawer",
    title: "Fourth drawer",
  },
];

function NestedDrawer({ depth }: { depth: number }) {
  const { description, open, title } = nestedDrawers[depth];
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>
        {open}
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHandle />
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <div {...stylex.props(styles.placeholder)} />
        </DrawerBody>
        <DrawerFooter>
          {depth + 1 < nestedDrawers.length && (
            <NestedDrawer depth={depth + 1} />
          )}
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function DrawerNestedDemo() {
  return (
    <DemoRow>
      <NestedDrawer depth={0} />
    </DemoRow>
  );
}

function DrawerNonModalDemo() {
  return (
    <DemoRow>
      <Drawer modal={false} side="right">
        <DrawerTrigger render={<Button variant="outline" />}>
          Non-modal
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Non-modal drawer</DrawerTitle>
            <DrawerDescription>
              The page behind it stays usable.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <div {...stylex.props(styles.placeholder)} />
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" />}>
              Close
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </DemoRow>
  );
}

// The media token is a full at-rule; matchMedia takes only its query.
const desktopQuery = media.md.slice("@media ".length);

function subscribe(onChange: () => void) {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener("change", onChange);
  return () => {
    query.removeEventListener("change", onChange);
  };
}

function useIsDesktop() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(desktopQuery).matches,
    () => true
  );
}

function ProfileForm() {
  return (
    <FieldGroup>
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input defaultValue="alex@acme.com" name="email" type="email" />
      </Field>
      <Field>
        <FieldLabel>Username</FieldLabel>
        <Input defaultValue="@alex" name="username" />
      </Field>
    </FieldGroup>
  );
}

function DrawerResponsiveDemo() {
  const [open, setOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const title = "Edit profile";
  const description =
    "Make changes to your profile here. Click save when you're done.";

  if (isDesktop) {
    return (
      <DemoRow>
        <Dialog onOpenChange={setOpen} open={open}>
          <DialogTrigger render={<Button variant="outline" />}>
            {title}
          </DialogTrigger>
          <DialogContent>
            <DialogCloseButton />
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
            <ProfileForm />
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>
                Cancel
              </DialogClose>
              <DialogClose render={<Button variant="primary" />}>
                Save changes
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DemoRow>
    );
  }

  return (
    <DemoRow>
      <Drawer onOpenChange={setOpen} open={open}>
        <DrawerTrigger render={<Button variant="outline" />}>
          {title}
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHandle />
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <ProfileForm />
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button variant="primary" />}>
              Save changes
            </DrawerClose>
            <DrawerClose render={<Button variant="outline" />}>
              Cancel
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </DemoRow>
  );
}

export {
  DrawerDemo,
  DrawerHandleDemo,
  DrawerNestedDemo,
  DrawerNonModalDemo,
  DrawerResponsiveDemo,
  DrawerSideDemo,
  DrawerSnapPointsDemo,
};
