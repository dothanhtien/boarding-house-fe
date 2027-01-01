import type { Meta, StoryObj } from "@storybook/nextjs";
import { InfoItem } from "./InfoItem";

const meta = {
  title: "UI/InfoItem",
  component: InfoItem,
  args: { label: "Email", value: "admin@example.com" },
} satisfies Meta<typeof InfoItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const EmptyValue: Story = { args: { value: null } };
