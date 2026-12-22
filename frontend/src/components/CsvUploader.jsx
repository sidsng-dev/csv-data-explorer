
import { useRef, useState } from "react";
import {
  Upload,
  FileSpreadsheet,
  X,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";
import { uploadCsv } from "../services/api";

function CsvUploader({ onUploadSuccess }) {
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectFile = (selectedFile) => {
    setError("");

    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      setFile(null);
      setError("Please select a valid CSV file.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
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

      const response = await uploadCsv(file);

      if (!response.success) {
        throw new Error(
          response.message || "CSV upload failed."
        );
      }

      onUploadSuccess(response);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Something went wrong while uploading."
      );
    } finally {
      setLoading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="uploader-container">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        aria-label="Choose a CSV file"
        hidden
        onChange={(event) => {
          selectFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      <div
        className={`upload-dropzone ${
          dragging ? "dragging" : ""
        }`}
        onClick={(event) => {
          if (!event.target.closest("button")) {
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          selectFile(event.dataTransfer.files?.[0]);
        }}
      >
        <div className="upload-icon">
          <Upload size={30} />
        </div>

        <h3>Drop your CSV file here</h3>

        <p>or choose a file from your computer</p>

        <button
          type="button"
          className="browse-button"
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
        >
          Browse CSV Files
        </button>

        <span className="upload-format">
          CSV files only <span aria-hidden="true">·</span> Up to 10 MB
        </span>
      </div>

      {file && (
        <div className="selected-file">
          <div className="file-details">
            <FileSpreadsheet size={25} />

            <div>
              <strong>{file.name}</strong>
              <span>
                {(file.size / 1024).toFixed(1)} KB
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={removeFile}
            disabled={loading}
            aria-label="Remove selected file"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {error && (
        <div className="upload-error" role="alert">
          {error}
        </div>
      )}

      {file && (
        <button
          type="button"
          className="upload-submit-button"
          onClick={handleUpload}
          disabled={loading}
        >
          {loading ? (
            <>
              <LoaderCircle size={18} className="spin" />
              Analyzing CSV...
            </>
          ) : (
            <>
              <CheckCircle2 size={18} />
              Upload and Analyze
            </>
          )}
        </button>
      )}
    </div>
  );
}

export default CsvUploader;
