import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

function ReportGenerator({ entries, projects }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedProject, setSelectedProject] = useState('all');

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const setToday = () => {
    const today = getTodayDate();
    setStartDate(today);
    setEndDate(today);
  };

  const setThisWeek = () => {
    const today = new Date();
    const firstDay = new Date(today.setDate(today.getDate() - today.getDay()));
    const lastDay = new Date(today.setDate(today.getDate() - today.getDay() + 6));

    setStartDate(firstDay.toISOString().split('T')[0]);
    setEndDate(lastDay.toISOString().split('T')[0]);
  };

  const setThisMonth = () => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    setStartDate(firstDay.toISOString().split('T')[0]);
    setEndDate(lastDay.toISOString().split('T')[0]);
  };

  const filterEntries = () => {
    return entries.filter(entry => {
      const entryDate = new Date(entry.startTime || entry.endTime);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate + 'T23:59:59') : null;

      const dateMatch = (!start || entryDate >= start) && (!end || entryDate <= end);
      const projectMatch = selectedProject === 'all' || entry.project === selectedProject;

      return dateMatch && projectMatch;
    });
  };

  const generatePDF = () => {
    const filteredEntries = filterEntries();

    if (filteredEntries.length === 0) {
      alert('No entries found for the selected criteria');
      return;
    }

    const doc = new jsPDF();

    // Header
    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    doc.text('Time Tracking Report', 14, 20);

    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.text('Two Five One', 14, 28);

    // Report Info
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    const dateRange = `${startDate || 'All'} to ${endDate || 'All'}`;
    const projectFilter = selectedProject === 'all' ? 'All Projects' : selectedProject;

    doc.text(`Resource: Samuel Villegas`, 14, 38);
    doc.text(`Period: ${dateRange}`, 14, 44);
    doc.text(`Project: ${projectFilter}`, 14, 50);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 56);

    // Summary Section
    const projectSummary = {};
    let totalMinutes = 0;

    filteredEntries.forEach(entry => {
      const duration = parseInt(entry.duration) || 0;
      totalMinutes += duration;

      if (!projectSummary[entry.project]) {
        projectSummary[entry.project] = 0;
      }
      projectSummary[entry.project] += duration;
    });

    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Summary', 14, 68);

    // Summary Table
    const summaryData = Object.entries(projectSummary).map(([project, minutes]) => [
      project,
      `${Math.floor(minutes / 60)}h ${minutes % 60}m`,
      `${(minutes / 60).toFixed(2)}h`
    ]);

    summaryData.push([
      'TOTAL',
      `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`,
      `${(totalMinutes / 60).toFixed(2)}h`
    ]);

    autoTable(doc, {
      startY: 73,
      head: [['Project', 'Duration', 'Hours']],
      body: summaryData,
      theme: 'striped',
      headStyles: { fillColor: [51, 51, 51] },
      footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' },
      foot: [[
        'TOTAL',
        `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`,
        `${(totalMinutes / 60).toFixed(2)}h`
      ]],
      columnStyles: {
        0: { cellWidth: 60 },
        1: { cellWidth: 50, halign: 'right' },
        2: { cellWidth: 50, halign: 'right' }
      }
    });

    // Detailed Entries Section
    const finalY = doc.lastAutoTable.finalY || 100;

    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Detailed Entries', 14, finalY + 15);

    // Sort entries by date
    const sortedEntries = [...filteredEntries].sort((a, b) => {
      const dateA = new Date(a.startTime || a.endTime);
      const dateB = new Date(b.startTime || b.endTime);
      return dateB - dateA;
    });

    // Detailed Table
    const detailedData = sortedEntries.map(entry => {
      const date = new Date(entry.startTime || entry.endTime);
      const duration = parseInt(entry.duration) || 0;

      return [
        date.toLocaleDateString(),
        entry.project,
        entry.description || 'No description',
        entry.categories || '-',
        `${Math.floor(duration / 60)}h ${duration % 60}m`
      ];
    });

    autoTable(doc, {
      startY: finalY + 20,
      head: [['Date', 'Project', 'Description', 'Categories', 'Duration']],
      body: detailedData,
      theme: 'striped',
      headStyles: { fillColor: [51, 51, 51] },
      styles: { fontSize: 9 },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 35 },
        2: { cellWidth: 70 },
        3: { cellWidth: 30 },
        4: { cellWidth: 25, halign: 'right' }
      }
    });

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setFont(undefined, 'normal');
      doc.text(
        `Page ${i} of ${pageCount}`,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }

    // Save PDF
    const filename = `time-report-${startDate || 'all'}-to-${endDate || 'all'}.pdf`;
    doc.save(filename);
  };

  const filteredCount = filterEntries().length;

  return (
    <div className="report-generator">
      <h2>Generate Report</h2>

      <div className="report-filters">
        <div className="quick-dates">
          <button onClick={setToday} className="btn-quick-date">Today</button>
          <button onClick={setThisWeek} className="btn-quick-date">This Week</button>
          <button onClick={setThisMonth} className="btn-quick-date">This Month</button>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Project</label>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
          >
            <option value="all">All Projects</option>
            {projects.map(project => (
              <option key={project} value={project}>{project}</option>
            ))}
          </select>
        </div>

        <div className="report-info">
          <p>{filteredCount} entries match the selected criteria</p>
        </div>

        <button
          onClick={generatePDF}
          className="btn-primary btn-generate"
          disabled={filteredCount === 0}
        >
          Generate PDF Report
        </button>
      </div>
    </div>
  );
}

export default ReportGenerator;
