import React, { useState, useEffect } from 'react';

function ManualEntry({ projects, onSave, editingEntry, onCancel }) {
  const [project, setProject] = useState(projects[0]);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [duration, setDuration] = useState('');
  const [description, setDescription] = useState('');
  const [categories, setCategories] = useState('');

  useEffect(() => {
    if (editingEntry) {
      setProject(editingEntry.project);
      // Convert ISO string to local datetime-local format
      if (editingEntry.startTime) {
        const start = new Date(editingEntry.startTime);
        const localStart = new Date(start.getTime() - start.getTimezoneOffset() * 60000);
        setStartTime(localStart.toISOString().slice(0, 16));
      } else {
        setStartTime('');
      }

      if (editingEntry.endTime) {
        const end = new Date(editingEntry.endTime);
        const localEnd = new Date(end.getTime() - end.getTimezoneOffset() * 60000);
        setEndTime(localEnd.toISOString().slice(0, 16));
      } else {
        setEndTime('');
      }

      setDuration(editingEntry.duration || '');
      setDescription(editingEntry.description || '');
      setCategories(editingEntry.categories || '');
    }
  }, [editingEntry]);

  const calculateDuration = () => {
    if (startTime && endTime) {
      const start = new Date(startTime);
      const end = new Date(endTime);
      const diffMinutes = Math.round((end - start) / 60000);
      // Only set duration if positive
      if (diffMinutes > 0) {
        setDuration(diffMinutes);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const entry = {
      project,
      startTime: startTime ? new Date(startTime).toISOString() : '',
      endTime: endTime ? new Date(endTime).toISOString() : '',
      duration: parseInt(duration) || 0,
      description,
      categories,
    };

    if (editingEntry) {
      onSave(editingEntry.id, entry);
    } else {
      onSave(entry);
    }

    // Reset form
    setProject(projects[0]);
    setStartTime('');
    setEndTime('');
    setDuration('');
    setDescription('');
    setCategories('');
  };

  return (
    <div className="manual-entry">
      <h2>{editingEntry ? 'Edit Entry' : 'Manual Entry'}</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Project *</label>
          <select value={project} onChange={(e) => setProject(e.target.value)} required>
            {projects.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Start Time</label>
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              onBlur={calculateDuration}
            />
          </div>

          <div className="form-group">
            <label>End Time</label>
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              onBlur={calculateDuration}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Duration (minutes) *</label>
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            required
            min="1"
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="3"
            placeholder="What did you work on?"
          />
        </div>

        <div className="form-group">
          <label>Categories</label>
          <input
            type="text"
            value={categories}
            onChange={(e) => setCategories(e.target.value)}
            placeholder="e.g., Development, Design, Meeting"
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            {editingEntry ? 'Update Entry' : 'Add Entry'}
          </button>
          {editingEntry && (
            <button type="button" onClick={onCancel} className="btn-secondary">
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default ManualEntry;
