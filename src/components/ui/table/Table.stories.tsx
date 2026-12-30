import type { Meta, StoryObj } from "@storybook/nextjs";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "./index";

const meta = {
  title: "UI/Table",
  component: Table,
  subcomponents: { TableHeader, TableBody, TableRow, TableCell },
  args: {
    className: "text-sm text-gray-700 dark:text-gray-300",
    children: (
      <>
        <TableHeader>
          <TableRow>
            <TableCell isHeader className="px-4 py-2 text-start">
              Room
            </TableCell>
            <TableCell isHeader className="px-4 py-2 text-start">
              Rent
            </TableCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="px-4 py-2">101</TableCell>
            <TableCell className="px-4 py-2">3.500.000 ₫</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="px-4 py-2">102</TableCell>
            <TableCell className="px-4 py-2">4.000.000 ₫</TableCell>
          </TableRow>
        </TableBody>
      </>
    ),
  },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
