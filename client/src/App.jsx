import React, { useState, useEffect } from 'react';
import StatsDashboard from './components/StatsDashboard';
import StudentTable from './components/StudentTable';
import StudentFormModal from './components/StudentFormModal';
import StudentDetailModal from './components/StudentDetailModal';
import { ToastContainer } from './components/Toast';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [students, setStudents] = useState([]);
  const [dbStatus, setDbStatus] = useState({ status: 'offline', database: 'Disconnected' });
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState('default');

  // Navigation State (Tab: 'dashboard' or 'students')
  const [activeTab, setActiveTab] = useState('students'); // Default to students page as in URL http://localhost:3000/students

  // Form Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  // Detail Modal states
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [viewingStudent, setViewingStudent] = useState(null);

  // Toast states
  const [toasts, setToasts] = useState([]);

  // Toast helper
  const addToast = (message, type = 'info') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch all students from backend
  const fetchStudents = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/students`);
      if (!response.ok) throw new Error('Failed to load students list.');
      const data = await response.json();
      setStudents(data);
    } catch (err) {
      console.error(err);
      addToast(err.message || 'Error connecting to API server', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch database status
  const fetchStatus = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/status`);
      if (response.ok) {
        const data = await response.json();
        setDbStatus(data);
      } else {
        setDbStatus({ status: 'offline', database: 'Disconnected' });
      }
    } catch (err) {
      setDbStatus({ status: 'offline', database: 'Disconnected' });
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchStatus();

    // Poll status check
    const statusInterval = setInterval(fetchStatus, 10000);
    return () => clearInterval(statusInterval);
  }, []);

  // Handle Form Submit (Add or Edit)
  const handleFormSubmit = async (formData) => {
    try {
      if (editingStudent) {
        // Edit Mode
        const idKey = editingStudent._id || editingStudent.id;
        const response = await fetch(`${API_BASE_URL}/students/${idKey}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || 'Failed to update student details.');
        }

        setStudents((prev) =>
          prev.map((s) => (s._id === idKey || s.id === idKey ? result : s))
        );
        addToast(`Successfully updated details for "${result.name}"`, 'success');
      } else {
        // Add Mode
        const response = await fetch(`${API_BASE_URL}/students`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || 'Failed to save student.');
        }

        setStudents((prev) => [result, ...prev]);
        addToast(`Successfully enrolled student "${result.name}" (ID: ${result.studentId})!`, 'success');
      }

      setIsFormModalOpen(false);
      setEditingStudent(null);
      fetchStatus();
    } catch (err) {
      addToast(err.value || err.message, 'error');
    }
  };

  // Handle Delete Student
  const handleDeleteStudent = async (idKey) => {
    if (!window.confirm('Are you sure you want to delete this student record?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/students/${idKey}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to delete student.');
      }

      setStudents((prev) => prev.filter((s) => s._id !== idKey && s.id !== idKey));
      addToast('Student record deleted successfully.', 'success');
      fetchStatus();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Handle View Details Modal
  const handleOpenViewModal = (student) => {
    setViewingStudent(student);
    setIsDetailModalOpen(true);
  };

  // Form modal triggers
  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (student) => {
    setEditingStudent(student);
    setIsFormModalOpen(true);
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      addToast('Logged out successfully (simulation).', 'info');
    }
  };

  return (
    <div>
      {/* Blue Navigation Navbar */}
      <nav className="navbar-custom">
        <div className="brand-section">
          <a href="#" className="brand-title" onClick={() => setActiveTab('students')}>
            Student Management
          </a>
          <div className="nav-links">
            <span
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </span>
            <span
              className={`nav-item ${activeTab === 'students' ? 'active' : ''}`}
              onClick={() => setActiveTab('students')}
            >
              Students
            </span>
          </div>
        </div>
        <div>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      {/* Main Page Content */}
      <div className="page-container">

        {/* Render Tab 1: Dashboard View */}
        {activeTab === 'dashboard' && (
          <div>
            <div className="page-header">
              <h1 className="page-title">Dashboard Overview</h1>
            </div>
            <StatsDashboard students={students} dbStatus={dbStatus} />
            <div className="student-table-card" style={{ padding: '2rem', textAlign: 'center', marginTop: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', color: '#333', marginBottom: '0.5rem' }}>Welcome to Student Management Portal</h2>
              <p style={{ color: 'var(--text-muted)' }}>Use the navigation bar above to view and manage student records.</p>
            </div>
          </div>
        )}

        {/* Render Tab 2: Students List View (Exactly matching screenshot) */}
        {activeTab === 'students' && (
          <div>
            <div className="page-header">
              <h1 className="page-title">Student List</h1>
              <button className="btn-blue" onClick={handleOpenAddModal}>
                Add Student
              </button>
            </div>

            {isLoading ? (
              <div style={{ padding: '4rem 0', textAlign: 'center' }}>
                <div className="spinner"></div>
                <p style={{ color: 'var(--text-muted)' }}>Loading student records...</p>
              </div>
            ) : (
              <StudentTable
                students={students}
                onView={handleOpenViewModal}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteStudent}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                sortKey={sortKey}
                setSortKey={setSortKey}
              />
            )}
          </div>
        )}

      </div>

      {/* Add / Edit Form Dialog Modal */}
      <StudentFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        student={editingStudent}
      />

      {/* Student View Details Modal */}
      <StudentDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        student={viewingStudent}
      />

      {/* Floating Success/Error Alerts */}
      <ToastContainer toasts={toasts} onCloseToast={removeToast} />
    </div>
  );
}

export default App;
