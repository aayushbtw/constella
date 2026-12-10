import { definePageRule, skeletonStart } from "../shared.ts";

export const blockSkeleton = definePageRule({
  description: "Start a block page with Installation and Usage.",
  check: ({ headings }) => skeletonStart(headings),
});
