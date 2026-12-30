import type { Meta, StoryObj } from "@storybook/nextjs";
import { useState } from "react";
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
    const [value, setValue] = useState(args.value);

    return (
      <Tabs
        {...args}
        value={value}
        onChange={(next) => {
          args.onChange(next);
          setValue(next);
        }}
      />
    );
  },
} satisfies Meta<typeof Tabs<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
