import type { Meta, StoryObj } from "@storybook/nextjs";
import { useState } from "react";
import { fn } from "storybook/test";
import Button from "@/components/ui/button/Button";
import { ConfirmDeleteDialog } from "./ConfirmDeleteDialog";

const meta = {
  title: "UI/ConfirmDeleteDialog",
  component: ConfirmDeleteDialog,
  parameters: { docs: { story: { inline: false, height: "500px" } } },
  args: {
    title: "Delete room",
    description: "Room 101 will be deleted. This can't be undone.",
    isPending: false,
    onClose: fn(),
    onConfirm: fn(),
  },
  render: function Render(args) {
    const [isOpen, setIsOpen] = useState(false);

    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Open dialog</Button>
        {isOpen && (
          <ConfirmDeleteDialog
            {...args}
            onClose={() => {
              args.onClose();
              setIsOpen(false);
            }}
          />
        )}
      </>
    );
  },
} satisfies Meta<typeof ConfirmDeleteDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Pending: Story = { args: { isPending: true } };

export const WithError: Story = {
  args: { errorMessage: "This room has an active lease." },
};
