import type { Meta, StoryObj } from "@storybook/nextjs";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import Button from "@/components/ui/button/Button";
import { Drawer } from "./Drawer";

const meta = {
  title: "UI/Drawer",
  component: Drawer,
  parameters: { docs: { story: { inline: false, height: "500px" } } },
  args: {
    isOpen: false,
    onClose: fn(),
    title: (
      <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        Room 101
      </h2>
    ),
    children: (
      <p className="text-sm text-gray-500 dark:text-gray-400">Drawer content</p>
    ),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();

    return (
      <>
        <Button onClick={() => updateArgs({ isOpen: true })}>
          Open drawer
        </Button>
        <Drawer
          {...args}
          onClose={() => {
            args.onClose();
            updateArgs({ isOpen: false });
          }}
        />
      </>
    );
  },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongContent: Story = {
  args: {
    children: Array.from({ length: 40 }, (_, index) => (
      <p key={index} className="py-2 text-sm text-gray-500 dark:text-gray-400">
        Row {index + 1}
      </p>
    )),
  },
};
