
import { useMemo, useState } from "react";
import {
  Search,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Filter,
  Download,
  X,
} from "lucide-react";

function DataTable({ data = [], filename = "dataset.csv" }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [columnFilters, setColumnFilters] = useState({});
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const columns = useMemo(
    () => (data.length ? Object.keys(data[0]) : []),
    [data]
  );

  const filterOptions = useMemo(
    () =>
      Object.fromEntries(
        columns.map((column) => [
          column,
          [...new Set(
            data
              .map((row) => String(row[column] ?? "").trim())
              .filter(Boolean)
          )].sort((first, second) =>
            first.localeCompare(second, undefined, {
              numeric: true,
              sensitivity: "base",
            })
          ),
        ])
      ),
    [columns, data]
  );

  const activeFilters = useMemo(
    () =>
      Object.entries(columnFilters).filter(([, value]) =>
        value.trim()
      ),
    [columnFilters]
  );

  const filteredData = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return data.filter((row) => {
      const matchesSearch =
        !search ||
        columns.some((column) =>
          String(row[column] ?? "")
            .toLowerCase()
            .includes(search)
        );

      const matchesColumnFilters = activeFilters.every(
        ([column, value]) => {
          const cellValue = String(row[column] ?? "");
          const options = filterOptions[column] ?? [];

          return options.length <= 100
            ? cellValue === value
            : cellValue.toLowerCase().includes(value.trim().toLowerCase());
        }
      );

      return matchesSearch && matchesColumnFilters;
    });
  }, [data, searchTerm, columns, activeFilters, filterOptions]);

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData;

    return [...filteredData].sort((a, b) => {
      const first = a[sortConfig.key];
      const second = b[sortConfig.key];

      if (first === "" || first == null) return 1;
      if (second === "" || second == null) return -1;

      const firstNumber = Number(first);
      const secondNumber = Number(second);

      let result;

      if (
        String(first).trim() !== "" &&
        String(second).trim() !== "" &&
        Number.isFinite(firstNumber) &&
        Number.isFinite(secondNumber)
      ) {
        result = firstNumber - secondNumber;
      } else {
        result = String(first).localeCompare(
          String(second),
          undefined,
          { numeric: true, sensitivity: "base" }
        );
      }

      return sortConfig.direction === "asc"
        ? result
        : -result;
    });
  }, [filteredData, sortConfig]);

  const totalPages = Math.ceil(
    sortedData.length / rowsPerPage
  );

  const safePage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  const startIndex = (safePage - 1) * rowsPerPage;

  const currentData = sortedData.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  const handleSort = (column) => {
    setSortConfig((previous) => ({
      key: column,
      direction:
        previous.key === column &&
        previous.direction === "asc"
          ? "desc"
          : "asc",
    }));

    setCurrentPage(1);
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const changePageSize = (value) => {
    setRowsPerPage(Number(value));
    setCurrentPage(1);
  };

  const updateColumnFilter = (column, value) => {
    setColumnFilters((filters) => ({
      ...filters,
      [column]: value,
    }));
    setCurrentPage(1);
  };

  const clearColumnFilters = () => {
    setColumnFilters({});
    setCurrentPage(1);
  };

  const exportFilteredData = () => {
    const escapeCsvValue = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csv = [
      columns.map(escapeCsvValue).join(","),
      ...sortedData.map((row) =>
        columns.map((column) => escapeCsvValue(row[column])).join(",")
      ),
    ].join("\r\n");
    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const exportName = filename.replace(/\.csv$/i, "");

    link.href = url;
    link.download = `${exportName}-filtered.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (!data.length) {
    return (
      <div className="empty-table">
        No dataset available.
      </div>
    );
  }

  return (
    <div className="data-explorer">
      <div className="table-toolbar">
        <div>
          <h3 className="table-heading">All records</h3>
          <p className="table-subtitle">
            Search across every column or select a heading to sort.
          </p>
        </div>

        <div className="table-controls">
          <div className="search-box">
            <Search size={18} />

            <input
              type="text"
              aria-label="Search by name, city or any column"
              placeholder="Search name, city or any column..."
              value={searchTerm}
              onChange={(event) =>
                handleSearch(event.target.value)
              }
            />
          </div>

          <div className="rows-selector">
            <Filter size={16} />

            <select
              value={rowsPerPage}
              aria-label="Rows per page"
              onChange={(event) =>
                changePageSize(event.target.value)
              }
            >
              <option value={10}>10 rows</option>
              <option value={25}>25 rows</option>
              <option value={50}>50 rows</option>
            </select>
          </div>

          <button
            type="button"
            className="export-button"
            onClick={exportFilteredData}
            disabled={sortedData.length === 0}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      <details className="column-filters">
        <summary>
          <Filter size={15} />
          Column filters
          {activeFilters.length > 0 && (
            <span className="active-filter-count">
              {activeFilters.length} active
            </span>
          )}
        </summary>
        <div className="filter-panel">
          <div className="filter-grid">
            {columns.map((column) => {
              const options = filterOptions[column] ?? [];

              return (
                <label className="column-filter" key={column}>
                  <span>{column}</span>
                  {options.length <= 100 ? (
                    <select
                      aria-label={`Filter ${column}`}
                      value={columnFilters[column] ?? ""}
                      onChange={(event) =>
                        updateColumnFilter(column, event.target.value)
                      }
                    >
                      <option value="">All values</option>
                      {options.map((value) => (
                        <option value={value} key={value}>
                          {value}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="search"
                      aria-label={`Filter ${column}`}
                      placeholder={`Contains ${column.toLowerCase()}...`}
                      value={columnFilters[column] ?? ""}
                      onChange={(event) =>
                        updateColumnFilter(column, event.target.value)
                      }
                    />
                  )}
                </label>
              );
            })}
          </div>
          {activeFilters.length > 0 && (
            <button
              type="button"
              className="clear-filters-button"
              onClick={clearColumnFilters}
            >
              <X size={14} />
              Clear filters
            </button>
          )}
        </div>
      </details>

      <div className="table-meta" aria-live="polite">
        <span>
          Showing{" "}
          {sortedData.length === 0 ? 0 : startIndex + 1}
          {" - "}
          {Math.min(
            startIndex + rowsPerPage,
            sortedData.length
          )}{" "}
          of {sortedData.length} records
        </span>

        <span>
          {data.length} total records
        </span>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th className="row-number">#</th>

              {columns.map((column) => (
                <th
                  key={column}
                  aria-sort={
                    sortConfig.key === column
                      ? sortConfig.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    className="sort-button"
                    onClick={() => handleSort(column)}
                    aria-label={`Sort by ${column}${
                      sortConfig.key === column &&
                      sortConfig.direction === "asc"
                        ? " descending"
                        : " ascending"
                    }`}
                  >
                    {column}

                    {sortConfig.key === column ? (
                      sortConfig.direction === "asc" ? (
                        <ArrowUp size={14} />
                      ) : (
                        <ArrowDown size={14} />
                      )
                    ) : (
                      <span className="sort-placeholder">
                        ↕
                      </span>
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {currentData.length > 0 ? (
              currentData.map((row, index) => (
                <tr key={startIndex + index}>
                  <td className="row-number">
                    {startIndex + index + 1}
                  </td>

                  {columns.map((column) => {
                    const value = row[column];

                    return (
                      <td key={column}>
                        {value === null ||
                        value === undefined ||
                        value === "" ? (
                          <span className="missing-value">
                            —
                          </span>
                        ) : (
                          String(value)
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="no-results"
                >
                  No matching records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <div className="pagination-info">
          Page {safePage} of {Math.max(totalPages, 1)}
        </div>

        <div className="pagination-buttons">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setCurrentPage(1)}
            aria-label="First page"
          >
            <ChevronsLeft size={17} />
          </button>

          <button
            type="button"
            disabled={safePage === 1}
            onClick={() =>
              setCurrentPage((page) => page - 1)
            }
            aria-label="Previous page"
          >
            <ChevronLeft size={17} />
          </button>

          {Array.from(
            { length: totalPages },
            (_, index) => index + 1
          )
            .filter(
              (page) =>
                page === 1 ||
                page === totalPages ||
                Math.abs(page - safePage) <= 1
            )
            .map((page, index, pages) => (
              <span key={page} className="page-group">
                {index > 0 &&
                  page - pages[index - 1] > 1 && (
                    <span className="page-dots">...</span>
                  )}

                <button
                  type="button"
                  className={
                    safePage === page ? "active" : ""
                  }
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              </span>
            ))}

          <button
            type="button"
            disabled={
              safePage === totalPages || totalPages === 0
            }
            onClick={() =>
              setCurrentPage((page) => page + 1)
            }
            aria-label="Next page"
          >
            <ChevronRight size={17} />
          </button>

          <button
            type="button"
            disabled={
              safePage === totalPages || totalPages === 0
            }
            onClick={() => setCurrentPage(totalPages)}
            aria-label="Last page"
          >
            <ChevronsRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default DataTable;
