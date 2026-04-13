import React, { useState, useEffect } from 'react';
import { FiDownload, FiFilter, FiFileText, FiFile } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import reportService from '../services/reportService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatDate, capitalize, downloadBlob } from '../utils/helpers';

const Reports = () => {
  const { isAdmin, isTeacher, isStudent } = useAuth();
  
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [activeTab, setActiveTab] = useState('attendance');
  const [filters, setFilters] = useState({
    subjectId: '',
    startDate: '',
    endDate: '',
    status: '',
    belowPercentage: ''
  });

  useEffect(() => {
    fetchReport();
  }, [activeTab, filters]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      let response;
      switch (activeTab) {
        case 'attendance':
          response = await reportService.getAttendanceReport(filters);
          break;
        case 'subjects':
          response = await reportService.getSubjectSummary(filters);
          break;
        case 'students':
          response = await reportService.getStudentSummary(filters);
          break;
        default:
          response = await reportService.getAttendanceReport(filters);
      }
      setReportData(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch report data');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format) => {
    setExporting(true);
    try {
      let response;
      const filename = `attendance_report_${new Date().toISOString().split('T')[0]}`;
      
      if (format === 'csv') {
        response = await reportService.exportCSV(filters);
        downloadBlob(response.data, `${filename}.csv`);
      } else {
        response = await reportService.exportPDF(filters);
        downloadBlob(response.data, `${filename}.pdf`);
      }
      
      toast.success(`Report exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to export report');
    } finally {
      setExporting(false);
    }
  };

  const tabs = [
    { id: 'attendance', label: 'Attendance Records' },
    ...(isAdmin || isTeacher ? [
      { id: 'subjects', label: 'Subject Summary' },
      { id: 'students', label: 'Student Summary' }
    ] : [])
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Reports
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            View and export attendance reports
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-3">
          <button
            onClick={() => handleExport('csv')}
            disabled={exporting}
            className="btn-secondary flex items-center"
          >
            <FiFile className="mr-2" />
            Export CSV
          </button>
          <button
            onClick={() => handleExport('pdf')}
            disabled={exporting}
            className="btn-primary flex items-center"
          >
            {exporting ? (
              <LoadingSpinner size="sm" className="mr-2" />
            ) : (
              <FiFileText className="mr-2" />
            )}
            Export PDF
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="input"
            >
              <option value="">All Status</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
              <option value="excused">Excused</option>
            </select>
          </div>
          {activeTab === 'students' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Below Percentage
              </label>
              <input
                type="number"
                min="0"
                max="100"
                placeholder="e.g., 75"
                value={filters.belowPercentage}
                onChange={(e) => setFilters({ ...filters, belowPercentage: e.target.value })}
                className="input"
              />
            </div>
          )}
        </div>
      </div>

      {/* Report Content */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="card">
          {activeTab === 'attendance' && (
            <AttendanceReportTable 
              records={reportData?.records || []} 
              summary={reportData?.summary}
            />
          )}
          {activeTab === 'subjects' && (
            <SubjectReportTable report={reportData?.report || []} />
          )}
          {activeTab === 'students' && (
            <StudentReportTable report={reportData?.report || []} />
          )}
        </div>
      )}
    </div>
  );
};

// Attendance Report Table
const AttendanceReportTable = ({ records, summary }) => (
  <>
    {/* Summary */}
    {summary && (
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{summary.total}</p>
          <p className="text-sm text-gray-500">Total</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-green-600">{summary.present}</p>
          <p className="text-sm text-gray-500">Present</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-red-600">{summary.absent}</p>
          <p className="text-sm text-gray-500">Absent</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-yellow-600">{summary.late}</p>
          <p className="text-sm text-gray-500">Late</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-primary-600">{summary.attendanceRate}%</p>
          <p className="text-sm text-gray-500">Rate</p>
        </div>
      </div>
    )}
    
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-50 dark:bg-gray-700/50">
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {records.map((record) => (
            <tr key={record._id}>
              <td className="px-4 py-3 text-sm">{formatDate(record.date)}</td>
              <td className="px-4 py-3 text-sm">{record.student?.name}</td>
              <td className="px-4 py-3 text-sm">{record.subject?.name}</td>
              <td className="px-4 py-3 text-center">
                <span className={`badge badge-${record.status}`}>
                  {capitalize(record.status)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {records.length === 0 && (
        <div className="text-center py-12 text-gray-500">No records found</div>
      )}
    </div>
  </>
);

// Subject Report Table
const SubjectReportTable = ({ report }) => (
  <div className="overflow-x-auto">
    <table className="w-full">
      <thead>
        <tr className="bg-gray-50 dark:bg-gray-700/50">
          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teacher</th>
          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Students</th>
          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Classes</th>
          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Attendance Rate</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
        {report.map((item, idx) => (
          <tr key={idx}>
            <td className="px-4 py-3">
              <p className="font-medium text-gray-900 dark:text-white">{item.subject.name}</p>
              <p className="text-xs text-gray-500">{item.subject.code}</p>
            </td>
            <td className="px-4 py-3 text-sm">{item.teacher}</td>
            <td className="px-4 py-3 text-center text-sm">{item.totalStudents}</td>
            <td className="px-4 py-3 text-center text-sm">{item.totalClasses}</td>
            <td className="px-4 py-3 text-center">
              <span className={`text-lg font-bold ${
                item.attendanceRate >= 75 ? 'text-green-600' :
                item.attendanceRate >= 50 ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {item.attendanceRate}%
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    {report.length === 0 && (
      <div className="text-center py-12 text-gray-500">No data available</div>
    )}
  </div>
);

// Student Report Table
const StudentReportTable = ({ report }) => (
  <div className="overflow-x-auto">
    <table className="w-full">
      <thead>
        <tr className="bg-gray-50 dark:bg-gray-700/50">
          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Total</th>
          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Present</th>
          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Absent</th>
          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Late</th>
          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Percentage</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
        {report.map((item, idx) => (
          <tr key={idx}>
            <td className="px-4 py-3">
              <p className="font-medium text-gray-900 dark:text-white">{item.student.name}</p>
              <p className="text-xs text-gray-500">{item.student.studentId}</p>
            </td>
            <td className="px-4 py-3 text-center text-sm">{item.totalClasses}</td>
            <td className="px-4 py-3 text-center text-sm text-green-600">{item.present}</td>
            <td className="px-4 py-3 text-center text-sm text-red-600">{item.absent}</td>
            <td className="px-4 py-3 text-center text-sm text-yellow-600">{item.late}</td>
            <td className="px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-2">
                <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      item.percentage >= 75 ? 'bg-green-500' :
                      item.percentage >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <span className="text-sm font-medium">{item.percentage}%</span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    {report.length === 0 && (
      <div className="text-center py-12 text-gray-500">No data available</div>
    )}
  </div>
);

export default Reports;
