import * as stylex from "@stylexjs/stylex";

import { Button } from "@/components/primitives/button";
import { Field, FieldGroup, FieldLabel } from "@/components/primitives/field";
import { Input } from "@/components/primitives/input";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetCloseButton,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  sheetSides,
} from "@/components/primitives/sheet";
import { DemoRow } from "~/components/demos/frame";

const styles = stylex.create({
  capitalize: { textTransform: "capitalize" },
});

function SheetDemo() {
  return (
    <DemoRow>
      <Sheet>
        <SheetTrigger render={<Button variant="outline" />}>Open</SheetTrigger>
        <SheetContent>
          <SheetCloseButton />
          <SheetHeader>
            <SheetTitle>Edit profile</SheetTitle>
            <SheetDescription>
              Make changes to your profile here. Click save when you&apos;re
              done.
            </SheetDescription>
          </SheetHeader>
          <SheetBody>
            <FieldGroup>
              <Field>
                <FieldLabel>Name</FieldLabel>
                <Input defaultValue="Alex Smith" />
              </Field>
              <Field>
                <FieldLabel>Username</FieldLabel>
                <Input defaultValue="@alex" />
              </Field>
            </FieldGroup>
          </SheetBody>
          <SheetFooter>
            <Button variant="primary">Save changes</Button>
            <SheetClose render={<Button variant="outline" />}>Close</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </DemoRow>
  );
}

function SheetSideDemo() {
  return (
    <DemoRow>
      {sheetSides.map((side) => (
        <Sheet key={side} side={side}>
          <SheetTrigger
            render={<Button sx={styles.capitalize} variant="outline" />}
          >
            {side}
          </SheetTrigger>
          <SheetContent>
            <SheetCloseButton />
            <SheetHeader>
              <SheetTitle>Edit profile</SheetTitle>
              <SheetDescription>
                Make changes to your profile here.
              </SheetDescription>
            </SheetHeader>
            <SheetFooter>
              <SheetClose render={<Button variant="outline" />}>
                Close
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </DemoRow>
  );
}

export { SheetDemo, SheetSideDemo };
