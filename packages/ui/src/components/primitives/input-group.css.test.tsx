import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vite-plus/test";

import { radii } from "@/lib/constella/tokens.stylex";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupCopyButton,
  InputGroupInput,
  InputGroupToggle,
} from "./input-group";
import type { InputGroupCorners } from "./input-group";

function Search({
  children,
  corners,
  name,
}: {
  children?: ReactNode;
  corners?: InputGroupCorners;
  name: string;
}) {
  return (
    <InputGroup aria-label={name} corners={corners}>
      <InputGroupInput aria-label={`${name} query`} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton>{name} go</InputGroupButton>
        <InputGroupButton aria-label={`${name} clear`} size="icon-xs" />
        <InputGroupCopyButton aria-label={`${name} copy`} value="" />
        <InputGroupToggle aria-label={`${name} star`} />
        {children}
      </InputGroupAddon>
    </InputGroup>
  );
}

const isPill = (element: HTMLElement) =>
  getComputedStyle(element).borderStartStartRadius === radii.full;

describe("input-group.css", () => {
  it("a button takes the corners of the group it sits in, the nearest one when a popup holds another", () => {
    render(
      <>
        <Search corners="pill" name="Outer">
          <Search name="Inner" />
        </Search>
        <Search name="Plain" />
      </>
    );

    for (const [name, pill] of [
      ["Outer", true],
      ["Inner", false],
      ["Plain", false],
    ] as const) {
      const group = screen.getByRole("group", { name });

      expect(group.dataset.corners).toBe(pill ? "pill" : "rounded");
      expect(isPill(group), name).toBe(pill);

      for (const button of ["go", "clear", "copy", "star"]) {
        const label = `${name} ${button}`;

        expect(isPill(screen.getByRole("button", { name: label })), label).toBe(
          pill
        );
      }
    }
  });
});
