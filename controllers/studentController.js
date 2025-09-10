const { v4: uuidv4 } = require('uuid');
const { Op } = require('sequelize');
const Student = require('../models/Student');
const QRCode = require('qrcode');

// Get all students
exports.getAllStudents = async (req, res) => {
  try {
    const students = await Student.findAll({
      order: [['full_name', 'ASC']]
    });
    
    res.json({ students });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get student by ID
exports.getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await Student.findByPk(id);
    
    if (!student) {
      return res.status(404).json({ message: 'Siswa tidak ditemukan' });
    }
    
    res.json({ student });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create student
exports.createStudent = async (req, res) => {
  try {
    const { nis, full_name, class_name, parent_phone } = req.body;
    
    // Generate unique ID
    const unique_id = uuidv4();
    
    // Check if NIS already exists
    const existingStudent = await Student.findOne({ where: { nis } });
    if (existingStudent) {
      return res.status(400).json({ message: 'NIS sudah digunakan' });
    }
    
    // Create student
    const student = await Student.create({
      unique_id,
      nis,
      full_name,
      class_name,
      parent_phone
    });
    
    res.status(201).json({
      message: 'Siswa berhasil ditambahkan',
      student
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update student
exports.updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { nis, full_name, class_name, parent_phone } = req.body;
    
    const student = await Student.findByPk(id);
    if (!student) {
      return res.status(404).json({ message: 'Siswa tidak ditemukan' });
    }
    
    // Check if NIS already exists (excluding current student)
    const existingStudent = await Student.findOne({
      where: {
        nis,
        id: { [Op.ne]: id }
      }
    });
    if (existingStudent) {
      return res.status(400).json({ message: 'NIS sudah digunakan' });
    }
    
    // Update student
    student.nis = nis;
    student.full_name = full_name;
    student.class_name = class_name;
    student.parent_phone = parent_phone;
    await student.save();
    
    res.json({
      message: 'Data siswa berhasil diperbarui',
      student
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete student
exports.deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    
    const student = await Student.findByPk(id);
    if (!student) {
      return res.status(404).json({ message: 'Siswa tidak ditemukan' });
    }
    
    await student.destroy();
    
    res.json({ message: 'Siswa berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Generate QR Code for student
exports.generateQRCode = async (req, res) => {
  try {
    const { id } = req.params;
    
    const student = await Student.findByPk(id);
    if (!student) {
      return res.status(404).json({ message: 'Siswa tidak ditemukan' });
    }
    
    // Generate QR code
    const qrCode = await QRCode.toDataURL(student.unique_id);
    
    res.json({
      message: 'QR Code berhasil dibuat',
      qrCode,
      student: {
        id: student.id,
        nis: student.nis,
        full_name: student.full_name,
        class_name: student.class_name,
        parent_phone: student.parent_phone,
        unique_id: student.unique_id
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};