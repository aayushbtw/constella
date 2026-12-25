import * as stylex from "@stylexjs/stylex";

import { colors, fontWeights } from "@/lib/constella/tokens.stylex";

const styles = stylex.create({
  match: {
    backgroundColor: "transparent",
    color: colors.textPrimary,
    fontWeight: fontWeights.medium,
  },
});

interface MatchedText {
  segments: readonly { match: boolean; text: string }[];
}

/** The children of a list item's text, with what was typed marked. */
function markMatches({ segments }: MatchedText) {
  let start = 0;

  return segments.map((segment) => {
    const key = start;
    start += segment.text.length;

    return segment.match ? (
      <mark key={key} {...stylex.props(styles.match)}>
        {segment.text}
      </mark>
    ) : (
      segment.text
    );
  });
}

export { markMatches };
