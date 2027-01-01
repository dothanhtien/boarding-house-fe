import type { Meta, StoryObj } from "@storybook/nextjs";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import Button from "@/components/ui/button/Button";
import { Modal } from "./index";

const meta = {
  title: "UI/Modal",
  component: Modal,
  parameters: { docs: { story: { inline: false, height: "500px" } } },
  args: {
    isOpen: false,
    onClose: fn(),
    ariaLabel: "Example",
    className: "m-4 max-w-[500px]",
    children: (
      <div className="p-6 lg:p-8">
        <h4 className="mb-3 text-xl font-semibold text-gray-800 dark:text-white/90">
          Modal title
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Modal content
        </p>
      </div>
    ),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();

    return (
      <>
        <Button onClick={() => updateArgs({ isOpen: true })}>Open modal</Button>
        <Modal
          {...args}
          onClose={() => {
            args.onClose();
            updateArgs({ isOpen: false });
          }}
        />
      </>
    );
  },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoBackdropClose: Story = {
  args: { closeOnBackdropClick: false },
};

export const Fullscreen: Story = {
  args: { isFullscreen: true, className: "bg-white dark:bg-gray-900" },
};
