import type { Meta, StoryObj } from "@storybook/nextjs";
import Badge from "./Badge";

const COLORS = [
  "primary",
  "success",
  "error",
  "warning",
  "info",
  "light",
  "dark",
] as const;

const meta = {
  title: "UI/Badge",
  component: Badge,
  args: { children: "Badge" },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LightColors: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-2">
      {COLORS.map((color) => (
        <Badge key={color} {...args} color={color}>
          {color}
        </Badge>
      ))}
    </div>
  ),
};

export const SolidColors: Story = {
  ...LightColors,
  args: { variant: "solid" },
};
