import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const chartColors = [
  "#315ee8",
  "#13a674",
  "#e69a24",
  "#8b5cf6",
  "#e45858",
  "#0e9fb0",
  "#da5aa6",
  "#718096",
];

function DataInsights({ data = [] }) {
  const columns = useMemo(
    () => (data.length ? Object.keys(data[0]) : []),
    [data]
  );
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
  const categoryColumns = useMemo(
    () =>
      columns.filter((column) => {
        const values = new Set(
          data
            .map((row) => String(row[column] ?? "").trim())
            .filter(Boolean)
        );
        return values.size > 1;
      }),
    [columns, data]
  );
  const defaultCategoryColumn = useMemo(
    () =>
      categoryColumns.find((column) => {
        const values = new Set(
          data
            .map((row) => String(row[column] ?? "").trim())
            .filter(Boolean)
        );
        return values.size <= Math.max(4, Math.ceil(data.length * 0.2));
      }) ??
      categoryColumns[0] ??
      "",
    [categoryColumns, data]
  );

  const [chartType, setChartType] = useState("bar");
  const [categoryColumn, setCategoryColumn] = useState(
    defaultCategoryColumn
  );
  const [valueColumn, setValueColumn] = useState(
    numericColumns[0] ?? ""
  );

  const chartData = useMemo(() => {
    const groups = new Map();

    data.forEach((row) => {
      const category = String(row[categoryColumn] ?? "").trim() || "Missing";
      const rawValue = String(row[valueColumn] ?? "").trim();
      const value = rawValue === "" ? null : Number(rawValue);
      const group = groups.get(category) ?? {
        category,
        count: 0,
        total: 0,
        numericCount: 0,
      };

      group.count += 1;
      if (value !== null && Number.isFinite(value)) {
        group.total += value;
        group.numericCount += 1;
      }
      groups.set(category, group);
    });

    const rankedGroups = [...groups.values()].sort(
      (first, second) =>
        second.count - first.count ||
        first.category.localeCompare(second.category)
    );
    const visibleGroups = rankedGroups.slice(0, 8).map((group) => ({
      ...group,
      value: group.numericCount
        ? Number((group.total / group.numericCount).toFixed(2))
        : 0,
    }));

    if (rankedGroups.length > 8) {
      const otherGroups = rankedGroups.slice(8);
      const otherTotal = otherGroups.reduce(
        (total, group) => total + group.total,
        0
      );
      const otherNumericCount = otherGroups.reduce(
        (total, group) => total + group.numericCount,
        0
      );

      visibleGroups.push({
        category: "Other",
        count: otherGroups.reduce((total, group) => total + group.count, 0),
        value: otherNumericCount
          ? Number((otherTotal / otherNumericCount).toFixed(2))
          : 0,
      });
    }

    if (chartType === "line") {
      visibleGroups.sort((first, second) =>
        first.category.localeCompare(second.category, undefined, {
          numeric: true,
          sensitivity: "base",
        })
      );
    }

    return visibleGroups;
  }, [data, categoryColumn, valueColumn, chartType]);

  if (!numericColumns.length || !categoryColumns.length) {
    return (
      <section className="section-card insights-card">
        <div className="section-header">
          <div>
            <h3>Interactive charts</h3>
            <p>Compare numeric values across categories.</p>
          </div>
        </div>
        <div className="chart-empty">
          Charts need at least one numeric column and one column with multiple
          categories.
        </div>
      </section>
    );
  }

  return (
    <section className="section-card insights-card">
      <div className="section-header">
        <div>
          <h3>Interactive charts</h3>
          <p>
            Bar and line charts show average values; the pie chart shows record
            counts.
          </p>
        </div>
      </div>

      <div className="insights-toolbar">
        <label>
          <span>Group by</span>
          <select
            aria-label="Chart category"
            value={categoryColumn}
            onChange={(event) => setCategoryColumn(event.target.value)}
          >
            {categoryColumns.map((column) => (
              <option value={column} key={column}>
                {column}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Measure</span>
          <select
            aria-label="Chart measure"
            value={valueColumn}
            onChange={(event) => setValueColumn(event.target.value)}
          >
            {numericColumns.map((column) => (
              <option value={column} key={column}>
                {column}
              </option>
            ))}
          </select>
        </label>

        <div className="chart-type-toggle" aria-label="Chart type">
          {["bar", "pie", "line"].map((type) => (
            <button
              type="button"
              key={type}
              className={chartType === type ? "active" : ""}
              aria-pressed={chartType === type}
              onClick={() => setChartType(type)}
            >
              {type[0].toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div
        className="chart-shell"
        role="img"
        aria-label={`${chartType} chart of ${valueColumn} by ${categoryColumn}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "pie" ? (
            <PieChart>
              <Tooltip />
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius="76%"
                label={({ name, percent }) =>
                  `${name} (${(percent * 100).toFixed(0)}%)`
                }
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={entry.category}
                    fill={chartColors[index % chartColors.length]}
                  />
                ))}
              </Pie>
            </PieChart>
          ) : chartType === "line" ? (
            <LineChart
              data={chartData}
              margin={{ top: 12, right: 20, bottom: 28, left: 8 }}
            >
              <CartesianGrid stroke="#e8edf4" strokeDasharray="4 4" />
              <XAxis
                dataKey="category"
                angle={-20}
                textAnchor="end"
                interval={0}
                height={55}
                tick={{ fill: "#68758a", fontSize: 11 }}
              />
              <YAxis tick={{ fill: "#68758a", fontSize: 11 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="value"
                name={`Average ${valueColumn}`}
                stroke={chartColors[0]}
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          ) : (
            <BarChart
              data={chartData}
              margin={{ top: 12, right: 20, bottom: 28, left: 8 }}
            >
              <CartesianGrid stroke="#e8edf4" strokeDasharray="4 4" />
              <XAxis
                dataKey="category"
                angle={-20}
                textAnchor="end"
                interval={0}
                height={55}
                tick={{ fill: "#68758a", fontSize: 11 }}
              />
              <YAxis tick={{ fill: "#68758a", fontSize: 11 }} />
              <Tooltip />
              <Bar
                dataKey="value"
                name={`Average ${valueColumn}`}
                fill={chartColors[0]}
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default DataInsights;
