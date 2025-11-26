import React from 'react';

function EntriesList({ entries, onEdit, onDelete }) {
  const sortedEntries = [...entries].sort((a, b) => {
    const dateA = new Date(a.startTime || a.endTime);
    const dateB = new Date(b.startTime || b.endTime);
    return dateB - dateA; // Most recent first
  });

  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  return (
    <div className="entries-list">
      <h2>Time Entries</h2>

      {sortedEntries.length === 0 ? (
        <p className="empty-state">No entries yet. Start tracking time!</p>
      ) : (
        <div className="entries-table">
          {sortedEntries.map(entry => (
            <div key={entry.id} className="entry-card">
              <div className="entry-header">
                <span className="project-badge">{entry.project}</span>
                <span className="duration">{formatDuration(parseInt(entry.duration))}</span>
              </div>

              <div className="entry-body">
                <p className="description">{entry.description || 'No description'}</p>
                {entry.categories && (
                  <p className="categories">
                    <span className="label">Categories:</span> {entry.categories}
                  </p>
                )}
                <div className="entry-times">
                  <span>{formatDateTime(entry.startTime)}</span>
                  <span className="arrow">→</span>
                  <span>{formatDateTime(entry.endTime)}</span>
                </div>
              </div>

              <div className="entry-actions">
                <button onClick={() => onEdit(entry)} className="btn-edit">
                  Edit
                </button>
                <button onClick={() => onDelete(entry.id)} className="btn-delete">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EntriesList;
