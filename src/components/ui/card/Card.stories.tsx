import type { Meta, StoryObj } from "@storybook/nextjs";
import { Card } from "./Card";

const meta = {
  title: "UI/Card",
  component: Card,
  args: {
    children: (
      <p className="text-sm text-gray-500 dark:text-gray-400">Card content</p>
    ),
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CustomPadding: Story = { args: { className: "p-2 lg:p-2" } };
