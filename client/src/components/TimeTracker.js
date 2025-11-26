import React, { useState, useEffect } from 'react';

function TimeTracker({ projects, onSave }) {
  const [isTracking, setIsTracking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [pausedTime, setPausedTime] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [selectedProject, setSelectedProject] = useState(projects[0]);
  const [description, setDescription] = useState('');
  const [categories, setCategories] = useState('');

  useEffect(() => {
    let interval;
    if (isTracking && !isPaused) {
      interval = setInterval(() => {
        setElapsedTime(pausedTime + (Date.now() - startTime));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTracking, isPaused, startTime, pausedTime]);

  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    setStartTime(Date.now());
    setIsTracking(true);
    setIsPaused(false);
    setPausedTime(0);
    setElapsedTime(0);
  };

  const handlePause = () => {
    setPausedTime(elapsedTime);
    setIsPaused(true);
  };

  const handleResume = () => {
    setStartTime(Date.now());
    setIsPaused(false);
  };

  const handleStop = () => {
    setIsTracking(false);
    setIsPaused(false);
    // Prompt for description
    const desc = window.prompt('What were you working on?');
    if (desc !== null) {
      const endTime = Date.now();
      // Use elapsedTime for accurate duration (accounts for pauses)
      const durationMinutes = Math.round(elapsedTime / 60000);

      onSave({
        project: selectedProject,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        duration: durationMinutes,
        description: desc || description,
        categories: categories,
      });

      // Reset
      setStartTime(null);
      setPausedTime(0);
      setElapsedTime(0);
      setDescription('');
      setCategories('');
    } else {
      // User cancelled, resume tracking
      setIsTracking(true);
    }
  };

  return (
    <div className="time-tracker">
      <h2>Live Time Tracker</h2>

      <div className="form-group">
        <label>Project</label>
        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          disabled={isTracking}
        >
          {projects.map(project => (
            <option key={project} value={project}>{project}</option>
          ))}
        </select>
      </div>

      {!isTracking && (
        <>
          <div className="form-group">
            <label>Categories (optional)</label>
            <input
              type="text"
              value={categories}
              onChange={(e) => setCategories(e.target.value)}
              placeholder="e.g., Development, Design, Meeting"
            />
          </div>
        </>
      )}

      <div className="timer-display">
        {formatTime(elapsedTime)}
        {isPaused && <span className="paused-indicator">PAUSED</span>}
      </div>

      <div className="tracker-buttons">
        {!isTracking ? (
          <button className="btn-start" onClick={handleStart}>
            Start Tracking
          </button>
        ) : (
          <>
            <button
              className={isPaused ? 'btn-resume' : 'btn-pause'}
              onClick={isPaused ? handleResume : handlePause}
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <button className="btn-stop" onClick={handleStop}>
              Stop
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default TimeTracker;
