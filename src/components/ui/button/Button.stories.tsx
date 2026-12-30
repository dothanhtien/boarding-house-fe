import type { Meta, StoryObj } from "@storybook/nextjs";
import { fn } from "storybook/test";
import { PlusIcon } from "@/icons";
import Button from "./Button";

const meta = {
  title: "UI/Button",
  component: Button,
  args: { children: "Button", onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Outline: Story = { args: { variant: "outline" } };

export const Danger: Story = { args: { variant: "danger" } };

export const Small: Story = { args: { size: "sm" } };

export const WithIcon: Story = { args: { startIcon: <PlusIcon /> } };

export const Disabled: Story = { args: { disabled: true } };
