# Time Tracker App

A simple, minimalist time tracking application built with React and Node.js. Track your time across projects with live tracking or manual entry, and export data to CSV.

## Features

- **Live Time Tracking**: Start/stop timer with real-time display
- **Manual Entry**: Add time entries manually with custom start/end times
- **Edit & Delete**: Modify or remove existing entries
- **Project Selection**: Track time for "Health AI" and "IQ Branding" projects
- **Categories**: Tag entries with custom categories
- **Summary View**: See totals by day, week, and project
- **CSV Storage**: All data stored locally in CSV format

## Installation

1. Install root dependencies:
```bash
npm install
```

2. Install client dependencies:
```bash
cd client
npm install
cd ..
```

## Running the App

### Development Mode (Recommended for local use)

Run both server and client concurrently:

```bash
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- React frontend on http://localhost:3000

Open http://localhost:3000 in your browser.

### Production Mode

1. Build the React app:
```bash
npm run build
```

2. Start the server:
```bash
npm start
```

Open http://localhost:5000 in your browser.

## Project Structure

```
timetracker/
├── server/
│   ├── index.js           # Express server
│   ├── routes/
│   │   └── entries.js     # API routes
│   ├── utils/
│   │   └── csvHandler.js  # CSV operations
│   └── data/
│       └── entries.csv    # Time entries storage
├── client/
│   ├── src/
│   │   ├── App.js
│   │   └── components/
│   │       ├── TimeTracker.js
│   │       ├── ManualEntry.js
│   │       ├── EntriesList.js
│   │       └── Summary.js
│   └── package.json
└── package.json
```

## Usage

### Live Tracking

1. Select a project from the dropdown
2. Optionally add categories
3. Click "Start Tracking"
4. When done, click "Stop Tracking"
5. Enter a description of what you worked on

### Manual Entry

1. Switch to "Manual Entry" view
2. Fill in project, times, duration, description, and categories
3. Click "Add Entry"

### Editing Entries

1. Click "Edit" on any entry in the list
2. Modify the fields as needed
3. Click "Update Entry"

## Data Storage

All time entries are stored in `server/data/entries.csv` with the following fields:
- ID
- Project
- Start Time
- End Time
- Duration (minutes)
- Description
- Categories

## Tech Stack

- **Frontend**: React 18
- **Backend**: Node.js, Express
- **Storage**: CSV files
- **Styling**: Pure CSS (minimalist design)
