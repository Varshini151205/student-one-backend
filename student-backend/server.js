require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGODB_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentsdb';

mongoose
  .connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ DB connection error:', err));

// Schema
const studentSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'] },
  rollNo: { type: String, required: [true, 'Roll No is required'] },
  gender: {
    type: String,
    enum: ['Male', 'Female'],
    required: [true, 'Gender is required'],
  },
  department: {
    type: String,
    enum: ['IT', 'CSE', 'AIDS', 'CET'],
    required: [true, 'Department is required'],
  },
  section: {
    type: Number,
    enum: [1, 2, 3],
    required: [true, 'Section is required'],
  },
  skills: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

const Student = mongoose.model('Student', studentSchema);

// Routes
app.post('/students', async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.status(201).json({ message: '✅ Student saved', student });
  } catch (err) {
    console.error('Save error:', err.message);
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ error: errors });
    }
    res.status(500).json({ error: '❌ Failed to save student' });
  }
});

app.get('/students', async (req, res) => {
  try {
    const list = await Student.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    console.error('Fetch error:', err.message);
    res.status(500).json({ error: '❌ Failed to fetch students' });
  }
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
