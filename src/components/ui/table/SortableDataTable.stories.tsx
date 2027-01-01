import type { Meta, StoryObj } from "@storybook/nextjs";
import { useState } from "react";
import { fn } from "storybook/test";
import {
  MobileCardActions,
  mobileCardActionClassName,
} from "./MobileCardActions";
import { SortableDataTable, type SortableColumn } from "./SortableDataTable";

interface Row {
  id: string;
  name: string;
  email: string;
}

const rows: Row[] = [
  { id: "1", name: "Nguyen Van A", email: "a@example.com" },
  { id: "2", name: "Tran Thi B", email: "b@example.com" },
  { id: "3", name: "Le Van C", email: "c@example.com" },
];

const columns: SortableColumn<Row>[] = [
  { label: "Name", field: "name", render: (row) => row.name },
  { label: "Email", field: "email", render: (row) => row.email },
];

const meta = {
  title: "UI/SortableDataTable",
  component: SortableDataTable<Row>,
  args: {
    columns,
    rows,
    rowKey: (row) => row.id,
    isLoading: false,
    onSortChange: fn(),
    emptyMessage: "No tenants found.",
  },
} satisfies Meta<typeof SortableDataTable<Row>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render(args) {
    const [sortBy, setSortBy] = useState("name");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const sortedRows = [...args.rows].sort((a, b) => {
      const field = sortBy as keyof Row;
      const result = a[field].localeCompare(b[field]);
      return sortOrder === "asc" ? result : -result;
    });

    return (
      <SortableDataTable
        {...args}
        rows={sortedRows}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={(field) => {
          args.onSortChange?.(field);
          setSortOrder(
            field === sortBy && sortOrder === "asc" ? "desc" : "asc",
          );
          setSortBy(field);
        }}
      />
    );
  },
};

export const Loading: Story = { args: { rows: [], isLoading: true } };

export const Refetching: Story = { args: { isFetching: true } };

export const Empty: Story = { args: { rows: [] } };

export const ExpandedRow: Story = {
  args: {
    renderExpandedRow: (row) =>
      row.id === "1" ? <p className="text-sm">Lease of {row.name}</p> : null,
  },
};

export const MobileCards: Story = {
  globals: { viewport: { value: "mobile1" } },
  args: {
    renderMobileCard: (row) => (
      <div className="space-y-3 px-4 py-4 text-sm text-gray-700 dark:text-gray-300">
        <p className="font-medium">{row.name}</p>
        <p>{row.email}</p>
        <MobileCardActions>
          <button
            type="button"
            className={mobileCardActionClassName("primary")}
          >
            Edit
          </button>
          <button type="button" className={mobileCardActionClassName("danger")}>
            Delete
          </button>
        </MobileCardActions>
      </div>
    ),
  },
};
