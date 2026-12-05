import React, { ReactNode, useId } from "react";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import { Table, TableHeader, TableBody, TableRow, TableCell } from "./index";

export interface SortableColumn<T> {
  label: string;
  field?: string;
  render: (row: T) => ReactNode;
  cellClassName?: string;
}

interface SortableDataTableProps<T> {
  columns: SortableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  isLoading: boolean;
  isFetching?: boolean;
  hasError?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange: (field: string) => void;
  emptyMessage: string;
  minWidthClassName?: string;
  renderMobileCard?: (row: T) => ReactNode;
}

interface MobileSortBarProps {
  options: { value: string; label: string }[];
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange: (field: string) => void;
}

const MobileSortBar: React.FC<MobileSortBarProps> = ({
  options,
  sortBy,
  sortOrder,
  onSortChange,
}) => {
  const selectId = useId();
  const isDesc = sortOrder === "desc";

  return (
    <div className="flex items-center gap-2 md:hidden">
      <Label htmlFor={selectId} className="sr-only">
        Sort by
      </Label>
      <div className="flex-1">
        <Select
          id={selectId}
          options={options}
          placeholder="Sort by"
          value={sortBy ?? ""}
          onChange={(field) => {
            if (field && field !== sortBy) onSortChange(field);
          }}
        />
      </div>
      <button
        type="button"
        disabled={!sortBy}
        onClick={() => sortBy && onSortChange(sortBy)}
        aria-label={`Sort direction: ${isDesc ? "descending" : "ascending"}`}
        className="shadow-theme-xs flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
      >
        {isDesc ? "↓" : "↑"}
      </button>
    </div>
  );
};

export function SortableDataTable<T>({
  columns,
  rows,
  rowKey,
  isLoading,
  isFetching = false,
  hasError = false,
  sortBy,
  sortOrder,
  onSortChange,
  emptyMessage,
  minWidthClassName = "min-w-[900px]",
  renderMobileCard,
}: SortableDataTableProps<T>) {
  const statusMessage =
    isLoading && rows.length === 0
      ? "Loading..."
      : !isLoading && !hasError && rows.length === 0
        ? emptyMessage
        : null;

  const sortOptions = columns
    .filter((col) => col.field)
    .map((col) => ({ value: col.field!, label: col.label }));

  return (
    <div className="space-y-3">
      {renderMobileCard && sortOptions.length > 0 && (
        <MobileSortBar
          options={sortOptions}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={onSortChange}
        />
      )}

      <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
        {isFetching && !isLoading && (
          <div className="pointer-events-none absolute inset-0 z-10 bg-white/40 dark:bg-gray-900/40" />
        )}

        {renderMobileCard && (
          <ul className="divide-y divide-gray-100 md:hidden dark:divide-white/[0.05]">
            {statusMessage && (
              <li className="text-theme-sm px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                {statusMessage}
              </li>
            )}
            {rows.map((row) => (
              <li key={rowKey(row)}>{renderMobileCard(row)}</li>
            ))}
          </ul>
        )}

        <div
          className={`max-w-full overflow-x-auto ${renderMobileCard ? "hidden md:block" : ""}`}
        >
          <div className={minWidthClassName}>
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  {columns.map((col) => (
                    <TableCell
                      key={col.label}
                      isHeader
                      className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                    >
                      {col.field ? (
                        <button
                          type="button"
                          onClick={() => onSortChange(col.field!)}
                          className="inline-flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-300"
                        >
                          {col.label}
                          {sortBy === col.field && (
                            <span>{sortOrder === "desc" ? "↓" : "↑"}</span>
                          )}
                        </button>
                      ) : (
                        col.label
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {statusMessage && (
                  <TableRow>
                    <TableCell
                      className="text-theme-sm px-5 py-8 text-center text-gray-500 dark:text-gray-400"
                      colSpan={columns.length}
                    >
                      {statusMessage}
                    </TableCell>
                  </TableRow>
                )}

                {rows.map((row) => (
                  <TableRow key={rowKey(row)}>
                    {columns.map((col) => (
                      <TableCell
                        key={col.label}
                        className={
                          col.cellClassName ??
                          "text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400"
                        }
                      >
                        {col.render(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
