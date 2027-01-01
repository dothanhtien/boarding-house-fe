import type { Meta, StoryObj } from "@storybook/nextjs";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { Tabs } from "./Tabs";

const meta = {
  title: "UI/Tabs",
  component: Tabs<string>,
  args: {
    ariaLabel: "Lease",
    tabs: [
      { value: "overview", label: "Overview" },
      { value: "invoices", label: "Invoices" },
      { value: "readings", label: "Readings" },
    ],
    value: "overview",
    onChange: fn(),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();

    return (
      <Tabs
        {...args}
        onChange={(next) => {
          args.onChange(next);
          updateArgs({ value: next });
        }}
      />
    );
  },
} satisfies Meta<typeof Tabs<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
