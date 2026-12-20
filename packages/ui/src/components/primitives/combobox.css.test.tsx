import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
} from "./combobox";

describe("combobox.css", () => {
  it("a chip's own label gives way to its remove button, with an ellipsis", () => {
    const name = "Bartholomew Featherstonehaugh-Cholmondeley";

    render(
      <Combobox multiple value={[name]}>
        <ComboboxChips aria-label="People">
          <ComboboxChip value={name} />
          <ComboboxChipsInput aria-label="People" />
        </ComboboxChips>
      </Combobox>
    );

    const chips = within(screen.getByRole("toolbar", { name: "People" }));
    const label = getComputedStyle(chips.getByText(name));

    expect(label.textOverflow).toBe("ellipsis");
    expect(label.overflow).toBe("hidden");
    expect(Number.parseFloat(label.minWidth)).toBe(0);
    expect(
      getComputedStyle(chips.getByRole("button", { name: `Remove ${name}` }))
        .flexShrink
    ).toBe("0");
  });
});
