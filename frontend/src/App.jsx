import { lazy, Suspense, useState } from "react";
import CsvUploader from "./components/CsvUploader";
import DataTable from "./components/DataTable";
import {
  Database,
  Columns3,
  Copy,
  AlertTriangle,
  FileSpreadsheet,
} from "lucide-react";

const DataInsights = lazy(() => import("./components/DataInsights"));

function App() {
  const [dataset, setDataset] = useState(null);

  const analysis = dataset?.analysis;

  const totalMissing = analysis
    ? analysis.columnDetails.reduce(
        (total, column) => total + column.missingValues,
        0
      )
    : 0;

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <span className="brand-icon">
            <FileSpreadsheet size={22} />
          </span>
          <div>
            <h1>CSV Data Explorer</h1>
            <p>Upload, analyze and explore your data</p>
          </div>
        </div>
        <span className="header-badge">CSV WORKSPACE</span>
      </header>

      <main className="container">
        {!dataset ? (
          <section className="upload-section">
            <div className="upload-card">
              <span className="eyebrow">YOUR DATA, MADE CLEAR</span>
              <h2>Start with a CSV file</h2>
              <p className="upload-description">
                Upload a dataset to see its structure, spot missing values,
                and explore every record.
              </p>

              <CsvUploader onUploadSuccess={setDataset} />
            </div>
          </section>
        ) : (
          <>
            <section className="dataset-header">
              <div>
                <span className="eyebrow">ACTIVE DATASET</span>
                <h2>{dataset.filename}</h2>
                <p>
                  Filter, chart, and export your dataset without changing the
                  original file.
                </p>
              </div>

              <button
                className="secondary-button"
                onClick={() => setDataset(null)}
                type="button"
              >
                <FileSpreadsheet size={17} />
                Upload another CSV
              </button>
            </section>

            <section className="stats-grid">
              <StatCard
                icon={<Database size={22} />}
                label="Rows"
                value={analysis.rows}
              />

              <StatCard
                icon={<Columns3 size={22} />}
                label="Columns"
                value={analysis.columns}
              />

              <StatCard
                icon={<Copy size={22} />}
                label="Duplicate Rows"
                value={analysis.duplicateRows}
              />

              <StatCard
                icon={<AlertTriangle size={22} />}
                label="Missing Values"
                value={totalMissing}
              />
            </section>

            <section className="section-card">
              <div className="section-header">
                <div>
                  <h3>Column overview</h3>
                  <p>Data quality and summary statistics for each field.</p>
                </div>
                <span className="section-count">{analysis.columns} columns</span>
              </div>

              <div className="column-grid">
                {analysis.columnDetails.map(
                  (column) => (
                    <div
                      className="column-card"
                      key={column.name}
                    >
                      <div className="column-title">
                        <strong>
                          {column.name}
                        </strong>

                        <span
                          className={`type-badge ${column.type}`}
                        >
                          {column.type}
                        </span>
                      </div>

                      <div className="column-info">
                        <span>
                          Missing:{" "}
                          {column.missingValues}
                        </span>

                        <span>
                          Invalid:{" "}
                          {column.invalidValues}
                        </span>
                      </div>

                      {column.statistics && (
                        <div className="statistics">
                          <div>
                            <span>Min</span>

                            <strong>
                              {column.statistics.min}
                            </strong>
                          </div>

                          <div>
                            <span>Max</span>

                            <strong>
                              {column.statistics.max}
                            </strong>
                          </div>

                          <div>
                            <span>Average</span>

                            <strong>
                              {column.statistics.average}
                            </strong>
                          </div>
                        </div>
                      )}

                      {column.categoricalStatistics && (
                        <div className="categorical-info">
                          <span>
                            Unique values:{" "}
                            <strong>
                              {
                                column
                                  .categoricalStatistics
                                  .uniqueCount
                              }
                            </strong>
                          </span>
                        </div>
                      )}
                    </div>
                  )
                )}
              </div>
            </section>

            <Suspense
              fallback={
                <section className="section-card chart-loading">
                  Loading charts...
                </section>
              }
            >
              <DataInsights data={dataset.data} />
            </Suspense>

            <section className="section-card table-section">
              <div className="section-header">
                <div>
                  <h3>Explore records</h3>
                  <p>Search every column, apply filters, and sort records.</p>
                </div>
                <span className="section-count">{analysis.rows} rows</span>
              </div>

              <DataTable
                data={dataset.data}
                filename={dataset.filename}
              />
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">
        {icon}
      </div>

      <div>
        <span className="stat-label">{label}</span>

        <strong>{value}</strong>
      </div>
    </div>
  );
}

export default App;