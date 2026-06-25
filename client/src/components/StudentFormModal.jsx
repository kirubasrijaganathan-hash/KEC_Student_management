import React, { useState, useEffect } from 'react';

const StudentFormModal = ({ isOpen, onClose, onSubmit, student }) => {
  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});

  // Reset or fill form when student/modal changes
  useEffect(() => {
    if (student) {
      setStudentId(student.studentId || '');
      setName(student.name || '');
      setAge(student.age || '');
      setEmail(student.email || '');
    } else {
      setStudentId('');
      setName('');
      setAge('');
      setEmail('');
    }
    setErrors({});
  }, [student, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const tempErrors = {};
    
    if (!studentId.trim()) {
      tempErrors.studentId = 'Student ID is required.';
    } else if (!/^[a-zA-Z0-9_-]+$/.test(studentId)) {
      tempErrors.studentId = 'Student ID can only contain alphanumeric characters, hyphens, and underscores.';
    }

    if (!name.trim()) tempErrors.name = 'Name is required.';
    
    if (!age) {
      tempErrors.age = 'Age is required.';
    } else if (isNaN(age) || Number(age) <= 0 || Number(age) > 120) {
      tempErrors.age = 'Please enter a valid age (1-120).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      tempErrors.email = 'Email is required.';
    } else if (!emailRegex.test(email)) {
      tempErrors.email = 'Please enter a valid email address.';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    onSubmit({
      studentId: studentId.trim(),
      name: name.trim(),
      age: Number(age),
      email: email.trim()
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-custom">
          <h2 className="modal-title-custom">
            <i className={student ? "fa-solid fa-user-pen" : "fa-solid fa-user-plus"} style={{ marginRight: '0.5rem' }}></i>
            {student ? 'Edit Student Details' : 'Add New Student'}
          </h2>
          <button className="modal-close-custom" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body-custom">
            
            {/* Input 0: Student ID */}
            <div className="form-group-custom">
              <label>Student ID</label>
              <input
                className="form-control-custom"
                type="text"
                placeholder="Enter unique ID (e.g. 123)"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                disabled={!!student} // Disable editing the ID once created
                autoComplete="off"
              />
              {errors.studentId && <span style={{ color: 'var(--danger-color)', fontSize: '0.8rem' }}>{errors.studentId}</span>}
            </div>

            {/* Input 1: Name */}
            <div className="form-group-custom">
              <label>Student Name</label>
              <input
                className="form-control-custom"
                type="text"
                placeholder="Enter full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="off"
              />
              {errors.name && <span style={{ color: 'var(--danger-color)', fontSize: '0.8rem' }}>{errors.name}</span>}
            </div>

            {/* Input 2: Age */}
            <div className="form-group-custom">
              <label>Age</label>
              <input
                className="form-control-custom"
                type="number"
                placeholder="Enter age"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                autoComplete="off"
              />
              {errors.age && <span style={{ color: 'var(--danger-color)', fontSize: '0.8rem' }}>{errors.age}</span>}
            </div>

            {/* Input 3: Email */}
            <div className="form-group-custom">
              <label>Email Address</label>
              <input
                className="form-control-custom"
                type="text"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
              />
              {errors.email && <span style={{ color: 'var(--danger-color)', fontSize: '0.8rem' }}>{errors.email}</span>}
            </div>

          </div>
          <div className="modal-footer-custom">
            <button type="button" className="btn-action-outline" onClick={onClose} style={{ padding: '0.5rem 1rem' }}>
              Cancel
            </button>
            <button type="submit" className="btn-blue">
              <i className="fa-solid fa-floppy-disk"></i> {student ? 'Update Changes' : 'Save Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentFormModal;
