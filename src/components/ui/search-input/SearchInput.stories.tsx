import type { Meta, StoryObj } from "@storybook/nextjs";
import { fn } from "storybook/test";
import { SearchInput } from "./SearchInput";

const meta = {
  title: "UI/SearchInput",
  component: SearchInput,
  args: { value: "", onSearchChange: fn() },
} satisfies Meta<typeof SearchInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithValue: Story = { args: { value: "Room 101" } };
