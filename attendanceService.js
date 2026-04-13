import api from './api';

const attendanceService = {
  // Mark attendance for multiple students
  markAttendance: (data) => api.post('/attendance/mark', data),
  
  // Get attendance for a subject on a specific date
  getSubjectAttendance: (subjectId, date) => 
    api.get(`/attendance/subject/${subjectId}`, { params: { date } }),
  
  // Get attendance for a student
  getStudentAttendance: (studentId, filters = {}) =>
    api.get(`/attendance/student/${studentId}`, { params: filters }),
  
  // Update single attendance record
  updateAttendance: (id, data) => api.put(`/attendance/${id}`, data),
  
  // Delete attendance record
  deleteAttendance: (id) => api.delete(`/attendance/${id}`),
  
  // Get attendance statistics
  getStats: () => api.get('/attendance/stats')
};

export default attendanceService;
