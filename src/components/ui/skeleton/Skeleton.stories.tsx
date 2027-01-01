import type { Meta, StoryObj } from "@storybook/nextjs";
import {
  Skeleton,
  SkeletonCard,
  SkeletonDetailPage,
  SkeletonForm,
  SkeletonInfoGrid,
  SkeletonList,
  SkeletonPage,
  SkeletonSummary,
} from "./index";

const meta = {
  title: "UI/Skeleton",
  component: Skeleton,
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { className: "h-4 w-40" } };

export const Card: Story = { render: () => <SkeletonCard /> };

export const InfoGrid: Story = { render: () => <SkeletonInfoGrid /> };

export const Summary: Story = { render: () => <SkeletonSummary /> };

export const Form: Story = { render: () => <SkeletonForm /> };

export const Lists: Story = {
  render: () => (
    <div className="space-y-8">
      {(["bordered", "divided", "cards"] as const).map((variant) => (
        <SkeletonList key={variant} variant={variant} />
      ))}
    </div>
  ),
};

export const DetailPage: Story = { render: () => <SkeletonDetailPage /> };

export const Page: Story = { render: () => <SkeletonPage /> };
