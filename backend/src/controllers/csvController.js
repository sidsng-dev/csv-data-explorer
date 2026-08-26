const { parseCsv } = require("../services/csvService");
const { analyzeDataset } = require("../services/analysisService");

const uploadCsv = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No CSV file uploaded",
      });
    }

    const records = parseCsv(req.file.buffer);

    const analysis = analyzeDataset(records);

    res.json({
      success: true,
      filename: req.file.originalname,
      analysis,
      data: records,
    });
  } catch (error) {
    console.error(error);

    res.status(400).json({
      success: false,
      message: error.message || "Failed to process CSV file",
    });
  }
};

module.exports = {
  uploadCsv,
};