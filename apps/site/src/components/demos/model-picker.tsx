import * as stylex from "@stylexjs/stylex";
import { Fragment, useState } from "react";

import type { modelPickerDetailsSides } from "@/components/ai/model-picker";
import {
  ModelPicker,
  ModelPickerCommand,
  ModelPickerContent,
  ModelPickerDescription,
  ModelPickerDetails,
  ModelPickerItem,
  ModelPickerLogo,
  ModelPickerTitle,
  ModelPickerTrigger,
} from "@/components/ai/model-picker";
import {
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItemText,
  CommandList,
  CommandSeparator,
} from "@/components/primitives/command";
import { Meter, MeterLabel } from "@/components/primitives/meter";
import {
  colors,
  radii,
  sizes,
  space,
  strokes,
} from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

// prompt-input.tsx's `inset`; keep in step so the sketch matches the composer.
const inset = `max(${space.xxs}, calc(${radii.xl} - ${sizes.controlSm} / 2))`;

const styles = stylex.create({
  ratings: { display: "flex", flexDirection: "column", gap: space.sm },
  rating: { gap: space.xxs },
  dashed: {
    borderBlockEndColor: colors.border,
    borderBlockStartColor: colors.border,
    borderInlineEndColor: colors.border,
    borderInlineStartColor: colors.border,
    borderBlockEndStyle: "dashed",
    borderBlockStartStyle: "dashed",
    borderInlineEndStyle: "dashed",
    borderInlineStartStyle: "dashed",
    borderBlockEndWidth: strokes.border,
    borderBlockStartWidth: strokes.border,
    borderInlineEndWidth: strokes.border,
    borderInlineStartWidth: strokes.border,
  },
  composer: {
    borderStartStartRadius: radii.xl,
    borderStartEndRadius: radii.xl,
    borderEndStartRadius: radii.xl,
    borderEndEndRadius: radii.xl,
    display: "flex",
    flexDirection: "column",
    gap: space.md,
    maxWidth: "100%",
    paddingBlockEnd: inset,
    paddingBlockStart: inset,
    paddingInline: inset,
    width: 512,
  },
  lines: {
    display: "flex",
    flexDirection: "column",
    gap: space.xs,
    paddingBlockStart: space.xxs,
    paddingInline: space.xxs,
  },
  // Not Skeleton: its pulse reads as loading and pulls the eye off the picker.
  block: {
    backgroundColor: colors.fill,
    borderStartStartRadius: radii.full,
    borderStartEndRadius: radii.full,
    borderEndStartRadius: radii.full,
    borderEndEndRadius: radii.full,
  },
  line: { height: 8 },
  long: { width: "72%" },
  short: { width: "44%" },
  footer: {
    alignItems: "center",
    display: "flex",
    justifyContent: "space-between",
  },
  tools: { alignItems: "center", display: "flex", gap: space.xxs },
  slot: {
    height: sizes.controlSm,
    width: sizes.controlSm,
  },
});

interface Model {
  consumption: number;
  description: string;
  intelligence: number;
  label: string;
  logo: string;
  speed: number;
  value: string;
}

interface Group {
  items: Model[];
  value: string;
}

const groups: Group[] = [
  {
    items: [
      {
        consumption: 4,
        description: "The strongest at reasoning, code and long documents.",
        intelligence: 5,
        label: "Claude Opus",
        logo: "/logos/anthropic.svg",
        speed: 2,
        value: "claude-opus",
      },
      {
        consumption: 3,
        description: "A strong all-rounder for writing and analysis.",
        intelligence: 4,
        label: "GPT-5",
        logo: "/logos/openai.svg",
        speed: 3,
        value: "gpt-5",
      },
    ],
    value: "Best models",
  },
  {
    items: [
      {
        consumption: 2,
        description: "Fast answers over very long context.",
        intelligence: 4,
        label: "Gemini Pro",
        logo: "/logos/google.svg",
        speed: 4,
        value: "gemini-pro",
      },
      {
        consumption: 1,
        description: "Low cost reasoning, good at math and code.",
        intelligence: 3,
        label: "DeepSeek",
        logo: "/logos/deepseek.svg",
        speed: 3,
        value: "deepseek",
      },
      {
        consumption: 1,
        description: "Quick, light answers for everyday questions.",
        intelligence: 2,
        label: "Mistral Small",
        logo: "/logos/mistral.svg",
        speed: 5,
        value: "mistral-small",
      },
      {
        consumption: 3,
        description: "Current events and a looser tone.",
        intelligence: 4,
        label: "Grok",
        logo: "/logos/xai.svg",
        speed: 4,
        value: "grok",
      },
    ],
    value: "All models",
  },
];

const models = groups.flatMap((group) => group.items);
const [first] = models;

function Rating({ label, value }: { label: string; value: number }) {
  return (
    <Meter
      sx={styles.rating}
      format={(rating) => `${rating} of 5`}
      max={5}
      value={value}
    >
      <MeterLabel>{label}</MeterLabel>
    </Meter>
  );
}

function Picker({
  align,
  detailsSide,
  label,
}: {
  align?: "start" | "end";
  detailsSide?: (typeof modelPickerDetailsSides)[number];
  label?: string;
}) {
  const [value, setValue] = useState("gpt-5");

  const [highlightedValue, setHighlightedValue] = useState<string | null>(
    first.value
  );

  const picked = models.find((model) => model.value === value);
  const highlighted = models.find((model) => model.value === highlightedValue);

  return (
    <ModelPicker
      onOpenChange={(open) => {
        if (open) {
          setHighlightedValue(first.value);
        }
      }}
    >
      <ModelPickerTrigger label={label}>
        {picked && <ModelPickerLogo src={picked.logo} />}
        {picked?.label}
      </ModelPickerTrigger>
      <ModelPickerContent align={align} detailsSide={detailsSide}>
        <ModelPickerCommand
          onValueChange={setHighlightedValue}
          value={highlightedValue}
        >
          <CommandInput
            aria-label="Search models"
            placeholder="Search models..."
          />
          <CommandEmpty>No models found.</CommandEmpty>
          <CommandList>
            {groups.map((group, index) => (
              <Fragment key={group.value}>
                {index > 0 && <CommandSeparator />}
                <CommandGroup>
                  <CommandGroupLabel>{group.value}</CommandGroupLabel>
                  {group.items.map((model) => (
                    <ModelPickerItem
                      key={model.value}
                      label={model.label}
                      onSelect={() => {
                        setValue(model.value);
                      }}
                      selected={model.value === value}
                      value={model.value}
                    >
                      <ModelPickerLogo src={model.logo} />
                      <CommandItemText />
                    </ModelPickerItem>
                  ))}
                </CommandGroup>
              </Fragment>
            ))}
          </CommandList>
        </ModelPickerCommand>
        {highlighted && (
          <ModelPickerDetails>
            <ModelPickerTitle>
              <ModelPickerLogo src={highlighted.logo} />
              {highlighted.label}
            </ModelPickerTitle>
            <ModelPickerDescription>
              {highlighted.description}
            </ModelPickerDescription>
            <div {...stylex.props(styles.ratings)}>
              <Rating label="Speed" value={highlighted.speed} />
              <Rating label="Intelligence" value={highlighted.intelligence} />
              <Rating label="Consumption" value={highlighted.consumption} />
            </div>
          </ModelPickerDetails>
        )}
      </ModelPickerContent>
    </ModelPicker>
  );
}

function ModelPickerDemo() {
  return (
    <DemoRow>
      <div {...stylex.props(styles.dashed, styles.composer)}>
        <div {...stylex.props(styles.lines)}>
          <span {...stylex.props(styles.block, styles.line, styles.long)} />
          <span {...stylex.props(styles.block, styles.line, styles.short)} />
        </div>
        <div {...stylex.props(styles.footer)}>
          <span {...stylex.props(styles.block, styles.slot)} />
          <span {...stylex.props(styles.tools)}>
            <Picker align="end" detailsSide="inline-start" />
            <span {...stylex.props(styles.block, styles.slot)} />
          </span>
        </div>
      </div>
    </DemoRow>
  );
}

function ModelPickerSideDemo() {
  return (
    <DemoRow>
      <Picker label="Fallback" />
    </DemoRow>
  );
}

export { ModelPickerDemo, ModelPickerSideDemo };
