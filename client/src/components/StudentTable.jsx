import React from 'react';

const StudentTable = ({ 
  students, 
  onView,
  onEdit, 
  onDelete, 
  searchQuery, 
  setSearchQuery, 
  sortKey, 
  setSortKey 
}) => {

  // Filter students based on search
  const filteredStudents = students.filter(student => {
    const term = searchQuery.toLowerCase();
    return (
      student.name?.toLowerCase().includes(term) ||
      student.studentId?.toLowerCase().includes(term) ||
      student.email?.toLowerCase().includes(term) ||
      student.age?.toString().includes(term)
    );
  });

  // Sort students
  const sortedStudents = [...filteredStudents].sort((a, b) => {
    if (sortKey === 'name') {
      return a.name.localeCompare(b.name);
    } else if (sortKey === 'studentId') {
      return a.studentId.localeCompare(b.studentId, undefined, { numeric: true });
    } else if (sortKey === 'age') {
      return a.age - b.age;
    } else if (sortKey === 'age-desc') {
      return b.age - a.age;
    } else {
      // Default: Recently added first
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      
      {/* Search & Sort Panel */}
      <div className="search-container">
        <div className="search-input-wrapper">
          <i className="fa-solid fa-magnifying-glass search-field-icon"></i>
          <input
            type="text"
            className="search-input-field"
            placeholder="Search by name, student ID, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="sort-box-light">
          <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>Sort:</label>
          <select 
            className="sort-select-light" 
            value={sortKey} 
            onChange={(e) => setSortKey(e.target.value)}
          >
            <option value="default">Recently Added</option>
            <option value="studentId">Student ID</option>
            <option value="name">Name (A-Z)</option>
            <option value="age">Age (Youngest)</option>
            <option value="age-desc">Age (Oldest)</option>
          </select>
        </div>
      </div>

      {/* Table Card */}
      <div className="student-table-card">
        <div className="table-responsive">
          {sortedStudents.length === 0 ? (
            <div className="empty-table-state">
              <i className="fa-regular fa-folder-open" style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'block' }}></i>
              <span>No student records found. {searchQuery ? 'Try adjusting your search query.' : ''}</span>
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ width: '15%' }}>Student ID</th>
                  <th style={{ width: '30%' }}>Name</th>
                  <th style={{ width: '15%' }}>Age</th>
                  <th style={{ width: '25%' }}>Email</th>
                  <th style={{ width: '15%', textAlign: 'left' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedStudents.map((student) => {
                  const studentIdKey = student._id || student.id;
                  return (
                    <tr key={studentIdKey}>
                      {/* Student ID */}
                      <td style={{ fontWeight: '600', color: '#495057' }}>
                        {student.studentId}
                      </td>

                      {/* Name */}
                      <td style={{ fontWeight: '500' }}>
                        {student.name}
                      </td>

                      {/* Age */}
                      <td>
                        {student.age}
                      </td>

                      {/* Email */}
                      <td>
                        {student.email}
                      </td>

                      {/* Actions: View, Edit, Delete */}
                      <td>
                        <div className="actions-group">
                          <button 
                            className="btn-action-outline" 
                            onClick={() => onView(student)}
                          >
                            View
                          </button>
                          <button 
                            className="btn-action-outline" 
                            onClick={() => onEdit(student)}
                          >
                            Edit
                          </button>
                          <button 
                            className="btn-action-outline" 
                            style={{ color: 'var(--danger-color)' }}
                            onClick={() => onDelete(studentIdKey)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentTable;
