const { parse } = require("csv-parse/sync");

const parseCsv = (buffer) => {
  const csvData = buffer.toString("utf-8").trim();

  if (!csvData) {
    throw new Error("CSV file is empty");
  }

  const records = parse(csvData, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
  });

  if (records.length === 0) {
    throw new Error("CSV file contains no data rows");
  }

  return records;
};

module.exports = {
  parseCsv,
};