import React, { useState } from "react";
import { Plus, Trash2 } from "@/internal/icons";
import Button from "../Button/Button";
import { cn } from "../../utils/cn";

const TableHead: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  className,
  children,
  ...rest
}) => (
  <thead className={cn("bg-win-layer-alt text-left text-xs font-semibold uppercase tracking-[0.03em] text-win-text-secondary", className)} {...rest}>
    {children}
  </thead>
);

const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  className,
  children,
  ...rest
}) => (
  <tbody className={cn("divide-y divide-win-divider bg-win-layer", className)} {...rest}>
    {children}
  </tbody>
);

const TableFooter: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  className,
  children,
  ...rest
}) => (
  <tfoot className={cn("border-t border-win-divider bg-win-layer-alt text-xs font-medium text-win-text-secondary", className)} {...rest}>
    {children}
  </tfoot>
);

const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({
  className,
  children,
  ...rest
}) => (
  <tr className={cn("transition-colors hover:bg-win-subtle-hover", className)} {...rest}>
    {children}
  </tr>
);

const TableCell: React.FC<
  React.TdHTMLAttributes<HTMLTableCellElement> & { isHeader?: boolean }
> = ({ isHeader = false, className, children, ...rest }) =>
  isHeader ? (
    <th
      className={cn("whitespace-nowrap border-b border-win-divider px-4 py-2.5 font-semibold text-win-text-secondary", className)}
      {...rest}
    >
      {children}
    </th>
  ) : (
    <td className={cn("px-4 py-2.5 text-[13.5px] text-win-text", className)} {...rest}>
      {children}
    </td>
  );

export const Table: React.FC<React.TableHTMLAttributes<HTMLTableElement>> & {
  Head: typeof TableHead;
  Body: typeof TableBody;
  Footer: typeof TableFooter;
  Row: typeof TableRow;
  Cell: typeof TableCell;
} = ({ className, children, ...rest }) => (
  <div className="w-full overflow-x-auto rounded-win-md border border-win-stroke shadow-win-card">
    <table className={cn("font-win w-full border-collapse text-left text-sm", className)} {...rest}>
      {children}
    </table>
  </div>
);

Table.Head = TableHead;
Table.Body = TableBody;
Table.Footer = TableFooter;
Table.Row = TableRow;
Table.Cell = TableCell;

export interface TableListColumn {
  key: string;
  label: string;
}

export interface TableListProps {
  columns: TableListColumn[];
  rows: Array<Record<string, React.ReactNode>>;
  className?: string;
}

export const TableList: React.FC<TableListProps> = ({ columns, rows, className }) => (
  <Table className={className}>
    <Table.Head>
      <Table.Row className="hover:bg-transparent">
        {columns.map((col) => (
          <Table.Cell key={col.key} isHeader>
            {col.label}
          </Table.Cell>
        ))}
      </Table.Row>
    </Table.Head>
    <Table.Body>
      {rows.map((row, idx) => (
        <Table.Row key={idx}>
          {columns.map((col) => (
            <Table.Cell key={col.key}>{row[col.key]}</Table.Cell>
          ))}
        </Table.Row>
      ))}
    </Table.Body>
  </Table>
);

export interface EditableTableProps {
  initialColumns: string[];
  initialRows: string[][];
  onChange?: (rows: string[][], columns: string[]) => void;
  className?: string;
}

export const EditableTable: React.FC<EditableTableProps> = ({
  initialColumns,
  initialRows,
  onChange,
  className,
}) => {
  const [columns, setColumns] = useState<string[]>(initialColumns);
  const [rows, setRows] = useState<string[][]>(initialRows);

  const updateCell = (rIdx: number, cIdx: number, value: string) => {
    const next = rows.map((row, ri) => (ri === rIdx ? row.map((cell, ci) => (ci === cIdx ? value : cell)) : row));
    setRows(next);
    onChange?.(next, columns);
  };

  const addRow = () => {
    const next = [...rows, columns.map(() => "")];
    setRows(next);
    onChange?.(next, columns);
  };

  const removeRow = (idx: number) => {
    const next = rows.filter((_, i) => i !== idx);
    setRows(next);
    onChange?.(next, columns);
  };

  const addColumn = () => {
    const nextCols = [...columns, `Column ${columns.length + 1}`];
    const nextRows = rows.map((row) => [...row, ""]);
    setColumns(nextCols);
    setRows(nextRows);
    onChange?.(nextRows, nextCols);
  };

  return (
    <div className={cn("font-win space-y-2.5", className)}>
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={addRow}>
          <Plus className="h-3.5 w-3.5" /> Add row
        </Button>
        <Button size="sm" variant="outline" onClick={addColumn}>
          <Plus className="h-3.5 w-3.5" /> Add column
        </Button>
      </div>
      <Table>
        <Table.Head>
          <Table.Row className="hover:bg-transparent">
            {columns.map((col, cIdx) => (
              <Table.Cell key={cIdx} isHeader>
                {col}
              </Table.Cell>
            ))}
            <Table.Cell isHeader className="w-12" />
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {rows.map((row, rIdx) => (
            <Table.Row key={rIdx}>
              {columns.map((_, cIdx) => (
                <Table.Cell key={cIdx} className="p-1.5">
                  <input
                    value={row[cIdx] ?? ""}
                    onChange={(e) => updateCell(rIdx, cIdx, e.target.value)}
                    className="win-input-surface h-8 w-full rounded-win-sm px-2 text-[13px] text-win-text"
                  />
                </Table.Cell>
              ))}
              <Table.Cell className="p-1.5 text-center">
                <button
                  type="button"
                  onClick={() => removeRow(rIdx)}
                  aria-label="Delete row"
                  className="win-focus-ring inline-flex h-7 w-7 items-center justify-center rounded-win-sm text-win-text-tertiary hover:bg-win-danger-bg hover:text-win-danger-text"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  );
};
