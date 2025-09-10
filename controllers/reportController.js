const { Op } = require('sequelize');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const XLSX = require('xlsx');

// Generate attendance report
exports.generateReport = async (req, res) => {
  try {
    const { startDate, endDate, className } = req.query;
    
    // Build query conditions
    const whereConditions = {};
    const includeConditions = [{
      model: Student,
      attributes: ['full_name', 'nis', 'class_name']
    }];
    
    // Filter by date range
    if (startDate && endDate) {
      whereConditions.attendance_date = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }
    
    // Filter by class
    if (className) {
      includeConditions[0].where = {
        class_name: className
      };
    }
    
    const attendanceRecords = await Attendance.findAll({
      where: whereConditions,
      include: includeConditions,
      order: [['attendance_date', 'DESC'], [Student, 'full_name', 'ASC']]
    });
    
    // Format data for report
    const reportData = attendanceRecords.map(record => {
      const student = record.Student;
      const checkInTime = record.check_in_time ? new Date(record.check_in_time).toLocaleTimeString('id-ID') : '-';
      const checkOutTime = record.check_out_time ? new Date(record.check_out_time).toLocaleTimeString('id-ID') : '-';
      
      // Calculate duration
      let duration = '-';
      if (record.check_in_time && record.check_out_time) {
        const durationMs = new Date(record.check_out_time) - new Date(record.check_in_time);
        const hours = Math.floor(durationMs / (1000 * 60 * 60));
        const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
        duration = `${hours}j ${minutes}m`;
      }
      
      return {
        'Tanggal': new Date(record.attendance_date).toLocaleDateString('id-ID'),
        'NIS': student.nis,
        'Nama Siswa': student.full_name,
        'Kelas': student.class_name,
        'Jam Masuk': checkInTime,
        'Jam Pulang': checkOutTime,
        'Durasi': duration,
        'Status': record.status
      };
    });
    
    res.json({ reportData });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Export report to Excel
exports.exportToExcel = async (req, res) => {
  try {
    const { startDate, endDate, className } = req.query;
    
    // Build query conditions
    const whereConditions = {};
    const includeConditions = [{
      model: Student,
      attributes: ['full_name', 'nis', 'class_name']
    }];
    
    // Filter by date range
    if (startDate && endDate) {
      whereConditions.attendance_date = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }
    
    // Filter by class
    if (className) {
      includeConditions[0].where = {
        class_name: className
      };
    }
    
    const attendanceRecords = await Attendance.findAll({
      where: whereConditions,
      include: includeConditions,
      order: [['attendance_date', 'DESC'], [Student, 'full_name', 'ASC']]
    });
    
    // Format data for Excel
    const excelData = attendanceRecords.map(record => {
      const student = record.Student;
      const checkInTime = record.check_in_time ? new Date(record.check_in_time).toLocaleTimeString('id-ID') : '-';
      const checkOutTime = record.check_out_time ? new Date(record.check_out_time).toLocaleTimeString('id-ID') : '-';
      
      // Calculate duration
      let duration = '-';
      if (record.check_in_time && record.check_out_time) {
        const durationMs = new Date(record.check_out_time) - new Date(record.check_in_time);
        const hours = Math.floor(durationMs / (1000 * 60 * 60));
        const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
        duration = `${hours}j ${minutes}m`;
      }
      
      return {
        'Tanggal': new Date(record.attendance_date).toLocaleDateString('id-ID'),
        'NIS': student.nis,
        'Nama Siswa': student.full_name,
        'Kelas': student.class_name,
        'Jam Masuk': checkInTime,
        'Jam Pulang': checkOutTime,
        'Durasi': duration,
        'Status': record.status
      };
    });
    
    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Laporan Absensi');
    
    // Generate buffer
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    
    // Set headers for download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=laporan-absensi.xlsx');
    
    // Send buffer
    res.send(buf);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};