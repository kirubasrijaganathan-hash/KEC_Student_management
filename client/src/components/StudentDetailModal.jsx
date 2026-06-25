import React from 'react';

const StudentDetailModal = ({ isOpen, onClose, student }) => {
  if (!isOpen || !student) return null;

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-custom">
          <h2 className="modal-title-custom">
            <i className="fa-solid fa-circle-info" style={{ marginRight: '0.5rem' }}></i>
            Student Details
          </h2>
          <button className="modal-close-custom" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div className="modal-body-custom">
          <div className="detail-row">
            <span className="detail-label">Student ID</span>
            <span className="detail-value" style={{ fontWeight: 'bold' }}>{student.studentId}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Full Name</span>
            <span className="detail-value">{student.name}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Age</span>
            <span className="detail-value">{student.age} Years</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Email Address</span>
            <span className="detail-value">
              <a href={`mailto:${student.email}`} style={{ color: 'var(--primary-blue)', textDecoration: 'none' }}>
                {student.email}
              </a>
            </span>
          </div>
          {student.createdAt && (
            <div className="detail-row">
              <span className="detail-label">Created At</span>
              <span className="detail-value" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {formatDate(student.createdAt)}
              </span>
            </div>
          )}
          {student.updatedAt && student.updatedAt !== student.createdAt && (
            <div className="detail-row">
              <span className="detail-label">Last Updated</span>
              <span className="detail-value" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {formatDate(student.updatedAt)}
              </span>
            </div>
          )}
        </div>
        <div className="modal-footer-custom">
          <button className="btn-action-outline" onClick={onClose} style={{ padding: '0.45rem 1rem' }}>
            Close Detail
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentDetailModal;
