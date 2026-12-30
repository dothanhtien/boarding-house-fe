import type { Meta, StoryObj } from "@storybook/nextjs";
import AvatarText from "./AvatarText";

const meta = {
  title: "UI/AvatarText",
  component: AvatarText,
  args: { name: "Nguyen Van A" },
} satisfies Meta<typeof AvatarText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// The color comes from the name
export const ManyNames: Story = {
  render: () => (
    <div className="flex gap-2">
      {["Nguyen Van A", "Tran Thi B", "Le Van C", "Pham Thi D"].map((name) => (
        <AvatarText key={name} name={name} />
      ))}
    </div>
  ),
};
