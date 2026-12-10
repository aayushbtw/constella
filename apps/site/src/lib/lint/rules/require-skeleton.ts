import { definePageRule, skeletonStart } from "../shared.ts";

export const requireSkeleton = definePageRule({
  description:
    "Start with Installation and Usage; end with API Reference, then Pending on a draft.",
  check: ({ headings }) => {
    const end = headings.at(-1) === "Pending" ? -2 : -1;

    return [
      ...skeletonStart(headings),
      ...(headings.at(end) === "API Reference"
        ? []
        : ["End with API Reference, then Pending on a draft."]),
    ];
  },
});
