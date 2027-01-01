import type { Meta, StoryObj } from "@storybook/nextjs";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import Button from "@/components/ui/button/Button";
import { Dropdown } from "./Dropdown";
import { DropdownItem } from "./DropdownItem";

const meta = {
  title: "UI/Dropdown",
  component: Dropdown,
  subcomponents: { DropdownItem },
  args: { isOpen: true, onClose: fn(), children: null, className: "w-40 p-2" },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    const close = () => {
      args.onClose();
      updateArgs({ isOpen: false });
    };

    return (
      <div className="flex min-h-48 items-start">
        <div className="relative">
          <Button
            className="dropdown-toggle"
            onClick={() => updateArgs({ isOpen: !args.isOpen })}
          >
            Toggle dropdown
          </Button>
          <Dropdown {...args} onClose={close}>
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
} satisfies Meta<typeof Dropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
