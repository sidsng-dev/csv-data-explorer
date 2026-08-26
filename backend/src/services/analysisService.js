const isNumeric = (value) => {
  if (value === null || value === undefined || value === "") {
    return false;
  }

  return !isNaN(Number(value));
};

const detectColumnType = (values) => {
  const nonEmptyValues = values.filter(
    (value) => value !== null && value !== undefined && value !== ""
  );

  if (nonEmptyValues.length === 0) {
    return "empty";
  }

  const numericValues = nonEmptyValues.filter(isNumeric);

  const numericRatio =
    numericValues.length / nonEmptyValues.length;

  // If at least 70% of non-empty values are numeric,
  // treat the column as numeric.
  if (numericRatio >= 0.7) {
    return "number";
  }

  return "string";
};

const calculateNumericStats = (values) => {
  const numbers = values
    .filter(isNumeric)
    .map(Number);

  if (numbers.length === 0) {
    return null;
  }

  const sum = numbers.reduce(
    (total, value) => total + value,
    0
  );

  return {
    min: Math.min(...numbers),
    max: Math.max(...numbers),
    sum,
    average: Number(
      (sum / numbers.length).toFixed(2)
    ),
  };
};

const calculateCategoricalStats = (values) => {
  const frequency = {};

  values.forEach((value) => {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return;
    }

    const normalizedValue = String(value);

    frequency[normalizedValue] =
      (frequency[normalizedValue] || 0) + 1;
  });

  const uniqueValues = Object.keys(frequency);

  return {
    uniqueCount: uniqueValues.length,
    frequency,
  };
};

const analyzeDataset = (records) => {
  if (!records || records.length === 0) {
    return {
      rows: 0,
      columns: 0,
      duplicateRows: 0,
      uniqueRows: 0,
      columnDetails: [],
    };
  }

  const columnNames = Object.keys(records[0]);

  // Detect duplicate rows
  const rowKeys = records.map((row) =>
    JSON.stringify(row)
  );

  const uniqueRowKeys = new Set(rowKeys);

  const duplicateRows =
    records.length - uniqueRowKeys.size;

  const columnDetails = columnNames.map((column) => {
    const values = records.map((row) => row[column]);

    const type = detectColumnType(values);

    // Missing values
    const missingValues = values.filter(
      (value) =>
        value === null ||
        value === undefined ||
        value === ""
    ).length;

    // Invalid values
    const invalidValues =
      type === "number"
        ? values.filter(
            (value) =>
              value !== null &&
              value !== undefined &&
              value !== "" &&
              !isNumeric(value)
          ).length
        : 0;

    const columnInfo = {
      name: column,
      type,
      missingValues,
      invalidValues,
    };

    // Numeric column analysis
    if (type === "number") {
      columnInfo.statistics =
        calculateNumericStats(values);
    }

    // Categorical column analysis
    if (type === "string") {
      columnInfo.categoricalStatistics =
        calculateCategoricalStats(values);
    }

    return columnInfo;
  });

  return {
    rows: records.length,
    columns: columnNames.length,
    duplicateRows,
    uniqueRows: uniqueRowKeys.size,
    columnDetails,
  };
};

module.exports = {
  analyzeDataset,
};