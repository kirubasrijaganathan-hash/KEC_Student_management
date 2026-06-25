const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Database configuration
const MONGO_URI = 'mongodb://127.0.0.1:27017/student_db';
const DATA_FILE = path.join(__dirname, 'data', 'students.json');
let isMongoConnected = false;

// Ensure data folder and file exists for JSON fallback
if (!fs.existsSync(path.dirname(DATA_FILE))) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
}
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

// Mongoose Schema (with studentId support)
const studentSchema = new mongoose.Schema({
  studentId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  age: { type: Number, required: true },
  email: { type: String, required: true }
}, { timestamps: true });

const Student = mongoose.model('Student', studentSchema);

// Attempt MongoDB Connection
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('=== MongoDB Connected Successfully ===');
    isMongoConnected = true;
  })
  .catch((err) => {
    console.warn('=== WARNING: MongoDB Connection Failed ===');
    console.warn(`Error details: ${err.message}`);
    console.warn('The application will fall back to local JSON database storage (server/data/students.json)');
    isMongoConnected = false;
  });

// Listen to mongoose connection events to handle mid-runtime changes
mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected. Switching back to JSON database.');
  isMongoConnected = false;
});
mongoose.connection.on('reconnected', () => {
  console.log('MongoDB reconnected. Reactivating MongoDB database.');
  isMongoConnected = true;
});

// JSON File Helper Functions
function readJSON() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading JSON fallback database:', err);
    return [];
  }
}

function writeJSON(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing to JSON fallback database:', err);
  }
}

// API Routes

// 1. Get DB Status
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    database: isMongoConnected ? 'MongoDB' : 'Local JSON Fallback',
    mongodb_uri: MONGO_URI
  });
});

// 2. Get All Students
app.get('/api/students', async (req, res) => {
  if (isMongoConnected) {
    try {
      const students = await Student.find().sort({ createdAt: -1 });
      return res.json(students);
    } catch (err) {
      console.error('MongoDB query failed, falling back to JSON:', err.message);
    }
  }

  // Fallback
  const students = readJSON();
  students.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(students);
});

// 3. Create Student (with unique studentId check)
app.post('/api/students', async (req, res) => {
  const { studentId, name, age, email } = req.body;
  
  if (!studentId || !name || age === undefined || !email) {
    return res.status(400).json({ error: 'Student ID, Name, Age, and Email are required fields.' });
  }

  const studentData = {
    studentId: String(studentId).trim(),
    name: String(name).trim(),
    age: Number(age),
    email: String(email).trim()
  };

  if (isMongoConnected) {
    try {
      // Check duplicate studentId
      const exists = await Student.findOne({ studentId: studentData.studentId });
      if (exists) {
        return res.status(400).json({ error: `Student ID "${studentData.studentId}" is already taken.` });
      }

      const newStudent = new Student(studentData);
      const savedStudent = await newStudent.save();
      return res.status(201).json(savedStudent);
    } catch (err) {
      console.error('MongoDB insertion failed, falling back to JSON:', err.message);
    }
  }

  // Fallback
  const students = readJSON();
  const existsJson = students.find(s => s.studentId === studentData.studentId);
  if (existsJson) {
    return res.status(400).json({ error: `Student ID "${studentData.studentId}" is already taken.` });
  }

  const newStudent = {
    _id: Date.now().toString(),
    ...studentData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  students.push(newStudent);
  writeJSON(students);
  res.status(201).json(newStudent);
});

// 4. Update Student
app.put('/api/students/:id', async (req, res) => {
  const { id } = req.params;
  const { studentId, name, age, email } = req.body;

  if (isMongoConnected) {
    try {
      // Check duplicate studentId if it's changing
      if (studentId) {
        const conflict = await Student.findOne({ studentId, _id: { $ne: id } });
        if (conflict) {
          return res.status(400).json({ error: `Student ID "${studentId}" is already assigned to another student.` });
        }
      }

      const updatedStudent = await Student.findByIdAndUpdate(
        id,
        { 
          studentId: studentId ? String(studentId).trim() : undefined, 
          name: name ? String(name).trim() : undefined, 
          age: age !== undefined ? Number(age) : undefined, 
          email: email ? String(email).trim() : undefined 
        },
        { new: true, runValidators: true }
      );
      
      if (updatedStudent) {
        return res.json(updatedStudent);
      } else {
        return res.status(404).json({ error: 'Student not found in MongoDB.' });
      }
    } catch (err) {
      console.error('MongoDB update failed, falling back to JSON:', err.message);
    }
  }

  // Fallback
  const students = readJSON();
  const index = students.findIndex(s => s._id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  // Check duplicate studentId conflict
  if (studentId && studentId !== students[index].studentId) {
    const conflict = students.find(s => s.studentId === studentId && s._id !== id);
    if (conflict) {
      return res.status(400).json({ error: `Student ID "${studentId}" is already assigned to another student.` });
    }
  }

  students[index] = {
    ...students[index],
    studentId: studentId !== undefined ? String(studentId).trim() : students[index].studentId,
    name: name !== undefined ? String(name).trim() : students[index].name,
    age: age !== undefined ? Number(age) : students[index].age,
    email: email !== undefined ? String(email).trim() : students[index].email,
    updatedAt: new Date().toISOString()
  };
  writeJSON(students);
  res.json(students[index]);
});

// 5. Delete Student
app.delete('/api/students/:id', async (req, res) => {
  const { id } = req.params;

  if (isMongoConnected) {
    try {
      const deletedStudent = await Student.findByIdAndDelete(id);
      if (deletedStudent) {
        return res.json({ message: 'Student deleted successfully.', id });
      } else {
        return res.status(404).json({ error: 'Student not found in MongoDB.' });
      }
    } catch (err) {
      console.error('MongoDB deletion failed, falling back to JSON:', err.message);
    }
  }

  // Fallback
  const students = readJSON();
  const index = students.findIndex(s => s._id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  students.splice(index, 1);
  writeJSON(students);
  res.json({ message: 'Student deleted successfully.', id });
});

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
