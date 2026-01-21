# Student Utility Hub

A modern React application for university students featuring a Timetable Extractor and GPA Calculator.

## Features

- **Timetable Extractor**: Upload your department's Excel timetable and filter by Department, Semester, and Section to find your classes.
- **GPA Calculator**: Calculate your Semester GPA and CGPA with an easy-to-use interface.

## Tech Stack

- React (Vite)
- Tailwind CSS
- xlsx (SheetJS) for Excel processing
- Lucide React for icons

## How to Run Locally

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Start the Development Server**:
    ```bash
    npm run dev
    ```

3.  **Open in Browser**:
    Navigate to `http://localhost:5173` (or the URL shown in the terminal).

## Usage

1.  **Timetable**: Go to the Timetable page, upload your Excel file (`.xlsx` or `.xls`), and enter your details (e.g., BSCS, 5, C) to filter the schedule.
2.  **GPA**: Go to the GPA page, add your subjects, credits, and grades to see your GPA. Toggle "Calculate CGPA" to include previous semester results.
