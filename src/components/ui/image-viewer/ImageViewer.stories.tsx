import type { Meta, StoryObj } from "@storybook/nextjs";
import { useState } from "react";
import { fn } from "storybook/test";
import Button from "@/components/ui/button/Button";
import { ImageViewer } from "./ImageViewer";

const images = [1, 2, 3].map((number) => ({
  url: `/images/grid-image/image-0${number}.png`,
  alt: `Photo ${number}`,
}));

const meta = {
  title: "UI/ImageViewer",
  component: ImageViewer,
  parameters: { docs: { story: { inline: false, height: "500px" } } },
  args: { images, title: "Room 101", onClose: fn() },
  render: function Render(args) {
    const [isOpen, setIsOpen] = useState(false);

    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Open viewer</Button>
        {isOpen && (
          <ImageViewer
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
} satisfies Meta<typeof ImageViewer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SingleImage: Story = { args: { images: images.slice(0, 1) } };
