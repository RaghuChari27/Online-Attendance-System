import api from './api';

const reportService = {
  // Get attendance report with filters
  getAttendanceReport: (filters = {}) => 
    api.get('/reports/attendance', { params: filters }),
  
  // Get subject summary report
  getSubjectSummary: (filters = {}) =>
    api.get('/reports/subjects', { params: filters }),
  
  // Get student summary report  
  getStudentSummary: (filters = {}) =>
    api.get('/reports/students', { params: filters }),
  
  // Export as CSV
  exportCSV: (filters = {}) =>
    api.get('/reports/export/csv', { 
      params: filters,
      responseType: 'blob'
    }),
  
  // Export as PDF
  exportPDF: (filters = {}) =>
    api.get('/reports/export/pdf', {
      params: filters,
      responseType: 'blob'
    })
};

export default reportService;
