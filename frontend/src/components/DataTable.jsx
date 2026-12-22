function DataTable({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="empty-table">
        No data available.
      </div>
    );
  }

  const columns = Object.keys(data[0]);

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data.map((row, rowIndex) => (
            <tr key={rowIndex}>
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
                      value
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;