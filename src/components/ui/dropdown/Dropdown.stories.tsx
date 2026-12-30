import type { Meta, StoryObj } from "@storybook/nextjs";
import { useState } from "react";
import { fn, userEvent } from "storybook/test";
import Button from "@/components/ui/button/Button";
import { Dropdown } from "./Dropdown";
import { DropdownItem } from "./DropdownItem";

const meta = {
  title: "UI/Dropdown",
  component: Dropdown,
  subcomponents: { DropdownItem },
  args: { isOpen: false, onClose: fn(), children: null, className: "w-40 p-2" },
  render: function Render(args) {
    const [isOpen, setIsOpen] = useState(args.isOpen);
    const close = () => {
      args.onClose();
      setIsOpen(false);
    };

    return (
      <div className="flex min-h-48 items-start">
        <div className="relative">
          <Button
            className="dropdown-toggle"
            onClick={() => setIsOpen((open) => !open)}
          >
            Toggle dropdown
          </Button>
          <Dropdown {...args} isOpen={isOpen} onClose={close}>
            <DropdownItem onItemClick={close}>Edit</DropdownItem>
            <DropdownItem onItemClick={close}>Duplicate</DropdownItem>
            <DropdownItem onItemClick={close} disabled>
              Archive
            </DropdownItem>
          </Dropdown>
        </div>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Toggle dropdown" }),
    );
  },
} satisfies Meta<typeof Dropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
