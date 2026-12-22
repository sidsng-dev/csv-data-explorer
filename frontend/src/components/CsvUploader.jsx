import { useState } from "react";
import { Upload, FileText, X } from "lucide-react";
import { uploadCsv } from "../services/api";

function CsvUploader({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    setError("");

    if (!selectedFile) {
      return;
    }

    // Check file type
    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      setFile(null);
      setError("Please select a CSV file.");
      return;
    }

    // Check file size - 10 MB
    const maxSize = 10 * 1024 * 1024;

    if (selectedFile.size > maxSize) {
      setFile(null);
      setError("File size must be less than 10 MB.");
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a CSV file first.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await uploadCsv(file);

      if (!result.success) {
        throw new Error(
          result.message || "Upload failed."
        );
      }

      onUploadSuccess(result);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Failed to upload CSV file."
      );
    } finally {
      setLoading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setError("");
  };

  return (
    <div className="csv-uploader">
      {!file ? (
        <label className="upload-dropzone">
          <Upload size={28} />

          <span className="upload-title">
            Choose a CSV file
          </span>

          <span className="upload-subtitle">
            Click to browse your files
          </span>

          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            hidden
          />
        </label>
      ) : (
        <div className="selected-file">
          <div className="file-info">
            <div className="file-icon">
              <FileText size={22} />
            </div>

            <div>
              <strong>{file.name}</strong>

              <span>
                {(file.size / 1024).toFixed(1)} KB
              </span>
            </div>
          </div>

          <button
            type="button"
            className="remove-file"
            onClick={removeFile}
            disabled={loading}
            aria-label="Remove selected file"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {error && (
        <p className="upload-error">
          {error}
        </p>
      )}

      {file && (
        <button
          type="button"
          className="upload-button"
          onClick={handleUpload}
          disabled={loading}
        >
          {loading ? "Analyzing CSV..." : "Upload & Analyze"}
        </button>
      )}
    </div>
  );
}

export default CsvUploader;