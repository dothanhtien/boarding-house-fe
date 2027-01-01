import type { Meta, StoryObj } from "@storybook/nextjs";
import { userEvent } from "storybook/test";
import Button from "@/components/ui/button/Button";
import { Tooltip } from "./Tooltip";

const meta = {
  title: "UI/Tooltip",
  component: Tooltip,
  args: {
    content: "Tooltip content",
    children: <Button size="sm">Hover me</Button>,
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-40 items-center justify-center gap-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

// The tooltip has no "open" prop
export const Default: Story = {
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole("button", { name: "Hover me" }));
  },
};

export const AllVariants: Story = {
  render: () => (
    <>
      {(["default", "dark", "light", "dark-plain"] as const).map((variant) => (
        <Tooltip key={variant} content={variant} variant={variant}>
          <Button size="sm" variant="outline">
            {variant}
          </Button>
        </Tooltip>
      ))}
    </>
  ),
};

export const Placements: Story = {
  render: () => (
    <>
      {(["top", "bottom", "left", "right"] as const).map((placement) => (
        <Tooltip key={placement} content={placement} placement={placement}>
          <Button size="sm" variant="outline">
            {placement}
          </Button>
        </Tooltip>
      ))}
    </>
  ),
};
