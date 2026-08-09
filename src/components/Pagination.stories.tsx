import type { Meta, StoryObj } from "@storybook/react";
import { Pagination } from "./Pagination";

const meta: Meta<typeof Pagination> = {
  title: "Navigation/Pagination",
  component: Pagination,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof Pagination>;

const PREV = { href: "#prev", label: "Previous", title: "Structs and objects" };
const NEXT = { href: "#next", label: "Next", title: "Workflows and calls" };

/** Mid-sequence: both ends present, one per grid column. */
export const Both: Story = {
  args: { prev: PREV, next: NEXT, "aria-label": "Documentation pagination" },
};

/** End of a sequence: only the previous link, held in the leading column. */
export const PrevOnly: Story = {
  args: { prev: PREV, "aria-label": "Documentation pagination" },
};

/** Start of a sequence: only the next link, still flush to the trailing column. */
export const NextOnly: Story = {
  args: { next: NEXT, "aria-label": "Documentation pagination" },
};

/** The blog's same-genre pager, converged onto the shared treatment. */
export const GenreLabels: Story = {
  args: {
    prev: { href: "#older", label: "Older", title: "Announcing WDL 1.2" },
    next: { href: "#newer", label: "Newer", title: "A tour of the new spec" },
    "aria-label": "More in this genre",
  },
};
