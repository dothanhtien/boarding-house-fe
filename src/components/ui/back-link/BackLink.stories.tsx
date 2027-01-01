import type { Meta, StoryObj } from "@storybook/nextjs";
import { BackLink } from "./BackLink";

const meta = {
  title: "UI/BackLink",
  component: BackLink,
  args: { fallbackHref: "/rooms" },
} satisfies Meta<typeof BackLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
