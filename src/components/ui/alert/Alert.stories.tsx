import type { Meta, StoryObj } from "@storybook/nextjs";
import Alert from "./Alert";

const meta = {
  title: "UI/Alert",
  component: Alert,
  args: {
    variant: "info",
    title: "Heads up",
    message: "The meter reading of this month is missing.",
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllVariants: Story = {
  render: (args) => (
    <div className="space-y-4">
      {(["success", "error", "warning", "info"] as const).map((variant) => (
        <Alert key={variant} {...args} variant={variant} />
      ))}
    </div>
  ),
};

export const WithLink: Story = {
  args: { showLink: true, linkText: "Enter readings", linkHref: "#" },
};
