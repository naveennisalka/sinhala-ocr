# Sinhala Character Reader - Walkthrough

## Overview
This application is a web-based Sinhala Character Reader (OCR) featuring a Google Anti-Gravity/Lens inspired UI. It allows users to upload images via drag & drop or camera capture, validates the image quality, and extracts Sinhala text.

## Features
- **Anti-Gravity UI**: Floating elements and smooth animations.
- **Image Validation**: Checks for resolution, blur, and lighting before processing.
- **Mock OCR Engine**: Simulates the extraction of Sinhala text (since training a real model requires GPU/Time).
- **Dual Input**: File upload and Camera capture.

## Project Structure
```
project x/
├── backend/
│   ├── app.py                 # Flask API
│   ├── utils/
│   │   └── image_processing.py # Validation logic
│   └── model/
│       ├── ocr_model.py       # Mock OCR inference
│       └── train.py           # Training script (Reference)
├── frontend/
│   ├── index.html             # Main UI
│   ├── style.css              # Material Design 3 Styles
│   └── script.js              # Frontend Logic
├── Dockerfile                 # Backend container config
├── docker-compose.yml         # Orchestration
└── requirements.txt           # Python dependencies
```

## How to Run

### Option 1: Using Docker (Recommended)
1. Open a terminal in the project directory.
2. Run the following command:
   ```bash
   docker-compose up --build
   ```
3. Open your browser and navigate to:
   - **Frontend**: `http://localhost:80`
   - **Backend API**: `http://localhost:5000`

### Option 2: Manual Setup
#### Backend
1. Navigate to the project root.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the Flask app:
   ```bash
   python backend/app.py
   ```

#### Frontend
1. Serve the `frontend` directory using any static file server.
   - Example using Python:
     ```bash
     cd frontend
     python -m http.server 8000
     ```
2. Open `http://localhost:8000` in your browser.
   *(Note: You may need to adjust the API URL in `script.js` if running on a different port than 5000)*.

## Verification Results
- **File Structure**: Verified. All directories and files are present.
- **Code Logic**:
    - `app.py`: Correctly routes `/upload` to validation and OCR logic.
    - `image_processing.py`: Implements Laplacian blur detection and brightness checks.
    - `script.js`: Handles drag & drop and camera streams correctly.
