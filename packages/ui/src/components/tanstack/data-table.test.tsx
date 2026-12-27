import { setTimeout as wait } from "node:timers/promises";

import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_equalsString,
  filterFn_includesString,
  functionalUpdate,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import type { RowSelectionState } from "@tanstack/react-table";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { settle } from "@ui-sdk/core/testing";
import { createAgent } from "@ui-sdk/react/agent";
import type { ObservedChange } from "@ui-sdk/react/observe";
import { createContext, use, useMemo, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import {
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from "vite-plus/test";

import { Button } from "@/components/primitives/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/primitives/dropdown-menu";
import {
  InputGroup,
  InputGroupInput,
} from "@/components/primitives/input-group";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/primitives/toggle-group";

import {
  DataTable,
  DataTableActionBar,
  DataTableActionBarAction,
  DataTableColumnHeader,
  DataTablePagination,
  DataTableSelectAll,
  DataTableSelectRow,
  DataTableViewOptions,
} from "./data-table";

globalThis.scrollTo = () => {};

let approve = false;

const agent = createAgent({
  allow: (step) => step.confirm === undefined || approve,
});

interface Payment {
  amount: number;
  email: string;
  id: string;
  status: "failed" | "success";
}

const payments: Payment[] = [
  { amount: 316, email: "ken@acme.com", id: "p1", status: "success" },
  { amount: 242, email: "abe@acme.com", id: "p2", status: "failed" },
  { amount: 837, email: "dee@acme.com", id: "p3", status: "success" },
];

const getRowId = (row: Payment) => row.id;

function onPage() {
  return agent
    .snapshot()
    .filter((entry) => entry.offPage !== true && entry.component !== "more");
}

function expectNamed(labels: string[]) {
  const entries = onPage();

  expect(
    entries
      .filter((entry) => (entry.label ?? "") === "")
      .map(({ actions, component }) => ({ actions, component }))
  ).toStrictEqual([{ actions: [], component: "scroll-area" }]);

  const found = entries.map((entry) => entry.label);

  for (const label of labels) {
    expect(found, `${label} is missing from the snapshot`).toContain(label);
  }

  return entries;
}

async function run(
  ...steps: { action: string; args?: unknown[]; ref: string }[]
) {
  const result = await agent.act({ steps });

  expect(result.ok, result.error?.message).toBe(true);

  return result;
}

function emails() {
  return screen
    .getAllByRole("row")
    .slice(1)
    .map((row) =>
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent)
        .find((text) => text?.endsWith("@acme.com"))
    );
}

function shown(text: string) {
  return screen.getByText(text, {
    ignore: "[data-ui-sdk-announcer], [data-ui-sdk-announcer] *",
  });
}

async function heard(text: string) {
  await vi.waitFor(() => {
    expect(
      screen.getAllByRole("status").map((region) => region.textContent)
    ).toContain(text);
  });
}

function checkboxIn(email: string) {
  return screen.getByRole("checkbox", { name: `Select ${email}` });
}

const features = tableFeatures({
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
});

const column = createColumnHelper<typeof features, Payment>();

const selectColumn = column.display({
  cell: ({ row }) => (
    <DataTableSelectRow label={`Select ${row.original.email}`} row={row} />
  ),
  enableSorting: false,
  header: ({ table }) => <DataTableSelectAll table={table} />,
  id: "select",
});

const amountColumn = column.accessor("amount", {
  header: ({ column: amount }) => (
    <DataTableColumnHeader column={amount} title="Amount" />
  ),
  sortFn: "basic",
});

const columns = column.columns([
  selectColumn,
  column.accessor("email", {
    header: ({ column: email }) => (
      <DataTableColumnHeader column={email} title="Email" />
    ),
    sortFn: "alphanumeric",
  }),
  amountColumn,
]);

function Basic() {
  const table = useTable({ columns, data: payments, features, getRowId });

  return <DataTable empty="No payments." label="Payments" table={table} />;
}

function sortOf(name: string) {
  return screen
    .getByRole("columnheader", { name: new RegExp(name, "u") })
    .getAttribute("aria-sort");
}

const filterFeatures = tableFeatures({
  columnVisibilityFeature,
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: {
    equalsString: filterFn_equalsString,
    includesString: filterFn_includesString,
  },
  globalFilteringFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
});

const filtered = createColumnHelper<typeof filterFeatures, Payment>();

const SetRows = createContext<Dispatch<SetStateAction<Payment[]>>>(() => {});

function RowActions({ payment }: { payment: Payment }) {
  const setRows = use(SetRows);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            aria-label={`Actions for ${payment.email}`}
            size="icon-sm"
            variant="ghost"
          />
        }
      >
        ...
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem
          destructive
          data-agent-confirm={`Deletes the payment from ${payment.email}`}
          onSelect={() => {
            setRows((current) =>
              current.filter((row) => row.id !== payment.id)
            );
          }}
        >
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const filterColumns = filtered.columns([
  filtered.display({
    cell: ({ row }) => (
      <DataTableSelectRow
        label={`Select ${row.original.email}`}
        numbered
        row={row}
      />
    ),
    enableGlobalFilter: false,
    enableSorting: false,
    header: ({ table }) => <DataTableSelectAll table={table} />,
    id: "select",
  }),
  filtered.accessor("status", {
    enableGlobalFilter: false,
    enableSorting: false,
    filterFn: "equalsString",
    header: "Status",
  }),
  filtered.accessor("email", {
    header: ({ column: email }) => (
      <DataTableColumnHeader column={email} title="Email" />
    ),
    sortFn: "alphanumeric",
  }),
  filtered.accessor("amount", {
    enableGlobalFilter: false,
    header: ({ column: amount }) => (
      <DataTableColumnHeader column={amount} title="Amount" />
    ),
    sortFn: "basic",
  }),
  filtered.display({
    cell: ({ row }) => <RowActions payment={row.original} />,
    enableGlobalFilter: false,
    enableSorting: false,
    header: () => null,
    id: "actions",
  }),
]);

function Filters() {
  const [rows, setRows] = useState(payments);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const columnFilters = useMemo(
    () => (status === "all" ? [] : [{ id: "status", value: status }]),
    [status]
  );

  const table = useTable({
    columns: filterColumns,
    data: rows,
    features: filterFeatures,
    getRowId,
    globalFilterFn: "includesString",
    onRowSelectionChange: setRowSelection,
    state: { columnFilters, globalFilter: search, rowSelection },
  });

  return (
    <SetRows value={setRows}>
      <InputGroup>
        <InputGroupInput
          aria-label="Search payments"
          onChange={(event) => {
            setSearch(event.target.value);
          }}
          value={search}
        />
      </InputGroup>
      <ToggleGroup
        aria-label="Status"
        deselectable={false}
        onValueChange={(next) => {
          const [picked] = next;
          setStatus(picked);
        }}
        value={[status]}
      >
        <ToggleGroupItem value="all">All</ToggleGroupItem>
        <ToggleGroupItem value="success">Paid</ToggleGroupItem>
        <ToggleGroupItem value="failed">Failed</ToggleGroupItem>
      </ToggleGroup>
      <DataTableViewOptions
        labels={{ amount: "Amount", email: "Email", status: "Status" }}
        table={table}
      />
      <DataTable empty="No payments match." label="Payments" table={table} />
    </SetRows>
  );
}

const ledger: Payment[] = Array.from({ length: 25 }, (_, index) => ({
  amount: index + 1,
  email: `user${index + 1}@acme.com`,
  id: `p${index + 1}`,
  status: "success",
}));

const pagedFeatures = tableFeatures({
  paginatedRowModel: createPaginatedRowModel(),
  rowPaginationFeature,
});

const paged = createColumnHelper<typeof pagedFeatures, Payment>();

const pagedColumns = paged.columns([
  paged.accessor("email", { header: "Email" }),
  paged.accessor("amount", { header: "Amount" }),
]);

function Pages({ label }: { label?: string }) {
  const table = useTable({
    columns: pagedColumns,
    data: ledger,
    features: pagedFeatures,
    getRowId,
  });

  return (
    <>
      <DataTable empty="No payments." label="Payments" table={table} />
      <DataTablePagination
        label={label}
        pageSizes={[10, 20, 50]}
        table={table}
      />
    </>
  );
}

const searchFeatures = tableFeatures({
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: { includesString: filterFn_includesString },
  globalFilteringFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowPaginationFeature,
});

const searched = createColumnHelper<typeof searchFeatures, Payment>();

const searchColumns = searched.columns([
  searched.accessor("email", { header: "Email" }),
  searched.accessor("amount", {
    enableGlobalFilter: false,
    header: "Amount",
  }),
]);

function SearchPages() {
  const [search, setSearch] = useState("");

  const table = useTable({
    columns: searchColumns,
    data: ledger,
    features: searchFeatures,
    getRowId,
    globalFilterFn: "includesString",
    state: { globalFilter: search },
  });

  return (
    <>
      <InputGroup>
        <InputGroupInput
          aria-label="Search payments"
          onChange={(event) => {
            setSearch(event.target.value);
          }}
          value={search}
        />
      </InputGroup>
      <DataTable empty="No payments match." label="Payments" table={table} />
      <DataTablePagination table={table} />
    </>
  );
}

function announcements() {
  const said: string[] = [];

  const observer = new MutationObserver((records) => {
    const regions = new Set<Element>();

    for (const { target } of records) {
      const element = target instanceof Element ? target : target.parentElement;
      const region = element?.closest("[data-ui-sdk-announcer]");

      if (region) {
        regions.add(region);
      }
    }

    for (const region of regions) {
      if (region.textContent) {
        said.push(region.textContent);
      }
    }
  });

  observer.observe(document.body, {
    characterData: true,
    childList: true,
    subtree: true,
  });
  onTestFinished(() => {
    observer.disconnect();
  });

  return said;
}

// A polite announcement waits for a pause, longer than settle waits.
async function quiet() {
  await act(async () => {
    await wait(500);
  });
}

function Bar() {
  const [rows, setRows] = useState(payments);
  const table = useTable({ columns, data: rows, features, getRowId });
  const selected = table.getSelectedRowIds().length;

  return (
    <>
      <DataTable empty="No payments." label="Payments" table={table} />
      <DataTableActionBar label="Payment actions" table={table}>
        <DataTableActionBarAction>Copy emails</DataTableActionBarAction>
        <DataTableActionBarAction
          data-agent-confirm={`Deletes ${selected} selected payments`}
          onClick={() => {
            const ids = new Set(table.getSelectedRowIds());
            setRows((current) => current.filter(({ id }) => !ids.has(id)));
            table.resetRowSelection(true);
          }}
        >
          Delete
        </DataTableActionBarAction>
      </DataTableActionBar>
    </>
  );
}

const noneSelected: RowSelectionState = {};

function clearButton() {
  return screen.getByRole("button", { name: "Clear selection" });
}

function Rows({ data }: { data: Payment[] }) {
  const table = useTable({ columns, data, features, getRowId });

  return <DataTable empty="No payments." label="Payments" table={table} />;
}

async function deleteRows(rerender: (ui: ReactNode) => void, ...ids: string[]) {
  rerender(<Rows data={payments.filter((row) => !ids.includes(row.id))} />);
  await act(settle);
}

function SetElsewhere({ rowSelection }: { rowSelection: RowSelectionState }) {
  const table = useTable({
    columns,
    data: payments,
    features,
    getRowId,
    state: { rowSelection },
  });

  return (
    <>
      <DataTable empty="No payments." label="Payments" table={table} />
      <DataTableActionBar label="Payment actions" table={table} />
    </>
  );
}

const pagedSelectFeatures = tableFeatures({
  paginatedRowModel: createPaginatedRowModel(),
  rowPaginationFeature,
  rowSelectionFeature,
});

const pagedSelect = createColumnHelper<typeof pagedSelectFeatures, Payment>();

const pagedSelectColumns = pagedSelect.columns([
  pagedSelect.display({
    cell: ({ row }) => (
      <DataTableSelectRow label={`Select ${row.original.email}`} row={row} />
    ),
    header: ({ table }) => <DataTableSelectAll table={table} />,
    id: "select",
  }),
  pagedSelect.accessor("email", { header: "Email" }),
]);

function PagedSelection() {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const table = useTable({
    columns: pagedSelectColumns,
    data: ledger,
    features: pagedSelectFeatures,
    getRowId,
    onRowSelectionChange: setRowSelection,
    state: { rowSelection },
  });

  return (
    <>
      <DataTable empty="No payments." label="Payments" table={table} />
      <DataTableActionBar label="Payment actions" table={table} />
    </>
  );
}

const OpenPayment = createContext<(id: string) => void>(() => {});

function PaymentLink({ payment }: { payment: Payment }) {
  const open = use(OpenPayment);

  return (
    <Button
      aria-label={`Open ${payment.email}`}
      onClick={() => {
        open(payment.id);
      }}
      variant="link"
    >
      {payment.email}
    </Button>
  );
}

const clickColumns = column.columns([
  selectColumn,
  column.accessor("email", {
    cell: ({ row }) => <PaymentLink payment={row.original} />,
    header: "Email",
  }),
  amountColumn,
]);

function RowClick() {
  const [openId, setOpenId] = useState<string | undefined>();

  const table = useTable({
    columns: clickColumns,
    data: payments,
    features,
    getRowId,
  });

  return (
    <OpenPayment value={setOpenId}>
      <DataTable
        activeRowId={openId}
        empty="No payments."
        label="Payments"
        onRowClick={(row) => {
          setOpenId(row.id);
        }}
        table={table}
      />
      <output aria-label="Open payment">{openId}</output>
    </OpenPayment>
  );
}

function Selection({
  apply,
  initial = noneSelected,
  selections,
}: {
  apply: boolean;
  initial?: RowSelectionState;
  selections: RowSelectionState[];
}) {
  const [rowSelection, setRowSelection] = useState(initial);

  const table = useTable({
    columns,
    data: payments,
    features,
    getRowId,
    onRowSelectionChange: (updater) => {
      const next = functionalUpdate(updater, rowSelection);
      selections.push(next);

      if (apply) {
        setRowSelection(next);
      }
    },
    state: { rowSelection },
  });

  return <DataTable empty="No payments." label="Payments" table={table} />;
}

function MultiRule() {
  const table = useTable({
    columns,
    data: payments,
    enableMultiRowSelection: (row) => row.id !== "p2",
    features,
    getRowId,
  });

  return <DataTable empty="No payments." label="Payments" table={table} />;
}

const longLedger: Payment[] = Array.from({ length: 500 }, (_, index) => ({
  amount: index + 1,
  email: `user${index + 1}@acme.com`,
  id: `p${index + 1}`,
  status: "success",
}));

function LongLedger() {
  const table = useTable({ columns, data: longLedger, features, getRowId });

  return <DataTable empty="No payments." label="Payments" table={table} />;
}

function emailIn(row: HTMLElement) {
  return within(row).getByText(/@acme\.com$/u).textContent;
}

function rowWith(email: string) {
  const row = screen.getByText(email).closest("tr");

  if (row === null) {
    throw new Error(`${email} isn't in a row`);
  }

  return row;
}

function focusedEmail() {
  const focused = document.activeElement;

  return focused instanceof HTMLTableRowElement
    ? emailIn(focused)
    : focused?.nodeName;
}

function press(key: string, { shiftKey = false } = {}) {
  if (document.activeElement !== null) {
    fireEvent.keyDown(document.activeElement, { key, shiftKey });
  }
}

// jsdom lays nothing out, so rows measure 0 tall and the virtualizer renders an arbitrary slice of them.
function layOutRows(height: number) {
  const measured = vi
    .spyOn(HTMLElement.prototype, "offsetHeight", "get")
    .mockImplementation(function rowHeight(this: HTMLElement) {
      return this.matches("tbody > tr") ? height : 0;
    });

  onTestFinished(() => {
    measured.mockRestore();
  });
}

function scrollWindowTo(top: number) {
  for (const key of ["scrollY", "pageYOffset"]) {
    Object.defineProperty(window, key, { configurable: true, value: top });
  }

  act(() => {
    window.dispatchEvent(new Event("scroll"));
  });
}

function selectedEmails() {
  return screen
    .getAllByRole("row")
    .filter((row) => row.getAttribute("aria-selected") === "true")
    .map(emailIn);
}

const shiftPress = { button: 0, pointerType: "mouse", shiftKey: true };

const held = { button: 0, buttons: 1, clientY: 0, pointerType: "mouse" };

// What a browser sends as the held mouse moves onto `target`, `clientY` pixels below the press.
async function dragOnto(target: Element, clientY: number) {
  const under = vi.spyOn(document, "elementFromPoint").mockReturnValue(target);
  fireEvent.pointerOver(target, { ...held, clientY });
  fireEvent.pointerMove(target, { ...held, clientY });
  await act(settle);
  under.mockRestore();
}

describe("data-table", () => {
  beforeEach(() => {
    approve = false;
  });

  it("an agent sorts by a column, and selects one row or all of them", async () => {
    render(<Basic />);

    const entries = expectNamed([
      "Select all",
      "Select dee@acme.com",
      "Email",
      "Amount",
    ]);

    const email = entries.find(
      (entry) => entry.component === "button" && entry.label === "Email"
    );

    await run({ action: "press", ref: email?.ref ?? "" });

    expect(emails()).toStrictEqual([
      "abe@acme.com",
      "dee@acme.com",
      "ken@acme.com",
    ]);

    await run({ action: "setChecked", args: [true], ref: "dee@acme.com" });

    expect(checkboxIn("dee@acme.com").getAttribute("aria-checked")).toBe(
      "true"
    );
    expect(checkboxIn("abe@acme.com").getAttribute("aria-checked")).toBe(
      "false"
    );
    expect(checkboxIn("ken@acme.com").getAttribute("aria-checked")).toBe(
      "false"
    );

    await run({ action: "setChecked", args: [true], ref: "Select all" });

    for (const row of payments) {
      expect(checkboxIn(row.email).getAttribute("aria-checked")).toBe("true");
    }
  });

  it("a sorted column's header says which way it sorts", () => {
    render(<Basic />);

    expect([sortOf("Email"), sortOf("Amount")]).toStrictEqual([null, null]);

    fireEvent.click(screen.getByRole("button", { name: "Email" }));

    expect([sortOf("Email"), sortOf("Amount")]).toStrictEqual([
      "ascending",
      null,
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Email" }));

    expect(sortOf("Email")).toBe("descending");

    fireEvent.click(screen.getByRole("button", { name: "Amount" }));

    expect([sortOf("Email"), sortOf("Amount")]).toStrictEqual([
      null,
      "descending",
    ]);
    expect(
      screen.getAllByRole("columnheader")[0]?.hasAttribute("aria-sort")
    ).toBe(false);
  });

  it("an agent presses a sortable column header by its title", async () => {
    render(<Basic />);

    const result = await agent.act({
      steps: [{ action: "press", ref: "Email" }],
    });

    expect(result.ok, result.error?.message).toBe(true);
    expect(sortOf("Email")).toBe("ascending");
  });

  it("an agent searches, filters, hides a column, and deletes a row only once a person allows it", async () => {
    render(<Filters />);
    expectNamed([
      "Search payments",
      "Status",
      "View",
      "Actions for ken@acme.com",
      "Select dee@acme.com",
    ]);

    await run({ action: "setValue", args: ["e@acme"], ref: "Search payments" });

    expect(emails()).toStrictEqual(["abe@acme.com", "dee@acme.com"]);

    await run({ action: "setValue", args: [""], ref: "Search payments" });

    await run({ action: "setPressed", args: [true], ref: "Paid" });

    expect(emails()).toStrictEqual(["ken@acme.com", "dee@acme.com"]);

    await run({ action: "press", args: ["Amount"], ref: "View" });

    expect(screen.queryByRole("columnheader", { name: "Amount" })).toBeNull();

    const remove = {
      steps: [
        { action: "press", args: ["Delete"], ref: "Actions for dee@acme.com" },
      ],
    };

    const refused = await agent.act(remove);

    expect(refused.ok, "the delete ran without a person").toBe(false);
    expect(refused.error?.message).toContain(
      "Deletes the payment from dee@acme.com"
    );
    expect(emails()).toStrictEqual(["ken@acme.com", "dee@acme.com"]);

    approve = true;
    const removed = await agent.act(remove);

    expect(removed.ok, removed.error?.message).toBe(true);
    expect(emails()).toStrictEqual(["ken@acme.com"]);
  });

  it("an agent checks a row by its text or by its checkbox's own name", async () => {
    render(<Filters />);

    const labels = onPage()
      .filter((entry) => entry.component === "checkbox")
      .map((entry) => entry.label);

    expect(new Set(labels).size, labels.join(", ")).toBe(labels.length);

    await run({ action: "setChecked", args: [true], ref: "dee@acme.com" });

    expect(checkboxIn("dee@acme.com").getAttribute("aria-checked")).toBe(
      "true"
    );
    expect(checkboxIn("abe@acme.com").getAttribute("aria-checked")).toBe(
      "false"
    );

    await run({
      action: "setChecked",
      args: [true],
      ref: "Select abe@acme.com",
    });

    expect(checkboxIn("abe@acme.com").getAttribute("aria-checked")).toBe(
      "true"
    );
    expect(checkboxIn("ken@acme.com").getAttribute("aria-checked")).toBe(
      "false"
    );
  });

  it("the pagination is a navigation named by its label", () => {
    const { unmount } = render(<Pages />);

    expect(
      screen.getByRole("navigation", { name: "Pagination" })
    ).toBeInstanceOf(Element);

    unmount();

    render(<Pages label="Payment pages" />);
    const nav = screen.getByRole("navigation", { name: "Payment pages" });

    expect(
      within(nav)
        .getAllByRole("button")
        .map((button) => button.getAttribute("aria-label"))
    ).toStrictEqual(["First page", "Previous page", "Next page", "Last page"]);
  });

  it("pressing Next onto the last page keeps focus on Next, which says it's disabled", () => {
    render(<Pages />);
    const next = screen.getByRole("button", { name: "Next page" });
    next.focus();

    fireEvent.click(next);
    fireEvent.click(next);

    expect(shown("21–25 of 25")).toBeInstanceOf(Element);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Next page" })
    );
    expect(
      screen
        .getByRole("button", { name: "Next page" })
        .getAttribute("aria-disabled")
    ).toBe("true");
  });

  it("each page a person moves to is announced once", async () => {
    render(<Pages />);
    const said = announcements();

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    await quiet();

    expect(said).toStrictEqual(["11–20 of 25"]);
  });

  it("a filter that changes the row count announces nothing", async () => {
    render(<SearchPages />);

    expect(shown("1–10 of 25")).toBeInstanceOf(Element);

    const said = announcements();

    fireEvent.change(screen.getByRole("textbox", { name: "Search payments" }), {
      target: { value: "user1" },
    });

    expect(shown("1–10 of 11")).toBeInstanceOf(Element);

    await quiet();

    expect(said).toStrictEqual([]);
  });

  it("an agent pages through the rows and changes how many show", async () => {
    render(<Pages />);
    const entries = expectNamed(["Rows per page", "Pagination"]);

    expect(
      entries.find((entry) => entry.component === "pagination")
    ).toMatchObject({
      actions: ["setPage", "next", "previous", "first", "last"],
      label: "Pagination",
      page: 1,
    });

    const atFirst = await agent.act({
      steps: [{ action: "previous", ref: "Pagination" }],
    });

    expect(atFirst.ok).toBe(false);
    expect(atFirst.error?.message).toContain("changed nothing");
    expect(shown("1–10 of 25")).toBeInstanceOf(Element);

    await run({ action: "next", ref: "Pagination" });

    expect(shown("11–20 of 25")).toBeInstanceOf(Element);

    await heard("11–20 of 25");

    await run({ action: "setValue", args: ["20"], ref: "Rows per page" });

    expect(shown("1–20 of 25")).toBeInstanceOf(Element);

    await heard("1–20 of 25");

    await run({ action: "last", ref: "Pagination" });

    expect(shown("21–25 of 25")).toBeInstanceOf(Element);

    await heard("21–25 of 25");

    const atLast = await agent.act({
      steps: [{ action: "next", ref: "Pagination" }],
    });

    expect(atLast.ok).toBe(false);
    expect(atLast.error?.message).toContain("changed nothing");
    expect(shown("21–25 of 25")).toBeInstanceOf(Element);
  });

  it("an agent acts on the selected rows from the action bar, deleting only once a person allows it", async () => {
    render(<Bar />);
    await run({ action: "setChecked", args: [true], ref: "abe@acme.com" });
    expectNamed(["Copy emails", "Delete", "Clear selection"]);
    await heard("1 selected");

    const remove = { steps: [{ action: "press", ref: "Delete" }] };
    const refused = await agent.act(remove);

    expect(refused.ok, "the delete ran without a person").toBe(false);
    expect(refused.error?.message).toContain("Deletes 1 selected payments");
    expect(emails()).toStrictEqual(payments.map((row) => row.email));

    approve = true;
    const removed = await agent.act(remove);

    expect(removed.ok, removed.error?.message).toBe(true);
    expect(emails()).toStrictEqual(["ken@acme.com", "dee@acme.com"]);

    await run({ action: "setChecked", args: [true], ref: "ken@acme.com" });
    await run({ action: "setChecked", args: [true], ref: "dee@acme.com" });
    await heard("2 selected");
    await run({ action: "press", ref: "Clear selection" });

    expect(checkboxIn("ken@acme.com").getAttribute("aria-checked")).toBe(
      "false"
    );
  });

  it("an agent can't reach the action bar while no row is selected", async () => {
    render(<Bar />);

    const barActions = () =>
      agent
        .snapshot()
        .filter(
          (entry) =>
            entry.label === "Delete" || entry.label === "Clear selection"
        );

    const closed = barActions();

    expect(closed).toHaveLength(2);

    for (const entry of closed) {
      expect(entry).toMatchObject({ actions: [], disabled: true });
    }

    const cleared = await agent.act({
      steps: [{ action: "press", ref: "Clear selection" }],
    });

    expect(cleared.ok, "pressed Clear on a closed bar").toBe(false);

    await run({ action: "setChecked", args: [true], ref: "abe@acme.com" });

    for (const entry of barActions()) {
      expect(entry.disabled).not.toBe(true);
      expect(entry.actions).toContain("press");
    }
  });

  it("the action bar is one Tab stop, and arrow keys move between its actions", () => {
    render(<Bar />);
    fireEvent.click(checkboxIn("abe@acme.com"));
    const bar = screen.getByRole("toolbar", { name: "Payment actions" });

    expect(bar.dataset.slot).toBe("data-table-action-bar");

    const [copy, remove, clear] = [
      "Copy emails",
      "Delete",
      "Clear selection",
    ].map((name) => within(bar).getByRole("button", { name }));

    const stops = [copy, remove, clear].map((button) => button?.tabIndex);

    expect(stops.filter((index) => index === 0)).toHaveLength(1);
    expect(stops.filter((index) => index === -1)).toHaveLength(2);

    copy?.focus();
    press("ArrowRight");

    expect(document.activeElement).toBe(remove);

    press("ArrowRight");

    expect(document.activeElement).toBe(clear);

    press("ArrowRight");

    expect(document.activeElement).toBe(copy);

    press("ArrowLeft");

    expect(document.activeElement).toBe(clear);

    press("Home");

    expect(document.activeElement).toBe(copy);

    press("End");

    expect(document.activeElement).toBe(clear);
    expect(
      [copy, remove, clear].map((button) => button?.tabIndex)
    ).toStrictEqual([-1, -1, 0]);
  });

  it("a Dropdown Menu trigger in the action bar is one of its arrow stops, and ArrowDown opens its menu", () => {
    render(
      <DataTableActionBar
        label="Payment actions"
        table={{ getSelectedRowIds: () => ["p1"], resetRowSelection: () => {} }}
      >
        <DataTableActionBarAction>Copy emails</DataTableActionBarAction>
        <DropdownMenu>
          <DropdownMenuTrigger render={<DataTableActionBarAction />}>
            Export
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>CSV</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </DataTableActionBar>
    );
    const bar = screen.getByRole("toolbar", { name: "Payment actions" });

    const [copy, exporter, clear] = [
      "Copy emails",
      "Export",
      "Clear selection",
    ].map((name) => within(bar).getByRole("button", { name }));

    expect(exporter?.getAttribute("aria-haspopup")).toBe("menu");
    expect(bar.querySelectorAll("button button")).toHaveLength(0);

    copy?.focus();
    press("ArrowRight");

    expect(document.activeElement).toBe(exporter);

    press("ArrowDown");

    expect(screen.getByRole("menu")).toBeInstanceOf(Element);

    press("Escape");

    expect(document.activeElement).toBe(exporter);

    press("ArrowRight");

    expect(document.activeElement).toBe(clear);
  });

  it("pressing Clear from the keyboard puts focus back on the control it came from", () => {
    render(<Bar />);
    checkboxIn("abe@acme.com").focus();
    fireEvent.click(checkboxIn("abe@acme.com"));
    clearButton().focus();

    fireEvent.click(clearButton());

    expect(checkboxIn("abe@acme.com").getAttribute("aria-checked")).toBe(
      "false"
    );
    expect(document.activeElement).toBe(checkboxIn("abe@acme.com"));
  });

  it("a Delete that removes the row focus came from puts focus on the row now in its place", () => {
    render(<Bar />);
    checkboxIn("abe@acme.com").focus();
    fireEvent.click(checkboxIn("abe@acme.com"));
    const remove = screen.getByRole("button", { name: "Delete" });
    remove.focus();

    fireEvent.click(remove);

    expect(emails()).toStrictEqual(["ken@acme.com", "dee@acme.com"]);
    expect(focusedEmail()).toBe("dee@acme.com");
  });

  it("a Delete of the last rows from the bar puts focus on the row before them", () => {
    render(<Bar />);
    rowWith("abe@acme.com").focus();
    press(" ");
    press("ArrowDown", { shiftKey: true });
    const remove = screen.getByRole("button", { name: "Delete" });
    remove.focus();

    fireEvent.click(remove);

    expect(emails()).toStrictEqual(["ken@acme.com"]);
    expect(focusedEmail()).toBe("ken@acme.com");
  });

  it("a Delete of every row from the bar puts focus on the table", () => {
    render(<Bar />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    rowWith("abe@acme.com").focus();
    const remove = screen.getByRole("button", { name: "Delete" });
    remove.focus();

    fireEvent.click(remove);

    expect(shown("No payments.")).toBeInstanceOf(Element);
    expect(document.activeElement).toBe(
      screen.getByRole("grid", { name: "Payments" })
    );
  });

  it("deleting the focused row puts focus on the row now in its place", async () => {
    const { rerender } = render(<Rows data={payments} />);
    rowWith("abe@acme.com").focus();

    await deleteRows(rerender, "p2");

    expect(focusedEmail()).toBe("dee@acme.com");
  });

  it("deleting the focused last row puts focus on the row before it", async () => {
    const { rerender } = render(<Rows data={payments} />);
    rowWith("dee@acme.com").focus();

    await deleteRows(rerender, "p3");

    expect(focusedEmail()).toBe("abe@acme.com");
  });

  it("deleting every row puts focus on the table, not the page", async () => {
    const { rerender } = render(<Rows data={payments} />);
    rowWith("ken@acme.com").focus();

    await deleteRows(rerender, "p1", "p2", "p3");

    expect(document.activeElement).toBe(
      screen.getByRole("grid", { name: "Payments" })
    );
  });

  it("an agent's Clear leaves the person's focus where it is", async () => {
    render(<Bar />);
    checkboxIn("abe@acme.com").focus();
    fireEvent.click(checkboxIn("abe@acme.com"));
    clearButton().focus();
    rowWith("ken@acme.com").focus();

    await run({ action: "press", ref: "Clear selection" });

    expect(checkboxIn("abe@acme.com").getAttribute("aria-checked")).toBe(
      "false"
    );
    expect(document.activeElement).toBe(rowWith("ken@acme.com"));
  });

  it("each row a person selects is announced once, with the new count", async () => {
    render(<Bar />);
    const said = announcements();

    fireEvent.click(checkboxIn("abe@acme.com"));
    await quiet();
    rowWith("dee@acme.com").focus();
    press(" ");
    await quiet();

    expect(said).toStrictEqual(["1 selected", "2 selected"]);
  });

  it("a drag across the checkboxes is announced once, when it ends", async () => {
    render(<Bar />);
    const said = announcements();

    fireEvent.pointerDown(checkboxIn("ken@acme.com"), held);
    await dragOnto(checkboxIn("abe@acme.com"), 41);
    await dragOnto(checkboxIn("dee@acme.com"), 82);
    await quiet();

    expect(said).toStrictEqual([]);

    fireEvent.pointerUp(checkboxIn("dee@acme.com"), { ...held, buttons: 0 });
    await quiet();

    expect(said).toStrictEqual(["3 selected"]);
  });

  it("clearing the selection announces nothing", async () => {
    render(<Bar />);
    fireEvent.click(checkboxIn("abe@acme.com"));
    await quiet();
    const said = announcements();

    fireEvent.click(clearButton());
    await quiet();

    expect(said).toStrictEqual([]);
  });

  it("a selection the app sets, not the person, announces nothing", async () => {
    const { rerender } = render(<SetElsewhere rowSelection={noneSelected} />);
    const said = announcements();

    rerender(<SetElsewhere rowSelection={{ p1: true, p2: true }} />);

    expect(shown("2 selected")).toBeInstanceOf(Element);

    await quiet();

    expect(said).toStrictEqual([]);
  });

  it("Select all on one page of a controlled table announces every row it selected, as the bar counts them", async () => {
    render(<PagedSelection />);

    expect(screen.getAllByRole("row")).toHaveLength(11);

    const said = announcements();

    fireEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    await quiet();

    expect(shown("25 selected")).toBeInstanceOf(Element);
    expect(said).toStrictEqual(["25 selected"]);
  });

  it("an agent's row check reaches onRowSelectionChange, and the bridge reports it as the agent's", async () => {
    const selections: RowSelectionState[] = [];
    const changes: ObservedChange[] = [];

    const stop = agent.subscribe((change) => {
      changes.push(change);
    });

    render(<Selection apply selections={selections} />);

    await run({ action: "setChecked", args: [true], ref: "dee@acme.com" });
    stop();

    expect(selections).toStrictEqual([{ p3: true }]);
    expect(checkboxIn("dee@acme.com").getAttribute("aria-checked")).toBe(
      "true"
    );
    expect(
      changes.map(({ key, source, value }) => ({ key, source, value }))
    ).toStrictEqual([
      { key: "selected", source: "agent", value: ["p3"] },
      { key: "checked", source: "agent", value: true },
    ]);
  });

  // jsdom's untrusted keydown reports `programmatic`; a browser reports `keyboard`.
  it("Space on a focused row reports one selected change, as a press", () => {
    const changes: ObservedChange[] = [];

    const stop = agent.subscribe((change) => {
      changes.push(change);
    });

    render(<Selection apply selections={[]} />);

    rowWith("abe@acme.com").focus();
    press(" ");
    stop();

    expect(
      changes.map(({ key, reason, source, value }) => ({
        key,
        reason,
        source,
        value,
      }))
    ).toStrictEqual([
      {
        key: "selected",
        reason: "item-press",
        source: "programmatic",
        value: ["p2"],
      },
    ]);
  });

  it("a controlled table that ignores the agent's row check leaves the row unchecked, and ui-sdk warns in dev", async () => {
    globalThis.__UI_SDK_STRICT__ = false;
    onTestFinished(() => {
      globalThis.__UI_SDK_STRICT__ = true;
    });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const selections: RowSelectionState[] = [];
    render(<Selection apply={false} selections={selections} />);

    const result = await agent.act({
      steps: [{ action: "setChecked", args: [true], ref: "dee@acme.com" }],
    });

    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("didn't take");
    expect(selections).toStrictEqual([{ p3: true }]);
    expect(checkboxIn("dee@acme.com").getAttribute("aria-checked")).toBe(
      "false"
    );
    expect(rowWith("dee@acme.com").getAttribute("aria-selected")).toBe("false");

    await vi.waitFor(
      () => {
        expect(warn.mock.calls.flat().join("\n")).toContain(
          "`selected` stayed"
        );
      },
      { timeout: 2000 }
    );
  });

  it("a row the controlled selection maps to false stays unselected when another row is selected", () => {
    const selections: RowSelectionState[] = [];
    // A v8 table's saved state could map a row to `false`, which v9's type rules out.
    const restored: RowSelectionState = {};
    Reflect.set(restored, "p1", false);
    render(<Selection apply initial={restored} selections={selections} />);

    rowWith("abe@acme.com").focus();
    press(" ");

    expect(selections.at(-1)?.p1).not.toBe(true);
    expect(selections.at(-1)?.p2).toBe(true);
    expect(rowWith("ken@acme.com").getAttribute("aria-selected")).toBe("false");
    expect(rowWith("ken@acme.com").dataset.state).toBeUndefined();
    expect(selectedEmails()).toStrictEqual(["abe@acme.com"]);
  });

  it("a row enableMultiRowSelection rules out replaces the selection, and a range skips it", () => {
    render(<MultiRule />);
    rowWith("ken@acme.com").focus();
    press(" ");

    expect(selectedEmails()).toStrictEqual(["ken@acme.com"]);

    fireEvent.click(checkboxIn("dee@acme.com"), { shiftKey: true });

    expect(selectedEmails()).toStrictEqual(["ken@acme.com", "dee@acme.com"]);

    fireEvent.click(checkboxIn("abe@acme.com"));

    expect(selectedEmails()).toStrictEqual(["abe@acme.com"]);
  });

  it("an agent opens a row through its named link, as a row click would", async () => {
    render(<RowClick />);
    expectNamed(["Open abe@acme.com"]);

    await run({ action: "press", ref: "Open abe@acme.com" });

    expect(
      screen.getByRole("status", { name: "Open payment" }).textContent
    ).toBe("p2");
  });

  it("a selectable table is a multiselectable grid whose rows say whether they're selected", async () => {
    render(<Basic />);
    const grid = screen.getByRole("grid", { name: "Payments" });

    expect(grid.getAttribute("aria-multiselectable")).toBe("true");

    await run({ action: "setChecked", args: [true], ref: "dee@acme.com" });

    const selected = Object.fromEntries(
      within(grid)
        .getAllByRole("row")
        .slice(1)
        .map((row) => [emailIn(row), row.getAttribute("aria-selected")])
    );

    expect(selected).toStrictEqual({
      "abe@acme.com": "false",
      "dee@acme.com": "true",
      "ken@acme.com": "false",
    });
  });

  it("End focuses the last row though it isn't rendered yet, and ArrowUp steps back from it", async () => {
    layOutRows(41);
    render(<LongLedger />);

    expect(screen.queryByText("user500@acme.com")).toBeNull();

    rowWith("user1@acme.com").focus();
    press("End");
    await vi.waitFor(
      () => {
        expect(focusedEmail()).toBe("user500@acme.com");
      },
      { timeout: 1000 }
    );

    press("ArrowUp");
    await vi.waitFor(
      () => {
        expect(focusedEmail()).toBe("user499@acme.com");
      },
      { timeout: 1000 }
    );
  });

  it("the focused row stays focused when the page scrolls it out of view", async () => {
    layOutRows(41);
    onTestFinished(() => {
      scrollWindowTo(0);
    });
    render(<LongLedger />);
    rowWith("user1@acme.com").focus();

    scrollWindowTo(41 * 200);

    expect(screen.queryByText("user201@acme.com")).not.toBeNull();
    expect(screen.queryByText("user2@acme.com")).toBeNull();
    expect(focusedEmail()).toBe("user1@acme.com");

    press("ArrowDown");
    await vi.waitFor(
      () => {
        expect(focusedEmail()).toBe("user2@acme.com");
      },
      { timeout: 1000 }
    );
  });

  it("the table is one agent entry, named by its label, with no actions of its own", () => {
    render(<Basic />);

    expect(
      onPage()
        .filter((entry) => entry.component === "data-table")
        .map(({ actions, component, label }) => ({ actions, component, label }))
    ).toStrictEqual([
      { actions: [], component: "data-table", label: "Payments" },
    ]);
  });

  it("Shift with the arrows extends the selection, and back over it shrinks it", () => {
    render(<Basic />);
    rowWith("ken@acme.com").focus();

    press("ArrowDown", { shiftKey: true });

    expect(selectedEmails()).toStrictEqual(["ken@acme.com", "abe@acme.com"]);

    press("ArrowDown", { shiftKey: true });

    expect(selectedEmails()).toStrictEqual([
      "ken@acme.com",
      "abe@acme.com",
      "dee@acme.com",
    ]);

    press("ArrowUp", { shiftKey: true });

    expect(selectedEmails()).toStrictEqual(["ken@acme.com", "abe@acme.com"]);
    expect(focusedEmail()).toBe("abe@acme.com");
  });

  it("a Shift-click on a checkbox ranges from the row the arrows left off on", () => {
    render(<Basic />);
    rowWith("ken@acme.com").focus();
    press("ArrowDown");

    expect(focusedEmail()).toBe("abe@acme.com");

    fireEvent.click(checkboxIn("dee@acme.com"), { shiftKey: true });

    expect(selectedEmails()).toStrictEqual(["abe@acme.com", "dee@acme.com"]);
    expect(checkboxIn("ken@acme.com").getAttribute("aria-checked")).toBe(
      "false"
    );
  });

  // jsdom's click moves no focus, so these send what a browser does: pointerdown, then focus to a row pressed, then click.
  it("a Shift-click on a row ranges from the row Tab reached", () => {
    render(<RowClick />);
    rowWith("ken@acme.com").focus();

    const target = within(rowWith("dee@acme.com")).getByText("837");
    fireEvent.pointerDown(target, shiftPress);
    rowWith("dee@acme.com").focus();
    fireEvent.click(target, { shiftKey: true });

    expect(selectedEmails()).toStrictEqual([
      "ken@acme.com",
      "abe@acme.com",
      "dee@acme.com",
    ]);
  });

  it("a Shift-click on a checkbox ranges from the row Tab reached", () => {
    render(<Basic />);
    rowWith("ken@acme.com").focus();

    fireEvent.pointerDown(checkboxIn("dee@acme.com"), shiftPress);
    fireEvent.click(checkboxIn("dee@acme.com"), { shiftKey: true });

    expect(selectedEmails()).toStrictEqual([
      "ken@acme.com",
      "abe@acme.com",
      "dee@acme.com",
    ]);
  });

  it("a Shift-click on a checkbox in an untouched table selects only its row", () => {
    render(<Basic />);

    fireEvent.pointerDown(checkboxIn("dee@acme.com"), shiftPress);
    fireEvent.click(checkboxIn("dee@acme.com"), { shiftKey: true });

    expect(selectedEmails()).toStrictEqual(["dee@acme.com"]);
  });

  it("a Shift-click that unchecks a checkbox unchecks the range to it, and the next Shift-click selects only its row", () => {
    render(<Basic />);
    fireEvent.click(checkboxIn("ken@acme.com"));
    fireEvent.click(checkboxIn("dee@acme.com"), { shiftKey: true });

    expect(selectedEmails()).toStrictEqual([
      "ken@acme.com",
      "abe@acme.com",
      "dee@acme.com",
    ]);

    fireEvent.click(checkboxIn("abe@acme.com"), { shiftKey: true });

    expect(selectedEmails()).toStrictEqual(["dee@acme.com"]);

    fireEvent.click(checkboxIn("abe@acme.com"), { shiftKey: true });

    expect(selectedEmails()).toStrictEqual(["abe@acme.com", "dee@acme.com"]);
  });

  it("a Shift-click that unchecks a checkbox once the anchor row is filtered out unchecks only its row", () => {
    render(<Filters />);
    fireEvent.click(checkboxIn("abe@acme.com"));
    fireEvent.click(checkboxIn("dee@acme.com"));
    fireEvent.click(checkboxIn("ken@acme.com"));
    fireEvent.change(screen.getByRole("textbox", { name: "Search payments" }), {
      target: { value: "e@acme" },
    });

    expect(emails()).toStrictEqual(["abe@acme.com", "dee@acme.com"]);

    fireEvent.click(checkboxIn("abe@acme.com"), { shiftKey: true });

    expect(selectedEmails()).toStrictEqual(["dee@acme.com"]);

    fireEvent.change(screen.getByRole("textbox", { name: "Search payments" }), {
      target: { value: "" },
    });

    expect(selectedEmails()).toStrictEqual(["ken@acme.com", "dee@acme.com"]);
  });

  it("Space on a row selects it, and Space on its checkbox is the checkbox's alone", () => {
    render(<Basic />);
    rowWith("abe@acme.com").focus();
    press(" ");

    expect(selectedEmails()).toStrictEqual(["abe@acme.com"]);

    fireEvent.keyDown(checkboxIn("dee@acme.com"), { key: " " });

    expect(selectedEmails()).toStrictEqual(["abe@acme.com"]);
  });

  it("the rows not rendered keep their height, around the focused row kept far from view", () => {
    layOutRows(41);
    onTestFinished(() => {
      scrollWindowTo(0);
    });
    const { container } = render(<LongLedger />);
    rowWith("user1@acme.com").focus();
    scrollWindowTo(41 * 200);

    const rendered = [...container.querySelectorAll("tbody > tr")];
    const spacers = rendered.filter((row) => row.hasAttribute("aria-hidden"));

    expect(spacers.length).toBeGreaterThan(1);

    const spaced = spacers
      .map((row) =>
        Number(
          /(?<height>[\d.]+)px/u.exec(row.getAttribute("style") ?? "")?.groups
            ?.height
        )
      )
      .reduce((sum, height) => sum + height, 0);

    expect(spaced + (rendered.length - spacers.length) * 41).toBe(500 * 41);
  });

  it("Cmd-click selects a row instead of opening it, and Shift-click ranges from there", () => {
    render(<RowClick />);
    fireEvent.click(within(rowWith("ken@acme.com")).getAllByRole("cell")[2], {
      metaKey: true,
    });

    expect(selectedEmails()).toStrictEqual(["ken@acme.com"]);

    fireEvent.click(within(rowWith("dee@acme.com")).getAllByRole("cell")[2], {
      shiftKey: true,
    });

    expect(selectedEmails()).toStrictEqual([
      "ken@acme.com",
      "abe@acme.com",
      "dee@acme.com",
    ]);
    expect(
      screen.getByRole("status", { name: "Open payment" }).textContent
    ).toBe("");
  });

  it("a drag across the checkboxes selects the rows, back over them restores them, and a Shift-click ranges from where it ended", async () => {
    render(<RowClick />);
    fireEvent.pointerDown(checkboxIn("ken@acme.com"), held);
    await dragOnto(checkboxIn("abe@acme.com"), 41);

    expect(selectedEmails()).toStrictEqual(["ken@acme.com", "abe@acme.com"]);

    await dragOnto(checkboxIn("ken@acme.com"), 0);
    fireEvent.pointerUp(checkboxIn("ken@acme.com"), { ...held, buttons: 0 });

    expect(selectedEmails()).toStrictEqual(["ken@acme.com"]);

    await act(settle);

    fireEvent.click(within(rowWith("dee@acme.com")).getAllByRole("cell")[2], {
      shiftKey: true,
    });

    expect(selectedEmails()).toStrictEqual([
      "ken@acme.com",
      "abe@acme.com",
      "dee@acme.com",
    ]);
  });

  it.each([0, 2, 6])(
    "a click on a checkbox that wobbles %ipx selects its row",
    (by) => {
      render(<Basic />);
      const target = checkboxIn("abe@acme.com");
      fireEvent.pointerDown(target, held);
      fireEvent.pointerMove(target, { ...held, clientX: by, clientY: by });
      fireEvent.pointerUp(target, { ...held, buttons: 0, clientX: by });
      fireEvent.click(target);

      expect(selectedEmails()).toStrictEqual(["abe@acme.com"]);
    }
  );
});
