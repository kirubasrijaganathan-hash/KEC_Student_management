import React from 'react';

const StatsDashboard = ({ students, dbStatus }) => {
  const totalStudents = students.length;
  
  const avgAge = totalStudents > 0 
    ? Math.round(students.reduce((sum, s) => sum + Number(s.age || 0), 0) / totalStudents) 
    : 0;

  const dbName = dbStatus?.database || 'Connecting...';
  const isOnline = dbStatus?.status === 'online';

  return (
    <div className="dashboard-stats-grid">
      {/* Total Students */}
      <div className="stat-item-card">
        <div>
          <div className="stat-item-label">Total Students</div>
          <div className="stat-item-value">{totalStudents}</div>
        </div>
        <div className="stat-item-icon">
          <i className="fa-solid fa-graduation-cap"></i>
        </div>
      </div>

      {/* Average Age */}
      <div className="stat-item-card">
        <div>
          <div className="stat-item-label">Average Age</div>
          <div className="stat-item-value">{avgAge} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>yrs</span></div>
        </div>
        <div className="stat-item-icon">
          <i className="fa-solid fa-calculator"></i>
        </div>
      </div>

      {/* Database Status */}
      <div className="stat-item-card db-status">
        <div>
          <div className="stat-item-label">Database Connected</div>
          <div className="stat-item-value" style={{ fontSize: '1.25rem', marginTop: '0.25rem' }}>
            <span className="stat-indicator">
              <span className={`stat-dot-light ${isOnline ? 'online' : 'offline'}`}></span>
              {dbName}
            </span>
          </div>
        </div>
        <div className="stat-item-icon">
          <i className="fa-solid fa-database"></i>
        </div>
      </div>
    </div>
  );
};

export default StatsDashboard;
