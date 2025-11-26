const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

const CSV_PATH = path.join(__dirname, '../data/entries.csv');

// Ensure data directory exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// CSV Headers
const headers = [
  { id: 'id', title: 'ID' },
  { id: 'project', title: 'Project' },
  { id: 'startTime', title: 'Start Time' },
  { id: 'endTime', title: 'End Time' },
  { id: 'duration', title: 'Duration' },
  { id: 'description', title: 'Description' },
  { id: 'categories', title: 'Categories' },
];

// Read all entries from CSV
const readEntries = () => {
  return new Promise((resolve, reject) => {
    const entries = [];

    // If file doesn't exist, return empty array
    if (!fs.existsSync(CSV_PATH)) {
      resolve([]);
      return;
    }

    // Check if file is empty or too small (just headers or nothing)
    const stats = fs.statSync(CSV_PATH);
    if (stats.size === 0) {
      resolve([]);
      return;
    }

    fs.createReadStream(CSV_PATH)
      .pipe(csv())
      .on('data', (data) => {
        // Only add entries that have an ID (valid entries)
        if (data.ID || data.id) {
          // Normalize the ID field (csv-parser uses header titles, not ids)
          entries.push({
            id: data.ID || data.id,
            project: data.Project || data.project || '',
            startTime: data['Start Time'] || data.startTime || '',
            endTime: data['End Time'] || data.endTime || '',
            duration: data.Duration || data.duration || '',
            description: data.Description || data.description || '',
            categories: data.Categories || data.categories || '',
          });
        }
      })
      .on('end', () => resolve(entries))
      .on('error', (err) => {
        console.error('Error reading CSV:', err);
        resolve([]); // Return empty array on error instead of rejecting
      });
  });
};

// Write all entries to CSV
const writeEntries = async (entries) => {
  const csvWriter = createCsvWriter({
    path: CSV_PATH,
    header: headers,
  });

  await csvWriter.writeRecords(entries);
};

// Add new entry
const addEntry = async (entry) => {
  const entries = await readEntries();
  const newEntry = {
    id: Date.now().toString(),
    ...entry,
  };
  entries.push(newEntry);
  await writeEntries(entries);
  return newEntry;
};

// Update entry
const updateEntry = async (id, updatedData) => {
  const entries = await readEntries();
  const index = entries.findIndex(e => e.id === id);

  if (index === -1) {
    throw new Error('Entry not found');
  }

  entries[index] = { ...entries[index], ...updatedData, id };
  await writeEntries(entries);
  return entries[index];
};

// Delete entry
const deleteEntry = async (id) => {
  const entries = await readEntries();
  const filteredEntries = entries.filter(e => e.id !== id);

  if (entries.length === filteredEntries.length) {
    throw new Error('Entry not found');
  }

  await writeEntries(filteredEntries);
  return { success: true };
};

module.exports = {
  readEntries,
  addEntry,
  updateEntry,
  deleteEntry,
};
