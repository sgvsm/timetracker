import React from 'react';

function Summary({ entries }) {
  const calculateTotals = () => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
    weekStart.setHours(0, 0, 0, 0);

    let totalToday = 0;
    let totalWeek = 0;
    const projectTotals = {};

    entries.forEach(entry => {
      const duration = parseInt(entry.duration) || 0;
      const entryDate = new Date(entry.startTime || entry.endTime);

      // Today's total
      if (entryDate >= todayStart) {
        totalToday += duration;
      }

      // This week's total
      if (entryDate >= weekStart) {
        totalWeek += duration;
      }

      // Project totals
      if (!projectTotals[entry.project]) {
        projectTotals[entry.project] = 0;
      }
      projectTotals[entry.project] += duration;
    });

    return { totalToday, totalWeek, projectTotals };
  };

  const formatHours = (minutes) => {
    const hours = (minutes / 60).toFixed(1);
    return `${hours}h`;
  };

  const { totalToday, totalWeek, projectTotals } = calculateTotals();

  return (
    <div className="summary">
      <h2>Summary</h2>

      <div className="summary-grid">
        <div className="summary-card">
          <h3>Today</h3>
          <p className="summary-value">{formatHours(totalToday)}</p>
        </div>

        <div className="summary-card">
          <h3>This Week</h3>
          <p className="summary-value">{formatHours(totalWeek)}</p>
        </div>

        <div className="summary-card projects-summary">
          <h3>By Project</h3>
          {Object.keys(projectTotals).length > 0 ? (
            <div className="project-totals">
              {Object.entries(projectTotals).map(([project, minutes]) => (
                <div key={project} className="project-total">
                  <span className="project-name">{project}</span>
                  <span className="project-hours">{formatHours(minutes)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty">No data yet</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Summary;
