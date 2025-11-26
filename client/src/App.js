import React, { useState, useEffect } from 'react';
import './App.css';
import TimeTracker from './components/TimeTracker';
import ManualEntry from './components/ManualEntry';
import EntriesList from './components/EntriesList';
import Summary from './components/Summary';
import ReportGenerator from './components/ReportGenerator';

const PROJECTS = ['Health AI', 'IQ Branding'];

function App() {
  const [entries, setEntries] = useState([]);
  const [editingEntry, setEditingEntry] = useState(null);
  const [view, setView] = useState('tracker'); // 'tracker', 'manual', or 'reports'

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      const response = await fetch('/api/entries');
      const data = await response.json();
      setEntries(data);
    } catch (error) {
      console.error('Error fetching entries:', error);
    }
  };

  const addEntry = async (entry) => {
    try {
      const response = await fetch('/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });
      const newEntry = await response.json();
      setEntries([...entries, newEntry]);
    } catch (error) {
      console.error('Error adding entry:', error);
    }
  };

  const updateEntry = async (id, updatedData) => {
    try {
      const response = await fetch(`/api/entries/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      const updated = await response.json();
      setEntries(entries.map(e => e.id === id ? updated : e));
      setEditingEntry(null);
    } catch (error) {
      console.error('Error updating entry:', error);
    }
  };

  const deleteEntry = async (id) => {
    if (!window.confirm('Are you sure you want to delete this entry?')) return;

    try {
      await fetch(`/api/entries/${id}`, { method: 'DELETE' });
      setEntries(entries.filter(e => e.id !== id));
    } catch (error) {
      console.error('Error deleting entry:', error);
    }
  };

  return (
    <div className="App">
      <header className="header">
        <h1>Time Tracker</h1>
        <div className="view-toggle">
          <button
            className={view === 'tracker' ? 'active' : ''}
            onClick={() => setView('tracker')}
          >
            Live Tracker
          </button>
          <button
            className={view === 'manual' ? 'active' : ''}
            onClick={() => setView('manual')}
          >
            Manual Entry
          </button>
          <button
            className={view === 'reports' ? 'active' : ''}
            onClick={() => setView('reports')}
          >
            Reports
          </button>
        </div>
      </header>

      <div className="container">
        {view === 'reports' ? (
          <ReportGenerator entries={entries} projects={PROJECTS} />
        ) : (
          <>
            <div className="tracker-section">
              {view === 'tracker' ? (
                <TimeTracker projects={PROJECTS} onSave={addEntry} />
              ) : (
                <ManualEntry
                  projects={PROJECTS}
                  onSave={editingEntry ? updateEntry : addEntry}
                  editingEntry={editingEntry}
                  onCancel={() => setEditingEntry(null)}
                />
              )}
            </div>

            <Summary entries={entries} />

            <EntriesList
              entries={entries}
              onEdit={(entry) => {
                setEditingEntry(entry);
                setView('manual');
              }}
              onDelete={deleteEntry}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default App;
