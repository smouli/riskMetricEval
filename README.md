# Due Diligence Risk Scoring Platform

AI-powered document analysis with industry-specific risk assessment.

## Features

- 📊 Industry-specific risk parameter configuration
- 📄 Document upload and analysis (PDF, TXT, CSV supported)
- 🔍 Text extraction and metric parsing from documents
- 🎯 Weighted risk scoring system with threshold matching
- 📈 Detailed risk analysis results
- 🛠️ Technology stack documentation

## Document Analysis

The platform analyzes uploaded documents to extract relevant metrics and calculate risk scores:

### Supported File Types
- **PDF files** - Full text extraction using PDF.js
- **Text files** (.txt, .csv) - Direct text reading
- **Word/Excel files** - Basic support (full parsing requires additional libraries)

### Analysis Process
1. **Document Ingestion**: Extracts text content from uploaded documents
2. **Entity Recognition**: Identifies key metrics, percentages, currency values, ratios, dates, and compliance indicators
3. **Threshold Matching**: Compares extracted values against defined risk thresholds
4. **Weighted Scoring**: Calculates scores based on category weights
5. **Results Display**: Shows overall risk score and detailed breakdown by category/subcategory

### Metric Extraction
The system automatically searches for:
- Percentages (e.g., "95%", "40-60%")
- Currency values (e.g., "$10M", "$5K")
- Ratios (e.g., "2.5:1", "1.0-2.0")
- Time periods (e.g., "45 days", "3 years")
- Counts (e.g., "5 incidents", "2 violations")
- Status indicators (e.g., "compliant", "certified", "expired")

## Quick Start

### Option 1: Using Node.js (Recommended)

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open your browser and navigate to:
```
http://localhost:3000
```

### Option 2: Using Python (Simple HTTP Server)

1. Navigate to the project directory:
```bash
cd /Users/sanatmouli/Projects/riskMetricEval
```

2. Start a simple HTTP server:
```bash
# Python 3
python3 -m http.server 8000

# Or Python 2
python -m SimpleHTTPServer 8000
```

3. Open your browser and navigate to:
```
http://localhost:8000
```

### Option 3: Open Directly in Browser

Simply open `index.html` in your web browser. Note that some features may be limited when opening directly (file:// protocol).

## Project Structure

```
riskMetricEval/
├── index.html          # Main HTML file
├── styles.css          # Stylesheet
├── app.js              # JavaScript application logic
├── server.js           # Express server (optional)
├── package.json        # Node.js dependencies
└── README.md           # This file
```

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Express.js (for local server)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

