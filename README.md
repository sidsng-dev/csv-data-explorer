# CSV Data Explorer

A full-stack web application that allows users to upload, explore, analyze, filter, visualize, and export CSV datasets through an interactive dashboard.

CSV Data Explorer simplifies working with structured data by providing statistical summaries, data-quality analysis, interactive charts, advanced filtering, and flexible CSV exports.

## Features

### 1. CSV Upload
- Upload CSV files through a file browser.
- Drag-and-drop file support.
- CSV file validation.
- Maximum file size: 10 MB.
- Parse and process uploaded CSV data.

### 2. Data Analysis
- Total number of rows and columns.
- Duplicate row detection.
- Missing value detection.
- Invalid value detection.
- Unique row calculation.
- Automatic column type detection.
- Numeric column statistics:
  - Minimum
  - Maximum
  - Sum
  - Average

### 3. Interactive Data Table
- Display uploaded CSV records in a structured table.
- Search across all columns.
- Sort columns in ascending and descending order.
- Pagination.
- Select page size (10, 25, or 50 rows).
- Handle empty values.

### 4. Advanced Filtering
- Filter data using individual columns.
- Case-insensitive text filtering.
- Numeric filtering with:
  - Greater than (`>`)
  - Less than (`<`)
  - Equals (`=`)
- Apply multiple filters simultaneously.
- Remove individual filters.
- Clear all active filters.
- Combine filters with global search.

### 5. Data Visualization
Interactive charts to understand dataset patterns:
- Bar charts
- Pie charts
- Line charts

Numeric column detection uses a 70% threshold for identifying numeric data.

### 6. CSV Export
Export data in three different ways:
- **Filtered Results:** Download records matching active filters.
- **Complete Dataset:** Download the original uploaded dataset.
- **Current Page:** Download only the records visible on the current table page.

CSV exports preserve column headers, correctly escape commas and double quotes, and retain empty cells as empty CSV values.

## Tech Stack

### Frontend
- React.js
- JavaScript
- CSS
- Recharts (data visualization)

### Backend
- Node.js
- Express.js
- Multer (file uploads)
- csv-parse (CSV parsing)
- CORS
- dotenv

## Project Structure

```text
CSV-Data-Explorer/
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── csvController.js
│   │   ├── routes/
│   │   │   └── csvRoutes.js
│   │   └── services/
│   │       ├── csvService.js
│   │       └── analysisService.js
│   │
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CsvUploader.jsx
│   │   │   └── DataTable.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   │
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd CSV-Data-Explorer
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5001
```

Start the backend development server:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5001
```

### 3. Set Up the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your terminal.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend server status |
| POST | `/api/csv/upload` | Upload and analyze a CSV file |

### Upload API Example

**Request:**

```bash
curl -X POST http://localhost:5001/api/csv/upload \
  -F "file=@test.csv"
```

The upload endpoint processes the CSV file and returns the parsed data along with its analysis.

## Application Workflow

1. Upload a CSV file.
2. Validate and parse the uploaded file.
3. Analyze the dataset.
4. Display dataset statistics and column information.
5. Explore records using the interactive table.
6. Apply search, sorting, and advanced filters.
7. Visualize data through interactive charts.
8. Export filtered, original, or paginated data.

## Validation and Testing

The implemented features have been browser-tested, including:

- CSV uploading and parsing.
- Text and numeric filtering.
- Multiple simultaneous filter conditions.
- Global search combined with filters.
- Sorting and pagination.
- Bar, pie, and line chart rendering.
- Filtered, complete, and current-page CSV exports.
- CSV escaping for commas and double quotes.
- Empty CSV cell handling.

The following project checks have passed:

```bash
npm run build
npm run lint
git diff --check
```

## Future Enhancements

Planned improvements include:

- Data quality scoring.
- Automatic data insights.
- Outlier detection.
- Correlation analysis.
- Data cleaning and transformation.
- Additional chart types.
- PDF analysis reports.
- AI-powered data analyst.
- Excel file support.
- Multiple dataset comparison.
- Deployment and production enhancements.

## Learning Outcomes

This project demonstrates practical experience with:

- Full-stack application development.
- REST API development using Express.js.
- File uploads and CSV processing.
- Data analysis and statistical calculations.
- Dynamic React components and state management.
- Interactive tables and data visualization.
- Frontend and backend integration.
- Data export and CSV formatting.

