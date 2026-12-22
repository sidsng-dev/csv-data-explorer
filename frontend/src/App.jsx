import { useState } from "react";
import CsvUploader from "./components/CsvUploader";
import DataTable from "./components/DataTable";
import {
  Database,
  Columns3,
  Copy,
  AlertTriangle,
} from "lucide-react";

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
      {/* Header */}
      <header className="header">
        <div>
          <h1>CSV Data Explorer</h1>
          <p>
            Upload, analyze and explore your CSV datasets.
          </p>
        </div>
      </header>

      <main className="container">
        {/* Upload Screen */}
        {!dataset ? (
          <section className="upload-section">
            <div className="upload-card">
              <Database size={48} />

              <h2>Explore your CSV data</h2>

              <p>
                Upload a CSV file and get instant insights
                about your dataset.
              </p>

              <CsvUploader
                onUploadSuccess={setDataset}
              />

              <span className="upload-hint">
                Maximum file size: 10 MB
              </span>
            </div>
          </section>
        ) : (
          <>
            {/* Dataset Header */}
            <section className="dataset-header">
              <div>
                <h2>{dataset.filename}</h2>

                <p>
                  Dataset overview and analysis
                </p>
              </div>

              <button
                className="secondary-button"
                onClick={() => setDataset(null)}
              >
                Upload another CSV
              </button>
            </section>

            {/* Statistics Cards */}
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

            {/* Column Overview */}
            <section className="section-card">
              <div className="section-header">
                <h3>Column Overview</h3>

                <span>
                  {analysis.columns} columns
                </span>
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

                      {/* Numeric Statistics */}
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

                      {/* Categorical Statistics */}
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

            {/* Data Table */}
            <section className="section-card table-section">
              <div className="section-header">
                <div>
                  <h3>Dataset</h3>

                  <span>
                    {analysis.rows} rows
                  </span>
                </div>
              </div>

              <DataTable data={dataset.data} />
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
        <span>{label}</span>

        <strong>{value}</strong>
      </div>
    </div>
  );
}

export default App;