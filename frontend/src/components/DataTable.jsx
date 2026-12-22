
import { useMemo, useRef, useState } from "react";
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
  ChevronDown,
} from "lucide-react";

function DataTable({ data = [], filename = "dataset.csv" }) {
  const columns = useMemo(
    () => (data.length ? Object.keys(data[0]) : []),
    [data]
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState([]);
  const [filterColumn, setFilterColumn] = useState(columns[0] ?? "");
  const [filterValue, setFilterValue] = useState("");
  const [numericOperator, setNumericOperator] = useState("gt");
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const nextFilterId = useRef(0);
  const exportMenuRef = useRef(null);

  const numericColumns = useMemo(
    () =>
      columns.filter((column) => {
        const values = data
          .map((row) => String(row[column] ?? "").trim())
          .filter(Boolean);
        const numericValues = values.filter((value) =>
          Number.isFinite(Number(value))
        );

        return (
          values.length > 0 &&
          numericValues.length / values.length >= 0.7
        );
      }),
    [columns, data]
  );
  const isNumericFilterColumn = numericColumns.includes(filterColumn);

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

      const matchesColumnFilters = filters.every((filter) => {
        const cellValue = String(row[filter.column] ?? "").trim();

        if (filter.type === "text") {
          return cellValue
            .toLowerCase()
            .includes(filter.value.toLowerCase());
        }

        if (!cellValue || !Number.isFinite(Number(cellValue))) {
          return false;
        }

        const numericValue = Number(cellValue);
        const target = Number(filter.value);

        if (filter.operator === "gt") return numericValue > target;
        if (filter.operator === "lt") return numericValue < target;
        return numericValue === target;
      });

      return matchesSearch && matchesColumnFilters;
    });
  }, [data, searchTerm, columns, filters]);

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

  const addFilter = () => {
    const value = filterValue.trim();

    if (!filterColumn || !value) return;

    setFilters((currentFilters) => [
      ...currentFilters,
      {
        id: nextFilterId.current++,
        column: filterColumn,
        type: isNumericFilterColumn ? "number" : "text",
        operator: isNumericFilterColumn ? numericOperator : "contains",
        value,
      },
    ]);
    setCurrentPage(1);
    setFilterValue("");
  };

  const removeFilter = (filterId) => {
    setFilters((currentFilters) =>
      currentFilters.filter((filter) => filter.id !== filterId)
    );
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters([]);
    setCurrentPage(1);
  };

  const exportCsv = (rows, scope) => {
    const escapeCsvValue = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csv = [
      columns.map(escapeCsvValue).join(","),
      ...rows.map((row) =>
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
    link.download = `${exportName}-${scope}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (exportMenuRef.current) {
      exportMenuRef.current.open = false;
    }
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

          <details className="export-menu" ref={exportMenuRef}>
            <summary>
              <Download size={16} />
              Export CSV
              <ChevronDown size={15} />
            </summary>
            <div
              className="export-menu-panel"
              role="group"
              aria-label="Export options"
            >
              <button
                type="button"
                onClick={() => exportCsv(sortedData, "filtered")}
                disabled={sortedData.length === 0}
              >
                <span>Filtered results</span>
                <span>{sortedData.length}</span>
              </button>
              <button
                type="button"
                onClick={() => exportCsv(data, "complete")}
              >
                <span>Complete dataset</span>
                <span>{data.length}</span>
              </button>
              <button
                type="button"
                onClick={() => exportCsv(currentData, "page")}
                disabled={currentData.length === 0}
              >
                <span>Visible page</span>
                <span>{currentData.length}</span>
              </button>
            </div>
          </details>
        </div>
      </div>

      <details className="column-filters">
        <summary>
          <Filter size={15} />
          Column filters
          {filters.length > 0 && (
            <span className="active-filter-count">
              {filters.length} active
            </span>
          )}
        </summary>
        <div className="filter-panel">
          <div className="filter-builder">
            <label>
              <span>Column</span>
              <select
                aria-label="Filter column"
                value={filterColumn}
                onChange={(event) => {
                  setFilterColumn(event.target.value);
                  setFilterValue("");
                }}
              >
                {columns.map((column) => (
                  <option value={column} key={column}>
                    {column}
                  </option>
                ))}
              </select>
            </label>

            {isNumericFilterColumn ? (
              <label>
                <span>Comparison</span>
                <select
                  aria-label="Numeric filter operator"
                  value={numericOperator}
                  onChange={(event) =>
                    setNumericOperator(event.target.value)
                  }
                >
                  <option value="gt">Greater than</option>
                  <option value="lt">Less than</option>
                  <option value="eq">Equal to</option>
                </select>
              </label>
            ) : (
              <div className="filter-mode">
                <span>Text match</span>
                <strong>Contains</strong>
              </div>
            )}

            <label className="filter-value">
              <span>Value</span>
              <input
                type={isNumericFilterColumn ? "number" : "search"}
                step={isNumericFilterColumn ? "any" : undefined}
                aria-label="Filter value"
                placeholder={
                  isNumericFilterColumn
                    ? "Enter a number"
                    : `Contains...`
                }
                value={filterValue}
                onChange={(event) => setFilterValue(event.target.value)}
              />
            </label>

            <button
              type="button"
              className="add-filter-button"
              onClick={addFilter}
              disabled={
                !filterValue.trim() ||
                (isNumericFilterColumn &&
                  !Number.isFinite(Number(filterValue)))
              }
            >
              Add filter
            </button>
          </div>

          {filters.length > 0 && (
            <div className="applied-filters" aria-live="polite">
              <div className="applied-filters-header">
                <span>Applied filters</span>
                <button
                  type="button"
                  className="clear-filters-button"
                  onClick={clearFilters}
                >
                  Clear all filters
                </button>
              </div>
              <ul>
                {filters.map((filter) => (
                  <li key={filter.id} className="filter-chip">
                    <span>
                      <strong>{filter.column}</strong>{" "}
                      {filter.type === "text"
                        ? "contains"
                        : filter.operator === "gt"
                          ? ">"
                          : filter.operator === "lt"
                            ? "<"
                            : "="}{" "}
                      {filter.value}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${filter.column} filter`}
                      onClick={() => removeFilter(filter.id)}
                    >
                      <X size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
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
